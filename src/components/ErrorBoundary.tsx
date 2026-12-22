import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application error boundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      let friendly = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed?.error) friendly = parsed.error;
      } catch {
        // non-JSON message
      }
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f7f7f5] p-6">
          <div className="max-w-md w-full bg-white border border-[#e4e3dd] rounded-2xl p-8 space-y-4">
            <h1 className="font-display text-2xl font-semibold text-[#1c1c1a]">
              Something went out of sync
            </h1>
            <p className="text-sm text-[#5c5b57] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] transition-colors"
            >
              Reload Kindred
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
