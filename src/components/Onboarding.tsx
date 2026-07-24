import { useState } from 'react';
import {
  Sun, Moon, Monitor, Palette, Sparkles, Check,
  Database, CloudSun,
} from 'lucide-react';
import type { DesignStyle, ThemeMode, WeatherSource, AccentColor } from '../types';
import { WEATHER_SOURCES, ACCENT_COLORS } from '../theme';

interface Props {
  onComplete: (s: { designStyle: DesignStyle; themeMode: ThemeMode; weatherSource: WeatherSource; accentColor: AccentColor }) => void;
}

export default function Onboarding({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [designStyle, setDesignStyle] = useState<DesignStyle>('md3');
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [weatherSource, setWeatherSource] = useState<WeatherSource>('openmeteo');
  const [accentColor, setAccentColor] = useState<AccentColor>('sky');
  const next = () => {
    if (step < 3) setStep(step + 1);
    else onComplete({ designStyle, themeMode, weatherSource, accentColor });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal glass-elevated">
        {step === 0 && (
          <div className="onboard-step" style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{
              width: 80, height: 80, borderRadius: 24,
              background: 'var(--accent)', margin: '0 auto 24px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <CloudSun size={48} stroke="var(--on-accent)" strokeWidth={1.5} />
            </div>
            <h1 className="modal-title" style={{ fontSize: 28 }}>Погода</h1>
            <p className="modal-subtitle" style={{ marginBottom: 8 }}>
              Минималистичное Open-Source приложение
            </p>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginBottom: 24 }}>
              Настройте приложение под себя
            </p>
          </div>
        )}

        {step === 1 && (
          <div className="onboard-step">
            <h2 className="modal-title">Источник данных</h2>
            <p className="modal-subtitle">Выберите поставщик погодных данных</p>
            <div className="option-grid">
              {(Object.keys(WEATHER_SOURCES) as WeatherSource[]).map((key) => {
                const src = WEATHER_SOURCES[key];
                return (
                  <button
                    key={key}
                    className={`option-row ${weatherSource === key ? 'selected' : ''}`}
                    onClick={() => setWeatherSource(key)}
                  >
                    <Database size={20} stroke="var(--accent)" strokeWidth={2} />
                    <div className="option-content">
                      <div className="option-title">{src.name}</div>
                      <div className="option-desc">{src.description}</div>
                    </div>
                    <div className="option-check"><Check /></div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="onboard-step">
            <h2 className="modal-title">Тема оформления</h2>
            <p className="modal-subtitle">Как выглядит приложение?</p>
            <div className="step-label">Тема</div>
            <div className="option-grid">
              {([
                { key: 'light' as const, label: 'Светлая', icon: Sun },
                { key: 'dark' as const, label: 'Тёмная', icon: Moon },
                { key: 'system' as const, label: 'Системная', icon: Monitor },
              ]).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  className={`option-row ${themeMode === key ? 'selected' : ''}`}
                  onClick={() => setThemeMode(key)}
                >
                  <Icon size={20} stroke="var(--accent)" strokeWidth={2} />
                  <div className="option-content">
                    <div className="option-title">{label}</div>
                  </div>
                  <div className="option-check"><Check /></div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onboard-step">
            <h2 className="modal-title">Стиль дизайна</h2>
            <p className="modal-subtitle">Выберите визуальный стиль</p>
            <div className="option-grid">
              <button
                className={`option-row ${designStyle === 'md3' ? 'selected' : ''}`}
                onClick={() => setDesignStyle('md3')}
              >
                <Palette size={20} stroke="var(--accent)" strokeWidth={2} />
                <div className="option-content">
                  <div className="option-title">Material Design 3</div>
                  <div className="option-desc">Рекомендуется · Чистый Android-стиль</div>
                </div>
                <div className="option-check"><Check /></div>
              </button>
              <button
                className={`option-row ${designStyle === 'glass' ? 'selected' : ''}`}
                onClick={() => setDesignStyle('glass')}
              >
                <Sparkles size={20} stroke="var(--accent)" strokeWidth={2} />
                <div className="option-content">
                  <div className="option-title">Liquid Glass</div>
                  <div className="option-desc">Жидкое стекло · iOS-стиль</div>
                </div>
                <div className="option-check"><Check /></div>
              </button>
            </div>

            {designStyle === 'md3' && (
              <>
                <div className="step-label">Акцентный цвет</div>
                <div className="color-palette">
                  {(Object.keys(ACCENT_COLORS) as AccentColor[]).map((key) => (
                    <button
                      key={key}
                      className={`color-swatch ${accentColor === key ? 'selected' : ''}`}
                      style={{ background: ACCENT_COLORS[key].light }}
                      onClick={() => setAccentColor(key)}
                      aria-label={ACCENT_COLORS[key].name}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        <button className="btn-primary" onClick={next}>
          {step < 3 ? 'Далее' : 'Начать'}
        </button>
        {step > 0 && (
          <button className="btn-text" onClick={() => setStep(step - 1)}>
            Назад
          </button>
        )}
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginTop: 16 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                width: 8, height: 8, borderRadius: '50%',
                background: i === step ? 'var(--accent)' : 'color-mix(in srgb, var(--on-surface) 15%, transparent)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
