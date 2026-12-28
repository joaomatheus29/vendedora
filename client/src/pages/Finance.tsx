import { useAuth } from "@/_core/hooks/useAuth";
import { ChargeList } from "@/components/ChargeList";
import { QueryState } from "@/components/QueryState";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeading } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { connectStatusLabel } from "@/lib/connectStatus";
import { trpc } from "@/lib/trpc";
import { formatMoney } from "@shared/money";
import { useEffect } from "react";
import { toast } from "sonner";

const PAYMENT_METHODS: Record<string, string> = { pix: "Pix", card: "Cartão" };

function useConnectReturn(onReturn: () => void) {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("connect") !== "return")
      return;
    window.history.replaceState({}, "", "/financeiro");
    onReturn();
    // Só na chegada: a URL já foi limpa.
  }, []);
}

function PayoutAccount() {
  const utils = trpc.useUtils();
  const status = trpc.connect.status.useQuery();
  const showError = (error: { message: string }) => {
    toast.error(error.message);
  };
  const start = trpc.connect.startOnboarding.useMutation({
    onSuccess: ({ url }) => window.location.assign(url),
    onError: showError,
  });
  const refresh = trpc.connect.refreshStatus.useMutation({
    onSuccess: data => utils.connect.status.setData(undefined, data),
    onError: showError,
  });
  useConnectReturn(() => refresh.mutate());

  return (
    <section className="mt-12">
      <h2 className="text-xl">Conta para receber</h2>
      <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
        O cadastro é feito na Stripe, que guarda e verifica seus dados
        bancários. Aqui fica só a situação da conta. Os repasses ainda não
        começaram.
      </p>
      <QueryState query={status}>
        {account => (
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <p className="font-semibold">
              {connectStatusLabel(account.onboardingStatus)}
            </p>
            <Button
              disabled={start.isPending || refresh.isPending}
              onClick={() => start.mutate()}
            >
              {start.isPending
                ? "Abrindo a Stripe…"
                : account.hasAccount
                  ? "Continuar na Stripe"
                  : "Cadastrar na Stripe"}
            </Button>
            {account.hasAccount && (
              <button
                type="button"
                className="text-link"
                disabled={refresh.isPending}
                onClick={() => refresh.mutate()}
              >
                {refresh.isPending ? "Atualizando…" : "Atualizar situação"}
              </button>
            )}
          </div>
        )}
      </QueryState>
    </section>
  );
}

function Orders() {
  const { user } = useAuth();
  const dashboard = trpc.marketplace.dashboard.useQuery();

  return (
    <section className="mt-14">
      <h2 className="text-xl">
        {user?.role === "admin" ? "Pedidos da plataforma" : "Meus pedidos"}
      </h2>
      <QueryState query={dashboard}>
        {({ orders, totals }) => (
          <>
            <p className="mt-2 mb-6 text-muted-foreground">
              {formatMoney(totals.paid)} pagos e {formatMoney(totals.pending)}{" "}
              aguardando pagamento.
              {orders.length === 50 &&
                " A lista mostra os 50 pedidos mais recentes."}
            </p>
            <ChargeList
              empty="Nenhum pedido até agora."
              charges={orders.map(order => ({
                id: order.stripeCheckoutSessionId,
                title: order.productTitle,
                detail: [
                  order.sellerName,
                  order.createdAt.toLocaleDateString("pt-BR"),
                  PAYMENT_METHODS[order.paymentMethod],
                ]
                  .filter(Boolean)
                  .join(", "),
                amount: order.amount,
                currency: order.currency,
                status: order.status,
              }))}
            />
          </>
        )}
      </QueryState>
    </section>
  );
}

export default function Finance() {
  return (
    <RequireAuth
      title="Financeiro"
      reason="Entre para ver seus pedidos e sua conta de recebimento."
    >
      <PageHeading title="Financeiro" />
      <PayoutAccount />
      <Orders />
    </RequireAuth>
  );
}
