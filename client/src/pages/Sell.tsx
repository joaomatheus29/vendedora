import { useState } from "react";
import { ArrowRight, Check, WandSparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Header, SiteFooter } from "@/components/SiteLayout";

export default function Sell() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "",
    website: "",
  });
  const leadMutation = trpc.creatorLeads.create.useMutation({
    onSuccess: () => setSubmitted(true),
    onError: error =>
      toast.error(
        error.message ||
          "Não foi possível registrar seu interesse. Tente novamente."
      ),
  });

  const updateField = (field: keyof typeof form, value: string) =>
    setForm(current => ({ ...current, [field]: value }));
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    leadMutation.mutate(form);
  };

  return (
    <div className="site-shell">
      <Header />
      <main className="sell-page">
        <div className="sell-copy">
          <span className="section-kicker">Para criadores</span>
          <h1>
            O que você sabe
            <br />
            <em>pode ir mais longe.</em>
          </h1>
          <p>
            Na Vendedora, você publica seu curso, aula ou material e encontra
            pessoas que realmente querem aprender com você. Estamos formando a
            primeira turma de criadores.
          </p>
          <div className="sell-points">
            <span>
              <Check size={16} /> Publique no seu ritmo
            </span>
            <span>
              <Check size={16} /> Alcance novos alunos
            </span>
            <span>
              <Check size={16} /> Cresça com seu conhecimento
            </span>
          </div>
        </div>
        <div className="interest-card">
          <span className="interest-icon">
            <WandSparkles size={22} />
          </span>
          <h2>Seja um dos primeiros.</h2>
          <p>
            Deixe seu contato. O cadastro será salvo para avisarmos quando a
            primeira turma de criadores abrir.
          </p>
          {submitted ? (
            <div className="success-state">
              <Check size={24} />
              <strong>Interesse registrado.</strong>
              <span>
                Seu contato foi salvo. Vamos avisar quando a primeira turma de
                criadores abrir.
              </span>
              <button
                className="text-button"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: "", email: "", category: "", website: "" });
                }}
              >
                Enviar outro interesse
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <input
                required
                type="text"
                value={form.name}
                onChange={event => updateField("name", event.target.value)}
                placeholder="Seu nome"
                aria-label="Seu nome"
              />
              <input
                required
                type="email"
                value={form.email}
                onChange={event => updateField("email", event.target.value)}
                placeholder="Seu melhor e-mail"
                aria-label="Seu melhor e-mail"
              />
              <select
                value={form.category}
                onChange={event => updateField("category", event.target.value)}
                required
                aria-label="O que você quer vender"
              >
                <option value="" disabled>
                  O que você quer vender?
                </option>
                <option>Curso ou minicurso</option>
                <option>Aulas ao vivo</option>
                <option>Ebook ou material</option>
                <option>Templates e ferramentas</option>
              </select>
              <input
                className="honeypot"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={event => updateField("website", event.target.value)}
                aria-hidden="true"
              />
              <Button
                type="submit"
                className="full-button"
                disabled={leadMutation.isPending}
              >
                {leadMutation.isPending ? (
                  "Salvando seu interesse..."
                ) : (
                  <>
                    Quero vender na Vendedora <ArrowRight size={17} />
                  </>
                )}
              </Button>
              <small>
                Sem spam. Só novidades importantes sobre o lançamento.
              </small>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
