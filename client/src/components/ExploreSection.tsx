import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Compass,
  GraduationCap,
  LayoutGrid,
  Search,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { PRODUCTS } from "@shared/products";

const categories = [
  { label: "Todos", icon: LayoutGrid },
  { label: "Marketing", icon: Sparkles },
  { label: "Negócios", icon: Compass },
  { label: "Tecnologia", icon: WandSparkles },
  { label: "Carreira", icon: GraduationCap },
];

export function ExploreSection() {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      PRODUCTS.filter(product => {
        const matchesCategory =
          activeCategory === "Todos" || product.category === activeCategory;
        const matchesQuery =
          !query ||
          `${product.title} ${product.sellerName} ${product.category}`
            .toLowerCase()
            .includes(query.toLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [activeCategory, query]
  );

  return (
    <section className="explore-section" id="explorar">
      <div className="section-heading">
        <div>
          <span className="section-kicker">Feito para a vida real</span>
          <h2>
            Aprenda algo que muda
            <br />
            <em>sua próxima semana.</em>
          </h2>
        </div>
        <Link href="/explorar" className="text-link">
          Ver catálogo completo <ArrowRight size={17} />
        </Link>
      </div>
      <div className="explore-toolbar">
        <div className="category-tabs">
          {categories.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={activeCategory === label ? "active" : ""}
              onClick={() => setActiveCategory(label)}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        <label className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Buscar uma habilidade..."
            aria-label="Buscar produtos"
          />
        </label>
      </div>
      <div className="catalog-disclosure">
        <Sparkles size={15} />
        <span>
          <strong>Lançamento em preparação.</strong> A compra será liberada
          junto com a área privada e a entrega real dos cursos.
        </span>
      </div>
      <div className="product-grid">
        {filtered.map(product => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search size={28} />
          <p>Nenhum produto encontrado ainda.</p>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setActiveCategory("Todos");
            }}
          >
            Limpar busca
          </Button>
        </div>
      )}
    </section>
  );
}
