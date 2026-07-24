export type DesignStyle = 'md3' | 'glass';
export type ThemeMode = 'light' | 'dark' | 'system';
export type WeatherSource = 'openmeteo' | 'weatherapi' | 'metno';
export type GlassQuality = 'low' | 'medium' | 'high';

export type AccentColor = 'yellow' | 'pink' | 'sky' | 'green' | 'lavender';

export interface SavedCity {
  id: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface AppSettings {
  designStyle: DesignStyle;
  themeMode: ThemeMode;
  accentColor: AccentColor;
  weatherSource: WeatherSource;
  glassQuality: GlassQuality;
  blurIntensity: number; // 0-100
  onboarded: boolean;
  activeCityId: number | null;
  cities: SavedCity[];
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  weatherCode: number;
  isDay: boolean;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
  pressure: number;
  cloudCover: number;
  precipitation: number;
  uvIndex: number;
  visibility: number; // meters
  dewPoint: number;
  snowfall: number;
  showers: number;
}

export interface HourlyForecast {
  time: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  isDay: boolean;
  windSpeed: number;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationProbability: number;
  windSpeedMax: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  timezone: string;
}

export interface AstroData {
  sunrise: string;
  sunset: string;
  moonPhase: number; // 0-1
  moonPhaseName: string;
}
