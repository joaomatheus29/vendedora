import { ProductCover } from "@/components/ProductCover";
import { SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@shared/money";
import { PRODUCTS } from "@shared/products";
import { Link } from "wouter";

export default function Home() {
  return (
    <SiteLayout title="Cursos curtos e materiais de trabalho">
      <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:items-end md:gap-12">
        <h1 className="text-4xl md:text-5xl">
          Cursos curtos e materiais prontos para usar no trabalho.
        </h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          A Vendedora ainda não abriu para compras. Os cursos abaixo são
          exemplos do que vai estar no catálogo.
        </p>
      </div>

      <section aria-label="Cursos de exemplo" className="mt-10 md:mt-14">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
          {PRODUCTS.map(product => (
            <li key={product.slug}>
              <Link href={`/produto/${product.slug}`} className="group block">
                <ProductCover product={product} />
                <h2 className="mt-3 text-base group-hover:text-primary">
                  {product.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {product.format}, {formatMoney(product.amount)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/explorar" className="text-link mt-8 inline-block">
          Ver o catálogo por categoria
        </Link>
      </section>

      <section className="mt-20 grid gap-8 border-t pt-12 md:grid-cols-[2fr_3fr] md:gap-12">
        <h2 className="text-2xl md:text-3xl">
          Você ensina alguma coisa? Venda por aqui.
        </h2>
        <div className="max-w-xl leading-relaxed">
          <p>
            Estamos montando a primeira turma de criadores. Vale curso gravado,
            aula ao vivo, ebook, planilha ou modelo de documento.
          </p>
          <p className="mt-4">
            Deixe nome, e-mail e o tipo de material. Avisamos quando a
            publicação abrir. O cadastro é gratuito.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/vender">Entrar na lista de criadores</Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
