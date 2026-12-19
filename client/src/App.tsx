import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home, { About, Dashboard, Explore, Help, Payments, Premium, Privacy, ProductDetails, Refund, Sell, Terms } from "./pages/Home";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/explorar" component={Explore} />
    <Route path="/produto/:slug" component={ProductDetails} />
    <Route path="/vender" component={Sell} />
    <Route path="/premium" component={Premium} />
    <Route path="/painel" component={Dashboard} />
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
  return <div className="site-shell"><main className="access-page payment-return-page"><div className="access-card"><div className="access-lock">{cancelled ? "×" : "✓"}</div><span className="section-kicker">{cancelled ? "Checkout cancelado" : "Pagamento recebido"}</span><h1>{cancelled ? "Tudo bem, nada foi cobrado." : "Estamos confirmando sua assinatura."}</h1><p>{cancelled ? "Você pode voltar à página do Pro quando quiser e escolher outra forma de pagamento." : "A Stripe enviou o retorno do checkout. O acesso Pro só será liberado quando o webhook verificado salvar a confirmação na sua conta."}</p><div className="access-actions"><a href={cancelled ? "/premium" : "/painel"} className="text-link">{cancelled ? "Voltar aos planos" : "Ir para o painel"} <span>→</span></a><a href="/pagamentos" className="text-link">Ver pagamentos <span>→</span></a></div></div></main></div>;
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
