import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('错误边界捕获到错误:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-background-light p-6">
          <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-soft p-8">
            <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mx-auto mb-4">
              <span className="material-icons text-red-600 text-3xl">error_outline</span>
            </div>

            <h1 className="text-2xl font-black text-text-main text-center mb-2">
              出错了
            </h1>

            <p className="text-sm text-text-sub text-center mb-6">
              应用遇到了一个意外错误，请尝试刷新页面
            </p>

            {this.state.error && (
              <div className="bg-slate-50 rounded-xl p-4 mb-6 max-h-40 overflow-auto">
                <p className="text-xs font-mono text-slate-600 break-all">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="w-full rounded-2xl bg-primary hover:bg-primary-dark text-white font-black py-3 transition-colors"
            >
              刷新页面
            </button>

            <button
              onClick={() => this.setState({ hasError: false, error: undefined })}
              className="w-full mt-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-text-main font-black py-3 transition-colors"
            >
              尝试恢复
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
