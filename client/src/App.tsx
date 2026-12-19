import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home, { About, Dashboard, Explore, Premium, Sell } from "./pages/Home";

function Router() {
  return <Switch>
    <Route path="/" component={Home} />
    <Route path="/explorar" component={Explore} />
    <Route path="/vender" component={Sell} />
    <Route path="/premium" component={Premium} />
    <Route path="/painel" component={Dashboard} />
    <Route path="/sobre" component={About} />
    <Route path="/404" component={NotFound} />
    <Route component={NotFound} />
  </Switch>;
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
