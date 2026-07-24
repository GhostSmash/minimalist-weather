import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, MapPin } from 'lucide-react';
import type { AppSettings, SavedCity, WeatherData, AstroData } from './types';
import { loadSettings, saveSettings } from './storage';
import { applyTheme, applyGlassSettings, watchSystemTheme } from './theme';
import { fetchWeather, getAstroData } from './weatherApi';
import Onboarding from './components/Onboarding';
import BottomBar from './components/BottomBar';
import CityDropdown from './components/CityDropdown';
import WeatherScreen from './components/WeatherScreen';
import SettingsScreen from './components/SettingsScreen';

type Tab = 'weather' | 'settings';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [tab, setTab] = useState<Tab>('weather');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [astro, setAstro] = useState<AstroData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeCity = settings.cities.find((c) => c.id === settings.activeCityId) ?? null;

  useEffect(() => {
    applyTheme(settings.themeMode, settings.accentColor, settings.designStyle);
    applyGlassSettings(settings.glassQuality, settings.blurIntensity);
  }, [settings.themeMode, settings.accentColor, settings.designStyle, settings.glassQuality, settings.blurIntensity]);

  useEffect(() => {
    return watchSystemTheme(() => {
      if (settings.themeMode === 'system') {
        applyTheme('system', settings.accentColor, settings.designStyle);
      }
    });
  }, [settings.themeMode, settings.accentColor, settings.designStyle]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const loadWeather = useCallback(async (city: SavedCity) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeather(city);
      setWeather(data);
      setAstro(getAstroData(data));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось загрузить погоду');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeCity) loadWeather(activeCity);
  }, [activeCity?.id, loadWeather]);

  if (!settings.onboarded) {
    return (
      <>
        <div className="mesh-bg">
          <div className="mesh-blob" />
          <div className="mesh-blob" />
          <div className="mesh-blob" />
          <div className="mesh-blob" />
        </div>
        <Onboarding
          onComplete={(s) => updateSettings({ ...s, onboarded: true })}
        />
      </>
    );
  }

  const showCityPrompt = !activeCity;

  return (
    <>
      <div className="mesh-bg">
        <div className="mesh-blob" />
        <div className="mesh-blob" />
        <div className="mesh-blob" />
        <div className="mesh-blob" />
      </div>

      <div className="app">
        <div className="city-pill glass" onClick={() => setDropdownOpen(true)}>
          <MapPin size={14} stroke="var(--accent)" />
          <span className="city-name">{activeCity?.name ?? 'Выбрать город'}</span>
        </div>

        <div className="app-content">
          {tab === 'settings' ? (
            <SettingsScreen settings={settings} onChange={updateSettings} />
          ) : showCityPrompt ? (
            <div className="error-state" style={{ paddingTop: 120 }}>
              <MapPin size={48} stroke="var(--on-surface-variant)" strokeWidth={1.5} />
              <div className="err-msg">Выберите город, чтобы увидеть погоду</div>
              <button className="retry-btn" onClick={() => setDropdownOpen(true)}>
                Выбрать город
              </button>
            </div>
          ) : loading ? (
            <div className="loading-state" style={{ paddingTop: 120 }}>
              <div className="spinner" />
              <div className="err-msg">Загрузка погоды...</div>
            </div>
          ) : error ? (
            <div className="error-state" style={{ paddingTop: 120 }}>
              <AlertCircle size={48} stroke="var(--on-surface-variant)" strokeWidth={1.5} />
              <div className="err-msg">{error}</div>
              <button className="retry-btn" onClick={() => activeCity && loadWeather(activeCity)}>
                Повторить
              </button>
            </div>
          ) : weather && astro && activeCity ? (
            <WeatherScreen weather={weather} astro={astro} />
          ) : null}
        </div>

        <BottomBar
          activeTab={tab}
          activeCity={activeCity}
          onWeather={() => setTab('weather')}
          onCity={() => setDropdownOpen(true)}
          onSettings={() => setTab('settings')}
          dimmed={dropdownOpen}
        />
      </div>

      {dropdownOpen && (
        <CityDropdown
          cities={settings.cities}
          activeCityId={settings.activeCityId}
          onSelect={(c) => updateSettings({ activeCityId: c.id })}
          onAdd={(c) => updateSettings({
            cities: [...settings.cities.filter((x) => x.id !== c.id), c],
            activeCityId: c.id,
          })}
          onRemove={(id) => updateSettings({
            cities: settings.cities.filter((x) => x.id !== id),
            activeCityId: settings.activeCityId === id
              ? (settings.cities.find((x) => x.id !== id)?.id ?? null)
              : settings.activeCityId,
          })}
          onClose={() => setDropdownOpen(false)}
        />
      )}
    </>
  );
}
