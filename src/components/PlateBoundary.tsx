import React from "react";

interface Props {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

/** Keeps a failing interactive plate from taking the rest of the page down with it. */
export class PlateBoundary extends React.Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("Plate failed to render", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
