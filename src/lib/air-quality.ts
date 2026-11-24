import { CITY_PRESETS, type CityPreset } from "./breathewise-data";

export interface AirQualityDayPoint {
  date: string;
  label: string;
  aqi: number;
  pm25: number;
}

export interface LiveAirQualityData {
  city: string;
  region: string;
  lat: number;
  lon: number;
  aqi: number;
  pm25: number;
  pm10: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherLabel: string;
  updatedAt: string;
  source: string;
  isLive: boolean;
  sevenDayTrend: AirQualityDayPoint[];
}

function weatherCodeToLabel(code: number): string {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Hazy / foggy";
  if (code <= 67) return "Light rain";
  if (code <= 82) return "Rain showers";
  return "Stormy";
}

function buildDemoFallback(city: CityPreset): LiveAirQualityData {
  const today = new Date();
  const baseAqi = city.name === "New Delhi" ? 164 : city.name === "London" ? 42 : 96;
  const offsets = [-18, -8, 12, -5, 22, 6, 0];
  const sevenDayTrend = offsets.map((diff, idx) => {
    const d = new Date(today.getTime() - (6 - idx) * 86400000);
    const aqi = Math.max(20, baseAqi + diff);
    return {
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      aqi,
      pm25: Math.round(aqi * 0.58),
    };
  });
  return {
    city: city.name,
    region: city.region,
    lat: city.lat,
    lon: city.lon,
    aqi: baseAqi,
    pm25: Math.round(baseAqi * 0.58),
    pm10: Math.round(baseAqi * 0.92),
    temperature: 26,
    humidity: 54,
    windSpeed: 9,
    weatherLabel: "Hazy / partly cloudy",
    updatedAt: today.toISOString(),
    source: "Demo fallback (live API unreachable)",
    isLive: false,
    sevenDayTrend,
  };
}

export async function fetchAirQualityForCity(city: CityPreset = CITY_PRESETS[0]!): Promise<LiveAirQualityData> {
  try {
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=us_aqi,pm2_5,pm10&hourly=us_aqi,pm2_5&past_days=6&forecast_days=1&timezone=auto`;
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;

    const [aqRes, weatherRes] = await Promise.all([fetch(aqUrl), fetch(weatherUrl)]);
    if (!aqRes.ok || !weatherRes.ok) {
      return buildDemoFallback(city);
    }

    const aqJson = (await aqRes.json()) as {
      current?: { us_aqi?: number; pm2_5?: number; pm10?: number; time?: string };
      hourly?: { time?: string[]; us_aqi?: (number | null)[]; pm2_5?: (number | null)[] };
    };
    const weatherJson = (await weatherRes.json()) as {
      current?: { temperature_2m?: number; relative_humidity_2m?: number; wind_speed_10m?: number; weather_code?: number };
    };

    const times = aqJson.hourly?.time ?? [];
    const aqis = aqJson.hourly?.us_aqi ?? [];
    const pm25s = aqJson.hourly?.pm2_5 ?? [];

    const byDay = new Map<string, { aqiSum: number; pmSum: number; count: number }>();
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const a = aqis[i];
      const p = pm25s[i];
      if (!t || a == null || p == null) continue;
      const dayKey = t.slice(0, 10);
      const prev = byDay.get(dayKey) ?? { aqiSum: 0, pmSum: 0, count: 0 };
      byDay.set(dayKey, { aqiSum: prev.aqiSum + a, pmSum: prev.pmSum + p, count: prev.count + 1 });
    }

    const sevenDayTrend: AirQualityDayPoint[] = Array.from(byDay.entries())
      .slice(-7)
      .map(([date, stats]) => ({
        date,
        label: new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" }),
        aqi: Math.round(stats.aqiSum / stats.count),
        pm25: Math.round((stats.pmSum / stats.count) * 10) / 10,
      }));

    return {
      city: city.name,
      region: city.region,
      lat: city.lat,
      lon: city.lon,
      aqi: Math.round(aqJson.current?.us_aqi ?? 85),
      pm25: Math.round((aqJson.current?.pm2_5 ?? 28) * 10) / 10,
      pm10: Math.round((aqJson.current?.pm10 ?? 46) * 10) / 10,
      temperature: Math.round(weatherJson.current?.temperature_2m ?? 24),
      humidity: Math.round(weatherJson.current?.relative_humidity_2m ?? 50),
      windSpeed: Math.round(weatherJson.current?.wind_speed_10m ?? 8),
      weatherLabel: weatherCodeToLabel(weatherJson.current?.weather_code ?? 1),
      updatedAt: aqJson.current?.time ?? new Date().toISOString(),
      source: "Open-Meteo Air Quality & Weather (Live)",
      isLive: true,
      sevenDayTrend: sevenDayTrend.length > 0 ? sevenDayTrend : buildDemoFallback(city).sevenDayTrend,
    };
  } catch {
    return buildDemoFallback(city);
  }
}