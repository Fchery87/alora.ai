import React from 'react';
import { Settings, X, Info, Moon, Lightbulb } from 'lucide-react';

interface HeaderProps {
  dimmed: boolean;
  onDimToggle: () => void;
  showSettings: boolean;
  onSettingsToggle: () => void;
  onSafetyGuidelinesToggle: () => void;
  onEducationalTipsToggle?: () => void;
  isNightLightMode?: boolean;
  onNightLightToggle?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  dimmed, 
  onDimToggle, 
  showSettings, 
  onSettingsToggle,
  onSafetyGuidelinesToggle,
  onEducationalTipsToggle,
  isNightLightMode = false,
  onNightLightToggle,
}) => {
  const [currentTime, setCurrentTime] = React.useState(new Date());
  
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);
  
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };
  
  return (
    <header 
      className={`mobile-header safe-area-top flex items-center justify-between px-4 transition-opacity duration-300 font-montserrat-light ${
        dimmed ? 'opacity-40' : 'opacity-100'
      }`}
      onClick={onDimToggle}
      role="banner"
    >
      <div className="flex items-center gap-3">
        <img 
          src="/alora-logo.png" 
          alt="Alora Sleep & Colic Relief Application Logo" 
          className="h-16 w-auto object-contain"
          aria-hidden="true"
        />
      </div>
      
      <div className="flex items-center gap-3">
        <div className="text-sm text-neutral-300 font-medium" aria-live="polite" aria-label="Current time">
          {formatTime(currentTime)}
        </div>
        
        {/* Night Light Mode Toggle */}
        {onNightLightToggle && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNightLightToggle();
            }}
            className={`touch-target flex items-center justify-center rounded-lg transition-all duration-200 group relative p-2 ${
              isNightLightMode 
                ? 'bg-amber-glow/20 hover:bg-amber-glow/30' 
                : 'hover:bg-neutral-100/10'
            }`}
            aria-label={isNightLightMode ? 'Disable Night Light Mode' : 'Enable Night Light Mode'}
            aria-pressed={isNightLightMode}
            type="button"
          >
            <Moon 
              className={`w-5 h-5 transition-colors duration-200 ${
                isNightLightMode ? 'text-amber-glow' : 'text-neutral-100'
              }`}
              aria-hidden="true" 
            />
            
            {/* Tooltip for desktop */}
            <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-background-elevated text-text-primary px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none hidden sm:block z-10">
              Night Light Mode
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-background-elevated" />
            </div>
          </button>
        )}
        
        {/* Safety Guidelines Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSafetyGuidelinesToggle();
          }}
          className="touch-target flex items-center justify-center hover:bg-neutral-100/10 rounded-lg transition-all duration-200 group relative p-2"
          aria-label="View safety guidelines"
          type="button"
        >
          <Info className="w-5 h-5 text-neutral-100" aria-hidden="true" />
          
          {/* Tooltip for desktop */}
          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-background-elevated text-text-primary px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none hidden sm:block z-10">
            Safety Guidelines
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-background-elevated" />
          </div>
        </button>
        
        {/* Educational Tips Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEducationalTipsToggle();
          }}
          className="touch-target flex items-center justify-center hover:bg-neutral-100/10 rounded-lg transition-all duration-200 group relative p-2"
          aria-label="View tips and guides"
          type="button"
        >
          <Lightbulb className="w-5 h-5 text-neutral-100" aria-hidden="true" />
          
          {/* Tooltip for desktop */}
          <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-background-elevated text-text-primary px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none hidden sm:block z-10">
            Tips & Guides
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-background-elevated" />
          </div>
        </button>
      </div>
      
      {/* Enhanced Settings Button - Larger and more prominent */}
      <button 
        className="touch-target-large flex items-center justify-center hover:bg-neutral-100/10 rounded-xl transition-all duration-200 group relative"
        onClick={onSettingsToggle}
        aria-label={showSettings ? 'Close settings' : 'Open settings'}
        aria-expanded={showSettings}
        aria-controls="settings-panel"
        type="button"
      >
        {/* Background circle for better visual hierarchy */}
        <div className={`absolute inset-0 rounded-xl transition-all duration-200 ${
          showSettings 
            ? 'bg-aqua-calm/20 scale-110' 
            : 'bg-neutral-100/5 group-hover:bg-neutral-100/10 group-hover:scale-105'
        }`} />
        
        <div className="relative z-10 flex items-center justify-center gap-2 px-3 py-2">
          {showSettings ? (
            <X className="w-6 h-6 text-neutral-100" aria-hidden="true" />
          ) : (
            <Settings className="w-6 h-6 text-neutral-100" aria-hidden="true" />
          )}
          {!showSettings && (
            <span className="text-sm font-medium text-neutral-100 font-montserrat hidden sm:block">
              Settings
            </span>
          )}
        </div>
        
        {/* Tooltip for desktop */}
        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-background-elevated text-text-primary px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none hidden sm:block">
          {showSettings ? 'Close Settings' : 'Open Settings'}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-background-elevated" />
        </div>
      </button>
    </header>
  );
};

export default Header;
