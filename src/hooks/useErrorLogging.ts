import { useState, useCallback, useRef } from 'react';

export interface ErrorLogEntry {
  id: string;
  timestamp: number;
  type: 'audio' | 'network' | 'ui' | 'permission' | 'storage' | 'unknown';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  technicalDetails: string;
  userAgent: string;
  url: string;
  connectionStatus: 'online' | 'offline';
  userId?: string;
  sessionId: string;
  resolved: boolean;
  reportedToServer: boolean;
  metadata?: Record<string, any>;
}

export interface ErrorStats {
  total: number;
  byType: Record<string, number>;
  bySeverity: Record<string, number>;
  recentErrors: ErrorLogEntry[];
  lastError?: ErrorLogEntry;
}

const MAX_LOGS = 100;
const ERROR_RETRY_THRESHOLD = 3;

export const useErrorLogging = () => {
  const [logs, setLogs] = useState<ErrorLogEntry[]>([]);
  const [stats, setStats] = useState<ErrorStats>({
    total: 0,
    byType: {},
    bySeverity: {},
    recentErrors: []
  });
  
  const sessionId = useRef<string>(`session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);

  const generateId = useCallback(() => {
    return `err-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const categorizeError = useCallback((error: any, context?: string): ErrorLogEntry => {
    const errorType = determineErrorType(error, context);
    const severity = determineSeverity(error, errorType);
    
    return {
      id: generateId(),
      timestamp: Date.now(),
      type: errorType,
      severity,
      message: error.message || 'Unknown error occurred',
      technicalDetails: serializeError(error),
      userAgent: navigator.userAgent,
      url: window.location.href,
      connectionStatus: navigator.onLine ? 'online' : 'offline',
      sessionId: sessionId.current.toString(),
      resolved: false,
      reportedToServer: false,
      metadata: {
        context,
        stack: error.stack,
        name: error.name,
        timestampISO: new Date().toISOString()
      }
    };
  }, [generateId]);

  const determineErrorType = (error: any, context?: string): ErrorLogEntry['type'] => {
    const message = (error.message || '').toLowerCase();
    const contextStr = (context || '').toLowerCase();
    
    if (message.includes('audio') || message.includes('sound') || contextStr.includes('audio')) {
      return 'audio';
    }
    if (message.includes('network') || message.includes('fetch') || message.includes('connection') || contextStr.includes('network')) {
      return 'network';
    }
    if (message.includes('permission') || message.includes('denied') || contextStr.includes('permission')) {
      return 'permission';
    }
    if (message.includes('storage') || message.includes('localStorage') || message.includes('indexeddb') || contextStr.includes('storage')) {
      return 'storage';
    }
    if (message.includes('react') || message.includes('component') || contextStr.includes('ui')) {
      return 'ui';
    }
    
    return 'unknown';
  };

  const determineSeverity = (error: any, type: ErrorLogEntry['type']): ErrorLogEntry['severity'] => {
    const message = (error.message || '').toLowerCase();
    
    // Critical errors
    if (message.includes('security') || message.includes('corruption') || type === 'storage') {
      return 'critical';
    }
    
    // High severity errors
    if (message.includes('permission') || message.includes('network') || type === 'audio') {
      return 'high';
    }
    
    // Medium severity errors
    if (message.includes('timeout') || message.includes('slow') || message.includes('performance')) {
      return 'medium';
    }
    
    return 'low';
  };

  const serializeError = (error: any): string => {
    if (error instanceof Error) {
      const errorInfo: any = {
        name: error.name,
        message: error.message,
        stack: error.stack
      };
      // Add cause if available (for newer browsers)
      if ('cause' in error) {
        errorInfo.cause = error.cause;
      }
      return JSON.stringify(errorInfo, null, 2);
    }
    
    if (typeof error === 'object') {
      try {
        return JSON.stringify(error, null, 2);
      } catch {
        return String(error);
      }
    }
    
    return String(error);
  };

  const logError = useCallback((error: any, context?: string, metadata?: Record<string, any>) => {
    try {
      const logEntry = categorizeError(error, context);
      
      if (metadata) {
        logEntry.metadata = { ...logEntry.metadata, ...metadata };
      }

      setLogs(prevLogs => {
        const updatedLogs = [logEntry, ...prevLogs].slice(0, MAX_LOGS);
        
        // Update stats
        const newStats = calculateStats(updatedLogs);
        setStats(newStats);
        
        return updatedLogs;
      });

      // Log to console for development
      if (process.env.NODE_ENV === 'development') {
        console.error(`[Error Log] ${logEntry.type.toUpperCase()}:`, error, {
          context,
          metadata
        });
      }

      // Auto-report critical errors in production
      if (process.env.NODE_ENV === 'production' && logEntry.severity === 'critical') {
        reportErrorToServer(logEntry);
      }

      return logEntry.id;
    } catch (loggingError) {
      console.error('Failed to log error:', loggingError);
      return null;
    }
  }, [categorizeError]);

  const calculateStats = useCallback((logs: ErrorLogEntry[]): ErrorStats => {
    const stats: ErrorStats = {
      total: logs.length,
      byType: {},
      bySeverity: {},
      recentErrors: logs.slice(0, 10)
    };

    logs.forEach(log => {
      stats.byType[log.type] = (stats.byType[log.type] || 0) + 1;
      stats.bySeverity[log.severity] = (stats.bySeverity[log.severity] || 0) + 1;
    });

    if (logs.length > 0) {
      stats.lastError = logs[0];
    }

    return stats;
  }, []);

  const reportErrorToServer = useCallback(async (logEntry: ErrorLogEntry) => {
    try {
      // This would typically send to an error reporting service
      // For now, we'll just log to console and store locally
      console.log('[Error Reporting] Sending error to server:', logEntry);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Mark as reported
      setLogs(prevLogs => 
        prevLogs.map(log => 
          log.id === logEntry.id 
            ? { ...log, reportedToServer: true }
            : log
        )
      );
      
    } catch (error) {
      console.error('Failed to report error to server:', error);
    }
  }, []);

  const markAsResolved = useCallback((logId: string) => {
    setLogs(prevLogs => 
      prevLogs.map(log => 
        log.id === logId 
          ? { ...log, resolved: true }
          : log
      )
    );
  }, []);

  const clearResolvedLogs = useCallback(() => {
    setLogs(prevLogs => {
      const resolvedLogs = prevLogs.filter(log => !log.resolved);
      const newStats = calculateStats(resolvedLogs);
      setStats(newStats);
      return resolvedLogs;
    });
  }, [calculateStats]);

  const getErrorsByType = useCallback((type: ErrorLogEntry['type']) => {
    return logs.filter(log => log.type === type);
  }, [logs]);

  const getErrorsBySeverity = useCallback((severity: ErrorLogEntry['severity']) => {
    return logs.filter(log => log.severity === severity);
  }, [logs]);

  const getErrorsSince = useCallback((timestamp: number) => {
    return logs.filter(log => log.timestamp >= timestamp);
  }, [logs]);

  const exportLogs = useCallback(() => {
    const exportData = {
      sessionId: sessionId.current,
      exportTime: new Date().toISOString(),
      logs,
      stats
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alora-error-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [logs, stats]);

  const analyzePatterns = useCallback(() => {
    const patterns: Array<{
      pattern: string;
      count: number;
      logs: ErrorLogEntry[];
      suggestion: string;
    }> = [];

    // Find repeated error messages
    const messageGroups = logs.reduce((acc, log) => {
      const key = log.message;
      if (!acc[key]) acc[key] = [];
      acc[key].push(log);
      return acc;
    }, {} as Record<string, ErrorLogEntry[]>);

    Object.entries(messageGroups).forEach(([message, errorLogs]) => {
      if (errorLogs.length >= ERROR_RETRY_THRESHOLD) {
        patterns.push({
          pattern: message,
          count: errorLogs.length,
          logs: errorLogs,
          suggestion: getSuggestionForPattern(message, errorLogs[0]?.type)
        });
      }
    });

    return patterns.sort((a, b) => b.count - a.count);
  }, [logs]);

  const getSuggestionForPattern = (message: string, type?: ErrorLogEntry['type']): string => {
    const messageLower = message.toLowerCase();
    
    if (type === 'network' || messageLower.includes('network') || messageLower.includes('connection')) {
      return 'Check internet connection and try refreshing the page';
    }
    
    if (type === 'audio' || messageLower.includes('audio') || messageLower.includes('sound')) {
      return 'Try a different sound or check if audio permissions are granted';
    }
    
    if (type === 'permission' || messageLower.includes('permission') || messageLower.includes('denied')) {
      return 'Check browser permissions for audio and storage access';
    }
    
    return 'This error occurs frequently. Consider reporting it to support';
  };

  return {
    logs,
    stats,
    logError,
    markAsResolved,
    clearResolvedLogs,
    getErrorsByType,
    getErrorsBySeverity,
    getErrorsSince,
    exportLogs,
    analyzePatterns,
    reportErrorToServer
  };
};