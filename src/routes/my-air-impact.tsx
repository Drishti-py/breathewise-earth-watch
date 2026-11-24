import { createFileRoute } from "@tanstack/react-router";
import { Award, Info } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { DAILY_HABITS, HABIT_CATEGORIES } from "@/lib/breathewise-data";

export const Route = createFileRoute("/my-air-impact")({
  head: () => ({
    meta: [
      { title: "My Air Impact — BreatheWise" },
      { name: "description", content: "Track your family's weekly consistency, category progress rings, and illustrated eco-achievements." },
      { property: "og:title", content: "My Air Impact — BreatheWise" },
      { property: "og:description", content: "Track your family's weekly consistency and eco-achievements." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MyAirImpactPage,
});

function ProgressRing({ pct, label, value }: { pct: number; label: string; value: string }) {
  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div className="flex flex-col items-center rounded-3xl border border-border bg-card p-5 text-center">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
          <circle cx="42" cy="42" r={r} fill="none" stroke="#E8ECE2" strokeWidth="8" />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke="#355E45"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold">
          {value}
        </div>
      </div>
      <div className="mt-2 font-display text-sm font-extrabold">{label}</div>
    </div>
  );
}

function MyAirImpactPage() {
  const { completedTodayIds, weeklyHistory, todayScorePct, weeklyProgressPct } = useBreatheWise();

  const categoryStats = HABIT_CATEGORIES.map((cat) => {
    const total = DAILY_HABITS.filter((h) => h.category === cat.id).length;
    const done = DAILY_HABITS.filter(
      (h) => h.category === cat.id && completedTodayIds.includes(h.id),
    ).length;
    return {
      ...cat,
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  });

  const achievements = [
    { title: "First Sprout", desc: "Complete your first daily habit", unlocked: completedTodayIds.length >= 1 },
    { title: "Clean Kitchen Champion", desc: "Complete 2+ At Home habits today", unlocked: (categoryStats[0]?.done ?? 0) >= 2 },
    { title: "Low-Smoke Commuter", desc: "Log a Transportation habit", unlocked: (categoryStats[1]?.done ?? 0) >= 1 },
    { title: "Earth Healer", desc: "Reach 75%+ healing score in a day", unlocked: todayScorePct >= 75 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">My Air Impact</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your verified daily habit consistency across home air, travel, waste management, and animal care.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ProgressRing pct={todayScorePct} label="Today's Habit Score" value={`${todayScorePct}%`} />
        <ProgressRing pct={weeklyProgressPct} label="Weekly Consistency" value={`${weeklyProgressPct}%`} />
        {categoryStats.slice(0, 2).map((c) => (
          <ProgressRing key={c.id} pct={c.pct} label={c.label} value={`${c.done}/${c.total}`} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-7">
          <h2 className="font-display text-xl font-extrabold">7-Day Habit Consistency</h2>
          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e8dc" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#5a7262" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5a7262" }} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #d9dfd1", background: "#FFFDF8" }} />
                <Bar dataKey="count" name="Habits Completed" fill="#A8C3A0" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-3 rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-5">
          <h2 className="font-display text-xl font-extrabold">Illustrated Achievements</h2>
          {achievements.map((a) => (
            <div
              key={a.title}
              className={`flex items-center gap-3 rounded-2xl border p-3.5 ${
                a.unlocked ? "border-sage bg-secondary/70" : "border-border bg-background opacity-65"
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sunshine/40">
                <Award className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="font-display text-sm font-extrabold">{a.title}</div>
                <div className="text-xs text-muted-foreground">{a.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/60 p-4 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>
          <strong>Transparency note:</strong> Your environmental impact score reflects verified daily habits you logged in BreatheWise. It does not claim direct ambient pollution reduction without a documented emissions calculation.
        </p>
      </div>
    </div>
  );
}