export type ProBillingInterval = "monthly" | "annual";

// As chaves gravadas no banco e na Stripe mantêm o prefixo antigo "vendora".
export const PRO_PLANS = {
  monthly: {
    key: "vendora_pro_monthly",
    name: "Vendedora Pro, 30 dias",
    amount: 3990,
    currency: "brl",
    durationDays: 30,
  },
  annual: {
    key: "vendora_pro_annual",
    name: "Vendedora Pro, 365 dias",
    amount: 35880,
    currency: "brl",
    durationDays: 365,
  },
} as const;

export const CATEGORIES = [
  "Marketing",
  "Negócios",
  "Tecnologia",
  "Carreira",
] as const;

export type Product = {
  slug: string;
  title: string;
  sellerName: string;
  category: (typeof CATEGORIES)[number];
  format: string;
  description: string;
  includes: readonly string[];
  /** Em centavos. */
  amount: number;
  currency: "brl";
};

export const PRODUCTS = [
  {
    slug: "conteudo-que-vende",
    title: "Conteúdo que vende",
    sellerName: "Marina Campos",
    category: "Marketing",
    format: "4 aulas",
    description:
      "Um roteiro prático para transformar uma ideia em conteúdo claro, útil e pronto para apresentar a clientes.",
    includes: [
      "4 aulas curtas",
      "Roteiro de planejamento",
      "Checklist de publicação",
    ],
    amount: 4900,
    currency: "brl",
  },
  {
    slug: "kit-de-propostas-freelance",
    title: "Kit de propostas freelance",
    sellerName: "Estúdio Norte",
    category: "Negócios",
    format: "3 aulas",
    description:
      "Um curso direto para montar propostas freelance mais claras, profissionais e fáceis de apresentar.",
    includes: ["3 aulas curtas", "Modelos de escopo", "Guia de apresentação"],
    amount: 2900,
    currency: "brl",
  },
  {
    slug: "ia-para-a-rotina-real",
    title: "IA para a rotina real",
    sellerName: "Lucas Azevedo",
    category: "Tecnologia",
    format: "6 aulas",
    description:
      "Aulas diretas para usar inteligência artificial em tarefas comuns sem depender de jargão técnico.",
    includes: ["6 aulas práticas", "Exemplos de prompts", "Material de apoio"],
    amount: 7900,
    currency: "brl",
  },
  {
    slug: "ingles-para-reunioes",
    title: "Inglês para reuniões",
    sellerName: "Camila Rocha",
    category: "Carreira",
    format: "4 aulas",
    description:
      "Um curso leve para participar de reuniões em inglês com mais segurança e objetividade.",
    includes: [
      "4 aulas curtas",
      "Material de revisão",
      "Exercícios de conversação",
    ],
    amount: 3900,
    currency: "brl",
  },
] as const satisfies readonly Product[];

export type CatalogProduct = (typeof PRODUCTS)[number];

export type ProductSlug = (typeof PRODUCTS)[number]["slug"];

export const PRODUCT_SLUGS = PRODUCTS.map(product => product.slug) as [
  ProductSlug,
  ...ProductSlug[],
];

export function findProduct(slug: string | undefined) {
  return PRODUCTS.find(product => product.slug === slug);
}
