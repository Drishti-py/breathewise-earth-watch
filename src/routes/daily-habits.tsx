import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { EarthIllustration } from "@/components/EarthIllustration";
import { HabitIllustration } from "@/components/HabitIllustration";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import {
  DAILY_HABITS,
  HABIT_CATEGORIES,
  getEarthStage,
  type HabitCategory,
} from "@/lib/breathewise-data";

export const Route = createFileRoute("/daily-habits")({
  head: () => ({
    meta: [
      { title: "Daily Habits: Heal Earth — BreatheWise" },
      { name: "description", content: "Complete playful daily habits at home, on the road, and in your neighbourhood to help Earth heal." },
      { property: "og:title", content: "Daily Habits: Heal Earth — BreatheWise" },
      { property: "og:description", content: "Complete playful daily habits to help Earth heal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DailyHabitsPage,
});

function DailyHabitsPage() {
  const { completedTodayIds, toggleHabit, todayScorePct } = useBreatheWise();
  const [activeCategory, setActiveCategory] = useState<HabitCategory | "all">("all");
  const stage = getEarthStage(todayScorePct);

  const visibleHabits =
    activeCategory === "all"
      ? DAILY_HABITS
      : DAILY_HABITS.filter((h) => h.category === activeCategory);

  return (
    <div className="space-y-6">
      <section className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:flex-row">
        <div className="space-y-2">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-primary">
            {stage.label}
          </span>
          <h1 className="font-display text-3xl font-extrabold">Daily Habits: Heal Earth</h1>
          <p className="max-w-lg text-sm text-muted-foreground">
            Each completed habit raises your daily score and helps Earth recover from smog to clear skies.
          </p>
          <div className="pt-1 text-sm font-bold text-primary">
            {completedTodayIds.length} completed today · {todayScorePct}% healing score
          </div>
        </div>
        <div className="shrink-0">
          <EarthIllustration scorePct={todayScorePct} size="compact" />
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory("all")}
          className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
            activeCategory === "all"
              ? "bg-primary text-primary-foreground"
              : "border border-border bg-card hover:bg-secondary"
          }`}
        >
          All ({DAILY_HABITS.length})
        </button>
        {HABIT_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              activeCategory === cat.id
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card hover:bg-secondary"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleHabits.map((habit) => {
          const done = completedTodayIds.includes(habit.id);
          return (
            <motion.div
              key={habit.id}
              whileHover={{ y: -3 }}
              className={`flex flex-col justify-between rounded-3xl border p-5 transition-colors ${
                done ? "border-sage bg-secondary/70" : "border-border bg-card"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <HabitIllustration category={habit.category} />
                  <span className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground border border-border">
                    {habit.effort}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-base font-extrabold">{habit.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{habit.description}</p>
                <p className="mt-2 rounded-xl bg-background/80 p-2.5 text-[11px] text-foreground/85">
                  <strong>Why it matters:</strong> {habit.whyItMatters}
                </p>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => void toggleHabit(habit.id)}
                className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold transition-colors ${
                  done
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                <Check className="h-4 w-4" />
                <span>{done ? "Completed today" : "Complete habit"}</span>
              </motion.button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}