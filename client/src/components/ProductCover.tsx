import { cn } from "@/lib/utils";
import type { Product } from "@shared/products";

const COVER_COLORS: Record<Product["category"], string> = {
  Marketing: "bg-cover-marketing text-white",
  Negócios: "bg-cover-negocios text-white",
  Tecnologia: "bg-cover-tecnologia text-foreground",
  Carreira: "bg-cover-carreira text-white",
};

/** Decorativa: título e autor sempre aparecem também em texto ao lado da capa. */
export function ProductCover({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "@container aspect-[4/5]",
        COVER_COLORS[product.category],
        className
      )}
    >
      <div className="flex h-full flex-col justify-between p-[7cqi]">
        <span className="cover-title">{product.title}</span>
        <span className="border-t border-current pt-[3cqi] text-[6cqi] leading-tight">
          {product.sellerName}
        </span>
      </div>
    </div>
  );
}
