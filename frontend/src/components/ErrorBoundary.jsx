import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("App crashed:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-surface-canvas p-6">
          <div className="max-w-md w-full bg-white border border-outline rounded-xl shadow-raised p-8 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h1 className="font-display font-bold text-lg text-ink mb-2">Something went wrong</h1>
            <p className="text-sm text-on-surface-variant mb-6">
              This screen ran into an error. Your data is safe — nothing was lost. Try reloading the page.
            </p>
            <button
              onClick={this.handleReload}
              className="w-full px-4 py-2.5 bg-primary text-white rounded-lg font-display font-semibold text-sm hover:bg-primary-dark"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}