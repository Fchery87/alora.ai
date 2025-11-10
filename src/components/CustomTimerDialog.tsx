import React, { useState, useEffect } from 'react';

interface CustomTimerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (minutes: number) => void;
}

const STORAGE_KEY = 'customTimerHistory';
const MAX_HISTORY = 3;
const MIN_MINUTES = 5;
const MAX_MINUTES = 480;

const CustomTimerDialog: React.FC<CustomTimerDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [minutes, setMinutes] = useState<string>('');
  const [recentTimers, setRecentTimers] = useState<number[]>([]);
  const [error, setError] = useState<string>('');

  // Load recent timers from localStorage
  useEffect(() => {
    const loadRecentTimers = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setRecentTimers(parsed.slice(0, MAX_HISTORY));
          }
        }
      } catch (e) {
        console.error('Error loading custom timer history:', e);
      }
    };

    if (isOpen) {
      loadRecentTimers();
      setMinutes('');
      setError('');
    }
  }, [isOpen]);

  const saveToHistory = (value: number) => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      let history: number[] = stored ? JSON.parse(stored) : [];
      
      // Remove duplicates and add new value at the beginning
      history = history.filter(v => v !== value);
      history.unshift(value);
      
      // Keep only last MAX_HISTORY items
      history = history.slice(0, MAX_HISTORY);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('Error saving custom timer history:', e);
    }
  };

  const validateAndConfirm = (value: number) => {
    if (value < MIN_MINUTES || value > MAX_MINUTES) {
      setError(`Please enter a value between ${MIN_MINUTES} and ${MAX_MINUTES} minutes`);
      return;
    }

    saveToHistory(value);
    onConfirm(value);
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseInt(minutes, 10);
    
    if (isNaN(value)) {
      setError('Please enter a valid number');
      return;
    }

    validateAndConfirm(value);
  };

  const handleRecentClick = (value: number) => {
    validateAndConfirm(value);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMinutes(e.target.value);
    setError('');
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-timer-title"
    >
      <div 
        className="bg-background-card rounded-2xl p-6 max-w-md w-full shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="custom-timer-title" className="text-2xl font-comfortaa font-bold text-neutral-50 mb-4">
          Custom Timer
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="minutes-input" className="block text-sm font-medium text-neutral-300 mb-2">
              Minutes:
            </label>
            <input
              id="minutes-input"
              type="number"
              min={MIN_MINUTES}
              max={MAX_MINUTES}
              value={minutes}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-background-interactive rounded-lg text-neutral-50 text-lg font-montserrat-light focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder={`${MIN_MINUTES}-${MAX_MINUTES}`}
              autoFocus
              aria-invalid={!!error}
              aria-describedby={error ? 'error-message' : undefined}
            />
            {error && (
              <p id="error-message" className="mt-2 text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
          </div>

          {recentTimers.length > 0 && (
            <div className="mb-6">
              <p className="text-sm text-neutral-400 mb-2">Last used:</p>
              <div className="flex gap-2 flex-wrap">
                {recentTimers.map((timer) => (
                  <button
                    key={timer}
                    type="button"
                    onClick={() => handleRecentClick(timer)}
                    className="px-4 py-2 bg-background-interactive rounded-lg text-neutral-300 text-sm font-medium hover:bg-primary-500/20 hover:text-primary-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
                    aria-label={`Set timer to ${timer} minutes`}
                  >
                    {timer}min
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-background-interactive rounded-lg text-neutral-300 font-medium hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 px-4 bg-primary-500 rounded-lg text-neutral-50 font-semibold hover:bg-primary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-background-card"
            >
              Set Timer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomTimerDialog;
