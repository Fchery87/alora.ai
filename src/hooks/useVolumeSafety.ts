import { useState, useEffect, useRef, useCallback } from 'react';

export type SafetyZone = 'safe' | 'caution' | 'danger' | 'unknown';

interface VolumeSafetyState {
  currentDB: number;
  safetyZone: SafetyZone;
  isMonitoring: boolean;
  error: string | null;
  permissionDenied: boolean;
}

export function useVolumeSafety(enableMonitoring: boolean = false) {
  const [state, setState] = useState<VolumeSafetyState>({
    currentDB: 0,
    safetyZone: 'unknown',
    isMonitoring: false,
    error: null,
    permissionDenied: false,
  });

  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const getSafetyZone = useCallback((db: number): SafetyZone => {
    if (db >= 70) return 'danger';
    if (db >= 60) return 'caution';
    if (db >= 0) return 'safe';
    return 'unknown';
  }, []);

  const calculateDB = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate RMS (Root Mean Square) value
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const normalized = dataArray[i] / 255.0;
      sum += normalized * normalized;
    }
    const rms = Math.sqrt(sum / dataArray.length);

    // Convert to decibels
    // Using a reference value and scaling for typical microphone input
    // This is an approximation - real calibration would require known reference sound
    const db = rms > 0 ? 20 * Math.log10(rms) + 100 : 0;
    
    // Clamp to reasonable range
    const clampedDB = Math.max(0, Math.min(120, db));

    setState(prev => ({
      ...prev,
      currentDB: Math.round(clampedDB),
      safetyZone: getSafetyZone(clampedDB),
    }));

    // Continue monitoring
    animationFrameRef.current = requestAnimationFrame(calculateDB);
  }, [getSafetyZone]);

  const startMonitoring = useCallback(async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        } 
      });

      streamRef.current = stream;

      // Create audio context and analyzer
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      const microphone = audioContext.createMediaStreamSource(stream);
      microphoneRef.current = microphone;

      microphone.connect(analyser);

      setState(prev => ({
        ...prev,
        isMonitoring: true,
        error: null,
        permissionDenied: false,
      }));

      // Start the dB calculation loop
      calculateDB();
    } catch (error) {
      console.error('Error accessing microphone:', error);
      
      const isPermissionError = 
        error instanceof DOMException && 
        (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError');

      setState(prev => ({
        ...prev,
        isMonitoring: false,
        error: isPermissionError 
          ? 'Microphone access denied' 
          : 'Failed to access microphone',
        permissionDenied: isPermissionError,
      }));
    }
  }, [calculateDB]);

  const stopMonitoring = useCallback(() => {
    // Cancel animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Disconnect microphone
    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }

    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    analyserRef.current = null;

    setState(prev => ({
      ...prev,
      isMonitoring: false,
      currentDB: 0,
      safetyZone: 'unknown',
    }));
  }, []);

  // Effect to handle monitoring based on enableMonitoring prop
  useEffect(() => {
    if (enableMonitoring && !state.isMonitoring && !state.permissionDenied) {
      startMonitoring();
    } else if (!enableMonitoring && state.isMonitoring) {
      stopMonitoring();
    }
  }, [enableMonitoring, state.isMonitoring, state.permissionDenied, startMonitoring, stopMonitoring]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, [stopMonitoring]);

  return {
    ...state,
    startMonitoring,
    stopMonitoring,
  };
}
