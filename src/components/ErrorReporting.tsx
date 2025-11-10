import React, { useState, useCallback } from 'react';
import { Send, X, AlertTriangle, Bug, MessageSquare, CheckCircle } from 'lucide-react';
import { useErrorLogging, ErrorLogEntry } from '../hooks/useErrorLogging';

interface ErrorReport {
  id: string;
  timestamp: number;
  errorId?: string;
  category: 'audio' | 'network' | 'ui' | 'performance' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  stepsToReproduce: string;
  expectedBehavior: string;
  actualBehavior: string;
  userAgent: string;
  connectionStatus: 'online' | 'offline';
  userEmail?: string;
  attachments?: string[];
  status: 'pending' | 'sent' | 'failed';
}

interface ErrorReportingProps {
  onClose: () => void;
  error?: ErrorLogEntry | null;
  onSubmit?: (report: ErrorReport) => Promise<void>;
}

const ErrorReporting: React.FC<ErrorReportingProps> = ({
  onClose,
  error,
  onSubmit
}) => {
  const { logs, stats } = useErrorLogging();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formData, setFormData] = useState<Partial<ErrorReport>>({
    category: 'other',
    severity: 'medium',
    description: '',
    stepsToReproduce: '',
    expectedBehavior: '',
    actualBehavior: '',
    userEmail: ''
  });

  const categories = [
    { value: 'audio', label: 'Audio/Sound Issues', description: 'Problems with sound playback, loading, or quality' },
    { value: 'network', label: 'Network/Connection', description: 'Internet connection problems or slow loading' },
    { value: 'ui', label: 'User Interface', description: 'Visual issues, buttons not working, or layout problems' },
    { value: 'performance', label: 'Performance', description: 'App is slow, freezes, or uses too much battery' },
    { value: 'other', label: 'Other', description: 'Issues that don\'t fit into other categories' }
  ];

  const severityLevels = [
    { value: 'low', label: 'Low', description: 'Minor inconvenience, app still works' },
    { value: 'medium', label: 'Medium', description: 'Some features not working properly' },
    { value: 'high', label: 'High', description: 'Major features broken or unusable' },
    { value: 'critical', label: 'Critical', description: 'App completely broken or unsafe' }
  ];

  const handleInputChange = useCallback((field: keyof ErrorReport, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const generateReportId = useCallback(() => {
    return `report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const buildErrorReport = useCallback((): ErrorReport => {
    return {
      id: generateReportId(),
      timestamp: Date.now(),
      errorId: error?.id,
      category: formData.category || 'other',
      severity: formData.severity || 'medium',
      description: formData.description || '',
      stepsToReproduce: formData.stepsToReproduce || '',
      expectedBehavior: formData.expectedBehavior || '',
      actualBehavior: formData.actualBehavior || '',
      userAgent: navigator.userAgent,
      connectionStatus: navigator.onLine ? 'online' : 'offline',
      userEmail: formData.userEmail,
      status: 'pending'
    };
  }, [formData, error, generateReportId]);

  const submitReport = useCallback(async () => {
    if (!formData.description || !formData.stepsToReproduce) {
      alert('Please fill in the required fields: Description and Steps to Reproduce');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const report = buildErrorReport();
      
      // Log the report submission
      console.log('Submitting error report:', report);
      
      // Call the onSubmit callback if provided
      if (onSubmit) {
        await onSubmit(report);
      } else {
        // Default submission - store in localStorage for now
        const reports = JSON.parse(localStorage.getItem('alora-error-reports') || '[]');
        reports.push(report);
        localStorage.setItem('alora-error-reports', JSON.stringify(reports));
        
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      setIsSubmitted(true);
      
      // Auto-close after success
      setTimeout(() => {
        onClose();
      }, 3000);
      
    } catch (error) {
      console.error('Failed to submit error report:', error);
      alert('Failed to submit report. Please try again or contact support directly.');
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, buildErrorReport, onSubmit, onClose]);

  if (isSubmitted) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
        <div className="bg-background-elevated rounded-xl p-6 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-400" aria-hidden="true" />
          </div>
          <h3 className="text-xl font-comfortaa font-semibold text-neutral-50 mb-2">
            Report Submitted Successfully
          </h3>
          <p className="text-neutral-100 mb-4">
            Thank you for helping us improve Alora! We've received your report and will investigate the issue.
          </p>
          <button
            onClick={onClose}
            className="w-full py-3 px-4 bg-primary-500 hover:bg-primary-600 rounded-lg font-medium text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true">
      <div className="bg-background-elevated rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start gap-3 mb-6">
          <div className="w-12 h-12 bg-status-danger/20 rounded-full flex items-center justify-center flex-shrink-0">
            <Bug className="w-6 h-6 text-status-danger" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-comfortaa font-semibold text-neutral-50 mb-1">
              Report an Issue
            </h2>
            <p className="text-sm text-text-secondary">
              Help us improve Alora by reporting problems you're experiencing.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-text-secondary hover:text-neutral-200 p-2 rounded-full hover:bg-background-interactive transition-colors"
            aria-label="Close error reporting dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Error Info */}
        {error && (
          <div className="bg-status-danger/10 border border-status-danger/20 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-status-danger" aria-hidden="true" />
              <span className="text-sm font-medium text-status-danger">
                Related Error Detected
              </span>
            </div>
            <p className="text-xs text-neutral-300 mb-2">
              <strong>Type:</strong> {error.type} | <strong>Severity:</strong> {error.severity}
            </p>
            <p className="text-xs text-neutral-300">
              <strong>Message:</strong> {error.message}
            </p>
          </div>
        )}

        {/* Form */}
        <div className="space-y-6">
          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-semibold text-neutral-200 mb-2">
              What type of issue are you experiencing? *
            </label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => handleInputChange('category', e.target.value as ErrorReport['category'])}
              className="w-full p-3 bg-background-interactive rounded-lg text-neutral-100 border-0 focus:outline-none focus:ring-2 focus:ring-primary-500"
              required
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-text-secondary mt-1">
              {categories.find(c => c.value === formData.category)?.description}
            </p>
          </div>

          {/* Severity */}
          <div>
            <label htmlFor="severity" className="block text-sm font-semibold text-neutral-200 mb-2">
              How serious is this issue?
            </label>
            <div className="grid grid-cols-2 gap-2">
              {severityLevels.map((level) => (
                <label
                  key={level.value}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                    formData.severity === level.value
                      ? 'border-primary-500 bg-primary-500/10'
                      : 'border-background-interactive hover:border-primary-500/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="severity"
                    value={level.value}
                    checked={formData.severity === level.value}
                    onChange={(e) => handleInputChange('severity', e.target.value as ErrorReport['severity'])}
                    className="sr-only"
                  />
                  <div className="text-sm font-medium text-neutral-200">{level.label}</div>
                  <div className="text-xs text-text-secondary">{level.description}</div>
                </label>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-semibold text-neutral-200 mb-2">
              What went wrong? *
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe the problem you're experiencing..."
              className="w-full p-3 bg-background-interactive rounded-lg text-neutral-100 border-0 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              required
            />
          </div>

          {/* Steps to Reproduce */}
          <div>
            <label htmlFor="steps" className="block text-sm font-semibold text-neutral-200 mb-2">
              What steps did you take when this happened? *
            </label>
            <textarea
              id="steps"
              value={formData.stepsToReproduce}
              onChange={(e) => handleInputChange('stepsToReproduce', e.target.value)}
              placeholder="1. Open the app... 2. Click on... 3. This happened..."
              className="w-full p-3 bg-background-interactive rounded-lg text-neutral-100 border-0 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={3}
              required
            />
          </div>

          {/* Expected vs Actual */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="expected" className="block text-sm font-semibold text-neutral-200 mb-2">
                What did you expect to happen?
              </label>
              <textarea
                id="expected"
                value={formData.expectedBehavior}
                onChange={(e) => handleInputChange('expectedBehavior', e.target.value)}
                placeholder="I expected the sound to start playing..."
                className="w-full p-3 bg-background-interactive rounded-lg text-neutral-100 border-0 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
            <div>
              <label htmlFor="actual" className="block text-sm font-semibold text-neutral-200 mb-2">
                What actually happened?
              </label>
              <textarea
                id="actual"
                value={formData.actualBehavior}
                onChange={(e) => handleInputChange('actualBehavior', e.target.value)}
                placeholder="Instead, the app showed an error..."
                className="w-full p-3 bg-background-interactive rounded-lg text-neutral-100 border-0 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
          </div>

          {/* Advanced Options */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-sm text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              {showAdvanced ? 'Hide' : 'Show'} Advanced Options
            </button>

            {showAdvanced && (
              <div className="mt-4 space-y-4 p-4 bg-background-interactive rounded-lg">
                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-neutral-200 mb-2">
                    Email (optional)
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={formData.userEmail}
                    onChange={(e) => handleInputChange('userEmail', e.target.value)}
                    placeholder="your.email@example.com"
                    className="w-full p-3 bg-background-elevated rounded-lg text-neutral-100 border-0 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <p className="text-xs text-text-secondary mt-1">
                    We'll only use this to follow up about this specific issue.
                  </p>
                </div>

                <div className="text-xs text-text-secondary">
                  <strong>Technical Information (auto-included):</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Browser: {navigator.userAgent}</li>
                    <li>Connection: {navigator.onLine ? 'Online' : 'Offline'}</li>
                    <li>Time: {new Date().toLocaleString()}</li>
                    {error && <li>Error ID: {error.id}</li>}
                    <li>Current URL: {window.location.href}</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-8">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-3 px-4 bg-background-interactive hover:bg-background-interactive/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium text-neutral-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={submitReport}
            disabled={isSubmitting || !formData.description || !formData.stepsToReproduce}
            className="flex-1 py-3 px-4 bg-status-danger hover:bg-status-danger/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" aria-hidden="true" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                Submit Report
              </>
            )}
          </button>
        </div>

        {/* Privacy Notice */}
        <p className="text-xs text-text-secondary mt-4 text-center">
          Your report helps us improve Alora. We don't share personal information and only use it to fix issues.
        </p>
      </div>
    </div>
  );
};

export default ErrorReporting;