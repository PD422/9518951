import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('React错误边界捕获:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
    
    // 发送错误报告到监控系统
    this.reportError(error, errorInfo);
  }

  reportError = (error, errorInfo) => {
    try {
      // 这里可以集成错误监控服务，如Sentry
      const errorReport = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href
      };
      
      console.error('错误报告:', errorReport);
      
      // 可以发送到错误监控服务
      // errorMonitoringService.report(errorReport);
    } catch (reportError) {
      console.error('发送错误报告失败:', reportError);
    }
  };

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-container">
            <div className="error-icon">⚠️</div>
            <h2 className="error-title">出现了一些问题</h2>
            <p className="error-message">
              {this.props.fallbackMessage || '页面遇到了错误，请尝试刷新页面或联系技术支持'}
            </p>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="error-details">
                <summary>错误详情 (开发模式)</summary>
                <pre className="error-stack">
                  {this.state.error.message}
                  {'\n'}
                  {this.state.error.stack}
                </pre>
              </details>
            )}
            
            <div className="error-actions">
              <button 
                onClick={this.handleRetry}
                className="btn-retry"
              >
                重试
              </button>
              <button 
                onClick={() => window.location.reload()}
                className="btn-refresh"
              >
                刷新页面
              </button>
              <button 
                onClick={() => window.history.back()}
                className="btn-back"
              >
                返回上页
              </button>
            </div>
          </div>
          
          <style jsx>{`
            .error-boundary {
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 400px;
              padding: 2rem;
            }
            
            .error-container {
              max-width: 500px;
              text-align: center;
              padding: 2rem;
              background: #fee2e2;
              border: 1px solid #fecaca;
              border-radius: 0.75rem;
              box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            }
            
            .error-icon {
              font-size: 3rem;
              margin-bottom: 1rem;
            }
            
            .error-title {
              color: #dc2626;
              font-size: 1.5rem;
              font-weight: 600;
              margin-bottom: 1rem;
            }
            
            .error-message {
              color: #7f1d1d;
              margin-bottom: 1.5rem;
              line-height: 1.5;
            }
            
            .error-details {
              text-align: left;
              margin-bottom: 1.5rem;
              padding: 1rem;
              background: #f3f4f6;
              border-radius: 0.5rem;
              border: 1px solid #d1d5db;
            }
            
            .error-details summary {
              cursor: pointer;
              font-weight: 500;
              color: #374151;
            }
            
            .error-stack {
              margin-top: 0.5rem;
              font-size: 0.875rem;
              color: #6b7280;
              white-space: pre-wrap;
              overflow-x: auto;
            }
            
            .error-actions {
              display: flex;
              gap: 0.75rem;
              justify-content: center;
              flex-wrap: wrap;
            }
            
            .error-actions button {
              padding: 0.5rem 1rem;
              border: none;
              border-radius: 0.375rem;
              font-weight: 500;
              cursor: pointer;
              transition: all 0.2s;
            }
            
            .btn-retry {
              background: #059669;
              color: white;
            }
            
            .btn-retry:hover {
              background: #047857;
            }
            
            .btn-refresh {
              background: #dc2626;
              color: white;
            }
            
            .btn-refresh:hover {
              background: #b91c1c;
            }
            
            .btn-back {
              background: #6b7280;
              color: white;
            }
            
            .btn-back:hover {
              background: #4b5563;
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

