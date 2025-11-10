import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Volume2, CheckCircle2, X } from 'lucide-react';

interface DistanceSafetyModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  onSkip?: () => void; // For experienced users
  soundName?: string;
}

const DistanceSafetyModal: React.FC<DistanceSafetyModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
  onSkip,
  soundName = 'white noise'
}) => {
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  // Focus management
  useEffect(() => {
    if (isOpen && confirmButtonRef.current) {
      setTimeout(() => confirmButtonRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel]);

  // Handle confirmation checkbox
  const handleConfirmChange = (checked: boolean) => {
    setHasConfirmed(checked);
  };

  const handleConfirm = () => {
    if (hasConfirmed) {
      // Save confirmation to localStorage
      localStorage.setItem('alora-distance-safety-confirmed', 'true');
      localStorage.setItem('alora-distance-safety-date', new Date().toISOString());
      onConfirm();
    }
  };

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onCancel();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="distance-safety-title"
      aria-describedby="distance-safety-description"
    >
      <div
        ref={modalRef}
        className="bg-background-elevated rounded-xl p-6 max-w-md mx-auto text-center shadow-2xl max-h-[90vh] overflow-y-auto"
      >
        {/* Warning Icon */}
        <div className="w-16 h-16 bg-semantic-warning rounded-full flex items-center justify-center mx-auto mb-4">
          <Volume2 className="w-8 h-8 text-white" aria-hidden="true" />
        </div>

        {/* Title */}
        <h3 
          id="distance-safety-title"
          className="text-xl font-display font-bold text-neutral-50 mb-4"
        >
          Distance Safety Check
        </h3>

        {/* Description */}
        <div 
          id="distance-safety-description"
          className="text-neutral-100 mb-6 leading-relaxed space-y-3"
        >
          <p className="font-medium">
            Before playing <span className="text-semantic-accent font-bold">{soundName}</span>, 
            please confirm your phone is positioned safely.
          </p>

          {/* Safety Guidelines */}
          <div className="bg-semantic-warning/20 border border-semantic-warning/40 rounded-lg p-4 text-left">
            <h4 className="font-semibold text-semantic-warning mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Safety Requirements:
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-semantic-success flex-shrink-0 mt-0.5" />
                <span>Phone placed <strong>at least 2 meters (6 feet)</strong> from baby's crib</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-semantic-success flex-shrink-0 mt-0.5" />
                <span><strong>Never inside</strong> or touching the crib</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-semantic-success flex-shrink-0 mt-0.5" />
                <span>Sound should be <strong>audible but not loud</strong> at baby's ears</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-semantic-success flex-shrink-0 mt-0.5" />
                <span>Use on <strong>stable surface</strong> (nightstand, dresser)</span>
              </li>
            </ul>
          </div>

          {/* Why This Matters */}
          <div className="text-sm text-text-secondary">
            <p className="mb-2">
              <strong>Why distance matters:</strong> Sound intensity decreases with distance. 
              At 2 meters, even 50dB sounds gentle and soothing at baby's ears.
            </p>
            <p>
              <strong>AAP Guideline:</strong> Keep sound machines at least 7 feet away 
              and never exceed 50dB at baby's ear level.
            </p>
          </div>
        </div>

        {/* Confirmation Checkbox */}
        <div className="mb-6">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={hasConfirmed}
              onChange={(e) => handleConfirmChange(e.target.checked)}
              className="mt-1 w-4 h-4 text-semantic-accent bg-background-interactive border-neutral-600 rounded focus:ring-semantic-accent focus:ring-2"
            />
            <span className="text-sm text-neutral-100 leading-relaxed">
              I confirm my phone is positioned at least 2 meters (6 feet) away from my baby's crib, 
              following all safety guidelines above.
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 px-4 bg-background-interactive rounded-lg font-medium text-neutral-100 hover:bg-background-interactive/80 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 focus:ring-offset-background-elevated"
            aria-label="Cancel and go back"
          >
            Cancel
          </button>
          
          {onSkip && (
            <button
              onClick={handleSkip}
              className="px-4 py-3 bg-neutral-600 rounded-lg font-medium text-neutral-100 hover:bg-neutral-500 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-300 focus:ring-offset-2 focus:ring-offset-background-elevated"
              aria-label="Skip distance check"
            >
              Skip
            </button>
          )}
          
          <button
            ref={confirmButtonRef}
            onClick={handleConfirm}
            disabled={!hasConfirmed}
            className={`flex-1 py-3 px-4 rounded-lg font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-semantic-success ${
              hasConfirmed
                ? 'bg-semantic-success text-white hover:bg-semantic-success/90'
                : 'bg-neutral-600 text-neutral-400 cursor-not-allowed'
            }`}
            aria-label="Confirm safe distance and play sound"
          >
            Confirm & Play
          </button>
        </div>

        {/* Additional Info */}
        <div className="mt-4 pt-4 border-t border-neutral-600/30">
          <p className="text-xs text-text-secondary">
            This safety check appears once per session. You can skip it, but we recommend 
            always verifying safe device placement for your baby's protection.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DistanceSafetyModal;