import { Cloud, MapPin, Settings } from 'lucide-react';
import type { SavedCity } from '../types';

interface Props {
  activeTab: 'weather' | 'settings';
  activeCity: SavedCity | null;
  onWeather: () => void;
  onCity: () => void;
  onSettings: () => void;
  dimmed: boolean;
}

export default function BottomBar({ activeTab, activeCity, onWeather, onCity, onSettings, dimmed }: Props) {
  return (
    <div className={`bottom-bar glass-elevated ${dimmed ? 'dimmed' : ''}`}>
      <button
        className={`nav-btn ${activeTab === 'weather' ? 'active' : ''}`}
        onClick={onWeather}
      >
        <Cloud />
        <span>Погода</span>
      </button>

      <button
        className="nav-btn nav-btn-city"
        onClick={onCity}
      >
        <MapPin />
        <span className="city-label">{activeCity?.name ?? 'Город'}</span>
      </button>

      <button
        className={`nav-btn ${activeTab === 'settings' ? 'active' : ''}`}
        onClick={onSettings}
      >
        <Settings />
        <span>Настройки</span>
      </button>
    </div>
  );
}
