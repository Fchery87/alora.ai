import { useEffect, useState } from 'react';

interface VolumeGestureIndicatorProps {
  visible: boolean;
  volume: number;
  volumeDelta: number;
}

export function VolumeGestureIndicator({
  visible,
  volume,
  volumeDelta,
}: VolumeGestureIndicatorProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (visible) {
      setShow(true);
    } else {
      // Delay hiding to allow fade-out animation
      const timer = setTimeout(() => setShow(false), 300);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!show) return null;

  const displayVolume = Math.max(0, Math.min(100, volume));
  const barHeight = displayVolume;

  // Determine icon based on volume delta
  const getVolumeIcon = () => {
    if (volumeDelta > 0) {
      return '🔊'; // Volume up
    } else if (volumeDelta < 0) {
      return '🔉'; // Volume down
    }
    return '🔊';
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Volume ${displayVolume}%`}
      className={`
        fixed inset-0 flex items-center justify-center pointer-events-none z-50
        transition-opacity duration-300
        ${visible ? 'opacity-100' : 'opacity-0'}
      `}
    >
      <div className="bg-black/70 backdrop-blur-sm rounded-2xl p-6 flex flex-col items-center gap-4 shadow-2xl">
        {/* Volume Icon */}
        <div className="text-4xl" role="img" aria-label={volumeDelta > 0 ? 'Volume increasing' : 'Volume decreasing'}>
          {getVolumeIcon()}
        </div>

        {/* Vertical Volume Bar */}
        <div className="relative w-16 h-48 bg-gray-800 rounded-full overflow-hidden">
          {/* Volume Fill */}
          <div
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-500 to-blue-300 transition-all duration-200 ease-out rounded-full"
            style={{ height: `${barHeight}%` }}
          />
          
          {/* Volume Markers */}
          <div className="absolute inset-0 flex flex-col justify-between py-2">
            {[100, 75, 50, 25, 0].map((marker) => (
              <div
                key={marker}
                className="w-full h-px bg-gray-600/50"
                aria-hidden="true"
              />
            ))}
          </div>
        </div>

        {/* Volume Percentage */}
        <div className="text-white text-3xl font-bold tabular-nums">
          {displayVolume}%
        </div>

        {/* Change Indicator */}
        {volumeDelta !== 0 && (
          <div
            className={`
              text-sm font-medium
              ${volumeDelta > 0 ? 'text-green-400' : 'text-orange-400'}
            `}
          >
            {volumeDelta > 0 ? '↑' : '↓'} {Math.abs(volumeDelta)}%
          </div>
        )}
      </div>
    </div>
  );
}
