import { Link } from "wouter";
import { ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header, SiteFooter } from "@/components/SiteLayout";

export default function About() {
  return (
    <div className="site-shell">
      <Header />
      <main className="about-page">
        <div className="about-stamp">
          <Star size={22} fill="currentColor" />
          <span>
            VENDEDORA
            <br />
            DESDE 2026
          </span>
        </div>
        <div className="about-copy">
          <span className="section-kicker">Por que existimos</span>
          <h1>
            Ideias boas
            <br />
            <em>merecem circular.</em>
          </h1>
          <p>
            A Vendedora nasceu para tornar mais simples transformar experiência
            em produto — e encontrar conhecimento útil sem perder tempo em
            promessas vazias. Estamos construindo a primeira versão com
            transparência, ouvindo criadores e compradores desde o início.
          </p>
          <Link href="/explorar">
            <Button size="lg" className="primary-cta">
              Explorar a plataforma <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
