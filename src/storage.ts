import type { AppSettings } from './types';

const STORAGE_KEY = 'weather-app-settings-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  designStyle: 'md3',
  themeMode: 'system',
  accentColor: 'sky',
  weatherSource: 'openmeteo',
  glassQuality: 'medium',
  blurIntensity: 70,
  onboarded: false,
  activeCityId: null,
  cities: [],
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}
