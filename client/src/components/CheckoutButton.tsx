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
  pending: boolean;
  onCheckout: () => void;
  children: ReactNode;
};

function CheckoutButton({
  pending,
  onCheckout,
  children,
}: CheckoutButtonProps) {
  const { isAuthenticated, loading } = useAuth();
  return (
    <Button
      size="lg"
      disabled={loading || pending}
      onClick={() => (isAuthenticated ? onCheckout() : startLogin())}
    >
      {pending ? "Abrindo pagamento…" : children}
    </Button>
  );
}

export function ProCheckoutButton({
  interval,
}: {
  interval: ProBillingInterval;
}) {
  const checkout = trpc.payments.createCheckout.useMutation(redirectToCheckout);
  return (
    <CheckoutButton
      pending={checkout.isPending}
      onCheckout={() => checkout.mutate({ billingInterval: interval })}
    >
      Pagar com cartão ou Pix
    </CheckoutButton>
  );
}

export function ProductCheckoutButton({ slug }: { slug: ProductSlug }) {
  const checkout =
    trpc.marketplace.createCheckout.useMutation(redirectToCheckout);
  return (
    <CheckoutButton
      pending={checkout.isPending}
      onCheckout={() => checkout.mutate({ productSlug: slug })}
    >
      Simular compra
    </CheckoutButton>
  );
}
