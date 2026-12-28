import { Search } from "lucide-react";
import { Header, SiteFooter } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Link } from "wouter";

// A hospedagem responde este caminho com HTTP 404 e ainda serve o app.
const NOT_FOUND_PATH = "/404";

/** O redirecionamento não tem volta: renderizar só quando for certo que a página não existe. */
export default function NotFound() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    // Navegação completa: a troca de rota no cliente não gera requisição nem status 404.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }
    return () => robots.remove();
  }, []);

  return (
    <div className="site-shell">
      <Header />
      <main className="access-page">
        <div className="access-card">
          <div className="access-lock">
            <Search size={24} />
          </div>
          <span className="section-kicker">Erro 404</span>
          <h1>Página não encontrada.</h1>
          <p>O endereço pode ter mudado ou não existir mais.</p>
          <div className="access-actions">
            <Button asChild className="primary-cta">
              <Link href="/">Voltar ao início</Link>
            </Button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
