import { Link } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  Crown,
  FileText,
  LockKeyhole,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { AccessState } from "@/components/AccessState";
import { Header } from "@/components/SiteLayout";
import { ProCheckoutButton } from "@/components/CheckoutButton";

export default function Dashboard() {
  const auth = useAuth();
  const entitlement = trpc.payments.entitlement.useQuery(undefined, {
    enabled: auth.isAuthenticated,
  });
  if (auth.loading)
    return (
      <AccessState
        title="Preparando seu painel."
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
              <LockKeyhole size={24} />
            </div>
            <span className="section-kicker">Área protegida</span>
            <h1>Seu painel fica aqui.</h1>
            <p>
              Entre na sua conta para acessar métricas, produtos e recursos
              exclusivos da Vendedora Pro.
            </p>
            <div className="access-actions">
              <Button className="primary-cta" onClick={() => startLogin()}>
                Entrar na Vendedora <ArrowRight size={17} />
              </Button>
              <Link href="/premium" className="text-link">
                Conhecer o Premium <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  if (entitlement.isLoading)
    return (
      <AccessState
        title="Confirmando seu plano."
        copy="Estamos verificando o entitlement salvo da sua assinatura."
      />
    );
  if (entitlement.isError)
    return (
      <AccessState
        title="Não conseguimos confirmar seu plano."
        copy="Sua assinatura não foi alterada. Recarregue a página em instantes."
      />
    );
  if (!entitlement.data?.isActive)
    return (
      <div className="site-shell">
        <Header />
        <main className="access-page">
          <div className="access-card">
            <div className="access-lock">
              <Crown size={24} />
            </div>
            <span className="section-kicker">Vendedora Pro</span>
            <h1>Ative seu painel de criador.</h1>
            <p>
              O painel é liberado depois que a Stripe confirma sua assinatura.
              Você pode voltar para o checkout a qualquer momento.
            </p>
            <div className="access-actions">
              <ProCheckoutButton interval="monthly" className="primary-cta" />
              <Link href="/pagamentos" className="text-link">
                Ver histórico <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  return (
    <div className="site-shell">
      <Header />
      <main className="dashboard-page">
        <div className="dashboard-top">
          <div>
            <span className="section-kicker">Área do criador</span>
            <h1>Bom dia, {auth.user?.name?.split(" ")[0] || "criador"}.</h1>
            <p>Seu próximo produto já pode começar aqui.</p>
          </div>
          <span className="dashboard-plan">
            <Crown size={15} /> Vendedora Pro
          </span>
        </div>
        <div className="dashboard-stats">
          <div>
            <span>Receita este mês</span>
            <strong>R$ 2.840</strong>
            <small className="positive">↑ 18,4% vs. mês passado</small>
          </div>
          <div>
            <span>Alunos ativos</span>
            <strong>318</strong>
            <small>+42 neste mês</small>
          </div>
          <div>
            <span>Visualizações</span>
            <strong>4.921</strong>
            <small>Conversão de 6,4%</small>
          </div>
        </div>
        <div className="dashboard-demo-note">
          <Sparkles size={15} /> Métricas de demonstração — dados reais entram
          quando seus produtos forem publicados.
        </div>
        <div className="dashboard-grid">
          <section className="dashboard-panel">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">Seus produtos</span>
                <h2>O que está no ar</h2>
              </div>
              <Button className="small-action">
                <Upload size={15} /> Novo produto
              </Button>
            </div>
            <div className="product-row">
              <div className="row-art coral">
                <Video size={20} />
              </div>
              <div>
                <strong>Conteúdo que vende</strong>
                <span>Mini-curso · Exemplo</span>
              </div>
              <b>R$ 1.764</b>
              <ArrowUpRight size={17} />
            </div>
            <div className="product-row">
              <div className="row-art blue">
                <FileText size={20} />
              </div>
              <div>
                <strong>Kit de propostas freelance</strong>
                <span>Template · Exemplo</span>
              </div>
              <b>R$ 1.076</b>
              <ArrowUpRight size={17} />
            </div>
            <Link href="/financeiro" className="full-panel-link">
              Abrir painel financeiro <ArrowRight size={15} />
            </Link>
          </section>
          <section className="dashboard-panel next-panel">
            <span className="next-icon">
              <Sparkles size={19} />
            </span>
            <span className="section-kicker">Próximo passo</span>
            <h2>Crie seu primeiro cupom</h2>
            <p>
              Ofertas pontuais ajudam você a transformar interesse em decisão.
            </p>
            <Button className="small-action">
              Criar cupom <ArrowRight size={15} />
            </Button>
            <div className="progress-line">
              <span />
            </div>
            <small>1 de 4 recursos Pro explorados</small>
          </section>
        </div>
      </main>
    </div>
  );
}
