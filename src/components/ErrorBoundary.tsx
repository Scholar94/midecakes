import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF9F0] text-[#292323] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#C9A35C]/40 rounded-xl p-8 shadow-sm">
            <h1 className="font-serif text-2xl font-bold text-[#581D32] mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-[#292323]/80 mb-6">
              We encountered an application error while processing this view. Please reload the page or return home.
            </p>
            <div className="text-xs font-mono bg-[#F4EBDD] p-3 rounded-lg text-[#581D32] break-words mb-6">
              {this.state.message}
            </div>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = import.meta.env.BASE_URL || '/';
              }}
              className="px-5 py-2.5 bg-[#581D32] text-[#FFF9F0] rounded-lg text-sm font-medium hover:bg-[#431425] transition-colors"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
