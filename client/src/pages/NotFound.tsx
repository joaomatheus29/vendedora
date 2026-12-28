import { PageHeading, SiteLayout } from "@/components/SiteLayout";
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
    <SiteLayout title="Página não encontrada">
      <PageHeading title="Página não encontrada">
        O endereço pode ter mudado ou não existir mais.
      </PageHeading>
      <Button asChild size="lg" className="mt-8">
        <Link href="/">Ir para o início</Link>
      </Button>
    </SiteLayout>
  );
}
