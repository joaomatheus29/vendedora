import { beforeEach, describe, expect, test, vi } from "vitest";

const upsertMarketplaceOrder = vi.fn();
const updateMarketplaceOrderStatusByIntent = vi.fn();
const updatePaymentStatusByIntent = vi.fn();

vi.mock("./db", () => ({
  getStripeCustomerByStripeId: vi.fn(),
  hasProcessedStripeEvent: vi.fn(),
  markStripeEventProcessed: vi.fn(),
  getPremiumEntitlement: vi.fn().mockResolvedValue(undefined),
  updateMarketplaceOrderStatusByIntent,
  updatePaymentStatusByIntent,
  upsertMarketplaceOrder,
  upsertPayment: vi.fn(),
  upsertPremiumEntitlement: vi.fn(),
  upsertStripeCustomer: vi.fn(),
  upsertSubscription: vi.fn(),
}));

const { createProductCheckoutSession, processStripeEvent } = await import("./payments");

describe("marketplace checkout sandbox", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_SECRET_KEY = "sk_test_vendora";
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "cs_test_product", url: "https://checkout.stripe.test/cs_test_product" }),
    }));
  });

  test("cria sessão única com cartão, Pix e metadados do pedido", async () => {
    const request = { headers: { origin: "https://vendora.test" } };
    const result = await createProductCheckoutSession(request as never, {
      id: 7,
      email: "cliente@example.com",
      name: "Cliente Teste",
    } as never, "conteudo-que-vende");

    expect(result.url).toContain("checkout.stripe.test");
    expect(upsertMarketplaceOrder).toHaveBeenCalledWith(expect.objectContaining({
      buyerUserId: 7,
      productSlug: "conteudo-que-vende",
      status: "pending",
      paymentMethod: "unknown",
    }));
    const [, options] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    const body = String(options.body);
    expect(body).toContain("mode=payment");
    expect(body).toContain("payment_method_types%5B0%5D=card");
    expect(body).toContain("payment_method_types%5B1%5D=pix");
    expect(body).toContain("metadata%5Bkind%5D=digital_product");
  });

  test("mantém Pix pendente no checkout e só marca pago após payment_intent.succeeded", async () => {
    await processStripeEvent({
      id: "evt_checkout_product",
      type: "checkout.session.completed",
      data: { object: {
        id: "cs_test_product",
        payment_intent: "pi_test_product",
        payment_status: "unpaid",
        amount_total: 4900,
        currency: "brl",
        payment_method_types: ["pix"],
        client_reference_id: "7:conteudo-que-vende",
        metadata: { kind: "digital_product", user_id: "7", product_slug: "conteudo-que-vende" },
      } },
    });
    expect(upsertMarketplaceOrder).toHaveBeenCalledWith(expect.objectContaining({ status: "pending", paymentMethod: "pix" }));
    expect(updateMarketplaceOrderStatusByIntent).not.toHaveBeenCalled();

    await processStripeEvent({
      id: "evt_payment_succeeded",
      type: "payment_intent.succeeded",
      data: { object: { id: "pi_test_product" } },
    });
    expect(updateMarketplaceOrderStatusByIntent).toHaveBeenCalledWith("pi_test_product", "paid", expect.any(Date));
  });

  test("propaga falha do PaymentIntent ao pedido sem liberar pagamento", async () => {
    await processStripeEvent({
      id: "evt_payment_failed",
      type: "payment_intent.payment_failed",
      data: { object: { id: "pi_test_failed" } },
    });
    expect(updateMarketplaceOrderStatusByIntent).toHaveBeenCalledWith("pi_test_failed", "failed", null);
  });
});
