import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { Notification } from '../hooks/useNotifications';

interface NotificationManagerProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
}

const NotificationManager: React.FC<NotificationManagerProps> = ({ 
  notifications, 
  onRemove 
}) => {
  const getIcon = (type: Notification['type']) => {
    const iconProps = { className: "w-5 h-5", 'aria-hidden': true };
    
    switch (type) {
      case 'success':
        return <CheckCircle {...iconProps} />;
      case 'error':
        return <AlertCircle {...iconProps} />;
      case 'warning':
        return <AlertTriangle {...iconProps} />;
      case 'info':
      default:
        return <Info {...iconProps} />;
    }
  };

  const getColors = (type: Notification['type']) => {
    switch (type) {
      case 'success':
        return {
          container: 'bg-semantic-success/20 border-semantic-success text-neutral-100',
          icon: 'text-semantic-success'
        };
      case 'error':
        return {
          container: 'bg-semantic-danger/20 border-semantic-danger text-neutral-100',
          icon: 'text-semantic-danger'
        };
      case 'warning':
        return {
          container: 'bg-amber-glow/20 border-amber-glow text-neutral-100',
          icon: 'text-amber-glow'
        };
      case 'info':
      default:
        return {
          container: 'bg-primary-500/20 border-primary-500 text-neutral-100',
          icon: 'text-primary-400'
        };
    }
  };

  if (notifications.length === 0) return null;

  return (
    <div 
      className="fixed top-4 left-4 right-4 z-50 pointer-events-none"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      <div className="max-w-md mx-auto space-y-2">
        {notifications.map((notification) => {
          const colors = getColors(notification.type);
          
          return (
            <div
              key={notification.id}
              className={`${colors.container} border rounded-lg p-4 shadow-lg pointer-events-auto transform transition-all duration-300 ease-in-out animate-slide-in-top`}
              role={notification.type === 'error' ? 'alert' : 'status'}
              aria-live={notification.priority === 'assertive' ? 'assertive' : 'polite'}
              aria-atomic="true"
            >
              <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 mt-0.5 ${colors.icon}`}>
                  {getIcon(notification.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-5">
                    {notification.message}
                  </p>
                </div>
                
                <button
                  onClick={() => onRemove(notification.id)}
                  className="flex-shrink-0 ml-2 text-neutral-400 hover:text-neutral-200 focus:outline-none focus:ring-2 focus:ring-current rounded transition-colors"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NotificationManager;