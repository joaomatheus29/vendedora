import { ExploreSection } from "@/components/ExploreSection";
import { Header, SiteFooter } from "@/components/SiteLayout";

export default function Explore() {
  return (
    <div className="site-shell">
      <Header />
      <main className="inner-page">
        <div className="page-heading">
          <span className="section-kicker">Catálogo aberto</span>
          <h1>
            Encontre seu
            <br />
            <em>próximo avanço.</em>
          </h1>
          <p>
            Produtos digitais práticos para aprender uma habilidade, resolver um
            problema ou começar algo novo. A primeira oferta está sendo
            preparada para o lançamento.
          </p>
        </div>
        <ExploreSection />
      </main>
      <SiteFooter />
    </div>
  );
}
