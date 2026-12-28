import { FavoriteButton } from "@/components/FavoriteButton";
import { ProductCover } from "@/components/ProductCover";
import { PageHeading, SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMoney } from "@shared/money";
import { CATEGORIES, PRODUCTS, type Product } from "@shared/products";
import { useState } from "react";
import { Link } from "wouter";

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

function matches(product: Product, category: string | null, query: string) {
  const text = normalize(
    `${product.title} ${product.sellerName} ${product.category} ${product.description}`
  );
  return (
    (!category || product.category === category) &&
    text.includes(normalize(query.trim()))
  );
}

function ProductRow({ product }: { product: Product }) {
  return (
    <li className="flex items-start gap-4 py-6 md:gap-6">
      <ProductCover product={product} className="w-20 shrink-0 md:w-28" />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg md:text-xl">
          <Link
            href={`/produto/${product.slug}`}
            className="hover:text-primary"
          >
            {product.title}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {product.sellerName}. {product.category}, {product.format}.
        </p>
        <p className="mt-3 hidden max-w-xl leading-relaxed md:block">
          {product.description}
        </p>
        <p className="mt-3 font-semibold tabular-nums">
          {formatMoney(product.amount)}
        </p>
      </div>
      <FavoriteButton slug={product.slug} title={product.title} />
    </li>
  );
}

export default function Explore() {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const results = PRODUCTS.filter(product => matches(product, category, query));

  return (
    <SiteLayout title="Catálogo">
      <PageHeading title="Catálogo">
        Cursos de exemplo, com preço e conteúdo ilustrativos. As compras ainda
        não abriram.
      </PageHeading>

      <div className="mt-10 flex flex-col gap-5 border-b pb-5 md:flex-row md:items-center md:justify-between">
        <div
          role="group"
          aria-label="Filtrar por categoria"
          className="flex flex-wrap gap-x-6 gap-y-1"
        >
          {[null, ...CATEGORIES].map(option => (
            <button
              key={option ?? "todas"}
              type="button"
              aria-pressed={category === option}
              onClick={() => setCategory(option)}
              className={cn(
                "py-2",
                category === option
                  ? "font-semibold underline decoration-primary decoration-2 underline-offset-8"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option ?? "Todas"}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Buscar por título ou autor"
          aria-label="Buscar no catálogo"
          className="field md:w-72"
        />
      </div>

      <p role="status" className="sr-only">
        {results.length} resultados
      </p>
      {results.length > 0 ? (
        <ul className="divide-y">
          {results.map(product => (
            <ProductRow key={product.slug} product={product} />
          ))}
        </ul>
      ) : (
        <div className="py-12">
          <p>Nenhum curso encontrado com esses filtros.</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setCategory(null);
              setQuery("");
            }}
          >
            Limpar filtros
          </Button>
        </div>
      )}
    </SiteLayout>
  );
}
