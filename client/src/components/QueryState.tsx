import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

type Props<T> = {
  query: { data: T | undefined; isError: boolean; refetch: () => unknown };
  children: (data: T) => ReactNode;
};

/** Mostra carregamento e erro de uma consulta. Sem isto, uma falha apareceria como lista vazia. */
export function QueryState<T>({ query, children }: Props<T>) {
  if (query.data !== undefined) return children(query.data);
  if (!query.isError)
    return (
      <p role="status" className="py-6 text-muted-foreground">
        Carregando…
      </p>
    );
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 py-6">
      <p>Não foi possível carregar estes dados.</p>
      <Button variant="outline" onClick={() => query.refetch()}>
        Tentar de novo
      </Button>
    </div>
  );
}
