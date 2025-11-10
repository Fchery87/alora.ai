import { useState } from 'react';
import { SafetyZone, VolumeSafetyInfo } from '../hooks/useUnifiedVolumeSafety';
import { useUnifiedVolumeSafety } from '../hooks/useUnifiedVolumeSafety';
import { Volume2, VolumeX, AlertTriangle, Info } from 'lucide-react';

interface VolumeSafetyIndicatorProps {
  isPlaying: boolean;
  currentVolume?: number; // Add currentVolume prop to get volume from audio player
  volumeSafetyInfo?: VolumeSafetyInfo; // Pre-calculated safety info from parent
}

export function VolumeSafetyIndicator({ isPlaying, currentVolume = 60, volumeSafetyInfo }: VolumeSafetyIndicatorProps) {
  const [showTips, setShowTips] = useState(false);
  const { getZoneBoundaries, getVolumeSafetyInfo } = useUnifiedVolumeSafety();
  
  // Use provided safety info if available, otherwise calculate locally
  let localVolumeInfo: VolumeSafetyInfo;
  if (volumeSafetyInfo) {
    localVolumeInfo = volumeSafetyInfo;
  } else {
    // Fallback calculation if no info provided
    localVolumeInfo = getVolumeSafetyInfo(currentVolume);
  }
  
  // Get zone boundaries for UI display
  const boundaries = getZoneBoundaries();
  
  // For backward compatibility with existing props
  const safetyZone = localVolumeInfo.safetyZone;
  const currentDB = localVolumeInfo.currentVolume;

  const getZoneColor = (zone: SafetyZone): string => {
    switch (zone) {
      case 'safe':
        return 'bg-green-500';
      case 'caution':
        return 'bg-yellow-500';
      case 'danger':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getZoneText = (zone: SafetyZone): string => {
    switch (zone) {
      case 'safe':
        return 'Safe';
      case 'caution':
        return 'Caution - Monitor Volume';
      case 'danger':
        return 'Too Loud!';
      default:
        return 'Unknown';
    }
  };

  const getTextColor = (zone: SafetyZone): string => {
    switch (zone) {
      case 'safe':
        return 'text-green-400';
      case 'caution':
        return 'text-yellow-400';
      case 'danger':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getDBPercentage = (): number => {
    // Map 0-100 dB to 0-100%
    return Math.min(100, Math.max(0, currentDB));
  };

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm rounded-lg p-4 border border-gray-800">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-gray-400" />
          <h3 className="text-sm font-medium text-gray-300">Volume Safety Monitor</h3>
          {isPlaying && (
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Audio Playing" />
          )}
        </div>
        <button
          onClick={() => setShowTips(!showTips)}
          className="p-1 hover:bg-gray-800 rounded transition-colors"
          aria-label="Toggle safety tips"
        >
          <Info className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      {/* Safety Tips (Collapsible) */}
      {showTips && (
        <div className="mb-3 p-3 bg-blue-900/20 border border-blue-800/50 rounded text-xs text-gray-300 space-y-1">
          <p>• <strong>Recommended:</strong> ~40-50dB at baby's ears</p>
          <p>• <strong>Safe Range:</strong> 0-50dB (AAP Guidelines)</p>
          <p>• <strong>Caution:</strong> 50-60dB - monitor carefully</p>
          <p>• <strong>Danger:</strong> 60+dB - can damage hearing</p>
          <p>• <strong>Distance:</strong> Keep phone 2+ meters from crib</p>
        </div>
      )}

      {/* Volume Safety Display */}
      <div className="space-y-3">
        {/* dB Reading */}
        <div className="text-center">
          <div className={`text-4xl font-bold ${getTextColor(safetyZone)} mb-1`}>
            {currentDB} <span className="text-2xl">dB</span>
          </div>
          <div className={`text-sm font-medium ${getTextColor(safetyZone)}`}>
            {getZoneText(safetyZone)}
          </div>
        </div>

        {/* Visual dB Meter */}
        <div className="relative h-8 bg-gray-800 rounded-full overflow-hidden">
          {/* Background zones using proper boundaries */}
          <div className="absolute inset-0 flex">
            {/* Safe zone (0-50dB) */}
            <div 
              className="h-full bg-green-900/30 rounded-l-full"
              style={{ width: `${(50 / 100) * 100}%` }}
            ></div>
            {/* Caution zone (50-60dB) */}
            <div 
              className="h-full bg-yellow-900/30"
              style={{ width: `${(10 / 100) * 100}%` }}
            ></div>
            {/* Danger zone (60-100dB) */}
            <div 
              className="h-full bg-red-900/30 rounded-r-full"
              style={{ width: `${(40 / 100) * 100}%` }}
            ></div>
          </div>

          {/* Current level indicator */}
          <div
            className={`absolute left-0 top-0 h-full ${getZoneColor(safetyZone)} transition-all duration-200`}
            style={{ width: `${getDBPercentage()}%` }}
          >
            <div className="absolute right-0 top-0 h-full w-1 bg-white shadow-lg"></div>
          </div>

          {/* Scale markers */}
          <div className="absolute inset-0 flex items-center justify-between px-2 text-[10px] font-medium text-white pointer-events-none">
            <span>0</span>
            <span className="opacity-70">50</span>
            <span className="opacity-70">60</span>
            <span>100</span>
          </div>
        </div>

        {/* Safety Recommendations */}
        <div className="space-y-2">
          {localVolumeInfo.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start gap-2 text-xs">
              {recommendation.includes('🚨') || recommendation.includes('🛑') ? (
                <VolumeX className="w-3 h-3 text-red-500 flex-shrink-0 mt-0.5" />
              ) : (
                <div className="w-1 h-1 bg-gray-400 rounded-full flex-shrink-0 mt-2"></div>
              )}
              <span className={
                recommendation.includes('🚨') || recommendation.includes('🛑') 
                  ? 'text-red-400 font-medium' 
                  : 'text-gray-300'
              }>
                {recommendation}
              </span>
            </div>
          ))}
        </div>

        {/* Zone Status Indicators */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          {boundaries.map((boundary) => (
            <div 
              key={boundary.label}
              className={`p-2 rounded text-center ${
                safetyZone === boundary.label 
                  ? `bg-${boundary.color.replace('#', '')}-900/30 border border-${boundary.color.replace('#', '')}-500/50` 
                  : 'bg-gray-800/50'
              }`}
            >
              <div 
                className="w-2 h-2 rounded-full mx-auto mb-1"
                style={{ backgroundColor: boundary.color }}
              ></div>
              <div className="font-medium">{boundary.displayName}</div>
              <div className="text-gray-400">{boundary.min}-{boundary.max}dB</div>
            </div>
          ))}
        </div>

        {/* Calibration Note */}
        <button
          onClick={() => setShowTips(!showTips)}
          className="w-full text-center text-xs text-gray-500 hover:text-gray-400 transition-colors"
        >
          Tap to {showTips ? 'hide' : 'view'} safety guidelines
        </button>
      </div>
    </div>
  );
}
