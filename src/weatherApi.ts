import type { SavedCity, WeatherData, AstroData } from './types';

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export async function searchCities(query: string): Promise<SavedCity[]> {
  if (!query.trim()) return [];
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=8&language=ru&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Ошибка поиска города');
  const data = await res.json();
  if (!data.results) return [];
  return data.results.map((r: any) => ({
    id: r.id,
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
    timezone: r.timezone,
  }));
}

export async function fetchWeather(city: SavedCity): Promise<WeatherData> {
  const hourlyVars = [
    'temperature_2m',
    'weather_code',
    'precipitation_probability',
    'is_day',
    'wind_speed_10m',
    'relative_humidity_2m',
    'apparent_temperature',
  ];
  const dailyVars = [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'precipitation_probability_max',
    'wind_speed_10m_max',
    'sunrise',
    'sunset',
    'uv_index_max',
    'precipitation_sum',
  ];
  const currentVars = [
    'temperature_2m',
    'apparent_temperature',
    'is_day',
    'relative_humidity_2m',
    'wind_speed_10m',
    'wind_direction_10m',
    'wind_gusts_10m',
    'pressure_msl',
    'cloud_cover',
    'precipitation',
    'weather_code',
    'uv_index',
    'visibility',
    'dew_point_2m',
    'snowfall',
    'showers',
  ];

  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: currentVars.join(','),
    hourly: hourlyVars.join(','),
    daily: dailyVars.join(','),
    timezone: 'auto',
    forecast_days: '7',
    wind_speed_unit: 'ms',
  });

  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error('Ошибка получения погоды');
  const data = await res.json();

  const c = data.current;
  const current = {
    temperature: c.temperature_2m,
    apparentTemperature: c.apparent_temperature,
    weatherCode: c.weather_code,
    isDay: c.is_day === 1,
    humidity: c.relative_humidity_2m,
    windSpeed: c.wind_speed_10m,
    windDirection: c.wind_direction_10m,
    windGusts: c.wind_gusts_10m,
    pressure: c.pressure_msl,
    cloudCover: c.cloud_cover,
    precipitation: c.precipitation,
    uvIndex: c.uv_index,
    visibility: c.visibility,
    dewPoint: c.dew_point_2m,
    snowfall: c.snowfall,
    showers: c.showers,
  };

  const nowIdx = findNowIndex(data.hourly.time);
  const hourly: WeatherData['hourly'] = [];
  const startIdx = Math.max(0, nowIdx);
  for (let i = startIdx; i < Math.min(startIdx + 24, data.hourly.time.length); i++) {
    hourly.push({
      time: data.hourly.time[i],
      temperature: data.hourly.temperature_2m[i],
      weatherCode: data.hourly.weather_code[i],
      precipitationProbability: data.hourly.precipitation_probability?.[i] ?? 0,
      isDay: data.hourly.is_day[i] === 1,
      windSpeed: data.hourly.wind_speed_10m[i],
    });
  }

  const daily: WeatherData['daily'] = data.daily.time.map((date: string, i: number) => ({
    date,
    weatherCode: data.daily.weather_code[i],
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    precipitationProbability: data.daily.precipitation_probability_max?.[i] ?? 0,
    windSpeedMax: data.daily.wind_speed_10m_max[i],
    sunrise: data.daily.sunrise[i],
    sunset: data.daily.sunset[i],
    uvIndexMax: data.daily.uv_index_max[i],
    precipitationSum: data.daily.precipitation_sum?.[i] ?? 0,
  }));

  return { current, hourly, daily, timezone: data.timezone };
}

export function getAstroData(weather: WeatherData): AstroData {
  const today = weather.daily[0];
  const moonPhase = calculateMoonPhase(new Date());
  return {
    sunrise: today?.sunrise ?? '',
    sunset: today?.sunset ?? '',
    moonPhase: moonPhase.fraction,
    moonPhaseName: moonPhase.name,
  };
}

function findNowIndex(times: string[]): number {
  const now = Date.now();
  for (let i = 0; i < times.length; i++) {
    const t = new Date(times[i]).getTime();
    if (t >= now) return Math.max(0, i - 1);
  }
  return 0;
}

function calculateMoonPhase(date: Date): { fraction: number; name: string } {
  const refNewMoon = new Date('2000-01-06T18:14:00Z').getTime();
  const lunarMonth = 29.530588853 * 86400000;
  const diff = date.getTime() - refNewMoon;
  const phase = ((diff % lunarMonth) + lunarMonth) % lunarMonth / lunarMonth;
  const names = [
    'Новолуние', 'Растущий серп', 'Первая четверть', 'Растущая луна',
    'Полнолуние', 'Убывающая луна', 'Последняя четверть', 'Убывающий серп',
  ];
  const idx = Math.round(phase * 8) % 8;
  return { fraction: phase, name: names[idx] };
}

export function windDirToName(deg: number): string {
  const dirs = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
  return dirs[Math.round(deg / 45) % 8];
}

export function uvLevel(uv: number): { label: string; color: string } {
  if (uv < 3) return { label: 'Низкий', color: '#7FBF6E' };
  if (uv < 6) return { label: 'Умеренный', color: '#E8C46A' };
  if (uv < 8) return { label: 'Высокий', color: '#E89A4A' };
  if (uv < 11) return { label: 'Очень высокий', color: '#E05A4A' };
  return { label: 'Экстремальный', color: '#B04AD0' };
}
