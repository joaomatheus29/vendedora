import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Play,
  Sparkles,
  Star,
  WandSparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExploreSection } from "@/components/ExploreSection";
import { Header, SiteFooter } from "@/components/SiteLayout";

export default function Home() {
  return (
    <div className="site-shell">
      <Header />
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span className="sparkle-dot">
                <Sparkles size={13} />
              </span>{" "}
              Conhecimento feito por pessoas, para pessoas
            </div>
            <h1>
              O próximo passo
              <br />
              <span>começa aqui.</span>
            </h1>
            <p className="hero-lede">
              Cursos, aulas e materiais práticos para você aprender no seu ritmo
              — e criadores independentes para ensinar o que sabem.
            </p>
            <div className="hero-actions">
              <Link href="/explorar">
                <Button size="lg" className="primary-cta">
                  Explorar produtos <ArrowRight size={18} />
                </Button>
              </Link>
              <a href="#como-funciona" className="play-link">
                <span>
                  <Play size={14} fill="currentColor" />
                </span>{" "}
                Veja como funciona
              </a>
            </div>
            <div className="hero-proof">
              <span className="demo-proof-icon">
                <Sparkles size={16} />
              </span>
              <p>
                <strong>Catálogo em construção</strong>
                <br />
                Uma primeira seleção demonstrativa para validar a experiência.
              </p>
            </div>
          </div>
          <div
            className="hero-visual"
            aria-label="Destaques demonstrativos da Vendedora"
          >
            <div className="visual-note note-top">
              <span className="note-icon coral-icon">
                <Check size={15} />
              </span>
              <div>
                <strong>Aprenda fazendo</strong>
                <small>Conteúdo que cabe na rotina</small>
              </div>
            </div>
            <div className="hero-ticket">
              <div className="ticket-head">
                <span className="ticket-badge">
                  <Sparkles size={14} /> amostra
                </span>
                <span>01 / 04</span>
              </div>
              <div className="ticket-illustration">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="ticket-sun">
                  <WandSparkles size={44} strokeWidth={1.3} />
                </div>
              </div>
              <div className="ticket-content">
                <span className="tiny-label">MINI-CURSO · EXEMPLO</span>
                <h3>
                  Conteúdo que
                  <br />
                  <em>vende.</em>
                </h3>
                <p>Da ideia ao primeiro cliente, sem complicar.</p>
                <div className="ticket-footer">
                  <span>Marina Campos</span>
                  <strong>R$ 49</strong>
                </div>
              </div>
            </div>
            <div className="visual-note note-bottom">
              <Clock3 size={18} />
              <span>
                Aulas curtas.
                <br />
                <strong>Resultado rápido.</strong>
              </span>
            </div>
            <div className="visual-star">
              <Star size={22} fill="currentColor" />
            </div>
          </div>
        </section>

        <ExploreSection />

        <section className="how-section" id="como-funciona">
          <div className="how-intro">
            <span className="section-kicker">Dois lados, uma ideia</span>
            <h2>
              Conhecimento
              <br />
              <em>em movimento.</em>
            </h2>
            <p>
              A Vendedora aproxima quem tem algo valioso para ensinar de quem
              está pronto para aprender.
            </p>
          </div>
          <div className="how-cards">
            <div className="how-card buyer-card">
              <span className="number">01</span>
              <BookOpen size={25} />
              <h3>Para quem aprende</h3>
              <p>
                Encontre conteúdo direto ao ponto, criado por quem vive o que
                ensina. A compra de produtos será habilitada na próxima fase.
              </p>
              <a href="#explorar">
                Encontrar algo para mim <ArrowRight size={16} />
              </a>
            </div>
            <div className="how-card creator-card">
              <span className="number">02</span>
              <Users size={25} />
              <h3>Para quem ensina</h3>
              <p>
                Transforme sua experiência em um produto digital. Entre na lista
                de criadores e acompanhe a abertura da plataforma.
              </p>
              <Link href="/vender">
                Quero publicar <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="creator-banner">
          <div>
            <span className="section-kicker light-kicker">
              Seu conhecimento tem valor
            </span>
            <h2>
              Publique o que você sabe.
              <br />
              <em>A gente ajuda a encontrar quem precisa.</em>
            </h2>
          </div>
          <Link href="/vender">
            <Button size="lg" className="light-cta">
              Começar a vender <ArrowRight size={18} />
            </Button>
          </Link>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
