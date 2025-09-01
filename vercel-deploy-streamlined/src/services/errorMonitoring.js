/**
 * 全局错误监控服务
 * 统一收集、处理和报告应用中的各种错误
 * 提供完整的错误追踪和分析能力
 */

class ErrorMonitoringService {
  constructor() {
    this.isInitialized = false;
    this.errorQueue = [];
    this.config = {
      maxErrors: 100,
      reportInterval: 5000,
      enableConsoleLog: process.env.NODE_ENV === 'development',
      enableRemoteReporting: process.env.NODE_ENV === 'production',
      apiEndpoint: '/api/errors',
      userId: null,
      sessionId: this.generateSessionId()
    };
    
    this.init();
  }

  init() {
    if (this.isInitialized) return;

    // 监听全局JavaScript错误
    window.addEventListener('error', this.handleGlobalError.bind(this));
    
    // 监听Promise rejection错误
    window.addEventListener('unhandledrejection', this.handlePromiseRejection.bind(this));
    
    // 监听资源加载错误
    window.addEventListener('error', this.handleResourceError.bind(this), true);
    
    // 定期发送错误报告
    setInterval(this.flushErrors.bind(this), this.config.reportInterval);
    
    this.isInitialized = true;
    console.log('ErrorMonitoringService initialized');
  }

  generateSessionId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  setUserId(userId) {
    this.config.userId = userId;
  }

  handleGlobalError(event) {
    const error = {
      type: 'javascript',
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      stack: event.error ? event.error.stack : null,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.config.userId,
      sessionId: this.config.sessionId
    };

    this.reportError(error);
  }

  handlePromiseRejection(event) {
    const error = {
      type: 'promise_rejection',
      message: event.reason ? event.reason.toString() : 'Unhandled Promise Rejection',
      stack: event.reason && event.reason.stack ? event.reason.stack : null,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.config.userId,
      sessionId: this.config.sessionId
    };

    this.reportError(error);
  }

  handleResourceError(event) {
    if (event.target !== window) {
      const error = {
        type: 'resource',
        message: `Failed to load resource: ${event.target.src || event.target.href}`,
        resource: event.target.tagName,
        source: event.target.src || event.target.href,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent,
        userId: this.config.userId,
        sessionId: this.config.sessionId
      };

      this.reportError(error);
    }
  }

  reportError(error) {
    // 添加错误ID
    error.errorId = this.generateErrorId();
    
    // 添加到错误队列
    this.errorQueue.push(error);
    
    // 限制队列大小
    if (this.errorQueue.length > this.config.maxErrors) {
      this.errorQueue.shift();
    }

    // 控制台输出（开发模式）
    if (this.config.enableConsoleLog) {
      console.error('Error reported:', error);
    }

    // 立即发送严重错误
    if (this.isCriticalError(error)) {
      this.sendErrorReport([error]);
    }
  }

  generateErrorId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  isCriticalError(error) {
    const criticalPatterns = [
      /network error/i,
      /failed to fetch/i,
      /script error/i,
      /syntax error/i,
      /reference error/i
    ];

    return criticalPatterns.some(pattern => 
      pattern.test(error.message) || 
      (error.stack && pattern.test(error.stack))
    );
  }

  flushErrors() {
    if (this.errorQueue.length === 0) return;

    const errorsToSend = [...this.errorQueue];
    this.errorQueue = [];

    this.sendErrorReport(errorsToSend);
  }

  async sendErrorReport(errors) {
    if (!this.config.enableRemoteReporting || errors.length === 0) return;

    try {
      const response = await fetch(this.config.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          errors,
          metadata: {
            timestamp: new Date().toISOString(),
            sessionId: this.config.sessionId,
            userId: this.config.userId,
            url: window.location.href,
            userAgent: navigator.userAgent,
            viewport: {
              width: window.innerWidth,
              height: window.innerHeight
            },
            connection: this.getConnectionInfo()
          }
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      console.log(`Sent ${errors.length} error reports`);
      
    } catch (err) {
      console.error('Failed to send error report:', err);
      
      // 重新加入队列，但限制重试次数
      errors.forEach(error => {
        error.retryCount = (error.retryCount || 0) + 1;
        if (error.retryCount < 3) {
          this.errorQueue.push(error);
        }
      });
    }
  }

  getConnectionInfo() {
    if ('connection' in navigator) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt
      };
    }
    return null;
  }

  // 手动报告错误
  logError(error, context = {}) {
    const errorReport = {
      type: 'manual',
      message: error.message || error.toString(),
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      userId: this.config.userId,
      sessionId: this.config.sessionId
    };

    this.reportError(errorReport);
  }

  // 记录用户操作
  logUserAction(action, data = {}) {
    const actionLog = {
      type: 'user_action',
      action,
      data,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userId: this.config.userId,
      sessionId: this.config.sessionId
    };

    // 用户操作日志可以用于错误重现
    if (this.config.enableConsoleLog) {
      console.log('User action:', actionLog);
    }
  }

  // 记录性能指标
  logPerformance(metric, value, context = {}) {
    const performanceLog = {
      type: 'performance',
      metric,
      value,
      context,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userId: this.config.userId,
      sessionId: this.config.sessionId
    };

    if (this.config.enableConsoleLog) {
      console.log('Performance metric:', performanceLog);
    }
  }

  // 获取错误统计
  getErrorStats() {
    const stats = {
      totalErrors: this.errorQueue.length,
      errorTypes: {},
      recentErrors: this.errorQueue.slice(-10)
    };

    this.errorQueue.forEach(error => {
      stats.errorTypes[error.type] = (stats.errorTypes[error.type] || 0) + 1;
    });

    return stats;
  }

  // 清除错误队列
  clearErrors() {
    this.errorQueue = [];
  }

  // 销毁监控服务
  destroy() {
    if (!this.isInitialized) return;

    window.removeEventListener('error', this.handleGlobalError);
    window.removeEventListener('unhandledrejection', this.handlePromiseRejection);
    
    // 发送剩余错误
    this.flushErrors();
    
    this.isInitialized = false;
    console.log('ErrorMonitoringService destroyed');
  }
}

// 创建全局实例
const errorMonitoring = new ErrorMonitoringService();

// 导出服务实例和工具函数
export default errorMonitoring;

export const logError = (error, context) => errorMonitoring.logError(error, context);
export const logUserAction = (action, data) => errorMonitoring.logUserAction(action, data);
export const logPerformance = (metric, value, context) => errorMonitoring.logPerformance(metric, value, context);
export const setUserId = (userId) => errorMonitoring.setUserId(userId);
export const getErrorStats = () => errorMonitoring.getErrorStats();

// React Hook for error monitoring
export const useErrorMonitoring = () => {
  return {
    logError,
    logUserAction,
    logPerformance,
    getErrorStats
  };
};

