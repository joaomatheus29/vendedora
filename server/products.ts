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

export const DIGITAL_PRODUCTS = {
  "conteudo-que-vende": { slug: "conteudo-que-vende", title: "Conteúdo que vende", sellerName: "Marina Campos", amount: 4900, currency: "brl" },
  "kit-de-propostas-freelance": { slug: "kit-de-propostas-freelance", title: "Kit de propostas freelance", sellerName: "Estúdio Norte", amount: 2900, currency: "brl" },
  "ia-para-a-rotina-real": { slug: "ia-para-a-rotina-real", title: "IA para a rotina real", sellerName: "Lucas Azevedo", amount: 7900, currency: "brl" },
  "ingles-para-reunioes": { slug: "ingles-para-reunioes", title: "Inglês para reuniões", sellerName: "Camila Rocha", amount: 3900, currency: "brl" },
} as const;

export type DigitalProductSlug = keyof typeof DIGITAL_PRODUCTS;

export function getDigitalProduct(slug: string) {
  return DIGITAL_PRODUCTS[slug as DigitalProductSlug];
}
