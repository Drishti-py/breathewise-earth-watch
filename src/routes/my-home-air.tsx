import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Droplets, Plus, Thermometer, Wind } from "lucide-react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { HOUSEHOLD_ACTIVITY_TYPES, INDOOR_SPIKE_THRESHOLD_PM25, validateIndoorReadingInput } from "@/lib/breathewise-data";

export const Route = createFileRoute("/my-home-air")({
  head: () => ({
    meta: [
      { title: "My Home Air — BreatheWise" },
      { name: "description", content: "Track indoor PM2.5, PM10, temperature, humidity, pollution spikes, and household activities." },
      { property: "og:title", content: "My Home Air — BreatheWise" },
      { property: "og:description", content: "Track indoor PM2.5, PM10, temperature, humidity, pollution spikes, and household activities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyHomeAirPage,
});

function MyHomeAirPage() {
  const { indoorReadings, addIndoorReading, activities, addActivity } = useBreatheWise();
  const [pm25, setPm25] = useState("");
  const [pm10, setPm10] = useState("");
  const [temp, setTemp] = useState("");
  const [humidity, setHumidity] = useState("");
  const [source, setSource] = useState<"sensor" | "manual">("sensor");
  const [readingNote, setReadingNote] = useState("");

  const [activityType, setActivityType] = useState(HOUSEHOLD_ACTIVITY_TYPES[0]!);
  const [activityNote, setActivityNote] = useState("");

  const latest = indoorReadings[indoorReadings.length - 1];
  const spikes = indoorReadings.filter((r) => r.pm25 >= INDOOR_SPIKE_THRESHOLD_PM25);
  const chartData = indoorReadings.slice(-10).map((r) => ({
    label: new Date(r.recorded_at).toLocaleDateString("en-US", { weekday: "short" }),
    pm25: r.pm25,
    pm10: r.pm10 ?? undefined,
  }));

  const handleReadingSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validated = validateIndoorReadingInput({ pm25, pm10, temperature: temp, humidity });
    if (!validated.ok) {
      toast.error(validated.error);
      return;
    }
    try {
      await addIndoorReading({
        ...validated.data,
        source,
        notes: readingNote.trim(),
      });
      setPm25("");
      setPm10("");
      setTemp("");
      setHumidity("");
      setReadingNote("");
      toast.success("Indoor reading saved.");
    } catch {
      toast.error("Could not save indoor reading. Please try again.");
    }
  };

  const handleActivitySubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await addActivity(activityType, activityNote.trim() || "Logged household activity");
      setActivityNote("");
      toast.success("Household activity logged.");
    } catch {
      toast.error("Could not log household activity. Please try again.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold">My Home Air</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor indoor air quality, spot pollution peaks, and log household activities to investigate possible causes.
          </p>
        </div>
        {latest && (
          <span className="rounded-full border border-border bg-card px-3.5 py-1 text-xs font-bold text-primary">
            {latest.source === "demo"
              ? "Showing Demo Baseline (log a reading to replace)"
              : latest.source === "sensor"
                ? "Actual Sensor Reading"
                : "Manual Indoor Entry"}
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-3xl border border-border bg-card p-5">
          <div className="text-xs font-semibold text-muted-foreground">Indoor PM2.5</div>
          <div className="mt-2 font-display text-4xl font-extrabold">{latest?.pm25 ?? "--"}</div>
          <div className="text-xs text-muted-foreground">µg/m³</div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <div className="text-xs font-semibold text-muted-foreground">Indoor PM10</div>
          <div className="mt-2 font-display text-4xl font-extrabold">{latest?.pm10 ?? "--"}</div>
          <div className="text-xs text-muted-foreground">µg/m³ (when available)</div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Thermometer className="h-3.5 w-3.5 text-primary" /> Temperature
          </div>
          <div className="mt-2 font-display text-4xl font-extrabold">{latest?.temperature ?? "--"}°C</div>
          <div className="text-xs text-muted-foreground">Comfort range: 20–25°C</div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Droplets className="h-3.5 w-3.5 text-primary" /> Humidity
          </div>
          <div className="mt-2 font-display text-4xl font-extrabold">{latest?.humidity ?? "--"}%</div>
          <div className="text-xs text-muted-foreground">Ideal indoor: 40–60%</div>
        </div>
      </div>

      {/* Weekly Indoor Trend + Spike Detection */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-extrabold">Weekly Indoor PM2.5 Trend</h2>
              <p className="text-xs text-muted-foreground">
                Dashed line marks elevated indoor spikes (&ge; 55 µg/m³).
              </p>
            </div>
            <Wind className="h-5 w-5 text-primary" />
          </div>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e8dc" />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#5a7262" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5a7262" }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #d9dfd1", background: "#FFFDF8" }} />
                <ReferenceLine y={55} stroke="#DC8E83" strokeDasharray="4 4" />
                <Line type="monotone" dataKey="pm25" name="PM2.5 (µg/m³)" stroke="#355E45" strokeWidth={2.8} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-peach/25 p-6 lg:col-span-4">
          <div className="flex items-center gap-2 text-xs font-bold text-primary">
            <AlertTriangle className="h-4 w-4" />
            <span>Spike Investigation</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-extrabold">
            {spikes.length > 0 ? `${spikes.length} elevated peak(s) detected` : "No recent indoor spikes"}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Possible contributing factors to check (correlation is not proof without sensor timestamps):
          </p>
          <ul className="mt-3 space-y-1.5 text-xs font-medium text-foreground">
            {HOUSEHOLD_ACTIVITY_TYPES.map((factor) => (
              <li key={factor} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Input Forms: Record Indoor Reading & Log Household Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleReadingSubmit} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-display text-xl font-extrabold">Record Indoor Measurement</h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-xs font-semibold">
              <span>PM2.5 (µg/m³) *</span>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                value={pm25}
                onChange={(e) => setPm25(e.target.value)}
                placeholder="e.g. 28"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold">
              <span>PM10 (µg/m³)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                value={pm10}
                onChange={(e) => setPm10(e.target.value)}
                placeholder="e.g. 45"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold">
              <span>Temperature (°C)</span>
              <input
                type="number"
                step="0.1"
                value={temp}
                onChange={(e) => setTemp(e.target.value)}
                placeholder="24"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold">
              <span>Humidity (%)</span>
              <input
                type="number"
                step="1"
                min="0"
                max="100"
                value={humidity}
                onChange={(e) => setHumidity(e.target.value)}
                placeholder="48"
                className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </label>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span>Measurement type:</span>
            <button
              type="button"
              onClick={() => setSource("sensor")}
              className={`rounded-full px-3 py-1 ${source === "sensor" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              Air Sensor
            </button>
            <button
              type="button"
              onClick={() => setSource("manual")}
              className={`rounded-full px-3 py-1 ${source === "manual" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
            >
              Manual Estimate
            </button>
          </div>
          <input
            type="text"
            value={readingNote}
            onChange={(e) => setReadingNote(e.target.value)}
            placeholder="Optional note (e.g. Living room after running exhaust)"
            className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Save Reading
          </button>
        </form>

        <div className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm">
          <h2 className="font-display text-xl font-extrabold">Log Household Activity</h2>
          <form onSubmit={handleActivitySubmit} className="space-y-3">
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-ring"
            >
              {HOUSEHOLD_ACTIVITY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={activityNote}
              onChange={(e) => setActivityNote(e.target.value)}
              placeholder="What happened? (e.g. Fried pakoras for 20 mins)"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2 text-xs font-bold text-primary hover:bg-sage/40"
            >
              <Plus className="h-4 w-4" /> Log Activity
            </button>
          </form>

          <div className="space-y-2 border-t border-border pt-3">
            <div className="text-xs font-bold text-muted-foreground">Recent Activity Log</div>
            {activities.slice(0, 4).map((act) => (
              <div key={act.id} className="rounded-xl bg-background px-3 py-2 text-xs">
                <div className="flex items-center justify-between font-bold">
                  <span>{act.activity_type}</span>
                  <span className="text-[10px] font-normal text-muted-foreground">
                    {new Date(act.occurred_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-muted-foreground">{act.notes}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}