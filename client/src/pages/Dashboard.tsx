import { useAuth } from "@/_core/hooks/useAuth";
import { QueryState } from "@/components/QueryState";
import { RequireAuth } from "@/components/RequireAuth";
import { PageHeading } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { connectStatusLabel } from "@/lib/connectStatus";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";

function InactivePlan() {
  return (
    <>
      <PageHeading title="Seu painel ainda não está ativo">
        O painel faz parte do plano Pro. Se você acabou de pagar, a confirmação
        pode levar alguns minutos.
      </PageHeading>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <Button asChild size="lg">
          <Link href="/premium">Ver o plano Pro</Link>
        </Button>
        <Link href="/pagamentos" className="text-link">
          Conferir meus pagamentos
        </Link>
      </div>
    </>
  );
}

function ActivePanel({ periodEnd }: { periodEnd: Date | null }) {
  const { user } = useAuth();
  const connect = trpc.connect.status.useQuery();
  const firstName = user?.name?.split(" ")[0];

  return (
    <>
      <PageHeading title={firstName ? `Olá, ${firstName}` : "Meu painel"} />
      <dl className="mt-10 divide-y border-y">
        <div className="grid gap-1 py-5 md:grid-cols-[1fr_2fr_9rem] md:gap-6">
          <dt className="font-semibold">Plano Pro</dt>
          <dd>
            {periodEnd
              ? `Ativo até ${periodEnd.toLocaleDateString("pt-BR")}`
              : "Ativo"}
          </dd>
          <dd>
            <Link href="/pagamentos" className="text-link">
              Ver pagamentos
            </Link>
          </dd>
        </div>
        <div className="grid gap-1 py-5 md:grid-cols-[1fr_2fr_9rem] md:gap-6">
          <dt className="font-semibold">Recebimentos</dt>
          <dd>
            <QueryState query={connect}>
              {status => connectStatusLabel(status.onboardingStatus)}
            </QueryState>
          </dd>
          <dd>
            <Link href="/financeiro" className="text-link">
              Abrir financeiro
            </Link>
          </dd>
        </div>
        <div className="grid gap-1 py-5 md:grid-cols-[1fr_2fr_9rem] md:gap-6">
          <dt className="font-semibold">Produtos</dt>
          <dd>Nenhum publicado. A publicação ainda não abriu.</dd>
        </div>
      </dl>
    </>
  );
}

function DashboardContent() {
  const entitlement = trpc.payments.entitlement.useQuery();
  return (
    <QueryState query={entitlement}>
      {data =>
        data.isActive ? (
          <ActivePanel periodEnd={data.currentPeriodEnd} />
        ) : (
          <InactivePlan />
        )
      }
    </QueryState>
  );
}

export default function Dashboard() {
  return (
    <RequireAuth
      title="Meu painel"
      reason="Entre para ver seu plano, seus recebimentos e seus produtos."
    >
      <DashboardContent />
    </RequireAuth>
  );
}
