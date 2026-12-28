import { TRPCError } from "@trpc/server";
import type { Request } from "express";
import {
  PRO_PLANS,
  findProduct,
  type ProBillingInterval,
} from "@shared/products";
import type { User } from "../../drizzle/schema";
import { getPremiumEntitlement, upsertMarketplaceOrder } from "../db";
import {
  getString,
  isStripeTestMode,
  siteOrigin,
  stripeRequest,
} from "./stripe";

const PIX_EXPIRATION_SECONDS = 4 * 60 * 60;

type CheckoutInput = {
  user: User;
  reference: string;
  item: { name: string; description: string; amount: number; currency: string };
  metadata: Record<string, string>;
  successUrl: string;
  cancelUrl: string;
  allowPromotionCodes?: boolean;
};

async function createCheckoutSession(input: CheckoutInput) {
  if (!input.user.email)
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Sua conta precisa ter um e-mail para iniciar o pagamento",
    });

  const params: Record<string, string | number | boolean> = {
    mode: "payment",
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    customer_email: input.user.email,
    client_reference_id: input.reference,
    "allowed_payment_method_types[0]": "card",
    "allowed_payment_method_types[1]": "pix",
    "payment_method_options[pix][expires_after_seconds]":
      PIX_EXPIRATION_SECONDS,
    "line_items[0][price_data][currency]": input.item.currency,
    "line_items[0][price_data][unit_amount]": input.item.amount,
    "line_items[0][price_data][product_data][name]": input.item.name,
    "line_items[0][price_data][product_data][description]":
      input.item.description,
    "line_items[0][quantity]": 1,
  };
  if (input.allowPromotionCodes) params.allow_promotion_codes = true;
  // O PaymentIntent não herda os metadados da sessão, e é por ele que o Pix confirma.
  for (const [key, value] of Object.entries(input.metadata)) {
    params[`metadata[${key}]`] = value;
    params[`payment_intent_data[metadata][${key}]`] = value;
  }

  const session = await stripeRequest("/checkout/sessions", {
    params,
    failureMessage:
      "Não foi possível iniciar o checkout agora. Tente novamente.",
  });
  const id = getString(session.id);
  const url = getString(session.url);
  if (!id || !url)
    throw new Error("A Stripe não retornou uma sessão de checkout válida");
  return { id, url, paymentIntentId: getString(session.payment_intent) };
}

export async function createProCheckoutSession(
  req: Request,
  user: User,
  interval: ProBillingInterval
) {
  const entitlement = await getPremiumEntitlement(user.id);
  if (entitlement?.isActive)
    throw new TRPCError({
      code: "CONFLICT",
      message: "Sua conta já possui um plano Vendedora Pro ativo",
    });

  const plan = PRO_PLANS[interval];
  const origin = siteOrigin(req);
  const { id, url } = await createCheckoutSession({
    user,
    reference: String(user.id),
    item: {
      ...plan,
      description: `Acesso Vendedora Pro por ${plan.durationDays} dias`,
    },
    metadata: {
      kind: "pro_period",
      user_id: String(user.id),
      plan_key: plan.key,
    },
    successUrl: `${origin}/pagamento?status=return&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${origin}/pagamento?status=cancelled`,
    allowPromotionCodes: true,
  });
  return { id, url, plan: plan.key };
}

export async function createProductCheckoutSession(
  req: Request,
  user: User,
  productSlug: string
) {
  const product = findProduct(productSlug);
  if (!product)
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Produto não encontrado",
    });
  // Ainda não existe entrega dos cursos. Remover quando a área do aluno estiver no ar.
  if (!isStripeTestMode())
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Este curso ainda não está à venda",
    });

  const origin = siteOrigin(req);
  const session = await createCheckoutSession({
    user,
    reference: `${user.id}:${product.slug}`,
    item: { ...product, name: product.title },
    metadata: {
      kind: "digital_product",
      user_id: String(user.id),
      product_slug: product.slug,
    },
    successUrl: `${origin}/pagamento?status=product-return&session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: `${origin}/pagamento?status=cancelled&kind=product`,
  });
  await upsertMarketplaceOrder({
    buyerUserId: user.id,
    productSlug: product.slug,
    productTitle: product.title,
    sellerName: product.sellerName,
    amount: product.amount,
    currency: product.currency,
    paymentMethod: "unknown",
    status: "pending",
    stripeCheckoutSessionId: session.id,
    stripePaymentIntentId: session.paymentIntentId,
  });
  return { id: session.id, url: session.url, productSlug: product.slug };
}
