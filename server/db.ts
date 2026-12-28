import { and, count, desc, eq, ne, sql, sum } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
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

// Alguns bancos gerenciados derrubam conexões paradas depois de alguns minutos.
// Fechar antes evita que a primeira visita após uma pausa pegue uma conexão morta.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set([
  "PROTOCOL_CONNECTION_LOST",
  "ECONNRESET",
  "EPIPE",
]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql =
    typeof query === "string"
      ? query
      : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    // O mysql2 só fecha conexões paradas se maxIdle for menor que connectionLimit.
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  // Repete uma leitura se a conexão caiu. Escritas não: não dá para saber se foram aplicadas.
  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (
      ...args: unknown[]
    ) => Promise<unknown>;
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

let db: ReturnType<typeof createDb> | undefined;

function getDb() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL não está configurada neste ambiente");
  return (db ??= createDb(process.env.DATABASE_URL));
}

export async function upsertUser(user: typeof users.$inferInsert) {
  const { openId, ...changes } = user;
  await getDb()
    .insert(users)
    .values(user)
    .onDuplicateKeyUpdate({ set: changes });
}

export async function getUserByOpenId(openId: string) {
  const [user] = await getDb()
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return user;
}

export async function getPremiumEntitlement(userId: number) {
  const [entitlement] = await getDb()
    .select()
    .from(premiumEntitlements)
    .where(eq(premiumEntitlements.userId, userId))
    .limit(1);
  const { isActive, currentPeriodEnd } = entitlement ?? {};
  if (isActive && currentPeriodEnd && currentPeriodEnd.getTime() <= Date.now())
    return { ...entitlement, isActive: false, status: "expired" };
  return entitlement;
}

export async function upsertPremiumEntitlement(
  entitlement: typeof premiumEntitlements.$inferInsert
) {
  await getDb()
    .insert(premiumEntitlements)
    .values(entitlement)
    .onDuplicateKeyUpdate({ set: entitlement });
}

export async function getPaymentHistory(userId: number) {
  return getDb()
    .select()
    .from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt))
    .limit(25);
}

// A Stripe não garante a ordem dos eventos: um aviso atrasado de "pendente" ou
// "falhou" não pode desfazer um pagamento já confirmado.
const keepPaid = (
  column: typeof payments.status | typeof marketplaceOrders.status,
  status: string
) => sql`if(${column} = 'paid', 'paid', ${status})`;

export async function upsertPayment(
  payment: typeof payments.$inferInsert & { status: string }
) {
  await getDb()
    .insert(payments)
    .values(payment)
    .onDuplicateKeyUpdate({
      set: {
        ...payment,
        status: keepPaid(payments.status, payment.status),
        paidAt: payment.paidAt ?? undefined,
      },
    });
}

export async function updatePaymentStatusByIntent(
  intentId: string,
  status: string,
  paidAt: Date | null
) {
  await getDb()
    .update(payments)
    .set({ status, paidAt })
    .where(
      and(
        eq(payments.stripePaymentIntentId, intentId),
        ne(payments.status, "paid")
      )
    );
}

export async function upsertMarketplaceOrder(
  order: typeof marketplaceOrders.$inferInsert & { status: string }
) {
  await getDb()
    .insert(marketplaceOrders)
    .values(order)
    .onDuplicateKeyUpdate({
      set: {
        ...order,
        status: keepPaid(marketplaceOrders.status, order.status),
        paidAt: order.paidAt ?? undefined,
        paymentMethod:
          order.paymentMethod === "unknown" ? undefined : order.paymentMethod,
      },
    });
}

export async function updateMarketplaceOrderStatusByIntent(
  intentId: string,
  status: string,
  paidAt: Date | null,
  paymentMethod?: string
) {
  await getDb()
    .update(marketplaceOrders)
    .set({ status, paidAt, paymentMethod })
    .where(
      and(
        eq(marketplaceOrders.stripePaymentIntentId, intentId),
        ne(marketplaceOrders.status, "paid")
      )
    );
}

type OrderGroup = {
  status: string;
  paymentMethod: string;
  orders: number;
  amount: string | null;
};

export function summarizeOrders(groups: OrderGroup[]) {
  const totals = {
    paid: 0,
    pending: 0,
    failed: 0,
    paidCount: 0,
    pixCount: 0,
    cardCount: 0,
  };
  for (const { status, paymentMethod, orders, amount } of groups) {
    if (status === "paid" || status === "pending" || status === "failed")
      totals[status] += Number(amount);
    if (status === "paid") totals.paidCount += orders;
    if (paymentMethod === "pix") totals.pixCount += orders;
    if (paymentMethod === "card") totals.cardCount += orders;
  }
  return totals;
}

export async function getMarketplaceDashboard(
  userId: number,
  includeAll = false
) {
  const db = getDb();
  const scope = includeAll
    ? undefined
    : eq(marketplaceOrders.buyerUserId, userId);
  const [orders, groups] = await Promise.all([
    db
      .select()
      .from(marketplaceOrders)
      .where(scope)
      .orderBy(desc(marketplaceOrders.createdAt))
      .limit(50),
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

export async function createCreatorLead(
  lead: typeof creatorLeads.$inferInsert
) {
  await getDb().insert(creatorLeads).values(lead);
}

export async function getStripeCustomerByStripeId(stripeCustomerId: string) {
  const [customer] = await getDb()
    .select()
    .from(stripeCustomers)
    .where(eq(stripeCustomers.stripeCustomerId, stripeCustomerId))
    .limit(1);
  return customer;
}

export async function upsertStripeCustomer(
  customer: typeof stripeCustomers.$inferInsert
) {
  await getDb()
    .insert(stripeCustomers)
    .values(customer)
    .onDuplicateKeyUpdate({ set: customer });
}

export async function getStripeConnectedAccount(userId: number) {
  const [account] = await getDb()
    .select()
    .from(stripeConnectedAccounts)
    .where(eq(stripeConnectedAccounts.userId, userId))
    .limit(1);
  return account;
}

export async function getStripeConnectedAccountByStripeId(
  stripeAccountId: string
) {
  const [account] = await getDb()
    .select()
    .from(stripeConnectedAccounts)
    .where(eq(stripeConnectedAccounts.stripeAccountId, stripeAccountId))
    .limit(1);
  return account;
}

export async function upsertStripeConnectedAccount(
  account: typeof stripeConnectedAccounts.$inferInsert
) {
  await getDb()
    .insert(stripeConnectedAccounts)
    .values(account)
    .onDuplicateKeyUpdate({ set: account });
}

export async function upsertSubscription(
  subscription: typeof subscriptions.$inferInsert
) {
  await getDb()
    .insert(subscriptions)
    .values(subscription)
    .onDuplicateKeyUpdate({ set: subscription });
}

export async function hasProcessedStripeEvent(eventId: string) {
  const events = await getDb()
    .select({ eventId: processedStripeEvents.eventId })
    .from(processedStripeEvents)
    .where(eq(processedStripeEvents.eventId, eventId))
    .limit(1);
  return events.length > 0;
}

export async function markStripeEventProcessed(
  eventId: string,
  eventType: string
) {
  await getDb()
    .insert(processedStripeEvents)
    .values({ eventId, eventType })
    .onDuplicateKeyUpdate({ set: { eventType } });
}
