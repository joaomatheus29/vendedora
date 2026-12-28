import { ChargeList } from "@/components/ChargeList";
import { QueryState } from "@/components/QueryState";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeading } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";

function PaymentHistory() {
  const history = trpc.payments.history.useQuery();
  return (
    <QueryState query={history}>
      {payments => (
        <ChargeList
          empty="Você ainda não fez nenhum pagamento."
          charges={payments.map(payment => ({
            id: payment.stripeCheckoutSessionId,
            title: payment.itemName,
            detail: payment.createdAt.toLocaleDateString("pt-BR"),
            amount: payment.amount,
            currency: payment.currency,
            status: payment.status,
          }))}
        />
      )}
    </QueryState>
  );
}

export default function Payments() {
  return (
    <RequireAuth
      title="Pagamentos"
      reason="Entre para ver os pagamentos do seu plano Pro."
    >
      <PageHeading title="Pagamentos">
        Os 25 pagamentos mais recentes do plano Pro.
      </PageHeading>
      <div className="mt-10">
        <PaymentHistory />
      </div>
    </RequireAuth>
  );
}
