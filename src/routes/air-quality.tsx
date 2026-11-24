import { createFileRoute } from "@tanstack/react-router";
import { CloudSun, Droplets, MapPin, RefreshCw, Wind } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { CITY_PRESETS, getAqiCategory } from "@/lib/breathewise-data";

export const Route = createFileRoute("/air-quality")({
  head: () => ({
    meta: [
      { title: "Air Quality — BreatheWise" },
      { name: "description", content: "Live outdoor AQI, PM2.5, PM10, weather, and 7-day pollution trends." },
      { property: "og:title", content: "Air Quality — BreatheWise" },
      { property: "og:description", content: "Live outdoor AQI, PM2.5, PM10, weather, and 7-day pollution trends." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AirQualityPage,
});

function AirQualityPage() {
  const { selectedCity, setSelectedCity, airQuality, airQualityLoading } = useBreatheWise();
  const aqiInfo = getAqiCategory(airQuality?.aqi ?? 90);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Today&apos;s Air Quality</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Real-time outdoor air quality and weather from Open-Meteo, with transparent units and timestamps.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {CITY_PRESETS.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                selectedCity.name === city.name
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {airQualityLoading || !airQuality ? (
        <div className="h-64 animate-pulse rounded-3xl bg-muted" />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-3xl border border-border bg-sunshine/35 p-5 md:col-span-2">
              <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {airQuality.city}, {airQuality.region}
                </span>
                <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  {airQuality.isLive ? "Live API" : "Demo Fallback"}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-display text-5xl font-black">{airQuality.aqi}</span>
                <span className="font-display text-lg font-extrabold text-primary">{aqiInfo.label}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-foreground/85">{aqiInfo.advice}</p>
              <div className="mt-4 flex items-center gap-2 text-[11px] text-muted-foreground">
                <RefreshCw className="h-3 w-3" />
                <span>
                  Source: {airQuality.source} · Updated {new Date(airQuality.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-card p-5">
              <div className="text-xs font-semibold text-muted-foreground">Fine Particles (PM2.5)</div>
              <div className="mt-2 font-display text-4xl font-extrabold">{airQuality.pm25}</div>
              <div className="text-xs text-muted-foreground">µg/m³ · WHO 24h guide: 15 µg/m³</div>
              <div className="mt-4 border-t border-border pt-3">
                <div className="text-xs font-semibold text-muted-foreground">Coarse Dust (PM10)</div>
                <div className="mt-1 font-display text-2xl font-extrabold">
                  {airQuality.pm10} <span className="text-xs font-medium text-muted-foreground">µg/m³</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-sky/30 p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <CloudSun className="h-4 w-4 text-primary" />
                <span>Local Weather</span>
              </div>
              <div className="mt-2 font-display text-4xl font-extrabold">{airQuality.temperature}°C</div>
              <div className="text-xs font-bold text-primary">{airQuality.weatherLabel}</div>
              <div className="mt-4 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5 text-primary" />
                  <span>Humidity: {airQuality.humidity}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Wind className="h-3.5 w-3.5 text-primary" />
                  <span>Wind: {airQuality.windSpeed} km/h</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-display text-xl font-extrabold">7-Day Outdoor AQI Trend</h2>
            <p className="text-xs text-muted-foreground">
              Daily mean US AQI values for {airQuality.city}.
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={airQuality.sevenDayTrend}>
                  <defs>
                    <linearGradient id="aqDetailFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#355E45" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#355E45" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e8dc" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5a7262" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#5a7262" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "14px",
                      border: "1px solid #d9dfd1",
                      background: "#FFFDF8",
                    }}
                  />
                  <Area type="monotone" dataKey="aqi" name="US AQI" stroke="#355E45" strokeWidth={2.5} fill="url(#aqDetailFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}