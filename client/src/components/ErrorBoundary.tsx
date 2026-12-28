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
      <main className="access-page">
        <div className="access-card">
          <h1>Algo deu errado nesta página.</h1>
          <p>Recarregue para tentar de novo.</p>
          <div className="access-actions">
            <Button
              className="primary-cta"
              onClick={() => window.location.reload()}
            >
              Recarregar
            </Button>
          </div>
        </div>
      </main>
    );
  }
}
