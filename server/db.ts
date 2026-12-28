import { and, count, desc, eq, isNull, sum } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  InsertUser,
  creatorLeads,
  marketplaceOrders,
  payments,
  premiumEntitlements,
  processedStripeEvents,
  stripeConnectedAccounts,
  stripeCustomers,
  subscriptions,
  users,
} from "../drizzle/schema";
import { ENV } from './_core/env';

// The managed database closes a connection after about 340 seconds without
// traffic, and TCP keep-alive does not prevent it. Keep this pool when changing
// the file: it closes idle connections first, so a request after a quiet period
// does not pick up a connection the server already dropped.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql = typeof query === "string" ? query : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    // mysql2 closes idle connections only when maxIdle is below connectionLimit.
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  // Retry a read once on another connection when its connection was lost.
  // Writes are not retried: a lost connection cannot tell whether they applied.
  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (...args: unknown[]) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }

  return drizzle(pool);
}

let _db: ReturnType<typeof createDb> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = createDb(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

function getAffectedRows(result: unknown): number {
  const header = Array.isArray(result) ? result[0] : result;
  const affectedRows = (header as { affectedRows?: unknown } | null)?.affectedRows;
  return typeof affectedRows === "number" ? affectedRows : 0;
}

function isDuplicateEntryError(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current as { code?: unknown; errno?: unknown; cause?: unknown };
    if (candidate.code === "ER_DUP_ENTRY" || candidate.errno === 1062) return true;
    current = candidate.cause;
  }
  return false;
}

function safeDbErrorCode(error: unknown): string {
  let current: unknown = error;
  for (let depth = 0; depth < 4 && current && typeof current === "object"; depth++) {
    const candidate = current as { code?: unknown; errno?: unknown; cause?: unknown };
    if (typeof candidate.code === "string" && /^[A-Z0-9_]{1,40}$/.test(candidate.code)) {
      return candidate.code;
    }
    if (typeof candidate.errno === "number" && Number.isInteger(candidate.errno)) {
      return `ERRNO_${candidate.errno}`;
    }
    current = candidate.cause;
  }
  return "UNKNOWN";
}

function buildUserWrite(user: InsertUser): {
  values: InsertUser;
  updateSet: Record<string, unknown>;
} {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const values: InsertUser = {
    openId: user.openId,
  };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod", "teamRole"] as const;
  type TextField = (typeof textFields)[number];

  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };

  textFields.forEach(assignNullable);

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = 'admin';
    updateSet.role = 'admin';
  }

  if (!values.lastSignedIn) {
    values.lastSignedIn = new Date();
  }

  if (Object.keys(updateSet).length === 0) {
    updateSet.lastSignedIn = new Date();
  }

  return { values, updateSet };
}

export async function upsertUser(user: InsertUser): Promise<void> {
  const { values, updateSet } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error(`[Database] Failed to upsert user (${safeDbErrorCode(error)})`);
    throw error;
  }
}

// First-time JWT/Preview sync: insert only when absent so a concurrent OAuth or
// first sync on another instance is never overwritten.
export async function createUserIfAbsent(
  user: InsertUser,
): Promise<{ inserted: boolean }> {
  const { values } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }
  try {
    await db.insert(users).values(values);
    return { inserted: true };
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      return { inserted: false };
    }
    console.error(`[Database] Failed to create user (${safeDbErrorCode(error)})`);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Conditional role update: called only when teamRole changes or 401 clears it,
// so unchanged refreshes never write DB or invalidate other instances' TTL.
// The existing unique openId bounds this update to at most one row.
export async function updateUserTeamRole(
  openId: string,
  expectedRole: string | null,
  teamRole: string | null,
  lastSignedIn: Date,
): Promise<{ updated: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db.update(users).set({ teamRole, lastSignedIn }).where(and(
    eq(users.openId, openId),
    expectedRole === null ? isNull(users.teamRole) : eq(users.teamRole, expectedRole),
  ));
  return { updated: getAffectedRows(result) === 1 };
}

export async function getPremiumEntitlement(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(premiumEntitlements)
    .where(eq(premiumEntitlements.userId, userId))
    .limit(1);
  const entitlement = result[0];
  if (!entitlement) return undefined;
  if (entitlement.isActive && entitlement.currentPeriodEnd && entitlement.currentPeriodEnd.getTime() <= Date.now()) {
    return { ...entitlement, isActive: false, status: "expired" };
  }
  return entitlement;
}

export async function getPaymentHistory(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt))
    .limit(25);
}

type OrderGroup = { status: string; paymentMethod: string; orders: number; amount: string | null };

export function summarizeOrders(groups: OrderGroup[]) {
  const totals = { paid: 0, pending: 0, failed: 0, paidCount: 0, pixCount: 0, cardCount: 0 };
  for (const { status, paymentMethod, orders, amount } of groups) {
    if (status === "paid" || status === "pending" || status === "failed") totals[status] += Number(amount);
    if (status === "paid") totals.paidCount += orders;
    if (paymentMethod === "pix") totals.pixCount += orders;
    if (paymentMethod === "card") totals.cardCount += orders;
  }
  return totals;
}

export async function getMarketplaceDashboard(userId: number, includeAll = false) {
  const db = await getDb();
  if (!db) return { orders: [], totals: summarizeOrders([]) };
  const scope = includeAll ? undefined : eq(marketplaceOrders.buyerUserId, userId);
  const [orders, groups] = await Promise.all([
    db.select().from(marketplaceOrders).where(scope).orderBy(desc(marketplaceOrders.createdAt)).limit(50),
    db
      .select({
        status: marketplaceOrders.status,
        paymentMethod: marketplaceOrders.paymentMethod,
        orders: count(),
        amount: sum(marketplaceOrders.amount),
      })
      .from(marketplaceOrders)
      .where(scope)
      .groupBy(marketplaceOrders.status, marketplaceOrders.paymentMethod),
  ]);
  return { orders, totals: summarizeOrders(groups) };
}

export async function upsertMarketplaceOrder(input: {
  buyerUserId: number;
  productSlug: string;
  productTitle: string;
  sellerName: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: string;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId?: string | null;
  paidAt?: Date | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(marketplaceOrders).values({
    buyerUserId: input.buyerUserId,
    productSlug: input.productSlug,
    productTitle: input.productTitle,
    sellerName: input.sellerName,
    amount: input.amount,
    currency: input.currency,
    paymentMethod: input.paymentMethod,
    status: input.status,
    stripeCheckoutSessionId: input.stripeCheckoutSessionId,
    stripePaymentIntentId: input.stripePaymentIntentId ?? null,
    paidAt: input.paidAt ?? null,
  }).onDuplicateKeyUpdate({
    set: {
      stripePaymentIntentId: input.stripePaymentIntentId ?? null,
      status: input.status,
      amount: input.amount,
      currency: input.currency,
      paidAt: input.paidAt ?? null,
      ...(input.paymentMethod === "pix" || input.paymentMethod === "card"
        ? { paymentMethod: input.paymentMethod }
        : {}),
    },
  });
}

export async function updateMarketplaceOrderStatusByIntent(
  stripePaymentIntentId: string,
  status: string,
  paidAt?: Date | null,
  paymentMethod?: string,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const updateSet: Record<string, unknown> = {
    status,
    paidAt: paidAt ?? null,
  };
  if (paymentMethod === "pix" || paymentMethod === "card") updateSet.paymentMethod = paymentMethod;
  await db.update(marketplaceOrders).set(updateSet).where(eq(marketplaceOrders.stripePaymentIntentId, stripePaymentIntentId));
}

export async function createCreatorLead(input: {
  name: string;
  email: string;
  category: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(creatorLeads).values({
    name: input.name,
    email: input.email,
    category: input.category,
    status: "new",
  });
}

export async function getStripeCustomerByStripeId(stripeCustomerId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(stripeCustomers)
    .where(eq(stripeCustomers.stripeCustomerId, stripeCustomerId))
    .limit(1);
  return result[0];
}

export async function getStripeConnectedAccount(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(stripeConnectedAccounts)
    .where(eq(stripeConnectedAccounts.userId, userId))
    .limit(1);
  return result[0];
}

export async function getStripeConnectedAccountByStripeId(stripeAccountId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(stripeConnectedAccounts)
    .where(eq(stripeConnectedAccounts.stripeAccountId, stripeAccountId))
    .limit(1);
  return result[0];
}

export async function upsertStripeConnectedAccount(input: {
  userId: number;
  stripeAccountId: string;
  country: string;
  accountType: string;
  detailsSubmitted: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  onboardingStatus: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(stripeConnectedAccounts).values({
    userId: input.userId,
    stripeAccountId: input.stripeAccountId,
    country: input.country,
    accountType: input.accountType,
    detailsSubmitted: input.detailsSubmitted,
    chargesEnabled: input.chargesEnabled,
    payoutsEnabled: input.payoutsEnabled,
    onboardingStatus: input.onboardingStatus,
  }).onDuplicateKeyUpdate({
    set: {
      userId: input.userId,
      stripeAccountId: input.stripeAccountId,
      country: input.country,
      accountType: input.accountType,
      detailsSubmitted: input.detailsSubmitted,
      chargesEnabled: input.chargesEnabled,
      payoutsEnabled: input.payoutsEnabled,
      onboardingStatus: input.onboardingStatus,
    },
  });
}

export async function upsertStripeCustomer(input: {
  userId: number;
  stripeCustomerId: string;
  email?: string | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(stripeCustomers).values({
    userId: input.userId,
    stripeCustomerId: input.stripeCustomerId,
    email: input.email ?? null,
  }).onDuplicateKeyUpdate({
    set: {
      userId: input.userId,
      stripeCustomerId: input.stripeCustomerId,
      email: input.email ?? null,
    },
  });
}

export async function upsertSubscription(input: {
  userId: number;
  stripeCustomerId?: string | null;
  stripeSubscriptionId: string;
  stripePriceId?: string | null;
  planKey: string;
  status: string;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(subscriptions).values({
    userId: input.userId,
    stripeCustomerId: input.stripeCustomerId ?? null,
    stripeSubscriptionId: input.stripeSubscriptionId,
    stripePriceId: input.stripePriceId ?? null,
    planKey: input.planKey,
    status: input.status,
    currentPeriodEnd: input.currentPeriodEnd ?? null,
    cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? false,
  }).onDuplicateKeyUpdate({
    set: {
      userId: input.userId,
      stripeCustomerId: input.stripeCustomerId ?? null,
      stripePriceId: input.stripePriceId ?? null,
      planKey: input.planKey,
      status: input.status,
      currentPeriodEnd: input.currentPeriodEnd ?? null,
      cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? false,
    },
  });
}

export async function upsertPremiumEntitlement(input: {
  userId: number;
  planKey: string;
  status: string;
  isActive: boolean;
  stripeSubscriptionId?: string | null;
  currentPeriodEnd?: Date | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(premiumEntitlements).values({
    userId: input.userId,
    planKey: input.planKey,
    status: input.status,
    isActive: input.isActive,
    stripeSubscriptionId: input.stripeSubscriptionId ?? null,
    currentPeriodEnd: input.currentPeriodEnd ?? null,
  }).onDuplicateKeyUpdate({
    set: {
      planKey: input.planKey,
      status: input.status,
      isActive: input.isActive,
      stripeSubscriptionId: input.stripeSubscriptionId ?? null,
      currentPeriodEnd: input.currentPeriodEnd ?? null,
    },
  });
}

export async function upsertPayment(input: {
  userId: number;
  stripeCheckoutSessionId: string;
  stripePaymentIntentId?: string | null;
  stripeSubscriptionId?: string | null;
  amount: number;
  currency: string;
  status: string;
  itemName?: string;
  paidAt?: Date | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(payments).values({
    userId: input.userId,
    stripeCheckoutSessionId: input.stripeCheckoutSessionId,
    stripePaymentIntentId: input.stripePaymentIntentId ?? null,
    stripeSubscriptionId: input.stripeSubscriptionId ?? null,
    amount: input.amount,
    currency: input.currency,
    status: input.status,
    itemName: input.itemName ?? "Vendedora Pro",
    paidAt: input.paidAt ?? null,
  }).onDuplicateKeyUpdate({
    set: {
      stripePaymentIntentId: input.stripePaymentIntentId ?? null,
      stripeSubscriptionId: input.stripeSubscriptionId ?? null,
      amount: input.amount,
      currency: input.currency,
      status: input.status,
      itemName: input.itemName ?? "Vendedora Pro",
      paidAt: input.paidAt ?? null,
    },
  });
}

export async function updatePaymentStatusByIntent(
  stripePaymentIntentId: string,
  status: string,
  paidAt?: Date | null,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(payments).set({
    status,
    paidAt: paidAt ?? null,
  }).where(eq(payments.stripePaymentIntentId, stripePaymentIntentId));
}

export async function hasProcessedStripeEvent(eventId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db
    .select({ eventId: processedStripeEvents.eventId })
    .from(processedStripeEvents)
    .where(eq(processedStripeEvents.eventId, eventId))
    .limit(1);
  return result.length > 0;
}

export async function markStripeEventProcessed(eventId: string, eventType: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(processedStripeEvents).values({ eventId, eventType })
    .onDuplicateKeyUpdate({ set: { processedAt: new Date() } });
}
