import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Check,
  Crown,
  ShieldCheck,
  Upload,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header, SiteFooter } from "@/components/SiteLayout";
import { ProCheckoutButton } from "@/components/CheckoutButton";

export default function Premium() {
  const [annual, setAnnual] = useState(false);
  const price = annual ? "R$ 358,80" : "R$ 39,90";
  const interval = annual ? "annual" : "monthly";
  return (
    <div className="site-shell">
      <Header />
      <main className="premium-page">
        <section className="premium-hero">
          <div>
            <span className="premium-label">
              <Crown size={15} /> Vendedora Pro
            </span>
            <h1>
              Seu conhecimento
              <br />
              <em>merece uma estrutura melhor.</em>
            </h1>
            <p>
              Menos tarefas manuais. Mais clareza para criar, vender e
              acompanhar o que está dando certo.
            </p>
            <div className="premium-hero-actions">
              <a href="#planos" className="premium-primary-link">
                <Button size="lg" className="primary-cta">
                  Conhecer os planos <ArrowRight size={18} />
                </Button>
              </a>
              <span>
                <ShieldCheck size={16} /> Cartão ou Pix
              </span>
            </div>
          </div>
          <div className="premium-hero-card">
            <div className="plan-card-top">
              <span className="plan-badge">PRO</span>
              <Crown size={22} />
            </div>
            <strong>
              Para criadores
              <br />
              que levam a sério.
            </strong>
            <div className="plan-mini-stat">
              <BarChart3 size={16} />
              <span>
                <b>Estrutura Pro</b>
                <small>recursos para organizar sua operação</small>
              </span>
            </div>
          </div>
        </section>
        <section className="pricing-section" id="planos">
          <div className="pricing-heading">
            <div>
              <span className="section-kicker">Escolha seu período</span>
              <h2>
                Comece simples.
                <br />
                <em>Cresça sem travar.</em>
              </h2>
            </div>
            <div className="billing-toggle">
              <span className={!annual ? "selected" : ""}>30 dias</span>
              <button
                onClick={() => setAnnual(!annual)}
                className={annual ? "on" : ""}
                aria-label="Alternar período de acesso"
              >
                <i />
              </button>
              <span className={annual ? "selected" : ""}>365 dias</span>
            </div>
          </div>
          <div className="plans-grid">
            <div className="pricing-card">
              <span className="plan-type">Essencial</span>
              <h3>Para começar a publicar</h3>
              <div className="plan-price">
                <strong>R$ 0</strong>
                <span>/ sempre</span>
              </div>
              <p>
                O básico para transformar uma ideia em seu primeiro produto.
              </p>
              <ul>
                <li>
                  <Check size={16} /> 1 produto publicado
                </li>
                <li>
                  <Check size={16} /> Página de vendas padrão
                </li>
                <li>
                  <Check size={16} /> Acesso ao catálogo
                </li>
                <li>
                  <Check size={16} /> Suporte por e-mail
                </li>
              </ul>
              <Button variant="outline" className="plan-button">
                Plano atual
              </Button>
            </div>
            <div className="pricing-card featured-plan">
              <div className="popular-ribbon">Mais escolhido</div>
              <span className="plan-type">Vendedora Pro</span>
              <h3>Para vender com mais autonomia</h3>
              <div className="plan-price">
                <strong>{price}</strong>
                <span>{annual ? "/ 365 dias" : "/ 30 dias"}</span>
              </div>
              {annual && (
                <p className="annual-total">
                  Pagamento único para 365 dias de acesso.
                </p>
              )}
              <p>
                Pagamento único com cartão ou Pix. O acesso fica ativo durante o
                período escolhido.
              </p>
              <ul>
                <li>
                  <Check size={16} /> Produtos ilimitados
                </li>
                <li>
                  <Check size={16} /> Página personalizada
                </li>
                <li>
                  <Check size={16} /> Analytics e relatórios
                </li>
                <li>
                  <Check size={16} /> Cupons e afiliados
                </li>
                <li>
                  <Check size={16} /> Destaque no catálogo
                </li>
                <li>
                  <Check size={16} /> Suporte prioritário
                </li>
              </ul>
              <ProCheckoutButton
                interval={interval}
                className="plan-button premium-button"
              />
            </div>
          </div>
        </section>
        <section className="premium-benefits">
          <span className="section-kicker">
            Pensado para o seu próximo nível
          </span>
          <h2>
            Ferramentas que fazem
            <br />
            <em>o trabalho aparecer.</em>
          </h2>
          <div className="benefits-grid">
            <div>
              <Upload size={20} />
              <h3>Publique sem limite</h3>
              <p>
                Organize cursos, aulas e materiais em uma vitrine que é sua.
              </p>
            </div>
            <div>
              <BarChart3 size={20} />
              <h3>Veja o que importa</h3>
              <p>Entenda seus acessos, conversões e produtos favoritos.</p>
            </div>
            <div>
              <Users size={20} />
              <h3>Crie sua comunidade</h3>
              <p>
                Construa uma base de alunos e mantenha a conversa por perto.
              </p>
            </div>
            <div>
              <ShieldCheck size={20} />
              <h3>Venda com confiança</h3>
              <p>
                Recursos pensados para dar uma experiência melhor a quem compra.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
