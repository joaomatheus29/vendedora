import { beforeEach, describe, expect, test, vi } from "vitest";

const upsertMarketplaceOrder = vi.fn();
const updateMarketplaceOrderStatusByIntent = vi.fn();
const updatePaymentStatusByIntent = vi.fn();
const getStripeConnectedAccount = vi.fn();
const getStripeConnectedAccountByStripeId = vi.fn();
const upsertStripeConnectedAccount = vi.fn();

vi.mock("./db", () => ({
  getStripeCustomerByStripeId: vi.fn(),
  getStripeConnectedAccount,
  getStripeConnectedAccountByStripeId,
  hasProcessedStripeEvent: vi.fn(),
  markStripeEventProcessed: vi.fn(),
  getPremiumEntitlement: vi.fn().mockResolvedValue(undefined),
  updateMarketplaceOrderStatusByIntent,
  updatePaymentStatusByIntent,
  upsertMarketplaceOrder,
  upsertPayment: vi.fn(),
  upsertPremiumEntitlement: vi.fn(),
  upsertStripeConnectedAccount,
  upsertStripeCustomer: vi.fn(),
  upsertSubscription: vi.fn(),
}));

const {
  createProductCheckoutSession,
  createStripeConnectOnboarding,
  getStripeConnectStatus,
  processStripeEvent,
  refreshStripeConnectStatus,
} = await import("./payments");

describe("marketplace checkout sandbox", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getStripeConnectedAccount.mockResolvedValue(undefined);
    getStripeConnectedAccountByStripeId.mockResolvedValue(undefined);
    process.env.STRIPE_SECRET_KEY = "sk_test_vendora";
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          id: "cs_test_product",
          url: "https://checkout.stripe.test/cs_test_product",
        }),
      })
    );
  });

  test("cria sessão única com cartão, Pix e metadados do pedido", async () => {
    const request = { headers: { origin: "https://vendora.test" } };
    const result = await createProductCheckoutSession(
      request as never,
      {
        id: 7,
        email: "cliente@example.com",
        name: "Cliente Teste",
      } as never,
      "conteudo-que-vende"
    );

    expect(result.url).toContain("checkout.stripe.test");
    expect(upsertMarketplaceOrder).toHaveBeenCalledWith(
      expect.objectContaining({
        buyerUserId: 7,
        productSlug: "conteudo-que-vende",
        status: "pending",
        paymentMethod: "unknown",
      })
    );
    const [, options] = vi.mocked(fetch).mock.calls[0] as [string, RequestInit];
    const body = String(options.body);
    expect(body).toContain("mode=payment");
    expect(body).toContain("allowed_payment_method_types%5B0%5D=card");
    expect(body).toContain("allowed_payment_method_types%5B1%5D=pix");
    expect(body).toContain("metadata%5Bkind%5D=digital_product");
  });

  test("mantém Pix pendente no checkout e só marca pago após payment_intent.succeeded", async () => {
    await processStripeEvent({
      id: "evt_checkout_product",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_test_product",
          payment_intent: "pi_test_product",
          payment_status: "unpaid",
          amount_total: 4900,
          currency: "brl",
          payment_method_types: ["pix"],
          client_reference_id: "7:conteudo-que-vende",
          metadata: {
            kind: "digital_product",
            user_id: "7",
            product_slug: "conteudo-que-vende",
          },
        },
      },
    });
    expect(upsertMarketplaceOrder).toHaveBeenCalledWith(
      expect.objectContaining({ status: "pending", paymentMethod: "pix" })
    );
    expect(updateMarketplaceOrderStatusByIntent).not.toHaveBeenCalled();

    await processStripeEvent({
      id: "evt_payment_succeeded",
      type: "payment_intent.succeeded",
      data: {
        object: { id: "pi_test_product", payment_method_types: ["pix"] },
      },
    });
    expect(updateMarketplaceOrderStatusByIntent).toHaveBeenCalledWith(
      "pi_test_product",
      "paid",
      expect.any(Date),
      "pix"
    );
  });

  test("propaga falha do PaymentIntent ao pedido sem liberar pagamento", async () => {
    await processStripeEvent({
      id: "evt_payment_failed",
      type: "payment_intent.payment_failed",
      data: { object: { id: "pi_test_failed" } },
    });
    expect(updateMarketplaceOrderStatusByIntent).toHaveBeenCalledWith(
      "pi_test_failed",
      "failed",
      null,
      undefined
    );
  });

  test("cria uma conta Express brasileira e um Account Link de uso único", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: "acct_test_new",
          type: "express",
          country: "BR",
        }),
      } as never)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ url: "https://connect.stripe.test/onboarding" }),
      } as never);

    const result = await createStripeConnectOnboarding(
      { headers: { origin: "https://vendora.test" } } as never,
      { id: 7, email: "criador@example.com", name: "Criador Teste" } as never
    );

    expect(result.url).toContain("connect.stripe.test");
    expect(upsertStripeConnectedAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 7,
        stripeAccountId: "acct_test_new",
        country: "BR",
        onboardingStatus: "in_progress",
      })
    );
    const [, accountOptions] = vi.mocked(fetch).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(String(accountOptions.body)).toContain("type=express");
    expect(String(accountOptions.body)).toContain("country=BR");
    expect(String(accountOptions.body)).toContain(
      "capabilities%5Bcard_payments%5D%5Brequested%5D=true"
    );
    const [, linkOptions] = vi.mocked(fetch).mock.calls[1] as [
      string,
      RequestInit,
    ];
    expect(String(linkOptions.body)).toContain("type=account_onboarding");
    expect(String(linkOptions.body)).toContain(
      "refresh_url=https%3A%2F%2Fvendora.test%2Fapi%2Fstripe%2Fconnect%2Frefresh"
    );
    expect(String(linkOptions.body)).toContain(
      "return_url=https%3A%2F%2Fvendora.test%2Ffinanceiro%3Fconnect%3Dreturn"
    );
  });

  test("reutiliza a conta existente sem criar uma segunda conta", async () => {
    getStripeConnectedAccount.mockResolvedValue({
      userId: 7,
      stripeAccountId: "acct_test_existing",
      country: "BR",
      accountType: "express",
      detailsSubmitted: false,
      chargesEnabled: false,
      payoutsEnabled: false,
      onboardingStatus: "in_progress",
    });
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          id: "acct_test_existing",
          type: "express",
          country: "BR",
        }),
      } as never)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ url: "https://connect.stripe.test/reuse" }),
      } as never);

    await createStripeConnectOnboarding(
      { headers: { origin: "https://vendora.test" } } as never,
      { id: 7, email: "criador@example.com" } as never
    );

    expect(vi.mocked(fetch).mock.calls[0][0]).toContain(
      "/accounts/acct_test_existing"
    );
    expect(vi.mocked(fetch).mock.calls[1][0]).toContain("/account_links");
    expect(vi.mocked(fetch).mock.calls).toHaveLength(2);
  });

  test("mantém onboarding em andamento quando o retorno ainda não tem details_submitted", async () => {
    const existing = {
      userId: 7,
      stripeAccountId: "acct_test_pending",
      country: "BR",
      accountType: "express",
      detailsSubmitted: false,
      chargesEnabled: false,
      payoutsEnabled: false,
      onboardingStatus: "in_progress",
    };
    getStripeConnectedAccount
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce({
        ...existing,
        updatedAt: new Date(),
      });
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        id: "acct_test_pending",
        details_submitted: false,
        charges_enabled: false,
        payouts_enabled: false,
      }),
    } as never);

    const result = await refreshStripeConnectStatus(7);

    expect(result.onboardingStatus).toBe("in_progress");
    expect(result.detailsSubmitted).toBe(false);
    expect(result.chargesEnabled).toBe(false);
    expect(result.payoutsEnabled).toBe(false);
    expect(upsertStripeConnectedAccount).toHaveBeenCalledWith(
      expect.objectContaining({ onboardingStatus: "in_progress" })
    );
  });

  test("persiste charges_enabled e payouts_enabled vindos do Account atualizado", async () => {
    getStripeConnectedAccountByStripeId.mockResolvedValue({ userId: 7 });

    await processStripeEvent({
      id: "evt_account_updated",
      type: "account.updated",
      account: "acct_test_ready",
      data: {
        object: {
          id: "acct_test_ready",
          country: "BR",
          type: "express",
          details_submitted: true,
          charges_enabled: true,
          payouts_enabled: true,
        },
      },
    });

    expect(upsertStripeConnectedAccount).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 7,
        stripeAccountId: "acct_test_ready",
        detailsSubmitted: true,
        chargesEnabled: true,
        payoutsEnabled: true,
        onboardingStatus: "payouts_enabled",
      })
    );
  });

  test("não expõe a mensagem bruta da Stripe quando uma chamada Connect falha", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: { message: "sk_test_super_secret" } }),
    } as never);

    const error = await createStripeConnectOnboarding(
      { headers: { origin: "https://vendora.test" } } as never,
      { id: 7, email: "criador@example.com" } as never
    ).catch((caught: Error) => caught);
    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe(
      "A Stripe não conseguiu processar o onboarding. Tente novamente."
    );
    expect((error as Error).message).not.toContain("sk_test_super_secret");
  });

  test("usuários sem conta conectada recebem somente o próprio estado não iniciado", async () => {
    getStripeConnectedAccount.mockResolvedValue(undefined);
    const result = await getStripeConnectStatus(7);
    expect(result).toEqual(
      expect.objectContaining({
        hasAccount: false,
        onboardingStatus: "not_started",
      })
    );
    expect(getStripeConnectedAccount).toHaveBeenCalledWith(7);
  });
});
