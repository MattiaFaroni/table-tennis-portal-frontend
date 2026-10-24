import { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorFallbackRender = (error: Error, reset: () => void) => ReactNode;

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode | ErrorFallbackRender;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("Uncaught application error:", error, errorInfo);
  }

  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (typeof this.props.fallback === "function") {
        return (this.props.fallback as ErrorFallbackRender)(
          this.state.error ?? new Error("Unknown error"),
          this.resetError
        );
      }

      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#070707] p-4 text-white">
          <div className="w-full max-w-md rounded-[1.5rem] border border-white/10 bg-[#0f0f0f] p-6 shadow-2xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h1 className="text-lg font-semibold tracking-tight text-white">
              Something went wrong
            </h1>
            <p className="mt-1 text-xs text-white/60">
              An unexpected error occurred while rendering this view.
            </p>

            {this.state.error?.message && (
              <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3">
                <p className="font-mono text-xs break-words text-red-300">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={this.resetError}
                className="gap-1.5 border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Try again
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => {
                  window.location.href = "/dashboard";
                }}
                className="gap-1.5"
              >
                <Home className="h-3.5 w-3.5" />
                Go to Dashboard
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
