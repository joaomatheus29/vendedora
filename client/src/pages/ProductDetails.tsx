import { ProductCheckoutButton } from "@/components/CheckoutButton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ProductCover } from "@/components/ProductCover";
import { SiteLayout } from "@/components/SiteLayout";
import { trpc } from "@/lib/trpc";
import { formatMoney } from "@shared/money";
import { findProduct } from "@shared/products";
import { Link, useParams } from "wouter";
import NotFound from "./NotFound";

export default function ProductDetails() {
  const { slug } = useParams();
  const product = findProduct(slug);
  const checkoutAvailable = trpc.marketplace.checkoutAvailable.useQuery();

  if (!product) return <NotFound />;
  return (
    <SiteLayout title={product.title}>
      <Link href="/explorar" className="text-link">
        Voltar ao catálogo
      </Link>

      <article className="mt-8 grid gap-8 md:grid-cols-[2fr_3fr] md:gap-14">
        <ProductCover
          product={product}
          className="w-full max-w-60 self-start md:max-w-none"
        />
        <div className="max-w-xl">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl md:text-4xl">{product.title}</h1>
            <FavoriteButton slug={product.slug} title={product.title} />
          </div>
          <p className="mt-2 text-muted-foreground">
            {product.sellerName}. {product.category}, {product.format}.
          </p>
          <p className="mt-6 text-lg leading-relaxed">{product.description}</p>

          <h2 className="mt-8 text-lg">O que vem no curso</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            {product.includes.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="mt-10 border-t pt-6">
            <p className="text-2xl font-bold tabular-nums">
              {formatMoney(product.amount)}
            </p>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              Este curso é um exemplo e ainda não está à venda.
              {checkoutAvailable.data &&
                " O pagamento está em modo de teste: nada é cobrado e nenhum material é entregue."}
            </p>
            {checkoutAvailable.data && (
              <div className="mt-6">
                <ProductCheckoutButton slug={product.slug} />
              </div>
            )}
          </div>
        </div>
      </article>
    </SiteLayout>
  );
}
