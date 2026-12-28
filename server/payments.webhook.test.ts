import crypto from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const db = vi.hoisted(() => {
  const names = [
    "getPremiumEntitlement",
    "getStripeConnectedAccount",
    "getStripeConnectedAccountByStripeId",
    "getStripeCustomerByStripeId",
    "hasProcessedStripeEvent",
    "markStripeEventProcessed",
    "updateMarketplaceOrderStatusByIntent",
    "updatePaymentStatusByIntent",
    "upsertMarketplaceOrder",
    "upsertPayment",
    "upsertPremiumEntitlement",
    "upsertStripeConnectedAccount",
    "upsertStripeCustomer",
    "upsertSubscription",
  ];
  return Object.fromEntries(names.map(name => [name, vi.fn()]));
});
vi.mock("./db", () => db);

import {
  createProductCheckoutSession,
  createStripeConnectOnboarding,
  processStripeEvent,
  stripeWebhookHandler,
} from "./payments";

const PAID_AT = 1_800_000_000;
const metadata = {
  kind: "pro_period",
  user_id: "7",
  plan_key: "vendora_pro_monthly",
};
const session = {
  id: "cs_1",
  payment_intent: "pi_1",
  payment_status: "unpaid",
  amount_total: 3990,
  metadata,
};
const grant = {
  userId: 7,
  planKey: "vendora_pro_monthly",
  status: "active",
  isActive: true,
  stripeSubscriptionId: null,
  currentPeriodEnd: new Date((PAID_AT + 30 * 86_400) * 1000),
};
const send = (type: string, object: object) =>
  processStripeEvent({
    id: `evt_${type}`,
    type,
    created: PAID_AT,
    data: { object },
  });

beforeEach(() => vi.clearAllMocks());
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("acesso Pro", () => {
  test("Pix gerado e ainda não pago não altera o acesso", async () => {
    await send("checkout.session.completed", session);
    expect(db.upsertPayment).toHaveBeenCalledWith(
      expect.objectContaining({ status: "pending", paidAt: null })
    );
    expect(db.upsertPremiumEntitlement).not.toHaveBeenCalled();
  });

  test.each([
    [
      "checkout.session.async_payment_succeeded",
      { ...session, payment_status: "paid" },
    ],
    ["payment_intent.succeeded", { id: "pi_1", metadata }],
    ["checkout.session.completed", { ...session, payment_status: "paid" }],
    [
      "checkout.session.completed",
      { ...session, amount_total: 0, payment_status: "no_payment_required" },
    ],
  ])(
    "%s libera o período a partir da data do pagamento",
    async (type, object) => {
      await send(type, object);
      expect(db.upsertPremiumEntitlement).toHaveBeenCalledExactlyOnceWith(
        grant
      );
    }
  );

  test("Pix expirado fica como falho e não libera acesso", async () => {
    await send("checkout.session.async_payment_failed", session);
    expect(db.upsertPayment).toHaveBeenCalledWith(
      expect.objectContaining({ status: "failed" })
    );
    expect(db.upsertPremiumEntitlement).not.toHaveBeenCalled();
  });
});

describe("webhook", () => {
  const response = () => {
    const res = { status: vi.fn(), json: vi.fn() };
    res.status.mockReturnValue(res);
    return res;
  };

  test("responde 500 sem o segredo configurado, em vez de derrubar o processo", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    const res = response();
    await stripeWebhookHandler(
      {
        headers: { "stripe-signature": "t=1,v1=a" },
        body: Buffer.from("{}"),
      } as never,
      res as never
    );
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test("não processa duas vezes o mesmo evento", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_teste");
    db.hasProcessedStripeEvent.mockResolvedValueOnce(true);
    const body = Buffer.from(
      JSON.stringify({
        id: "evt_1",
        type: "checkout.session.completed",
        data: { object: session },
      })
    );
    const t = Math.floor(Date.now() / 1000);
    const v1 = crypto
      .createHmac("sha256", "whsec_teste")
      .update(`${t}.${body}`)
      .digest("hex");
    const res = response();
    await stripeWebhookHandler(
      { headers: { "stripe-signature": `t=${t},v1=${v1}` }, body } as never,
      res as never
    );
    expect(res.json).toHaveBeenCalledWith({ received: true, duplicate: true });
    expect(db.upsertPayment).not.toHaveBeenCalled();
  });
});

describe("chamadas à Stripe", () => {
  const stubStripe = () => {
    const request = vi.fn(async (_url: string, _init: RequestInit) =>
      Response.json({ id: "obj_1", url: "https://stripe.test/x" })
    );
    vi.stubGlobal("fetch", request);
    return (call: number) =>
      new URLSearchParams(String(request.mock.calls[call][1].body));
  };
  const user = { id: 7, email: "cliente@example.com" } as never;

  test("o link de cadastro usa o domínio do site mesmo quando a visita vem da Stripe", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
    const params = stubStripe();
    await createStripeConnectOnboarding(
      {
        headers: {
          referer: "https://connect.stripe.com/",
          host: "vendedora.example",
        },
      } as never,
      user
    );
    expect(params(1).get("refresh_url")).toBe(
      "https://vendedora.example/api/stripe/connect/refresh"
    );
  });

  test("o checkout descreve o curso comprado", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_x");
    const params = stubStripe();
    await createProductCheckoutSession(
      { headers: { host: "vendedora.example" } } as never,
      user,
      "ingles-para-reunioes"
    );
    expect(
      params(0).get("line_items[0][price_data][product_data][description]")
    ).toContain("reuniões em inglês");
  });

  test("não vende curso com chave de produção enquanto não há entrega", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_x");
    await expect(
      createProductCheckoutSession(
        { headers: {} } as never,
        user,
        "ingles-para-reunioes"
      )
    ).rejects.toThrow("ainda não está à venda");
  });
});
