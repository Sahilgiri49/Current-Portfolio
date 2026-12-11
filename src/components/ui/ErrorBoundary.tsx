import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  public state: State = { hasError: false, message: '' };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  public componentDidCatch(error: Error): void {
    console.error('Portfolio UI ErrorBoundary caught:', error);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#101112] text-[#E8E8E3] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-[#2C3035] bg-[#191B1E] p-8">
            <p className="font-mono-tech text-xs tracking-wider text-[#A8BBA8] mb-3">
              Application Recovery
            </p>
            <h1 className="text-2xl font-semibold mb-3">Something interrupted this view.</h1>
            <p className="text-sm text-[#92979F] mb-6 leading-relaxed">
              The interface encountered an unexpected error. You can reload safely to restore normal
              navigation.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#E8E8E3] text-[#101112] hover:bg-[#A8BBA8] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
