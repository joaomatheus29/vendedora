import { ProCheckoutButton } from "@/components/CheckoutButton";
import { PageHeading, SiteLayout } from "@/components/SiteLayout";
import { formatMoney } from "@shared/money";
import { PRO_PLANS, type ProBillingInterval } from "@shared/products";
import { useState } from "react";

const AVAILABLE_NOW = [
  "Painel do criador",
  "Cadastro para receber pela Stripe",
  "Histórico de pagamentos",
];
const IN_DEVELOPMENT = [
  "Publicação de produtos sem limite",
  "Página de vendas personalizada",
  "Relatórios de acesso e venda",
  "Cupons e afiliados",
  "Destaque no catálogo",
];
const INTERVALS: ProBillingInterval[] = ["monthly", "annual"];

export default function Premium() {
  const [interval, setInterval] = useState<ProBillingInterval>("monthly");

  return (
    <SiteLayout title="Plano Pro">
      <PageHeading title="Plano Pro para criadores">
        Pagamento único por período, com cartão ou Pix. Não renova sozinho.
      </PageHeading>

      <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-20">
        <section>
          <fieldset>
            <legend className="text-lg font-bold">Escolha o período</legend>
            <div className="mt-4 divide-y border-y">
              {INTERVALS.map(option => {
                const plan = PRO_PLANS[option];
                return (
                  <label
                    key={option}
                    className="flex cursor-pointer items-center gap-4 py-5"
                  >
                    <input
                      type="radio"
                      name="interval"
                      checked={interval === option}
                      onChange={() => setInterval(option)}
                      className="size-5 accent-primary"
                    />
                    <span className="flex-1 text-lg">
                      {plan.durationDays} dias
                    </span>
                    <span className="text-lg font-bold tabular-nums">
                      {formatMoney(plan.amount)}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-8">
            <ProCheckoutButton interval={interval} />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            O acesso começa quando a Stripe confirma o pagamento. No Pix, isso
            acontece depois que você paga o código.
          </p>
        </section>

        <section className="space-y-10">
          <div>
            <h2 className="text-lg">Disponível hoje</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {AVAILABLE_NOW.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg">Em desenvolvimento</h2>
            <p className="mt-1 text-muted-foreground">
              Ainda não funciona. Considere isso antes de pagar.
            </p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {IN_DEVELOPMENT.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
