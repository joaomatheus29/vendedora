import { Link } from "wouter";
import { ArrowRight, CheckCircle2, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { AccessState } from "@/components/AccessState";
import { Header } from "@/components/SiteLayout";
import { paymentLabel } from "@/lib/paymentLabel";

export default function Payments() {
  const auth = useAuth();
  const history = trpc.payments.history.useQuery(undefined, {
    enabled: auth.isAuthenticated,
  });
  if (auth.loading)
    return (
      <AccessState
        title="Abrindo seus pagamentos."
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
            <span className="section-kicker">Histórico protegido</span>
            <h1>Entre para ver suas cobranças.</h1>
            <p>
              O histórico de pagamentos fica associado à sua conta Vendedora.
            </p>
            <div className="access-actions">
              <Button className="primary-cta" onClick={() => startLogin()}>
                Entrar na Vendedora <ArrowRight size={17} />
              </Button>
              <Link href="/premium" className="text-link">
                Conhecer o Pro <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  return (
    <div className="site-shell">
      <Header />
      <main className="payments-page">
        <div className="payments-heading">
          <div>
            <span className="section-kicker">Conta Vendedora</span>
            <h1>Histórico de pagamentos.</h1>
            <p>Veja o status das assinaturas e cobranças da Vendedora Pro.</p>
          </div>
          <Link href="/painel" className="text-link">
            Voltar ao painel <ArrowRight size={16} />
          </Link>
        </div>
        <section className="payments-card">
          <div className="payments-card-heading">
            <div>
              <CreditCard size={19} />
              <h2>Suas cobranças</h2>
            </div>
            <span>Até 25 registros</span>
          </div>
          {history.isLoading ? (
            <div className="payments-empty">Carregando seu histórico...</div>
          ) : history.isError ? (
            <div className="payments-empty">
              Não foi possível carregar seu histórico. Recarregue a página.
            </div>
          ) : history.data?.length ? (
            <div className="payment-list">
              {history.data.map(payment => (
                <div
                  className="payment-item"
                  key={payment.stripeCheckoutSessionId}
                >
                  <div className="payment-item-icon">
                    <CheckCircle2 size={18} />
                  </div>
                  <div className="payment-item-main">
                    <strong>{payment.itemName}</strong>
                    <span>
                      {new Date(payment.createdAt).toLocaleDateString("pt-BR")}{" "}
                      · {payment.currency.toUpperCase()}
                    </span>
                  </div>
                  <div className="payment-item-amount">
                    <strong>
                      {(payment.amount / 100).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: payment.currency.toUpperCase(),
                      })}
                    </strong>
                    <span className={`payment-status ${payment.status}`}>
                      {paymentLabel(payment.status)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="payments-empty">
              <CreditCard size={25} />
              <strong>Nenhum pagamento encontrado.</strong>
              <span>
                Quando você iniciar uma assinatura, a confirmação aparecerá
                aqui.
              </span>
              <Link href="/premium" className="text-link">
                Conhecer a Vendedora Pro <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
