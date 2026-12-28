import { PageHeading, SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import type { FormEvent } from "react";

const MATERIAL_TYPES = [
  "Curso ou minicurso",
  "Aulas ao vivo",
  "Ebook ou material",
  "Templates e ferramentas",
];

function LeadForm() {
  const lead = trpc.creatorLeads.create.useMutation();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "");
    lead.mutate({
      name: field("name"),
      email: field("email"),
      category: field("category"),
      website: field("website"),
    });
  };

  if (lead.isSuccess) {
    return (
      <div role="status">
        <h2 className="text-xl">Cadastro recebido</h2>
        <p className="mt-3 leading-relaxed">
          Vamos avisar por e-mail quando a publicação abrir.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => lead.reset()}>
          Cadastrar outra pessoa
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="relative space-y-5">
      <label className="block">
        <span className="mb-1.5 block font-semibold">Nome</span>
        <input
          name="name"
          required
          minLength={2}
          maxLength={160}
          autoComplete="name"
          className="field"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-semibold">E-mail</span>
        <input
          name="email"
          type="email"
          required
          maxLength={320}
          autoComplete="email"
          className="field"
        />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-semibold">
          O que você quer vender
        </span>
        <select name="category" required defaultValue="" className="field">
          <option value="" disabled>
            Escolha uma opção
          </option>
          {MATERIAL_TYPES.map(type => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>
      {/* Armadilha para robôs, fora da tela e da ordem de foco. */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px]"
      />
      {lead.isError && (
        <p role="alert" className="text-destructive">
          {lead.error.data?.code === "TOO_MANY_REQUESTS"
            ? lead.error.message
            : "Não foi possível salvar o cadastro. Confira os dados e tente de novo."}
        </p>
      )}
      <Button type="submit" size="lg" disabled={lead.isPending}>
        {lead.isPending ? "Enviando…" : "Entrar na lista"}
      </Button>
    </form>
  );
}

export default function Sell() {
  return (
    <SiteLayout title="Quero vender">
      <div className="grid gap-12 md:grid-cols-[3fr_2fr] md:gap-20">
        <div>
          <PageHeading title="Venda seu curso ou material na Vendedora">
            A publicação ainda não abriu. Quem está na lista fica sabendo
            primeiro.
          </PageHeading>
          <dl className="mt-10 max-w-xl space-y-6 leading-relaxed">
            <div>
              <dt className="font-semibold">O que dá para vender</dt>
              <dd className="mt-1">
                Curso gravado, aula ao vivo, ebook, planilha, modelo de
                documento.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Como você vai receber</dt>
              <dd className="mt-1">
                Pela Stripe. Seus dados bancários ficam com ela e não passam
                pela Vendedora.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">O que fazemos com o seu contato</dt>
              <dd className="mt-1">
                Usamos para avisar sobre a abertura para criadores.
              </dd>
            </div>
          </dl>
        </div>
        <LeadForm />
      </div>
    </SiteLayout>
  );
}
