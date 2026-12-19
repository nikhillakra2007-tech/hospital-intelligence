import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ErrorState } from "@/components/common/states";

type Props = { children: ReactNode };
type State = { error: Error | null };

/**
 * Keeps one broken page from taking the whole app down. Without a boundary, a
 * page that throws while rendering unmounts the React tree to a blank screen:
 * no navigation, no explanation, and a reload as the only way out. The
 * sidebar and header sit above this boundary, so they stay usable.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Details stay in the console for whoever is debugging; the UI stays plain.
    console.error("Page render failed", error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="space-y-3 py-4">
        <ErrorState
          message={`This page hit an error while rendering${error.message ? `: ${error.message}.` : "."} The rest of the app still works, so you can retry or open another page from the sidebar.`}
          onRetry={this.reset}
        />
        <p className="muted text-center text-xs">
          <Link to="/" className="underline hover:text-ink">
            Back to the dashboard
          </Link>
        </p>
      </div>
    );
  }
}
