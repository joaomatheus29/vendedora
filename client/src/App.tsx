import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home, { About, Dashboard, Explore, Finance, Help, Payments, Premium, Privacy, ProductDetails, Refund, Sell, Terms } from "./pages/Home";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/explorar" component={Explore} />
    <Route path="/produto/:slug" component={ProductDetails} />
    <Route path="/vender" component={Sell} />
    <Route path="/premium" component={Premium} />
    <Route path="/painel" component={Dashboard} />
    <Route path="/financeiro" component={Finance} />
    <Route path="/pagamentos" component={Payments} />
    <Route path="/pagamento" component={PaymentReturn} />
    <Route path="/sobre" component={About} />
    <Route path="/termos" component={Terms} />
    <Route path="/privacidade" component={Privacy} />
    <Route path="/reembolso" component={Refund} />
    <Route path="/ajuda" component={Help} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
}

function PaymentReturn() {
  const params = new URLSearchParams(window.location.search);
  const status = params.get("status");
  const cancelled = status === "cancelled";
  const productReturn = status === "product-return";
  return <div className="site-shell"><main className="access-page payment-return-page"><div className="access-card"><div className="access-lock">{cancelled ? "×" : "✓"}</div><span className="section-kicker">{cancelled ? "Checkout cancelado" : productReturn ? "Confirmação de compra" : "Confirmação pendente"}</span><h1>{cancelled ? "Tudo bem, nada foi cobrado." : productReturn ? "Estamos confirmando seu pagamento." : "Estamos confirmando sua assinatura."}</h1><p>{cancelled ? "Você pode voltar à página anterior quando quiser e iniciar outro checkout." : productReturn ? "O retorno do navegador não confirma pagamento. O pedido só muda para pago depois que o webhook assinado da Stripe confirmar cartão ou Pix." : "A Stripe enviou o retorno do checkout. O acesso Pro só será liberado quando o webhook verificado salvar a confirmação na sua conta."}</p><div className="access-actions"><a href={productReturn ? "/financeiro" : cancelled ? "/premium" : "/painel"} className="text-link">{productReturn ? "Abrir painel financeiro" : cancelled ? "Voltar aos planos" : "Ir para o painel"} <span>→</span></a><a href="/pagamentos" className="text-link">Ver pagamentos <span>→</span></a></div></div></main></div>;
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);

  return <ErrorBoundary>
    <ThemeProvider defaultTheme="light">
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </ThemeProvider>
  </ErrorBoundary>;
}

export default App;
