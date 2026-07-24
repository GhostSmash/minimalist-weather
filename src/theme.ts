import type { AccentColor, ThemeMode, DesignStyle, GlassQuality, WeatherSource } from './types';

export const ACCENT_COLORS: Record<AccentColor, { name: string; light: string; dark: string; onColor: string }> = {
  yellow: { name: 'Muted Yellow', light: '#E8C46A', dark: '#D4AC4A', onColor: '#3D2F00' },
  pink: { name: 'Soft Pink', light: '#F4B4C4', dark: '#E088A0', onColor: '#3D0F1A' },
  sky: { name: 'Sky Blue', light: '#A8D0E8', dark: '#6FA8D8', onColor: '#00253D' },
  green: { name: 'Pastel Green', light: '#B5DCA8', dark: '#7FBF6E', onColor: '#0F3D00' },
  lavender: { name: 'Lavender', light: '#D0C4E8', dark: '#A898D0', onColor: '#1A0F3D' },
};

export const WEATHER_SOURCES: Record<WeatherSource, { name: string; description: string }> = {
  openmeteo: { name: 'Open-Meteo', description: 'Бесплатный, без API-ключа' },
  weatherapi: { name: 'WeatherAPI', description: 'Требуется API-ключ' },
  metno: { name: 'Met.no', description: 'Норвежский метеорологический институт' },
};

export function applyTheme(mode: ThemeMode, accent: AccentColor, style: DesignStyle) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = mode === 'dark' || (mode === 'system' && prefersDark);

  root.dataset.theme = isDark ? 'dark' : 'light';
  root.dataset.style = style;
  root.dataset.accent = accent;

  const colors = ACCENT_COLORS[accent];
  const accentColor = isDark ? colors.dark : colors.light;
  root.style.setProperty('--accent', accentColor);
  root.style.setProperty('--on-accent', colors.onColor);
}

export function applyGlassSettings(quality: GlassQuality, blur: number) {
  const root = document.documentElement;
  const blurMap: Record<GlassQuality, number> = { low: 8, medium: 18, high: 28 };
  const baseBlur = blurMap[quality];
  const userFactor = blur / 100;
  const finalBlur = Math.round(baseBlur * (0.5 + userFactor));
  root.style.setProperty('--glass-blur', `${finalBlur}px`);
  root.style.setProperty('--glass-blur-modal', `${finalBlur + 12}px`);
  root.style.setProperty('--glass-saturate', quality === 'low' ? '140%' : '200%');
}

export function watchSystemTheme(callback: () => void) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => callback();
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}
