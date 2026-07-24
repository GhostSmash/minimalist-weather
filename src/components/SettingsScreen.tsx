import {
  Palette, Sparkles, Sun, Moon, Monitor,
  GitBranch, Sparkle, AlertTriangle, CloudSun,
} from 'lucide-react';
import type { AppSettings, AccentColor, DesignStyle, GlassQuality, WeatherSource } from '../types';
import { ACCENT_COLORS, WEATHER_SOURCES } from '../theme';

interface Props {
  settings: AppSettings;
  onChange: (patch: Partial<AppSettings>) => void;
}

export default function SettingsScreen({ settings, onChange }: Props) {
  return (
    <div className="screen">
      <h2 style={{ fontSize: 28, fontWeight: 700, padding: '56px 4px 16px' }}>Настройки</h2>

      {/* Theme */}
      <div className="settings-group">
        <div className="settings-group-title">Оформление</div>
        <div className="settings-card glass">
          <div className="settings-row">
            <div>
              <div className="sr-label">Тема</div>
              <div className="sr-sub">Светлая, тёмная или системная</div>
            </div>
            <div className="segmented" style={{ maxWidth: 200 }}>
              {([
                { key: 'light' as const, icon: Sun, label: '' },
                { key: 'dark' as const, icon: Moon, label: '' },
                { key: 'system' as const, icon: Monitor, label: '' },
              ]).map(({ key, icon: Icon }) => (
                <button
                  key={key}
                  className={settings.themeMode === key ? 'active' : ''}
                  onClick={() => onChange({ themeMode: key })}
                  aria-label={key}
                >
                  <Icon size={16} />
                </button>
              ))}
            </div>
          </div>

          <div className="settings-row">
            <div>
              <div className="sr-label">Стиль дизайна</div>
              <div className="sr-sub">MD3 или Liquid Glass</div>
            </div>
            <div className="segmented" style={{ maxWidth: 200 }}>
              <button
                className={settings.designStyle === 'md3' ? 'active' : ''}
                onClick={() => onChange({ designStyle: 'md3' as DesignStyle })}
              >
                <Palette size={14} style={{ display: 'inline', marginRight: 4 }} />MD3
              </button>
              <button
                className={settings.designStyle === 'glass' ? 'active' : ''}
                onClick={() => onChange({ designStyle: 'glass' as DesignStyle })}
              >
                <Sparkles size={14} style={{ display: 'inline', marginRight: 4 }} />Glass
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MD3 accent colors */}
      {settings.designStyle === 'md3' && (
        <div className="settings-group">
          <div className="settings-group-title">Акцентный цвет (MD3)</div>
          <div className="settings-card glass">
            <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 16 }}>
              <div className="sr-label">Цветовая палитра</div>
              <div className="color-palette">
                {(Object.keys(ACCENT_COLORS) as AccentColor[]).map((key) => (
                  <button
                    key={key}
                    className={`color-swatch ${settings.accentColor === key ? 'selected' : ''}`}
                    style={{ background: ACCENT_COLORS[key].light }}
                    onClick={() => onChange({ accentColor: key })}
                    aria-label={ACCENT_COLORS[key].name}
                  />
                ))}
              </div>
              <div style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
                {ACCENT_COLORS[settings.accentColor].name}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Glass settings */}
      {settings.designStyle === 'glass' && (
        <div className="settings-group">
          <div className="settings-group-title">Liquid Glass настройки</div>
          <div className="settings-card glass">
            <div className="settings-row">
              <div>
                <div className="sr-label">Качество стекла</div>
                <div className="sr-sub">Low / Medium / High</div>
              </div>
              <div className="segmented" style={{ maxWidth: 180 }}>
                {(['low', 'medium', 'high'] as GlassQuality[]).map((q) => (
                  <button
                    key={q}
                    className={settings.glassQuality === q ? 'active' : ''}
                    onClick={() => onChange({ glassQuality: q })}
                  >
                    {q === 'low' ? 'Low' : q === 'medium' ? 'Med' : 'High'}
                  </button>
                ))}
              </div>
            </div>
            <div className="settings-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="sr-label">Интенсивность блюра</div>
                <span className="slider-value">{settings.blurIntensity}%</span>
              </div>
              <div className="slider-wrap" style={{ maxWidth: '100%' }}>
                <input
                  type="range"
                  className="slider"
                  min={0}
                  max={100}
                  value={settings.blurIntensity}
                  onChange={(e) => onChange({ blurIntensity: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="warning-banner">
              <AlertTriangle />
              <span>Использование сложных эффектов стекла может снижать производительность на слабых устройствах.</span>
            </div>
          </div>
        </div>
      )}

      {/* Data source */}
      <div className="settings-group">
        <div className="settings-group-title">Источник данных</div>
        <div className="settings-card glass">
          {(Object.keys(WEATHER_SOURCES) as WeatherSource[]).map((key) => (
            <div key={key} className="settings-row">
              <div>
                <div className="sr-label">{WEATHER_SOURCES[key].name}</div>
                <div className="sr-sub">{WEATHER_SOURCES[key].description}</div>
              </div>
              <button
                className={`switch ${settings.weatherSource === key ? 'on' : ''}`}
                onClick={() => onChange({ weatherSource: key })}
                aria-label={key}
              />
            </div>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="settings-group">
        <div className="settings-group-title">О проекте</div>
        <div className="about-card glass-elevated">
          <div className="about-logo">
            <CloudSun />
          </div>
          <div className="about-title">Open Weather</div>
          <div className="about-version">Версия 1.0.0 · Open Source</div>
          <div className="about-desc">
            Минималистичное приложение погоды с открытым исходным кодом.
            Данные предоставлены Open-Meteo API.
          </div>
          <div className="about-links">
            <a
              className="about-link"
              href="https://github.com/smashh"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitBranch />
              <div>
                <div>GitHub</div>
                <div className="al-sub">github.com/smashh</div>
              </div>
            </a>
            <div className="about-link" style={{ cursor: 'default' }}>
              <Sparkle style={{ stroke: '#4A9EEF' }} />
              <div>
                <div>AI-соразработчик</div>
                <div className="al-sub">Gemini AI · Google</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ height: 16 }} />
    </div>
  );
}
