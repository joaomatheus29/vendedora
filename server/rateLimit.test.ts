import { expect, test } from "vitest";
import { summarizeOrders } from "./db";
import { createRateLimiter } from "./rateLimit";

test("limita por visitante e libera quando a janela termina", () => {
  const allow = createRateLimiter({ limit: 2, windowMs: 1000 });
  expect([allow("a", 0), allow("a", 10), allow("a", 20)]).toEqual([
    true,
    true,
    false,
  ]);
  expect(allow("b", 20)).toBe(true);
  expect(allow("a", 1000)).toBe(true);
});

test("soma os grupos de pedidos por status e método", () => {
  expect(
    summarizeOrders([
      { status: "paid", paymentMethod: "pix", orders: 60, amount: "294000" },
      { status: "paid", paymentMethod: "card", orders: 1, amount: "2900" },
      {
        status: "pending",
        paymentMethod: "unknown",
        orders: 2,
        amount: "9800",
      },
    ])
  ).toEqual({
    paid: 296900,
    pending: 9800,
    failed: 0,
    paidCount: 61,
    pixCount: 60,
    cardCount: 1,
  });
});
