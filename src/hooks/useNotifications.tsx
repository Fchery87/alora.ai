import { useState, useEffect, useCallback } from 'react';

export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  duration?: number;
  priority?: 'polite' | 'assertive';
}

interface UseNotificationsReturn {
  notifications: Notification[];
  addNotification: (message: string, type?: Notification['type'], duration?: number, priority?: Notification['priority']) => string;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotifications = (): UseNotificationsReturn => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((
    message: string, 
    type: Notification['type'] = 'info',
    duration = 5000,
    priority: Notification['priority'] = 'polite'
  ): string => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const notification: Notification = {
      id,
      message,
      type,
      duration,
      priority
    };

    setNotifications(prev => [...prev, notification]);

    // Auto-remove notification after duration (if specified)
    if (duration > 0) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }, duration);
    }

    return id;
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAll
  };
};

export default useNotifications;