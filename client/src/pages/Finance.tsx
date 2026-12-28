import { useEffect } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Landmark,
  ShieldCheck,
  Sparkles,
  RefreshCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { AccessState } from "@/components/AccessState";
import { Header } from "@/components/SiteLayout";
import { paymentLabel } from "@/lib/paymentLabel";

function connectStatusLabel(status: string) {
  if (status === "payouts_enabled") return "Recebimentos habilitados";
  if (status === "charges_enabled") return "Pronto para cobranças";
  if (status === "requirements_pending") return "Dados em verificação";
  if (status === "in_progress") return "Cadastro em andamento";
  return "Não iniciado";
}

export default function Finance() {
  const auth = useAuth();
  const dashboard = trpc.marketplace.dashboard.useQuery(undefined, {
    enabled: auth.isAuthenticated,
  });
  const connectStatus = trpc.connect.status.useQuery(undefined, {
    enabled: auth.isAuthenticated,
  });
  const startOnboarding = trpc.connect.startOnboarding.useMutation({
    onSuccess: ({ url }) => {
      toast.success("Abrindo o cadastro seguro da Stripe em uma nova página.");
      window.location.assign(url);
    },
    onError: error =>
      toast.error(
        error.message || "Não foi possível iniciar o cadastro na Stripe."
      ),
  });
  const refreshStatus = trpc.connect.refreshStatus.useMutation({
    onSuccess: () => {
      void connectStatus.refetch();
      toast.success("Status do cadastro atualizado.");
    },
    onError: error =>
      toast.error(
        error.message || "Não foi possível atualizar o status na Stripe."
      ),
  });
  const returnedFromConnect =
    new URLSearchParams(window.location.search).get("connect") === "return";

  useEffect(() => {
    if (
      !auth.isAuthenticated ||
      !returnedFromConnect ||
      refreshStatus.isPending
    )
      return;
    window.history.replaceState({}, "", "/financeiro");
    refreshStatus.mutate(undefined);
  }, [auth.isAuthenticated, returnedFromConnect]);

  if (auth.loading)
    return (
      <AccessState
        title="Abrindo o painel financeiro."
        copy="Um instante enquanto confirmamos sua sessão."
      />
    );
  if (!auth.isAuthenticated)
    return (
      <div className="site-shell">
        <Header />
        <main className="access-page">
          <div className="access-card">
            <div className="access-lock">
              <CreditCard size={24} />
            </div>
            <span className="section-kicker">Painel protegido</span>
            <h1>Entre para acompanhar seus pedidos.</h1>
            <p>
              Os pedidos e estados de pagamento ficam associados à sua conta
              Vendedora.
            </p>
            <div className="access-actions">
              <Button className="primary-cta" onClick={() => startLogin()}>
                Entrar na Vendedora <ArrowRight size={17} />
              </Button>
              <Link href="/explorar" className="text-link">
                Voltar ao catálogo <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  const totals = dashboard.data?.totals;
  const connect = connectStatus.data;
  const onboardingButtonLabel = !connect?.hasAccount
    ? "Cadastrar dados de recebimento na Stripe"
    : connect.payoutsEnabled
      ? "Abrir configurações na Stripe"
      : "Continuar cadastro na Stripe";
  const connectBusy = startOnboarding.isPending || refreshStatus.isPending;
  const money = (cents: number) =>
    (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  return (
    <div className="site-shell">
      <Header />
      <main className="payments-page">
        <div className="payments-heading">
          <div>
            <span className="section-kicker">Operação financeira</span>
            <h1>Painel financeiro.</h1>
            <p>
              Pedidos só ficam confirmados depois de um webhook Stripe assinado.
            </p>
          </div>
          <Link href="/explorar" className="text-link">
            Ver outro produto <ArrowRight size={16} />
          </Link>
        </div>
        <div className="dashboard-demo-note">
          <ShieldCheck size={15} /> Nenhum dado de cartão é armazenado. A
          operação comercial será liberada com a entrega privada configurada.
        </div>
        <section className="connect-card" aria-labelledby="connect-heading">
          <div className="connect-card-icon">
            <Landmark size={21} />
          </div>
          <div className="connect-card-copy">
            <span className="section-kicker">Recebimentos na Stripe</span>
            <h2 id="connect-heading">
              Cadastre seus dados de recebimento com segurança.
            </h2>
            <p>
              A Stripe coleta e verifica os dados bancários dentro do onboarding
              Express. A Vendedora guarda apenas o identificador da conta e o
              status — nunca a chave Pix ou os dados bancários.
            </p>
            <div className="connect-disclosure">
              <ShieldCheck size={14} /> Os recebimentos serão ativados quando a
              oferta real e a entrega privada estiverem prontas.
            </div>
          </div>
          <div className="connect-card-action">
            <span
              className={`connect-status ${connect?.onboardingStatus || "not_started"}`}
            >
              {connectStatusLabel(connect?.onboardingStatus || "not_started")}
            </span>
            <Button
              className="primary-cta"
              onClick={() => startOnboarding.mutate(undefined)}
              disabled={connectBusy || connectStatus.isLoading}
            >
              {connectBusy ? (
                <>
                  <RefreshCcw size={15} className="spin" /> Atualizando...
                </>
              ) : (
                <>
                  {onboardingButtonLabel} <ArrowRight size={16} />
                </>
              )}
            </Button>
          </div>
          <div className="connect-checks">
            <span className={connect?.detailsSubmitted ? "done" : ""}>
              <CheckCircle2 size={15} /> Dados enviados
            </span>
            <span className={connect?.chargesEnabled ? "done" : ""}>
              <CheckCircle2 size={15} /> Cobranças habilitadas
            </span>
            <span className={connect?.payoutsEnabled ? "done" : ""}>
              <CheckCircle2 size={15} /> Payouts habilitados
            </span>
          </div>
        </section>
        <div className="dashboard-stats">
          <div>
            <span>Pagos confirmados</span>
            <strong>{money(totals?.paid || 0)}</strong>
            <small>{totals?.paidCount || 0} pedidos pagos</small>
          </div>
          <div>
            <span>Aguardando confirmação</span>
            <strong>{money(totals?.pending || 0)}</strong>
            <small>Pix pode permanecer pendente</small>
          </div>
          <div>
            <span>Métodos testados</span>
            <strong>
              {(totals?.pixCount || 0) + (totals?.cardCount || 0)}
            </strong>
            <small>
              {totals?.pixCount || 0} Pix · {totals?.cardCount || 0} cartão
            </small>
          </div>
        </div>
        <section className="payments-card">
          <div className="payments-card-heading">
            <div>
              <CreditCard size={19} />
              <h2>Pedidos da plataforma</h2>
            </div>
            <span>
              {auth.user?.role === "admin"
                ? "Visão da plataforma"
                : "Sua conta"}
            </span>
          </div>
          {dashboard.isLoading ? (
            <div className="payments-empty">Carregando pedidos...</div>
          ) : dashboard.isError ? (
            <div className="payments-empty">
              Não foi possível carregar os pedidos. Recarregue a página.
            </div>
          ) : dashboard.data?.orders.length ? (
            <div className="payment-list">
              {dashboard.data.orders.map(order => (
                <div
                  className="payment-item"
                  key={order.stripeCheckoutSessionId}
                >
                  <div className="payment-item-icon">
                    {order.paymentMethod === "pix" ? (
                      <Sparkles size={18} />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}
                  </div>
                  <div className="payment-item-main">
                    <strong>{order.productTitle}</strong>
                    <span>
                      {order.sellerName} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("pt-BR")} ·{" "}
                      {order.paymentMethod === "unknown"
                        ? "método ainda não identificado"
                        : order.paymentMethod.toUpperCase()}
                    </span>
                  </div>
                  <div className="payment-item-amount">
                    <strong>{money(order.amount)}</strong>
                    <span className={`payment-status ${order.status}`}>
                      {paymentLabel(order.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="payments-empty">
              <CreditCard size={25} />
              <strong>Nenhum pedido registrado ainda.</strong>
              <span>
                Os pedidos aparecerão aqui quando a primeira oferta for
                liberada.
              </span>
              <Link href="/explorar" className="text-link">
                Explorar produtos <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
