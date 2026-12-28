import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "./ui/button";

type Props = { children: ReactNode };

export default class ErrorBoundary extends Component<
  Props,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="shell py-24">
        <h1 className="text-3xl">Algo deu errado nesta página.</h1>
        <p className="mt-4 text-muted-foreground">
          Recarregue para tentar de novo.
        </p>
        <Button
          size="lg"
          className="mt-8"
          onClick={() => window.location.reload()}
        >
          Recarregar
        </Button>
      </main>
    );
  }
}
