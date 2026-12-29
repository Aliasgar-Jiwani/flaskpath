import { Component, type ReactNode } from 'react';

interface LoadBoundaryProps {
  children: ReactNode;
}

/** Catches a page that failed to download, which happens on a dropped connection or after a new release. */
export class LoadBoundary extends Component<LoadBoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main-content" className="page" tabIndex={-1}>
        <h1>This page did not load</h1>
        <p className="lede">Check your connection, then reload. Your code and progress are saved on this device.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Reload
        </button>
      </main>
    );
  }
}
