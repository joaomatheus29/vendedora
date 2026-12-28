import { Toaster } from "@/components/ui/sonner";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Explore from "./pages/Explore";
import Finance from "./pages/Finance";
import Home from "./pages/Home";
import { Help, Privacy, Refund, Terms } from "./pages/Info";
import NotFound from "./pages/NotFound";
import PaymentReturn from "./pages/PaymentReturn";
import Payments from "./pages/Payments";
import Premium from "./pages/Premium";
import ProductDetails from "./pages/ProductDetails";
import Sell from "./pages/Sell";

function Router() {
  const [location] = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);

  return (
    <Switch>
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
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);

  return (
    <ErrorBoundary>
      <Toaster />
      <Router />
    </ErrorBoundary>
  );
}
