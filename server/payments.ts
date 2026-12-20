import crypto from "node:crypto";
import type { Request, Response } from "express";
import { sdk, type AuthenticatedUser } from "./_core/sdk";
import {
  getStripeCustomerByStripeId,
  getStripeConnectedAccount,
  getStripeConnectedAccountByStripeId,
  hasProcessedStripeEvent,
  markStripeEventProcessed,
  getPremiumEntitlement,
  updateMarketplaceOrderStatusByIntent,
  updatePaymentStatusByIntent,
  upsertMarketplaceOrder,
  upsertPayment,
  upsertPremiumEntitlement,
  upsertStripeConnectedAccount,
  upsertStripeCustomer,
  upsertSubscription,
} from "./db";
import { getDigitalProduct, getProPlan, type ProBillingInterval } from "./products";

type StripeObject = Record<string, any>;
type StripeEvent = {
  id: string;
  type: string;
  data: { object: StripeObject };
  account?: string;
};

const STRIPE_API_URL = "https://api.stripe.com/v1";
const SIGNATURE_TOLERANCE_SECONDS = 300;

function getStripeSecretKey() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe não está configurado neste ambiente");
  return key;
}

function getWebhookSecret() {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("Webhook Stripe não está configurado neste ambiente");
  return secret;
}

function getString(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function getUserId(metadata: unknown): number | undefined {
  const raw = metadata && typeof metadata === "object"
    ? (metadata as Record<string, unknown>).user_id
    : undefined;
  const userId = Number(raw);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : undefined;
}

function getPlanKey(metadata: unknown, object?: StripeObject): ProBillingInterval {
  const raw = metadata && typeof metadata === "object"
    ? (metadata as Record<string, unknown>).plan_key
    : undefined;
  if (raw === "vendora_pro_annual" || raw === "vendora_pro_monthly") return raw.slice("vendora_pro_".length) as ProBillingInterval;
  const interval = object?.items?.data?.[0]?.price?.recurring?.interval;
  return interval === "year" ? "annual" : "monthly";
}

function asDateFromUnix(value: unknown): Date | null {
  const timestamp = Number(value);
  return Number.isFinite(timestamp) && timestamp > 0 ? new Date(timestamp * 1000) : null;
}

function constantTimeHexEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function verifyStripeSignature(rawBody: Buffer, signature: string, secret: string, now = Math.floor(Date.now() / 1000)) {
  const parts = signature.split(",");
  const timestampPart = parts.find((part) => part.startsWith("t="));
  const signatures = parts.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  const timestamp = Number(timestampPart?.slice(2));
  if (!Number.isFinite(timestamp) || signatures.length === 0) return false;
  if (Math.abs(now - timestamp) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const signedPayload = `${timestamp}.${rawBody.toString("utf8")}`;
  const expected = crypto.createHmac("sha256", secret).update(signedPayload).digest("hex");
  return signatures.some((candidate) => constantTimeHexEqual(candidate, expected));
}

function browserOrigin(req: Request) {
  const origin = getString(req.headers.origin);
  if (origin) return origin.replace(/\/$/, "");

  const referer = getString(req.headers.referer);
  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {
      // Fall through to the forwarded request origin.
    }
  }

  const forwardedProto = getString(req.headers["x-forwarded-proto"])?.split(",")[0]?.trim() || "https";
  const forwardedHost = getString(req.headers["x-forwarded-host"])?.split(",")[0]?.trim();
  const host = forwardedHost || getString(req.headers.host);
  if (!host) throw new Error("Não foi possível determinar a origem do checkout");
  return `${forwardedProto}://${host}`;
}

async function stripePost(path: string, form: URLSearchParams, idempotencyKey = crypto.randomUUID()) {
  const response = await fetch(`${STRIPE_API_URL}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getStripeSecretKey()}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": idempotencyKey,
    },
    body: form.toString(),
  });
  const payload = await response.json() as StripeObject;
  if (!response.ok) {
    console.error(`[Stripe] Checkout request failed (${response.status})`);
    throw new Error("Não foi possível iniciar o checkout agora. Tente novamente.");
  }
  return payload;
}

async function stripeConnectRequest(path: string, method: "GET" | "POST", form?: URLSearchParams) {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${getStripeSecretKey()}`,
  };
  if (form) headers["Content-Type"] = "application/x-www-form-urlencoded";
  const response = await fetch(`${STRIPE_API_URL}${path}`, {
    method,
    headers,
    body: form?.toString(),
  });

  let payload: StripeObject = {};
  try {
    payload = await response.json() as StripeObject;
  } catch {
    // Keep the client-facing error generic if Stripe returns a non-JSON body.
  }
  if (!response.ok) {
    console.error(`[Stripe Connect] API request failed (${response.status})`);
    throw new Error("A Stripe não conseguiu processar o onboarding. Tente novamente.");
  }
  return payload;
}

function connectOnboardingStatus(detailsSubmitted: boolean, chargesEnabled: boolean, payoutsEnabled: boolean) {
  if (payoutsEnabled) return "payouts_enabled";
  if (chargesEnabled) return "charges_enabled";
  if (detailsSubmitted) return "requirements_pending";
  return "in_progress";
}

function emptyStripeConnectStatus() {
  return {
    hasAccount: false,
    country: null,
    accountType: null,
    detailsSubmitted: false,
    chargesEnabled: false,
    payoutsEnabled: false,
    onboardingStatus: "not_started",
    updatedAt: null,
  };
}

function publicStripeConnectStatus(account: Awaited<ReturnType<typeof getStripeConnectedAccount>>) {
  if (!account) return emptyStripeConnectStatus();
  return {
    hasAccount: true,
    country: account.country,
    accountType: account.accountType,
    detailsSubmitted: account.detailsSubmitted,
    chargesEnabled: account.chargesEnabled,
    payoutsEnabled: account.payoutsEnabled,
    onboardingStatus: account.onboardingStatus,
    updatedAt: account.updatedAt,
  };
}

async function persistStripeConnectedAccount(userId: number, account: StripeObject) {
  const stripeAccountId = getString(account.id);
  if (!stripeAccountId) throw new Error("A Stripe não retornou uma conta conectada válida");
  const detailsSubmitted = account.details_submitted === true;
  const chargesEnabled = account.charges_enabled === true;
  const payoutsEnabled = account.payouts_enabled === true;
  await upsertStripeConnectedAccount({
    userId,
    stripeAccountId,
    country: (getString(account.country) || "BR").toUpperCase(),
    accountType: getString(account.type) || "express",
    detailsSubmitted,
    chargesEnabled,
    payoutsEnabled,
    onboardingStatus: connectOnboardingStatus(detailsSubmitted, chargesEnabled, payoutsEnabled),
  });
  return { stripeAccountId, detailsSubmitted, chargesEnabled, payoutsEnabled };
}

export async function getStripeConnectStatus(userId: number) {
  return publicStripeConnectStatus(await getStripeConnectedAccount(userId));
}

async function connectOrigin(req: Request) {
  const origin = browserOrigin(req);
  const parsed = new URL(origin);
  const localHttp = parsed.protocol === "http:" && ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !localHttp) {
    throw new Error("O onboarding precisa de uma origem HTTPS segura");
  }
  return origin;
}

export async function createStripeConnectOnboarding(req: Request, user: AuthenticatedUser) {
  const origin = await connectOrigin(req);
  const existing = await getStripeConnectedAccount(user.id);
  let account: StripeObject;

  if (existing) {
    account = await stripeConnectRequest(`/accounts/${encodeURIComponent(existing.stripeAccountId)}`, "GET");
  } else {
    const form = new URLSearchParams();
    form.set("type", "express");
    form.set("country", "BR");
    if (user.email) form.set("email", user.email);
    form.set("capabilities[card_payments][requested]", "true");
    form.set("capabilities[transfers][requested]", "true");
    form.set("metadata[user_id]", String(user.id));
    account = await stripeConnectRequest("/accounts", "POST", form);
  }

  const persisted = await persistStripeConnectedAccount(user.id, account);
  const linkForm = new URLSearchParams();
  linkForm.set("account", persisted.stripeAccountId);
  linkForm.set("refresh_url", `${origin}/api/stripe/connect/refresh`);
  linkForm.set("return_url", `${origin}/financeiro?connect=return`);
  linkForm.set("type", "account_onboarding");
  const link = await stripeConnectRequest("/account_links", "POST", linkForm);
  const url = getString(link.url);
  if (!url) throw new Error("A Stripe não retornou um link de onboarding válido");
  // Account Links are single-use. Never persist or log this URL.
  return { url };
}

export async function refreshStripeConnectStatus(userId: number) {
  const existing = await getStripeConnectedAccount(userId);
  if (!existing) return emptyStripeConnectStatus();
  const account = await stripeConnectRequest(`/accounts/${encodeURIComponent(existing.stripeAccountId)}`, "GET");
  await persistStripeConnectedAccount(userId, account);
  return getStripeConnectStatus(userId);
}

async function handleConnectedAccountUpdated(eventAccountId: string | undefined, account: StripeObject) {
  const stripeAccountId = eventAccountId || getString(account.id);
  if (!stripeAccountId) return;
  const existing = await getStripeConnectedAccountByStripeId(stripeAccountId);
  if (!existing) return;
  await persistStripeConnectedAccount(existing.userId, { ...account, id: stripeAccountId });
}

export async function createProCheckoutSession(req: Request, user: AuthenticatedUser, interval: ProBillingInterval) {
  if (!user.email) throw new Error("Sua conta precisa ter um e-mail para iniciar a assinatura");
  const existingEntitlement = await getPremiumEntitlement(user.id);
  if (existingEntitlement?.isActive) throw new Error("Sua conta já possui um plano Vendedora Pro ativo");
  const plan = getProPlan(interval);
  const origin = browserOrigin(req);
  const form = new URLSearchParams();
  const add = (key: string, value: string | number | boolean) => form.set(key, String(value));

  add("mode", "payment");
  add("success_url", `${origin}/pagamento?status=return&session_id={CHECKOUT_SESSION_ID}`);
  add("cancel_url", `${origin}/pagamento?status=cancelled`);
  add("customer_email", user.email);
  add("client_reference_id", String(user.id));
  add("allow_promotion_codes", true);
  add("allowed_payment_method_types[0]", "card");
  add("allowed_payment_method_types[1]", "pix");
  add("payment_method_options[pix][expires_after_seconds]", 14400);
  add("metadata[kind]", "pro_period");
  add("metadata[user_id]", String(user.id));
  add("metadata[customer_email]", user.email);
  add("metadata[customer_name]", user.name || "");
  add("metadata[plan_key]", plan.key);
  add("metadata[duration_days]", plan.durationDays);
  add("line_items[0][price_data][currency]", plan.currency);
  add("line_items[0][price_data][unit_amount]", plan.amount);
  add("line_items[0][price_data][product_data][name]", plan.name);
  add("line_items[0][price_data][product_data][description]", `Acesso Vendedora Pro por ${plan.durationDays} dias`);
  add("line_items[0][quantity]", 1);

  const session = await stripePost("/checkout/sessions", form);
  const url = getString(session.url);
  if (!url) throw new Error("Stripe não retornou uma URL de checkout");
  return { id: getString(session.id) || null, url, plan: plan.key };
}

export async function createProductCheckoutSession(req: Request, user: AuthenticatedUser, productSlug: string) {
  if (!user.email) throw new Error("Sua conta precisa ter um e-mail para iniciar o checkout");
  const product = getDigitalProduct(productSlug);
  if (!product) throw new Error("Produto não encontrado");
  const origin = browserOrigin(req);
  const form = new URLSearchParams();
  const add = (key: string, value: string | number | boolean) => form.set(key, String(value));

  add("mode", "payment");
  add("success_url", `${origin}/pagamento?status=product-return&session_id={CHECKOUT_SESSION_ID}`);
  add("cancel_url", `${origin}/pagamento?status=cancelled&kind=product`);
  add("customer_email", user.email);
  add("client_reference_id", `${user.id}:${product.slug}`);
  add("allowed_payment_method_types[0]", "card");
  add("allowed_payment_method_types[1]", "pix");
  add("payment_method_options[pix][expires_after_seconds]", 14400);
  add("metadata[kind]", "digital_product");
  add("metadata[user_id]", String(user.id));
  add("metadata[product_slug]", product.slug);
  add("metadata[seller_name]", product.sellerName);
  add("line_items[0][price_data][currency]", product.currency);
  add("line_items[0][price_data][unit_amount]", product.amount);
  add("line_items[0][price_data][product_data][name]", product.title);
  add("line_items[0][price_data][product_data][description]", "Acesso ao curso Conteúdo que vende");
  add("line_items[0][quantity]", 1);

  const session = await stripePost("/checkout/sessions", form);
  const url = getString(session.url);
  const sessionId = getString(session.id);
  if (!url || !sessionId) throw new Error("Stripe não retornou uma sessão de checkout válida");
  await upsertMarketplaceOrder({
    buyerUserId: user.id,
    productSlug: product.slug,
    productTitle: product.title,
    sellerName: product.sellerName,
    amount: product.amount,
    currency: product.currency,
    paymentMethod: "unknown",
    status: "pending",
    stripeCheckoutSessionId: sessionId,
    stripePaymentIntentId: getString(session.payment_intent),
  });
  return { id: sessionId, url, productSlug: product.slug };
}

function paymentMethodFromStripe(object: StripeObject) {
  const method = getString(object.payment_method_details?.type)
    || getString(object.charges?.data?.[0]?.payment_method_details?.type)
    || (Array.isArray(object.payment_method_types) && object.payment_method_types.length === 1 ? object.payment_method_types[0] : undefined);
  return method === "pix" || method === "card" ? method : "unknown";
}

async function handleProductCheckoutCompleted(session: StripeObject) {
  const userId = getUserId(session.metadata) || Number(String(session.client_reference_id || "").split(":")[0]);
  const productSlug = getString(session.metadata?.product_slug);
  const product = productSlug ? getDigitalProduct(productSlug) : undefined;
  const sessionId = getString(session.id);
  if (!Number.isSafeInteger(userId) || userId <= 0 || !product || !sessionId) return;
  const status = session.payment_status === "paid" ? "paid" : "pending";
  await upsertMarketplaceOrder({
    buyerUserId: userId,
    productSlug: product.slug,
    productTitle: product.title,
    sellerName: product.sellerName,
    amount: Number(session.amount_total) || product.amount,
    currency: getString(session.currency) || product.currency,
    paymentMethod: paymentMethodFromStripe(session),
    status,
    stripeCheckoutSessionId: sessionId,
    stripePaymentIntentId: getString(session.payment_intent),
    paidAt: status === "paid" ? new Date() : null,
  });
}

async function handleCheckoutCompleted(session: StripeObject) {
  if (session.metadata?.kind === "digital_product") {
    await handleProductCheckoutCompleted(session);
    return;
  }
  const userId = getUserId(session.metadata) || Number(session.client_reference_id);
  if (!Number.isSafeInteger(userId) || userId <= 0) return;

  const customerId = getString(session.customer);
  const subscriptionId = getString(session.subscription);
  const paymentIntentId = getString(session.payment_intent);
  const status = session.payment_status === "paid" ? "paid" : "pending";
  const paidAt = status === "paid" ? new Date() : null;
  const planKey = getPlanKey(session.metadata);
  const durationDays = Number(session.metadata?.duration_days);

  if (customerId) {
    await upsertStripeCustomer({
      userId,
      stripeCustomerId: customerId,
      email: getString(session.customer_details?.email) || getString(session.metadata?.customer_email) || null,
    });
  }

  await upsertPayment({
    userId,
    stripeCheckoutSessionId: getString(session.id) || "unknown-session",
    stripePaymentIntentId: paymentIntentId,
    stripeSubscriptionId: subscriptionId,
    amount: Number(session.amount_total) || 0,
    currency: getString(session.currency) || "brl",
    status,
    itemName: planKey === "annual" ? "Vendedora Pro — 365 dias" : "Vendedora Pro — 30 dias",
    paidAt,
  });

  if (subscriptionId) {
    await upsertSubscription({
      userId,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
      planKey: `vendora_pro_${planKey}`,
      status: status === "paid" ? "active" : "incomplete",
    });
    await upsertPremiumEntitlement({
      userId,
      planKey: `vendora_pro_${planKey}`,
      status: status === "paid" ? "active" : "pending",
      isActive: status === "paid",
      stripeSubscriptionId: subscriptionId,
    });
  } else if (session.metadata?.kind === "pro_period" && status === "paid") {
    const days = Number.isInteger(durationDays) && durationDays > 0 ? durationDays : planKey === "annual" ? 365 : 30;
    await upsertPremiumEntitlement({
      userId,
      planKey: `vendora_pro_${planKey}`,
      status: "active",
      isActive: true,
      currentPeriodEnd: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
    });
  } else if (session.metadata?.kind === "pro_period") {
    await upsertPremiumEntitlement({
      userId,
      planKey: `vendora_pro_${planKey}`,
      status: "pending",
      isActive: false,
      currentPeriodEnd: null,
    });
  }
}

async function handleSubscriptionEvent(subscription: StripeObject) {
  const customerId = getString(subscription.customer);
  const linkedCustomer = customerId ? await getStripeCustomerByStripeId(customerId) : undefined;
  const userId = getUserId(subscription.metadata) || linkedCustomer?.userId;
  const subscriptionId = getString(subscription.id);
  if (!userId || !subscriptionId) return;

  const planKey = getPlanKey(subscription.metadata, subscription);
  const status = getString(subscription.status) || "unknown";
  const isActive = status === "active" || status === "trialing";
  const isDeleted = status === "canceled" || status === "incomplete_expired";
  const effectiveActive = !isDeleted && isActive;
  const currentPeriodEnd = asDateFromUnix(subscription.current_period_end);
  const priceId = getString(subscription.items?.data?.[0]?.price?.id);

  if (customerId) {
    await upsertStripeCustomer({ userId, stripeCustomerId: customerId });
  }
  await upsertSubscription({
    userId,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscriptionId,
    stripePriceId: priceId,
    planKey: `vendora_pro_${planKey}`,
    status,
    currentPeriodEnd,
    cancelAtPeriodEnd: subscription.cancel_at_period_end === true,
  });
  await upsertPremiumEntitlement({
    userId,
    planKey: `vendora_pro_${planKey}`,
    status,
    isActive: effectiveActive,
    stripeSubscriptionId: subscriptionId,
    currentPeriodEnd,
  });
}

async function handlePaymentIntentEvent(paymentIntent: StripeObject, status: string) {
  const paymentIntentId = getString(paymentIntent.id);
  if (!paymentIntentId) return;
  await updatePaymentStatusByIntent(paymentIntentId, status, status === "succeeded" ? new Date() : null);
  const paymentMethod = paymentMethodFromStripe(paymentIntent);
  const marketplaceStatus = status === "succeeded" ? "paid" : status;
  if (paymentMethod === "unknown") {
    await updateMarketplaceOrderStatusByIntent(paymentIntentId, marketplaceStatus, status === "succeeded" ? new Date() : null);
  } else {
    await updateMarketplaceOrderStatusByIntent(paymentIntentId, marketplaceStatus, status === "succeeded" ? new Date() : null, paymentMethod);
  }
}

export async function processStripeEvent(event: StripeEvent) {
  switch (event.type) {
    case "account.updated":
      await handleConnectedAccountUpdated(event.account, event.data.object);
      return;
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object);
      return;
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      await handleSubscriptionEvent(event.data.object);
      return;
    case "payment_intent.succeeded":
      await handlePaymentIntentEvent(event.data.object, "succeeded");
      return;
    case "payment_intent.payment_failed":
      await handlePaymentIntentEvent(event.data.object, "failed");
      return;
    default:
      return;
  }
}

export async function stripeConnectRefreshHandler(req: Request, res: Response) {
  let user: AuthenticatedUser;
  try {
    user = await sdk.authenticateRequest(req);
  } catch {
    res.status(401).send("Entre na Vendedora para continuar o cadastro.");
    return;
  }

  try {
    const result = await createStripeConnectOnboarding(req, user);
    res.redirect(303, result.url);
  } catch (error) {
    console.error("[Stripe Connect] Falha ao recriar o link de onboarding");
    res.status(500).send("Não foi possível renovar o onboarding agora. Volte ao painel financeiro e tente novamente.");
  }
}

export async function stripeWebhookHandler(req: Request, res: Response) {
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(req.body || "", "utf8");
  const signature = getString(req.headers["stripe-signature"]);
  if (!signature || !verifyStripeSignature(rawBody, signature, getWebhookSecret())) {
    res.status(400).json({ error: "Assinatura Stripe inválida" });
    return;
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody.toString("utf8")) as StripeEvent;
  } catch {
    res.status(400).json({ error: "Payload Stripe inválido" });
    return;
  }

  if (!event.id || !event.type || !event.data?.object) {
    res.status(400).json({ error: "Evento Stripe incompleto" });
    return;
  }

  try {
    if (await hasProcessedStripeEvent(event.id)) {
      res.json({ received: true, duplicate: true });
      return;
    }
    await processStripeEvent(event);
    await markStripeEventProcessed(event.id, event.type);
    res.json({ received: true });
  } catch (error) {
    console.error("[Stripe] Falha ao processar webhook", error);
    res.status(500).json({ error: "Falha temporária ao processar evento Stripe" });
  }
}
