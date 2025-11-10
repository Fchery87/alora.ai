import React, { useEffect, useRef, useCallback } from 'react';
import { Info, X, Volume2, MapPin, Clock, Shield } from 'lucide-react';

interface SafetyGuidelinesProps {
  isOpen: boolean;
  onClose: () => void;
}

const SafetyGuidelines: React.FC<SafetyGuidelinesProps> = ({
  isOpen,
  onClose
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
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
      
      // Focus the close button by default
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 100);

      // Add event listeners for keyboard navigation
      document.addEventListener('keydown', handleKeyDown);
      
      // Prevent body scroll
      document.body.style.overflow = 'hidden';
      
      // Announce modal opening to screen readers
      const announcement = 'Safety guidelines dialog opened. Press escape to close.';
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

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 overflow-y-auto"
      onClick={handleBackdropClick}
      aria-hidden={!isOpen}
    >
      <div
        ref={modalRef}
        className="bg-background-elevated rounded-xl p-6 max-w-2xl mx-auto shadow-2xl my-8 relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="safety-guidelines-title"
        aria-describedby="safety-guidelines-description"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-aqua-calm rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" aria-hidden="true" />
            </div>
            <h2 
              id="safety-guidelines-title"
              className="text-2xl font-display font-bold text-neutral-50"
            >
              Safety Guidelines
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="p-2 hover:bg-neutral-100/10 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-aqua-calm"
            aria-label="Close safety guidelines"
          >
            <X className="w-6 h-6 text-neutral-100" aria-hidden="true" />
          </button>
        </div>

        {/* Introduction */}
        <p 
          id="safety-guidelines-description"
          className="text-neutral-100 mb-6 leading-relaxed"
        >
          Sound machines are safe and effective when used correctly. Follow these guidelines from pediatric experts and the American Academy of Pediatrics (AAP).
        </p>

        {/* Safety Sections */}
        <div className="space-y-6">
          {/* Volume Safety */}
          <section className="bg-background-interactive/30 rounded-lg p-4 border-l-4 border-aqua-calm">
            <div className="flex items-start gap-3">
              <Volume2 className="w-5 h-5 text-aqua-calm mt-1 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display font-bold text-neutral-50 mb-2">Volume Safety</h3>
                <ul className="space-y-2 text-neutral-100 text-sm leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-aqua-calm mt-1">•</span>
                    <span><strong>Recommended volume:</strong> ~50 decibels (dB) at baby's ears - about as loud as a gentle shower or quiet conversation</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-aqua-calm mt-1">•</span>
                    <span><strong>AAP guidelines:</strong> No louder than 50dB when measured at baby's ears</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-aqua-calm mt-1">•</span>
                    <span><strong>Quick check:</strong> You should be able to talk comfortably over the sound without raising your voice</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-aqua-calm mt-1">•</span>
                    <span><strong>Hearing safety:</strong> Baby's ears are sensitive - avoid prolonged exposure to loud sounds above 65dB</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Distance Guidelines */}
          <section className="bg-background-interactive/30 rounded-lg p-4 border-l-4 border-peach-comfort">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-peach-comfort mt-1 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display font-bold text-neutral-50 mb-2">Distance Guidelines</h3>
                <ul className="space-y-2 text-neutral-100 text-sm leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-peach-comfort mt-1">•</span>
                    <span><strong>Minimum distance:</strong> Keep device at least 2 meters (6+ feet) from baby's crib or sleeping area</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-peach-comfort mt-1">•</span>
                    <span><strong>Placement:</strong> Place on a dresser or shelf, not inside or directly next to the crib</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-peach-comfort mt-1">•</span>
                    <span><strong>Safety first:</strong> Never place the device where baby could reach it or where it could fall into the crib</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Duration Guidelines */}
          <section className="bg-background-interactive/30 rounded-lg p-4 border-l-4 border-lavender-hush">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-lavender-hush mt-1 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display font-bold text-neutral-50 mb-2">Duration & Best Practices</h3>
                <ul className="space-y-2 text-neutral-100 text-sm leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-lavender-hush mt-1">•</span>
                    <span><strong>Continuous use:</strong> Safe for the entire sleep duration (naps and nighttime)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-lavender-hush mt-1">•</span>
                    <span><strong>Consistency:</strong> Using the same sound helps baby associate it with sleep time</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-lavender-hush mt-1">•</span>
                    <span><strong>Gradual fade-out:</strong> Use timer or fade-out features to prevent sudden silence that might wake baby</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Usage Tips */}
          <section className="bg-background-interactive/30 rounded-lg p-4 border-l-4 border-mint-sleep">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-mint-sleep mt-1 flex-shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-display font-bold text-neutral-50 mb-2">Usage Tips</h3>
                <ul className="space-y-2 text-neutral-100 text-sm leading-relaxed">
                  <li className="flex items-start gap-2">
                    <span className="text-mint-sleep mt-1">•</span>
                    <span><strong>Colic Mode:</strong> Use for crying episodes - starts louder to match baby's crying, then gradually reduces to soothing level</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-mint-sleep mt-1">•</span>
                    <span><strong>Best sounds for newborns:</strong> White noise and pink noise are most effective at mimicking womb sounds</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-mint-sleep mt-1">•</span>
                    <span><strong>Sound selection:</strong> Experiment to find what works - some babies prefer heartbeat or shush sounds</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-mint-sleep mt-1">•</span>
                    <span><strong>Sleep association:</strong> Start the sound before putting baby down to create a calming bedtime routine</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* AAP Reference */}
          <div className="bg-background-interactive/20 rounded-lg p-4 text-center">
            <p className="text-xs text-neutral-300 leading-relaxed">
              Guidelines based on American Academy of Pediatrics (AAP) recommendations for safe infant sleep environments. Always consult your pediatrician if you have specific concerns about your baby's sleep or hearing.
            </p>
          </div>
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
          Press Escape to close this dialog, or Tab to navigate.
        </div>
      </div>
    </div>
  );
};

export default SafetyGuidelines;
