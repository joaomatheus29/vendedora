import { PageHeading, SiteLayout } from "@/components/SiteLayout";
import { Link } from "wouter";

export default function About() {
  return (
    <SiteLayout title="Sobre">
      <PageHeading title="Sobre a Vendedora" />
      <div className="mt-8 max-w-2xl space-y-5 text-lg leading-relaxed">
        <p>
          A Vendedora é uma loja brasileira de cursos curtos e materiais
          digitais, feitos por criadores independentes.
        </p>
        <p>
          O projeto começou em 2026 e está em fase de preparação. O catálogo
          atual é uma amostra. As compras abrem quando houver cursos reais e uma
          área para o aluno assistir às aulas.
        </p>
        <p>
          Quer publicar algo?{" "}
          <Link href="/vender" className="text-link">
            Entre na lista de criadores
          </Link>
          .
        </p>
      </div>
    </SiteLayout>
  );
}
