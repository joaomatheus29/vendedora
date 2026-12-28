import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import type { ReactNode } from "react";
import { PageHeading, SiteLayout } from "./SiteLayout";

type Props = { title: string; reason: string; children: ReactNode };

/** Os filhos só montam com a sessão confirmada, então podem consultar rotas protegidas direto. */
export function RequireAuth({ title, reason, children }: Props) {
  const { isAuthenticated, loading } = useAuth();

  if (isAuthenticated) return <SiteLayout title={title}>{children}</SiteLayout>;
  return (
    <SiteLayout title={title}>
      {loading ? (
        <p role="status" className="text-muted-foreground">
          Carregando…
        </p>
      ) : (
        <>
          <PageHeading title={title}>{reason}</PageHeading>
          <Button size="lg" className="mt-8" onClick={() => startLogin()}>
            Entrar
          </Button>
        </>
      )}
    </SiteLayout>
  );
}
