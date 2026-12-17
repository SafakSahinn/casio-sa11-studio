import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  description?: string;
  resetKey?: string | number;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Beklenmeyen bir çalışma zamanı hatası oluştu.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[SA-11 Studio ErrorBoundary]', error, info.componentStack);
  }

  public componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const title = this.props.title ?? 'Bileşen Yüklenirken Hata Oluştu';
    const description =
      this.props.description ??
      'Bu modül geçici bir hata ile karşılaştı. Uygulamanın diğer bölümleri etkilenmedi.';

    return (
      <div
        role="alert"
        className="card"
        style={{
          margin: '12px 0',
          padding: 20,
          border: '1px solid rgba(220, 38, 38, 0.28)',
          background: 'rgba(254, 242, 242, 0.72)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#991b1b', fontWeight: 700 }}>
          <AlertTriangle size={18} aria-hidden="true" />
          <span>{title}</span>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: '#7f1d1d', lineHeight: 1.5 }}>{description}</p>
        {this.state.errorMessage && (
          <code
            className="mono"
            style={{
              fontSize: 12,
              padding: '8px 10px',
              borderRadius: 8,
              background: 'rgba(255, 255, 255, 0.85)',
              color: '#991b1b',
              overflowX: 'auto',
            }}
          >
            {this.state.errorMessage}
          </code>
        )}
        <div>
          <button type="button" className="btn btn-sm btn-primary" onClick={this.handleReset}>
            <RotateCcw size={14} aria-hidden="true" /> Tekrar Dene
          </button>
        </div>
      </div>
    );
  }
}
