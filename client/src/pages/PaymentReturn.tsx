import { PageHeading, SiteLayout } from "@/components/SiteLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const PENDING_NOTE =
  "A confirmação vem da Stripe e pode levar alguns minutos. No Pix, ela chega depois que você paga o código.";

function messageFor(params: URLSearchParams) {
  const status = params.get("status");
  if (status === "cancelled") {
    return {
      title: "Pagamento cancelado",
      body: "Nada foi cobrado. Você pode tentar de novo quando quiser.",
      link:
        params.get("kind") === "product"
          ? { href: "/explorar", label: "Voltar ao catálogo" }
          : { href: "/premium", label: "Voltar ao plano Pro" },
    };
  }
  if (status === "product-return") {
    return {
      title: "Estamos confirmando seu pedido",
      body: PENDING_NOTE,
      link: { href: "/financeiro", label: "Ver meus pedidos" },
    };
  }
  return {
    title: "Estamos confirmando seu pagamento",
    body: PENDING_NOTE,
    link: { href: "/painel", label: "Ir para o painel" },
  };
}

export default function PaymentReturn() {
  const { title, body, link } = messageFor(
    new URLSearchParams(window.location.search)
  );
  return (
    <SiteLayout title={title}>
      <PageHeading title={title}>{body}</PageHeading>
      <Button asChild size="lg" className="mt-8">
        <Link href={link.href}>{link.label}</Link>
      </Button>
    </SiteLayout>
  );
}
