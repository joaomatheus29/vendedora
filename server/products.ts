export const VENDORA_PRO = {
  monthly: {
    key: "vendora_pro_monthly",
    name: "Vendedora Pro Mensal",
    amount: 3990,
    currency: "brl",
    interval: "month" as const,
    displayPrice: "R$ 39,90",
    displayPeriod: "/ mês",
  },
  annual: {
    key: "vendora_pro_annual",
    name: "Vendedora Pro Anual",
    amount: 35880,
    currency: "brl",
    interval: "year" as const,
    displayPrice: "R$ 29,90",
    displayPeriod: "/ mês, cobrado anualmente",
  },
} as const;

export type ProBillingInterval = keyof typeof VENDORA_PRO;

export function getProPlan(interval: ProBillingInterval) {
  return VENDORA_PRO[interval];
}
