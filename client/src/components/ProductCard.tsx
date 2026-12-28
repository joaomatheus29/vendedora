import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import { PRODUCT_DESIGN } from "@/lib/productDesign";
import { formatMoney } from "@shared/money";
import type { CatalogProduct } from "@shared/products";

function useFavorite(slug: string) {
  const storageKey = `vendedora:favorite:${slug}`;
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(window.localStorage.getItem(storageKey) === "true");
  }, [storageKey]);

  const toggle = () => {
    setSaved(current => {
      const next = !current;
      window.localStorage.setItem(storageKey, String(next));
      return next;
    });
  };

  return { saved, toggle };
}

export function ProductCard({ product }: { product: CatalogProduct }) {
  const { icon: Icon, color, badge } = PRODUCT_DESIGN[product.slug];
  const { saved, toggle } = useFavorite(product.slug);

  return (
    <article className="product-card group">
      <Link href={`/produto/${product.slug}`} className="product-card-link">
        <div className={`product-art ${color}`}>
          <span className="format-pill">
            <Icon size={14} /> Mini-curso
          </span>
          <div className="art-icon">
            <Icon size={42} strokeWidth={1.5} />
          </div>
        </div>
        <div className="product-body">
          <div className="eyebrow-row">
            <span>{product.category}</span>
            {badge && <b>{badge}</b>}
          </div>
          <h3>{product.title}</h3>
          <p className="creator">{`por ${product.sellerName}`}</p>
          <div className="product-meta">
            <span>
              <Sparkles size={13} /> Oferta em preparação
            </span>
            <span>Compra protegida</span>
          </div>
          <div className="price-row">
            <strong>{formatMoney(product.amount)}</strong>
            <span className="card-action">
              Ver produto <ArrowRight size={15} />
            </span>
          </div>
        </div>
      </Link>
      <button
        className={`save-button ${saved ? "saved" : ""}`}
        aria-label={`${saved ? "Remover dos salvos" : "Salvar"} ${product.title}`}
        aria-pressed={saved}
        onClick={toggle}
      >
        <Heart size={16} fill={saved ? "currentColor" : "none"} />
      </button>
    </article>
  );
}
