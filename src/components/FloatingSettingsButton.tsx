import React from 'react';
import { Settings } from 'lucide-react';

interface FloatingSettingsButtonProps {
  onClick: () => void;
  isActive: boolean;
  className?: string;
}

const FloatingSettingsButton: React.FC<FloatingSettingsButtonProps> = ({ 
  onClick, 
  isActive, 
  className = '' 
}) => {
  return (
    <button
      onClick={onClick}
      className={`fixed bottom-24 right-4 z-30 w-16 h-16 bg-aqua-calm hover:bg-aqua-calm/90 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 focus:scale-110 active:scale-95 ${
        isActive ? 'bg-aqua-calm/90 scale-110' : ''
      } ${className}`}
      aria-label="Open settings"
      aria-expanded={isActive}
      aria-controls="settings-panel"
      type="button"
    >
      {/* Settings Icon */}
      <Settings 
        className={`w-7 h-7 text-white transition-transform duration-300 ${
          isActive ? 'rotate-45' : ''
        }`} 
        aria-hidden="true"
      />
      
      {/* Pulse effect for visual feedback */}
      <div className="absolute inset-0 rounded-full bg-aqua-calm animate-ping opacity-20" />
      
      {/* Tooltip */}
      <div className="absolute right-full mr-3 top-1/2 transform -translate-y-1/2 bg-background-elevated text-text-primary px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        Quick Settings
        <div className="absolute left-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-l-background-elevated" />
      </div>
    </button>
  );
};

export default FloatingSettingsButton;