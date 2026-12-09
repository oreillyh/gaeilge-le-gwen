import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  error: Error | null;
}

/** Shows a message instead of a blank page if content fails to load or render. */
export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page failed to render:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div role="alert" className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-bold">Something went wrong</h1>
          <p className="text-muted">This page could not be shown. Please reload and try again.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
