import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  CloudSun,
  Droplets,
  MapPin,
  ShieldAlert,
  Sparkles,
  Wind,
} from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { EarthIllustration } from "@/components/EarthIllustration";
import { HabitIllustration } from "@/components/HabitIllustration";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { DAILY_HABITS, getAqiCategory, getEarthStage } from "@/lib/breathewise-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BreatheWise — Heal the Earth, One Habit at a Time" },
      {
        name: "description",
        content: "Your playful, illustrated AI-powered urban air quality dashboard for families.",
      },
      { property: "og:title", content: "BreatheWise — Heal the Earth, One Habit at a Time" },
      {
        property: "og:description",
        content: "Breathe Better. Live Greener. Help Earth Heal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const {
    airQuality,
    airQualityLoading,
    completedTodayIds,
    toggleHabit,
    todayScorePct,
    weeklyProgressPct,
    indoorReadings,
  } = useBreatheWise();

  const earthStage = getEarthStage(todayScorePct);
  const aqiBadge = getAqiCategory(airQuality?.aqi ?? 90);
  const latestIndoor = indoorReadings[indoorReadings.length - 1];
  const quickHabits = DAILY_HABITS.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Hero Section — Earth Needs Our Help! */}
      <section className="relative overflow-hidden border-b border-border px-1 py-3 sm:px-4 sm:py-4">
        <div className="grid items-center gap-4 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1 text-xs font-bold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{earthStage.label}</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {earthStage.title}
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              {earthStage.subtitle}
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-2xl border border-border bg-background p-3.5">
                <div className="text-[11px] font-semibold text-muted-foreground">Habit Score</div>
                <div className="mt-1 font-display text-2xl font-extrabold text-primary">
                  {todayScorePct}%
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-background p-3.5">
                <div className="text-[11px] font-semibold text-muted-foreground">Completed</div>
                <div className="mt-1 font-display text-2xl font-extrabold text-primary">
                  {completedTodayIds.length}
                  <span className="text-sm font-semibold text-muted-foreground">/8</span>
                </div>
              </div>
              <div className="rounded-2xl border border-border bg-background p-3.5">
                <div className="text-[11px] font-semibold text-muted-foreground">Weekly</div>
                <div className="mt-1 font-display text-2xl font-extrabold text-primary">
                  {weeklyProgressPct}%
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/daily-habits"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-sm transition-transform hover:scale-[1.02]"
              >
                <span>Help Earth Heal</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/assistant"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-3 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
              >
                <span>Ask Air Assistant</span>
              </Link>
            </div>
          </div>

          <div className="order-first flex flex-col items-center text-center md:order-last md:col-span-6">
            <div className="dashboard-earth w-full max-w-64 md:max-w-md">
              <EarthIllustration scorePct={todayScorePct} />
            </div>
            <p className="mt-1 font-display text-sm font-bold text-primary">
              &ldquo;Every little action makes a difference.&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-1.5">
              {[1, 2, 3, 4].map((s) => (
                <span
                  key={s}
                  className={`h-2 rounded-full transition-all ${
                    earthStage.stage >= s ? "w-8 bg-sage" : "w-3 bg-muted"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section A — Today's Air Quality */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span>
                  {airQuality ? `${airQuality.city}, ${airQuality.region}` : "Loading location..."}
                </span>
                {airQuality && (
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-primary">
                    {airQuality.isLive ? "Live API" : "Demo Fallback"}
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-display text-2xl font-extrabold">Today&apos;s Air Quality</h2>
            </div>
            <Link
              to="/air-quality"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-bold text-foreground hover:bg-secondary"
            >
              <span>Explore Air Quality</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {airQualityLoading || !airQuality ? (
            <div className="mt-6 h-44 animate-pulse rounded-2xl bg-muted" />
          ) : (
            <>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl bg-sunshine/30 p-3.5 border border-border">
                  <div className="text-[11px] font-semibold text-muted-foreground">Outdoor AQI</div>
                  <div className="mt-1 font-display text-3xl font-extrabold">{airQuality.aqi}</div>
                  <div className="text-xs font-bold text-primary">{aqiBadge.label}</div>
                </div>
                <div className="rounded-2xl bg-background p-3.5 border border-border">
                  <div className="text-[11px] font-semibold text-muted-foreground">PM2.5</div>
                  <div className="mt-1 font-display text-2xl font-extrabold">{airQuality.pm25}</div>
                  <div className="text-[11px] text-muted-foreground">µg/m³</div>
                </div>
                <div className="rounded-2xl bg-background p-3.5 border border-border">
                  <div className="text-[11px] font-semibold text-muted-foreground">PM10</div>
                  <div className="mt-1 font-display text-2xl font-extrabold">{airQuality.pm10}</div>
                  <div className="text-[11px] text-muted-foreground">µg/m³</div>
                </div>
                <div className="rounded-2xl bg-sky/30 p-3.5 border border-border">
                  <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                    <CloudSun className="h-3.5 w-3.5" />
                    <span>Weather</span>
                  </div>
                  <div className="mt-1 font-display text-2xl font-extrabold">
                    {airQuality.temperature}°C
                  </div>
                  <div className="truncate text-[11px] text-muted-foreground">
                    {airQuality.weatherLabel}
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                  <span>7-Day Outdoor AQI Trend</span>
                  <span>{airQuality.source}</span>
                </div>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={airQuality.sevenDayTrend}>
                      <defs>
                        <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#355E45" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#355E45" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#5a7262" }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "12px",
                          border: "1px solid #d9dfd1",
                          background: "#FFFDF8",
                          fontSize: "12px",
                        }}
                      />
                      <Area type="monotone" dataKey="aqi" stroke="#355E45" strokeWidth={2.5} fill="url(#aqiFill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Quick Cards: Indoor Air & Red Zone Map */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="flex-1 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold">My Home Air</h2>
              <Link to="/my-home-air" className="text-xs font-bold text-primary hover:underline">
                Open indoor view
              </Link>
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-background p-4 border border-border">
              <div>
                <div className="text-xs font-semibold text-muted-foreground">Latest Indoor PM2.5</div>
                <div className="mt-1 font-display text-3xl font-extrabold">
                  {latestIndoor ? `${latestIndoor.pm25}` : "--"}{" "}
                  <span className="text-sm font-semibold text-muted-foreground">µg/m³</span>
                </div>
                <div className="mt-1 text-[11px] font-semibold text-muted-foreground">
                  Source: {latestIndoor?.source === "demo" ? "Demo baseline" : latestIndoor?.source ?? "None"}
                </div>
              </div>
              <div className="space-y-1 text-right text-xs font-semibold text-muted-foreground">
                <div className="flex items-center justify-end gap-1">
                  <Wind className="h-3.5 w-3.5 text-primary" />
                  <span>{latestIndoor?.temperature ?? "--"}°C</span>
                </div>
                <div className="flex items-center justify-end gap-1">
                  <Droplets className="h-3.5 w-3.5 text-primary" />
                  <span>{latestIndoor?.humidity ?? "--"}% RH</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 rounded-3xl border border-border bg-peach/25 p-6 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-primary">
              <ShieldAlert className="h-4 w-4" />
              <span>Nearby Pollution Hotspots</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-extrabold">
              Heading into a Red Zone today?
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Compare nearby stations, find lower-exposure routes, and get a practical 6-step family safety plan.
            </p>
            <Link
              to="/red-zone-map"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              <span>Open Red Zone Map</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Daily Habits Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Quick Daily Habits</h2>
            <p className="text-xs text-muted-foreground">
              Tap any habit to log it right now and watch Earth begin to recover.
            </p>
          </div>
          <Link to="/daily-habits" className="text-xs font-bold text-primary hover:underline">
            See all {DAILY_HABITS.length} habits
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickHabits.map((habit) => {
            const done = completedTodayIds.includes(habit.id);
            return (
              <motion.button
                key={habit.id}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => void toggleHabit(habit.id)}
                className={`flex flex-col justify-between rounded-3xl border p-4 text-left transition-colors ${
                  done ? "border-sage bg-secondary/70" : "border-border bg-card hover:bg-secondary/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <HabitIllustration category={habit.category} />
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                      done
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-transparent"
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3">
                  <div className="font-display text-sm font-extrabold">{habit.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{habit.description}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-border pt-6 text-center text-xs font-semibold text-muted-foreground">
        Breathe Better. Live Greener. Help Earth Heal.
      </footer>
    </div>
  );
}
