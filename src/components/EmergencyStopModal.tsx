import React, { useEffect, useRef, useCallback } from 'react';
import { Square, AlertTriangle } from 'lucide-react';

interface EmergencyStopModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStop: () => void;
}

const EmergencyStopModal: React.FC<EmergencyStopModalProps> = ({
  isOpen,
  onClose,
  onStop
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const stopButtonRef = useRef<HTMLButtonElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  // Focus trap implementation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen || !modalRef.current) return;

    const focusableElements = modalRef.current.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }

    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  }, [isOpen, onClose]);

  // Handle modal open/close effects
  useEffect(() => {
    if (isOpen) {
      // Store the previously focused element
      previousActiveElement.current = document.activeElement as HTMLElement;
      
      // Focus the cancel button by default
      setTimeout(() => {
        cancelButtonRef.current?.focus();
      }, 100);

      // Add event listeners for keyboard navigation
      document.addEventListener('keydown', handleKeyDown);
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
      
      // Announce modal opening to screen readers
      const announcement = 'Emergency stop dialog opened. Press escape or tab to navigate.';
      const liveRegion = document.getElementById('modal-announcements');
      if (liveRegion) {
        liveRegion.textContent = announcement;
      }

      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
      };
    } else if (previousActiveElement.current) {
      // Restore focus to previously focused element
      previousActiveElement.current.focus();
    }
  }, [isOpen, handleKeyDown]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleStopClick = () => {
    // Announce action to screen readers
    const announcement = 'All sounds stopped';
    const liveRegion = document.getElementById('modal-announcements');
    if (liveRegion) {
      liveRegion.textContent = announcement;
    }
    onStop();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
      aria-hidden={!isOpen}
    >
      <div
        ref={modalRef}
        className="bg-background-elevated rounded-xl p-6 max-w-sm mx-auto text-center shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="emergency-stop-title"
        aria-describedby="emergency-stop-description"
      >
        {/* Icon */}
        <div className="w-16 h-16 bg-semantic-danger rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-white" aria-hidden="true" />
        </div>
        
        {/* Title */}
        <h3 
          id="emergency-stop-title"
          className="text-xl font-display font-bold text-neutral-50 mb-2"
        >
          Emergency Stop
        </h3>
        
        {/* Description */}
        <p 
          id="emergency-stop-description"
          className="text-neutral-100 mb-6 leading-relaxed"
        >
          This will immediately stop all sounds. Are you sure?
        </p>
        
        {/* Buttons */}
        <div className="flex gap-3">
          <button
            ref={cancelButtonRef}
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-background-interactive rounded-lg font-medium text-neutral-100 hover:bg-background-interactive/80 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 focus:ring-offset-background-elevated"
            aria-label="Cancel and keep playing sounds"
          >
            Cancel
          </button>
          <button
            ref={stopButtonRef}
            onClick={handleStopClick}
            className="flex-1 py-3 px-4 bg-semantic-danger rounded-lg font-bold text-white hover:bg-semantic-danger/90 transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-semantic-danger"
            aria-label="Immediately stop all sounds"
          >
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            Stop Now
          </button>
        </div>

        {/* Live region for announcements */}
        <div 
          id="modal-announcements" 
          className="sr-only" 
          role="status" 
          aria-live="polite"
          aria-atomic="true"
        ></div>

        {/* Screen reader instructions */}
        <div className="sr-only">
          Press Escape to cancel, or Tab to navigate between buttons.
        </div>
      </div>
    </div>
  );
};

export default EmergencyStopModal;
