// EcoTrack Configuration
// Override via window.ECOTRACK_API_URL before loading this script,
// or switch between localhost (web) and 10.0.2.2 (Android emulator).

const CONFIG = {
  API_BASE_URL:
    (typeof window !== 'undefined' && window.ECOTRACK_API_URL) ||
    'http://localhost:8080',
};

window.CONFIG = CONFIG;
