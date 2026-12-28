import { ArrowRight, CreditCard } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import type { ProBillingInterval, ProductSlug } from "@shared/products";
import type { ReactNode } from "react";
import { toast } from "sonner";

const redirectToCheckout = {
  onSuccess: ({ url }: { url: string }) => window.location.assign(url),
  onError: (error: { message: string }) => {
    toast.error(error.message);
  },
};

type CheckoutButtonProps = {
  className: string;
  pending: boolean;
  onCheckout: () => void;
  children: ReactNode;
};

function CheckoutButton({
  className,
  pending,
  onCheckout,
  children,
}: CheckoutButtonProps) {
  const { isAuthenticated, loading } = useAuth();
  return (
    <Button
      className={className}
      disabled={loading || pending}
      onClick={() => (isAuthenticated ? onCheckout() : startLogin())}
    >
      {pending ? "Preparando checkout..." : children}
    </Button>
  );
}

export function ProCheckoutButton({
  interval,
  className = "",
}: {
  interval: ProBillingInterval;
  className?: string;
}) {
  const checkout = trpc.payments.createCheckout.useMutation(redirectToCheckout);
  return (
    <CheckoutButton
      className={className}
      pending={checkout.isPending}
      onCheckout={() => checkout.mutate({ billingInterval: interval })}
    >
      Pagar com cartão ou Pix <ArrowRight size={16} />
    </CheckoutButton>
  );
}

export function ProductCheckoutButton({ slug }: { slug: ProductSlug }) {
  const checkout =
    trpc.marketplace.createCheckout.useMutation(redirectToCheckout);
  return (
    <CheckoutButton
      className="primary-cta"
      pending={checkout.isPending}
      onCheckout={() => checkout.mutate({ productSlug: slug })}
    >
      Comprar quando disponível <CreditCard size={17} />
    </CheckoutButton>
  );
}
