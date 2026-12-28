import type { Request, Response } from "express";
import {
  PRO_PLANS,
  findProduct,
  type ProBillingInterval,
} from "@shared/products";
import {
  getStripeCustomerByStripeId,
  hasProcessedStripeEvent,
  markStripeEventProcessed,
  updateMarketplaceOrderStatusByIntent,
  updatePaymentStatusByIntent,
  upsertMarketplaceOrder,
  upsertPayment,
  upsertPremiumEntitlement,
  upsertStripeCustomer,
  upsertSubscription,
} from "../db";
import { handleAccountUpdated } from "./connect";
import {
  getString,
  getWebhookSecret,
  verifyStripeSignature,
  type StripeObject,
} from "./stripe";

type StripeEvent = {
  id: string;
  type: string;
  created?: number;
  data: { object: StripeObject };
  account?: string;
};

type PaymentStatus = "pending" | "paid" | "failed";

const DAY_MS = 24 * 60 * 60 * 1000;

function toUserId(value: unknown) {
  const userId = Number(value);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : undefined;
}

function toDate(unixSeconds: unknown) {
  const seconds = Number(unixSeconds);
  return Number.isFinite(seconds) && seconds > 0
    ? new Date(seconds * 1000)
    : null;
}

function billingInterval(object: StripeObject): ProBillingInterval {
  if (object.metadata?.plan_key === PRO_PLANS.annual.key) return "annual";
  if (object.metadata?.plan_key === PRO_PLANS.monthly.key) return "monthly";
  return object.items?.data?.[0]?.price?.recurring?.interval === "year"
    ? "annual"
    : "monthly";
}

function paymentMethod(object: StripeObject) {
  const types = object.payment_method_types;
  const method =
    getString(object.payment_method_details?.type) ??
    getString(object.charges?.data?.[0]?.payment_method_details?.type) ??
    (Array.isArray(types) && types.length === 1 ? types[0] : undefined);
  return method === "pix" || method === "card" ? method : undefined;
}

/**
 * Libera o período Pro. Um mesmo pagamento chega por mais de um evento, então o
 * prazo conta da data do pagamento: repetir a chamada não estende o acesso.
 */
async function grantProPeriod(
  userId: number,
  interval: ProBillingInterval,
  paidAt: Date
) {
  const plan = PRO_PLANS[interval];
  await upsertPremiumEntitlement({
    userId,
    planKey: plan.key,
    status: "active",
    isActive: true,
    currentPeriodEnd: new Date(paidAt.getTime() + plan.durationDays * DAY_MS),
  });
}

async function saveProductOrder(
  session: StripeObject,
  status: PaymentStatus,
  paidAt: Date | null
) {
  const userId = toUserId(session.metadata?.user_id);
  const product = findProduct(session.metadata?.product_slug);
  const sessionId = getString(session.id);
  if (!userId || !product || !sessionId) return;
  await upsertMarketplaceOrder({
    buyerUserId: userId,
    productSlug: product.slug,
    productTitle: product.title,
    sellerName: product.sellerName,
    amount: session.amount_total ?? product.amount,
    currency: getString(session.currency) ?? product.currency,
    paymentMethod: paymentMethod(session) ?? "unknown",
    status,
    stripeCheckoutSessionId: sessionId,
    stripePaymentIntentId: getString(session.payment_intent),
    paidAt,
  });
}

async function saveProPayment(
  session: StripeObject,
  status: PaymentStatus,
  paidAt: Date | null
) {
  const userId =
    toUserId(session.metadata?.user_id) ??
    toUserId(session.client_reference_id);
  const sessionId = getString(session.id);
  if (!userId || !sessionId) return;

  const interval = billingInterval(session);
  const plan = PRO_PLANS[interval];
  const stripeCustomerId = getString(session.customer);
  const stripeSubscriptionId = getString(session.subscription);

  if (stripeCustomerId) {
    await upsertStripeCustomer({
      userId,
      stripeCustomerId,
      email: getString(session.customer_details?.email),
    });
  }
  await upsertPayment({
    userId,
    stripeCheckoutSessionId: sessionId,
    stripePaymentIntentId: getString(session.payment_intent),
    stripeSubscriptionId,
    amount: session.amount_total ?? 0,
    currency: getString(session.currency) ?? plan.currency,
    status,
    itemName: plan.name,
    paidAt,
  });

  // Assinaturas antigas: quem define o acesso são os eventos customer.subscription.*.
  if (stripeSubscriptionId) {
    const active = status === "paid";
    await upsertSubscription({
      userId,
      stripeCustomerId,
      stripeSubscriptionId,
      planKey: plan.key,
      status: active ? "active" : "incomplete",
    });
    await upsertPremiumEntitlement({
      userId,
      planKey: plan.key,
      status: active ? "active" : "pending",
      isActive: active,
      stripeSubscriptionId,
    });
    return;
  }

  // Um Pix pendente não altera o acesso: a conta pode já ter outro período ativo.
  if (session.metadata?.kind === "pro_period" && paidAt)
    await grantProPeriod(userId, interval, paidAt);
}

async function handleCheckoutSession(
  session: StripeObject,
  status: PaymentStatus,
  eventDate: Date
) {
  const paidAt = status === "paid" ? eventDate : null;
  if (session.metadata?.kind === "digital_product")
    await saveProductOrder(session, status, paidAt);
  else await saveProPayment(session, status, paidAt);
}

async function handlePaymentIntent(
  intent: StripeObject,
  status: "paid" | "failed",
  eventDate: Date
) {
  const intentId = getString(intent.id);
  if (!intentId) return;
  const paidAt = status === "paid" ? eventDate : null;

  await updatePaymentStatusByIntent(intentId, status, paidAt);
  const method = paymentMethod(intent);
  if (method)
    await updateMarketplaceOrderStatusByIntent(
      intentId,
      status,
      paidAt,
      method
    );
  else await updateMarketplaceOrderStatusByIntent(intentId, status, paidAt);

  const userId = toUserId(intent.metadata?.user_id);
  if (paidAt && userId && intent.metadata?.kind === "pro_period") {
    await grantProPeriod(userId, billingInterval(intent), paidAt);
  }
}

async function handleSubscription(subscription: StripeObject) {
  const stripeCustomerId = getString(subscription.customer);
  const stripeSubscriptionId = getString(subscription.id);
  const customer = stripeCustomerId
    ? await getStripeCustomerByStripeId(stripeCustomerId)
    : undefined;
  const userId = toUserId(subscription.metadata?.user_id) ?? customer?.userId;
  if (!userId || !stripeSubscriptionId) return;

  const planKey = PRO_PLANS[billingInterval(subscription)].key;
  const status = getString(subscription.status) ?? "unknown";
  const item = subscription.items?.data?.[0];
  const currentPeriodEnd = toDate(
    subscription.current_period_end ?? item?.current_period_end
  );

  if (stripeCustomerId)
    await upsertStripeCustomer({
      userId,
      stripeCustomerId,
      email: customer?.email,
    });
  await upsertSubscription({
    userId,
    stripeCustomerId,
    stripeSubscriptionId,
    stripePriceId: getString(item?.price?.id),
    planKey,
    status,
    currentPeriodEnd,
    cancelAtPeriodEnd: subscription.cancel_at_period_end === true,
  });
  await upsertPremiumEntitlement({
    userId,
    planKey,
    status,
    isActive: status === "active" || status === "trialing",
    stripeSubscriptionId,
    currentPeriodEnd,
  });
}

export async function processStripeEvent(event: StripeEvent) {
  const object = event.data.object;
  const eventDate = toDate(event.created) ?? new Date();

  switch (event.type) {
    case "account.updated":
      return handleAccountUpdated(event.account, object);
    case "checkout.session.completed":
      // "no_payment_required" é o cupom de 100%: não há cobrança, mas a compra está concluída.
      return handleCheckoutSession(
        object,
        object.payment_status === "unpaid" ? "pending" : "paid",
        eventDate
      );
    case "checkout.session.async_payment_succeeded":
      return handleCheckoutSession(object, "paid", eventDate);
    case "checkout.session.async_payment_failed":
      return handleCheckoutSession(object, "failed", eventDate);
    case "payment_intent.succeeded":
      return handlePaymentIntent(object, "paid", eventDate);
    case "payment_intent.payment_failed":
      return handlePaymentIntent(object, "failed", eventDate);
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return handleSubscription(object);
  }
}

function parseEvent(rawBody: Buffer): StripeEvent | null {
  try {
    const event = JSON.parse(rawBody.toString("utf8"));
    return event?.id && event.type && event.data?.object ? event : null;
  } catch {
    return null;
  }
}

export async function stripeWebhookHandler(req: Request, res: Response) {
  try {
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const signature = getString(req.headers["stripe-signature"]);
    if (
      !signature ||
      !verifyStripeSignature(rawBody, signature, getWebhookSecret())
    ) {
      res.status(400).json({ error: "Assinatura Stripe inválida" });
      return;
    }

    const event = parseEvent(rawBody);
    if (!event) {
      res.status(400).json({ error: "Evento Stripe inválido" });
      return;
    }

    if (await hasProcessedStripeEvent(event.id)) {
      res.json({ received: true, duplicate: true });
      return;
    }
    await processStripeEvent(event);
    await markStripeEventProcessed(event.id, event.type);
    res.json({ received: true });
  } catch (error) {
    console.error("[Stripe] Falha ao processar webhook", error);
    res
      .status(500)
      .json({ error: "Falha temporária ao processar evento Stripe" });
  }
}
