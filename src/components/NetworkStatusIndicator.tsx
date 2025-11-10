import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, AlertCircle } from 'lucide-react';

interface NetworkStatusIndicatorProps {
  isCompact?: boolean;
  showLabel?: boolean;
  onConnectionChange?: (isOnline: boolean) => void;
}

export const NetworkStatusIndicator: React.FC<NetworkStatusIndicatorProps> = ({
  isCompact = false,
  showLabel = true,
  onConnectionChange
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [connectionQuality, setConnectionQuality] = useState<'good' | 'poor' | 'offline'>('good');

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setConnectionQuality('good');
      onConnectionChange?.(true);
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setConnectionQuality('offline');
      onConnectionChange?.(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Check connection quality if online
    if (navigator.onLine) {
      checkConnectionQuality();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [onConnectionChange]);

  const checkConnectionQuality = async () => {
    try {
      const start = Date.now();
      const response = await fetch('/favicon.svg', { 
        method: 'HEAD',
        cache: 'no-cache'
      });
      const end = Date.now();
      
      if (response.ok) {
        const latency = end - start;
        if (latency > 2000) {
          setConnectionQuality('poor');
        } else {
          setConnectionQuality('good');
        }
      }
    } catch (error) {
      console.warn('Connection quality check failed:', error);
      setConnectionQuality('good'); // Assume good if we can't check
    }
  };

  if (isCompact) {
    return (
      <div 
        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
          isOnline 
            ? connectionQuality === 'good'
              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
              : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            : 'bg-red-500/20 text-red-400 border border-red-500/30'
        }`}
        role="status"
        aria-label={`Connection status: ${isOnline ? connectionQuality : 'offline'}`}
      >
        {isOnline ? (
          connectionQuality === 'good' ? (
            <Wifi className="w-3 h-3" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-3 h-3" aria-hidden="true" />
          )
        ) : (
          <WifiOff className="w-3 h-3" aria-hidden="true" />
        )}
        {showLabel && (
          <span className="sr-only">
            {isOnline 
              ? `Online (${connectionQuality} connection)` 
              : 'Offline'
            }
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 p-3 bg-background-elevated rounded-lg border">
      <div className={`flex items-center gap-2 ${
        isOnline 
          ? connectionQuality === 'good'
            ? 'text-green-400'
            : 'text-yellow-400'
          : 'text-red-400'
      }`}>
        {isOnline ? (
          connectionQuality === 'good' ? (
            <Wifi className="w-5 h-5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-5 h-5" aria-hidden="true" />
          )
        ) : (
          <WifiOff className="w-5 h-5" aria-hidden="true" />
        )}
        <div className="flex flex-col">
          <span className="text-sm font-medium">
            {isOnline 
              ? connectionQuality === 'good'
                ? 'Connected'
                : 'Slow Connection'
              : 'Offline'
            }
          </span>
          <span className="text-xs text-text-secondary">
            {isOnline 
              ? connectionQuality === 'good'
                ? 'All features available'
                : 'Some features may be slower'
              : 'Limited functionality'
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default NetworkStatusIndicator;