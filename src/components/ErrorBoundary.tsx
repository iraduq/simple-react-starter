import React from "react";
import { isChunkLoadError } from "../lib/errorMessages";
import {
  ChunkUpdateView,
  SectionErrorCard,
  ServerErrorView,
} from "./errors/ErrorPageShell";

interface ErrorBoundaryProps {
  children: React.ReactNode;
  mode?: "page" | "section";
  sectionName?: string;
  resetKey?: string | number;
}

interface ErrorBoundaryState {
  hasError: boolean;
  isChunk: boolean;
  requestId?: string;
}

export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, isChunk: false, requestId: undefined };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const requestId =
      typeof error === "object" &&
      error !== null &&
      "requestId" in error &&
      typeof (error as { requestId?: unknown }).requestId === "string"
        ? (error as { requestId: string }).requestId
        : undefined;

    return {
      hasError: true,
      isChunk: isChunkLoadError(error),
      requestId,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[Hotel Radu ErrorBoundary]", error, info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (
      this.state.hasError &&
      this.props.resetKey !== undefined &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ hasError: false, isChunk: false, requestId: undefined });
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false, isChunk: false, requestId: undefined });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.state.isChunk) {
      return <ChunkUpdateView compact={this.props.mode === "section"} />;
    }

    if (this.props.mode === "section") {
      return (
        <SectionErrorCard
          sectionName={this.props.sectionName}
          onRetry={this.handleReset}
        />
      );
    }

    return (
      <ServerErrorView
        requestId={this.state.requestId}
        onRetry={() => window.location.reload()}
      />
    );
  }
}
