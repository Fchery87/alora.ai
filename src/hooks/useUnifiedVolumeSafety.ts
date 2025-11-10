import { useCallback } from 'react';
import { VOLUME_ZONES } from '../types/audio';

export type SafetyZone = 'safe' | 'caution' | 'danger';

export interface VolumeSafetyInfo {
  currentVolume: number;
  safetyZone: SafetyZone;
  zoneColor: string;
  zoneLabel: string;
  isSafe: boolean;
  recommendations: string[];
}

export function useUnifiedVolumeSafety() {
  // Get safety zone based on volume (0-100dB scale)
  const getSafetyZone = useCallback((volume: number): SafetyZone => {
    if (volume >= 60) return 'danger';
    if (volume >= 50) return 'caution';
    if (volume >= 0) return 'safe';
    return 'safe';
  }, []);

  // Get zone color
  const getZoneColor = useCallback((zone: SafetyZone): string => {
    switch (zone) {
      case 'safe':
        return '#10B981'; // Green
      case 'caution':
        return '#F59E0B'; // Yellow
      case 'danger':
        return '#EF4444'; // Red
      default:
        return '#6B7280'; // Gray
    }
  }, []);

  // Get zone display text
  const getZoneLabel = useCallback((zone: SafetyZone): string => {
    switch (zone) {
      case 'safe':
        return 'Safe Zone';
      case 'caution':
        return 'Caution Zone';
      case 'danger':
        return 'Danger Zone';
      default:
        return 'Unknown';
    }
  }, []);

  // Get safety recommendations
  const getRecommendations = useCallback((volume: number): string[] => {
    const zone = getSafetyZone(volume);
    const recommendations: string[] = [];

    switch (zone) {
      case 'safe':
        recommendations.push('✅ Volume is within AAP recommended range (≤50dB)');
        recommendations.push('Safe for extended baby listening');
        if (volume < 30) {
          recommendations.push('Very quiet - may need device closer to baby');
        }
        break;
      case 'caution':
        recommendations.push('⚠️ Approaching upper safety limit (50-60dB)');
        recommendations.push('Monitor volume and duration of use');
        recommendations.push('Consider reducing volume to ≤50dB for optimal safety');
        break;
      case 'danger':
        recommendations.push('🚨 DANGEROUS: Volume exceeds AAP safe limits (>60dB)');
        recommendations.push('🛑 IMMEDIATELY reduce volume to protect hearing');
        recommendations.push('High volume can cause permanent hearing damage');
        break;
    }

    return recommendations;
  }, [getSafetyZone]);

  // Get complete volume safety info
  const getVolumeSafetyInfo = useCallback((volume: number): VolumeSafetyInfo => {
    const zone = getSafetyZone(volume);
    const color = getZoneColor(zone);
    const label = getZoneLabel(zone);
    const recommendations = getRecommendations(volume);

    return {
      currentVolume: volume,
      safetyZone: zone,
      zoneColor: color,
      zoneLabel: label,
      isSafe: zone === 'safe',
      recommendations
    };
  }, [getSafetyZone, getZoneColor, getZoneLabel, getRecommendations]);

  // Get zone boundaries for UI display
  const getZoneBoundaries = useCallback(() => {
    return VOLUME_ZONES.map(zone => ({
      min: zone.min,
      max: zone.max,
      label: zone.label,
      color: zone.color,
      displayName: getZoneLabel(zone.label as SafetyZone)
    }));
  }, [getZoneLabel]);

  return {
    getSafetyZone,
    getZoneColor,
    getZoneLabel,
    getRecommendations,
    getVolumeSafetyInfo,
    getZoneBoundaries,
    VOLUME_ZONES: VOLUME_ZONES
  };
}
