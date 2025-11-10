Cross-platform native app (iOS/Android).

### Architecture
- App UI + State
- Audio Engine (native bridges)
- Safety Module (volume caps, envelopes, dB sensing)
- Persistence (local storage, packaged audio)

### Audio
Loop points; 300–500ms cross-fades; smooth Colic envelope (attack/decay/sustain).

### Safety
Mic-based dB estimator (opt-in); hard gain caps.

### Background
iOS AVAudioSession + Now Playing; Android Foreground service.

### Privacy
No analytics, no accounts, offline-first.

### CI/CD
Loop integrity tests, long playback soak tests.
