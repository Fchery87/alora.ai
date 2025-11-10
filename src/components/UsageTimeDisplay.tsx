import React from 'react';
import { Clock, AlertTriangle, TrendingUp } from 'lucide-react';

interface UsageTimeDisplayProps {
  todayUsage: number; // minutes
  sessionUsage: number; // minutes
  dailyLimit: number; // minutes
  sessionLimit: number; // minutes
  isApproachingLimit: boolean;
  hasExceededLimit: boolean;
  formatTime: (minutes: number) => string;
}

const UsageTimeDisplay: React.FC<UsageTimeDisplayProps> = ({
  todayUsage,
  sessionUsage,
  dailyLimit,
  sessionLimit,
  isApproachingLimit,
  hasExceededLimit,
  formatTime
}) => {
  const dailyPercentage = (todayUsage / dailyLimit) * 100;
  const sessionPercentage = (sessionUsage / sessionLimit) * 100;
  const dailyRemaining = Math.max(0, dailyLimit - todayUsage);
  const sessionRemaining = Math.max(0, sessionLimit - sessionUsage);

  const getStatusColor = (percentage: number, isExceeded: boolean) => {
    if (isExceeded) return 'text-semantic-danger';
    if (percentage >= 80) return 'text-semantic-warning';
    return 'text-semantic-success';
  };

  const getProgressBarColor = (percentage: number, isExceeded: boolean) => {
    if (isExceeded) return 'bg-semantic-danger';
    if (percentage >= 80) return 'bg-semantic-warning';
    return 'bg-semantic-success';
  };

  return (
    <div className="bg-background-elevated rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-neutral-50 flex items-center gap-2">
          <Clock className="w-5 h-5 text-semantic-accent" />
          Usage Time
        </h3>
        {(isApproachingLimit || hasExceededLimit) && (
          <div className="flex items-center gap-1 text-semantic-warning">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-medium">
              {hasExceededLimit ? 'Limit Reached' : 'Approaching Limit'}
            </span>
          </div>
        )}
      </div>

      {/* Daily Usage */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-neutral-100">Today's Usage</span>
          <span className={`text-sm font-bold ${getStatusColor(dailyPercentage, todayUsage >= dailyLimit)}`}>
            {formatTime(todayUsage)} / {formatTime(dailyLimit)}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-neutral-600/30 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(dailyPercentage, todayUsage >= dailyLimit)}`}
            style={{ width: `${Math.min(100, dailyPercentage)}%` }}
          />
        </div>
        
        {/* Remaining Time */}
        <div className="text-xs text-text-secondary">
          {dailyRemaining > 0 ? (
            <span>{formatTime(dailyRemaining)} remaining today</span>
          ) : (
            <span className="text-semantic-danger font-medium">Daily limit exceeded</span>
          )}
        </div>
      </div>

      {/* Session Usage */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-neutral-100">Current Session</span>
          <span className={`text-sm font-bold ${getStatusColor(sessionPercentage, sessionUsage >= sessionLimit)}`}>
            {formatTime(sessionUsage)} / {formatTime(sessionLimit)}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-neutral-600/30 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${getProgressBarColor(sessionPercentage, sessionUsage >= sessionLimit)}`}
            style={{ width: `${Math.min(100, sessionPercentage)}%` }}
          />
        </div>
        
        {/* Remaining Time */}
        <div className="text-xs text-text-secondary">
          {sessionRemaining > 0 ? (
            <span>{formatTime(sessionRemaining)} remaining in session</span>
          ) : (
            <span className="text-semantic-danger font-medium">Session limit exceeded</span>
          )}
        </div>
      </div>

      {/* Safety Guidelines */}
      <div className="bg-semantic-accent/10 border border-semantic-accent/30 rounded-lg p-3">
        <h4 className="text-sm font-semibold text-semantic-accent mb-2 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Usage Guidelines
        </h4>
        <ul className="space-y-1 text-xs text-neutral-100">
          <li>• Take breaks every 2-3 hours</li>
          <li>• Monitor baby's comfort regularly</li>
          <li>• Use timer for automatic shut-off</li>
          <li>• Lower volume for longer sessions</li>
        </ul>
      </div>

      {/* Warning Message */}
      {hasExceededLimit && (
        <div className="bg-semantic-danger/10 border border-semantic-danger/30 rounded-lg p-3">
          <p className="text-sm text-semantic-danger font-medium">
            ⚠️ For your baby's safety, consider taking a break from sound exposure. 
            Prolonged use, even at safe volumes, may affect hearing development.
          </p>
        </div>
      )}
    </div>
  );
};

export default UsageTimeDisplay;