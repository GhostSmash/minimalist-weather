import {
  Droplets, Wind, Gauge, Eye, Sun, CloudRain,
  Sunrise, Sunset, Compass, Cloud,
} from 'lucide-react';
import type { WeatherData, AstroData } from '../types';
import { weatherIcon, weatherDescription } from '../weatherIcons';
import { windDirToName, uvLevel } from '../weatherApi';

interface Props {
  weather: WeatherData;
  astro: AstroData;
}

export default function WeatherScreen({ weather, astro }: Props) {
  const { current, hourly, daily } = weather;
  const Icon = weatherIcon(current.weatherCode, current.isDay);
  const uv = uvLevel(current.uvIndex);

  return (
    <div className="screen">
      {/* Hero */}
      <div className="weather-hero">
        <div className="weather-icon-large">
          <Icon />
        </div>
        <div className="temp-display">
          {Math.round(current.temperature)}<span className="deg">°</span>
        </div>
        <div className="weather-condition">{weatherDescription(current.weatherCode)}</div>
        <div className="feels-like">
          Ощущается как {Math.round(current.apparentTemperature)}°
        </div>
      </div>

      {/* Hourly forecast */}
      <div className="card glass">
        <div className="card-title">
          <Sun size={14} /> Почасовой прогноз
        </div>
        <div className="hourly-scroll">
          {hourly.slice(0, 24).map((h, i) => {
            const HIcon = weatherIcon(h.weatherCode, h.isDay);
            const time = new Date(h.time);
            const label = i === 0 ? 'Сейчас' : `${time.getHours()}:00`;
            return (
              <div key={i} className="hour-item">
                <span className="hour-time">{label}</span>
                <HIcon />
                <span className="hour-temp">{Math.round(h.temperature)}°</span>
                <span className="hour-precip">
                  {h.precipitationProbability > 0 ? `${h.precipitationProbability}%` : ''}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily forecast */}
      <div className="card glass">
        <div className="card-title">
          <Cloud size={14} /> Прогноз на 7 дней
        </div>
        {daily.map((d, i) => {
          const DIcon = weatherIcon(d.weatherCode, true);
          const date = new Date(d.date);
          const dayName = i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' :
            date.toLocaleDateString('ru-RU', { weekday: 'short' });
          return (
            <div key={i} className="daily-row">
              <span className="day-name" style={{ textTransform: 'capitalize' }}>{dayName}</span>
              <DIcon />
              <div className="daily-temps">
                <span className="tmin">{Math.round(d.tempMin)}°</span>
                <div className="temp-bar" />
                <span className="tmax">{Math.round(d.tempMax)}°</span>
              </div>
              <span className="daily-precip">
                {d.precipitationProbability > 0 ? `${d.precipitationProbability}%` : ''}
              </span>
            </div>
          );
        })}
      </div>

      {/* Weather widgets */}
      <div className="widget-grid">
        <div className="widget glass">
          <div className="widget-header"><Droplets /> Влажность</div>
          <div className="widget-value">{current.humidity}<span className="widget-unit">%</span></div>
          <div className="widget-sub">Точка росы {Math.round(current.dewPoint)}°</div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><Wind /> Ветер</div>
          <div className="widget-value">{Math.round(current.windSpeed)}<span className="widget-unit"> м/с</span></div>
          <div className="widget-sub">{windDirToName(current.windDirection)} · порывы {Math.round(current.windGusts)}</div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><Gauge /> Давление</div>
          <div className="widget-value">{Math.round(current.pressure)}<span className="widget-unit"> гПа</span></div>
          <div className="widget-sub">{Math.round(current.pressure * 0.75)} мм рт.ст.</div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><Eye /> Видимость</div>
          <div className="widget-value">{(current.visibility / 1000).toFixed(1)}<span className="widget-unit"> км</span></div>
          <div className="widget-sub">{current.visibility < 1000 ? 'Ограниченная' : current.visibility < 5000 ? 'Умеренная' : 'Хорошая'}</div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><Sun /> УФ-индекс</div>
          <div className="widget-value" style={{ color: uv.color }}>{current.uvIndex.toFixed(1)}</div>
          <div className="widget-sub">{uv.label}</div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><CloudRain /> Осадки</div>
          <div className="widget-value">{current.precipitation.toFixed(1)}<span className="widget-unit"> мм</span></div>
          <div className="widget-sub">
            {current.snowfall > 0 ? `Снег ${current.snowfall.toFixed(1)} см` : 'Без осадков'}
          </div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><Cloud /> Облачность</div>
          <div className="widget-value">{current.cloudCover}<span className="widget-unit">%</span></div>
          <div className="widget-sub">{current.cloudCover < 25 ? 'Ясно' : current.cloudCover < 75 ? 'Облачно' : 'Пасмурно'}</div>
        </div>

        <div className="widget glass">
          <div className="widget-header"><Compass /> Направление</div>
          <div className="widget-value">{windDirToName(current.windDirection)}</div>
          <div className="widget-sub">{current.windDirection}°</div>
        </div>
      </div>

      {/* Sun & Moon */}
      <div className="card glass">
        <div className="card-title"><Sun size={14} /> Солнце и Луна</div>
        <div className="astro-times">
          <div className="astro-time">
            <Sunrise /> {formatTime(astro.sunrise)}
          </div>
          <div className="astro-time">
            <Sunset /> {formatTime(astro.sunset)}
          </div>
        </div>
        <div className="moon-display">
          <div className="moon-visual" style={{
            background: `radial-gradient(circle at ${50 + astro.moonPhase * 40}% 50%, 
              color-mix(in srgb, var(--accent) 60%, var(--surface, var(--glass-bg))) 0%, 
              var(--surface, var(--glass-bg)) 70%)`,
          }} />
          <div className="moon-info">
            <div className="moon-name">{astro.moonPhaseName}</div>
            <div className="moon-pct">Освещённость {Math.round(astro.moonPhase * 100)}%</div>
          </div>
        </div>
      </div>

      <div style={{ height: 16 }} />
    </div>
  );
}

function formatTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}
