import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Settings, Play, Square, ChevronRight, ChevronLeft, Check, AlertTriangle, Info } from 'lucide-react';
import { useCalibrationMode } from '../hooks/useCalibrationMode';

interface CalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CalibrationModal: React.FC<CalibrationModalProps> = ({ isOpen, onClose }) => {
  const calibration = useCalibrationMode();
  const [measuredDb, setMeasuredDb] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      calibration.cancelCalibration();
      setMeasuredDb('');
      setIsPlaying(false);
    }
  }, [isOpen, calibration.cancelCalibration]);

  const handlePlayTone = async () => {
    if (isPlaying) return;
    
    setIsPlaying(true);
    const success = await calibration.playCalibrationTone(calibration.currentCalibrationStep?.volume || 0);
    
    if (success) {
      // Stop playing after 3 seconds
      setTimeout(() => {
        setIsPlaying(false);
      }, 3000);
    } else {
      setIsPlaying(false);
    }
  };

  const handleRecordMeasurement = () => {
    const db = parseFloat(measuredDb);
    if (!isNaN(db) && db >= 20 && db <= 100) {
      calibration.recordMeasuredLevel(db);
      setMeasuredDb('');
    }
  };

  const handleNext = () => {
    if (calibration.currentStep < 4) {
      calibration.nextStep();
    } else {
      calibration.completeCalibration();
      onClose();
    }
  };

  const handlePrevious = () => {
    if (calibration.currentStep > 0) {
      calibration.previousStep();
    }
  };

  const handleStartCalibration = () => {
    calibration.startCalibration();
  };

  const handleResetCalibration = () => {
    calibration.resetCalibration();
    onClose();
  };

  if (!isOpen) return null;

  const isLastStep = calibration.currentStep === 4;
  const canProceed = calibration.currentStep === 0 || 
                    (calibration.currentStep > 0 && calibration.currentStep < 3) ||
                    (calibration.currentStep === 3 && measuredDb) ||
                    isLastStep;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-background-elevated rounded-xl p-6 max-w-md mx-auto w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-neutral-50 flex items-center gap-2">
            <Settings className="w-5 h-5 text-semantic-accent" />
            Sound Calibration
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background-interactive rounded-lg transition-colors"
            aria-label="Close calibration"
          >
            ×
          </button>
        </div>

        {/* Calibration Status */}
        {calibration.settings.isCalibrated && !calibration.isCalibrating && (
          <div className="mb-6 p-4 bg-semantic-success/10 border border-semantic-success/30 rounded-lg">
            <div className="flex items-start gap-3">
              <Check className="w-5 h-5 text-semantic-success flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-semantic-success mb-1">Device Calibrated</p>
                <p className="text-sm text-neutral-100">
                  {calibration.settings.deviceModel} • Offset: {calibration.settings.deviceCalibrationOffset}dB
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  Calibrated on {new Date(calibration.settings.calibrationDate!).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={handleResetCalibration}
              className="mt-3 w-full py-2 bg-semantic-danger text-white rounded-lg font-medium hover:bg-semantic-danger/90 transition-colors"
            >
              Reset Calibration
            </button>
          </div>
        )}

        {/* Calibration Steps */}
        {calibration.isCalibrating ? (
          <div className="space-y-6">
            {/* Progress Indicator */}
            <div className="flex items-center justify-between mb-4">
              {[0, 1, 2, 3, 4].map((step) => (
                <div
                  key={step}
                  className={`flex-1 h-1 rounded-full mx-1 ${
                    step <= calibration.currentStep ? 'bg-semantic-accent' : 'bg-neutral-600'
                  }`}
                />
              ))}
            </div>

            {/* Current Step */}
            <div className="bg-background-interactive rounded-xl p-6">
              <h3 className="text-lg font-semibold text-neutral-100 mb-2">
                {calibration.currentCalibrationStep?.title}
              </h3>
              <p className="text-text-secondary mb-4">
                {calibration.currentCalibrationStep?.description}
              </p>
              
              {calibration.currentCalibrationStep?.instruction && (
                <div className="bg-semantic-accent/10 border border-semantic-accent/30 rounded-lg p-3 mb-4">
                  <p className="text-sm text-semantic-accent">
                    {calibration.currentCalibrationStep.instruction}
                  </p>
                </div>
              )}

              {/* Volume Display */}
              {calibration.currentCalibrationStep?.volume > 0 && (
                <div className="text-center mb-4">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-600/30 rounded-lg">
                    <Volume2 className="w-5 h-5 text-semantic-accent" />
                    <span className="text-2xl font-bold text-neutral-100">
                      {calibration.currentCalibrationStep.volume}%
                    </span>
                  </div>
                  <p className="text-sm text-text-secondary mt-2">
                    Expected: ~{calibration.getActualDbLevel(calibration.currentCalibrationStep.volume)}dB
                  </p>
                </div>
              )}

              {/* Play Tone Button */}
              {calibration.currentCalibrationStep?.volume > 0 && (
                <div className="mb-4">
                  <button
                    onClick={handlePlayTone}
                    disabled={isPlaying}
                    className={`w-full py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                      isPlaying
                        ? 'bg-neutral-600 text-neutral-300 cursor-not-allowed'
                        : 'bg-semantic-accent text-white hover:bg-semantic-accent/90'
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <Square className="w-5 h-5" />
                        Playing Tone...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5" />
                        Play Test Tone
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Measurement Input */}
              {calibration.currentStep >= 1 && calibration.currentStep <= 3 && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-sm font-medium text-neutral-100">Measured dB Level:</span>
                    <div className="flex gap-2 mt-1">
                      <input
                        type="number"
                        value={measuredDb}
                        onChange={(e) => setMeasuredDb(e.target.value)}
                        placeholder="Enter measured dB"
                        className="flex-1 px-3 py-2 bg-background-elevated border border-neutral-600 rounded-lg text-neutral-100 placeholder-text-secondary"
                        min="20"
                        max="100"
                        step="0.1"
                      />
                      <button
                        onClick={handleRecordMeasurement}
                        disabled={!measuredDb || isNaN(parseFloat(measuredDb))}
                        className="px-4 py-2 bg-semantic-success text-white rounded-lg font-medium hover:bg-semantic-success/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Record
                      </button>
                    </div>
                  </label>
                  
                  {/* Recorded Measurements */}
                  {calibration.measuredLevels.length > 0 && (
                    <div className="text-sm text-text-secondary">
                      Recorded: {calibration.measuredLevels.join('dB, ')}dB
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="flex gap-3">
              <button
                onClick={handlePrevious}
                disabled={calibration.currentStep === 0}
                className="flex-1 py-3 bg-background-interactive rounded-lg font-medium text-neutral-100 hover:bg-background-interactive/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              
              <button
                onClick={handleNext}
                disabled={!canProceed}
                className="flex-1 py-3 bg-semantic-accent text-white rounded-lg font-medium hover:bg-semantic-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLastStep ? (
                  <>
                    <Check className="w-4 h-4" />
                    Complete
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Start Calibration */
          <div className="space-y-6">
            <div className="bg-semantic-warning/10 border border-semantic-warning/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-semantic-warning flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-semantic-warning mb-2">Before You Start</p>
                  <ul className="text-sm text-neutral-100 space-y-1">
                    <li>• You'll need a sound level meter app</li>
                    <li>• Find a quiet room for testing</li>
                    <li>• Position phone 1 meter from meter</li>
                    <li>• Process takes about 5 minutes</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-semantic-accent/10 border border-semantic-accent/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-semantic-accent flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-semantic-accent mb-2">Why Calibrate?</p>
                  <p className="text-sm text-neutral-100">
                    Different devices produce different volume levels. Calibration ensures 
                    the displayed dB levels match actual sound output for accurate safety monitoring.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleStartCalibration}
              className="w-full py-3 bg-semantic-accent text-white rounded-lg font-medium hover:bg-semantic-accent/90 transition-colors flex items-center justify-center gap-2"
            >
              <Settings className="w-5 h-5" />
              Start Calibration
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalibrationModal;