import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { beforeEach, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  getPaymentHistory: vi.fn(),
  getPremiumEntitlement: vi.fn(),
}));
vi.mock("./db", () => db);

import { appRouter } from "./routers";

async function callApi(path: string, input?: unknown) {
  const response = await fetchRequestHandler({
    endpoint: "/api/trpc",
    req: new Request(
      `http://localhost/api/trpc/${path}`,
      input
        ? {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ json: input }),
          }
        : undefined
    ),
    router: appRouter,
    createContext: () =>
      ({
        req: { headers: {} },
        res: {},
        user: { id: 1, role: "user" },
      }) as never,
  });
  return response.text();
}

beforeEach(() => vi.resetAllMocks());

it("não mostra detalhes internos de um erro inesperado", async () => {
  db.getPaymentHistory.mockRejectedValue(
    new Error("Failed query: select * from payments params: ana@example.com")
  );
  const body = await callApi("payments.history");
  expect(body).toContain("Algo deu errado do nosso lado");
  expect(body).not.toContain("Failed query");
});

it("mantém a mensagem dos erros que o usuário pode resolver", async () => {
  db.getPremiumEntitlement.mockResolvedValue({ isActive: true });
  const body = await callApi("payments.createCheckout", {
    billingInterval: "monthly",
  });
  expect(body).toContain("já possui um plano Vendedora Pro ativo");
});
