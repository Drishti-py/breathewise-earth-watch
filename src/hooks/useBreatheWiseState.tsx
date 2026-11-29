import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
  calculateHabitScorePct,
  CITY_PRESETS,
  DAILY_HABITS,
  getDemoHouseholdActivities,
  getDemoIndoorReadings,
  type CityPreset,
  type HouseholdActivity,
  type IndoorReading,
} from "@/lib/breathewise-data";
import { fetchAirQualityForCity, type LiveAirQualityData } from "@/lib/air-quality";

export interface UserProfile {
  display_name: string;
  city: string;
  latitude: number;
  longitude: number;
  household_size: number;
  has_pets: boolean;
  has_sensitive_members: boolean;
}

interface BreatheWiseContextValue {
  user: User | null;
  authLoading: boolean;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  selectedCity: CityPreset;
  setSelectedCity: (city: CityPreset) => void;
  airQuality: LiveAirQualityData | undefined;
  airQualityLoading: boolean;
  completedTodayIds: string[];
  weeklyHistory: { day: string; count: number; pct: number }[];
  toggleHabit: (habitId: string) => Promise<void>;
  todayScorePct: number;
  weeklyProgressPct: number;
  indoorReadings: IndoorReading[];
  addIndoorReading: (reading: Omit<IndoorReading, "id" | "recorded_at">) => Promise<void>;
  activities: HouseholdActivity[];
  addActivity: (activityType: string, notes: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const BreatheWiseContext = createContext<BreatheWiseContextValue | null>(null);

const STORAGE_HABITS_KEY = "breathewise_habits_v1";
const STORAGE_READINGS_KEY = "breathewise_readings_v1";
const STORAGE_ACTIVITIES_KEY = "breathewise_activities_v1";
const STORAGE_CITY_KEY = "breathewise_city_v1";

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function BreatheWiseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedCity, setSelectedCityState] = useState<CityPreset>(CITY_PRESETS[0]!);
  const [profile, setProfile] = useState<UserProfile>({
    display_name: "Family Explorer",
    city: "New Delhi",
    latitude: 28.6139,
    longitude: 77.209,
    household_size: 3,
    has_pets: true,
    has_sensitive_members: false,
  });
  const [completedByDate, setCompletedByDate] = useState<Record<string, string[]>>({});
  const [indoorReadings, setIndoorReadings] = useState<IndoorReading[]>([]);
  const [activities, setActivities] = useState<HouseholdActivity[]>([]);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      setAuthLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const savedCity = localStorage.getItem(STORAGE_CITY_KEY);
    if (savedCity) {
      const found = CITY_PRESETS.find((c) => c.name === savedCity);
      if (found) setSelectedCityState(found);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setCompletedByDate(safeReadStorage<Record<string, string[]>>(STORAGE_HABITS_KEY, {}));
      setIndoorReadings(safeReadStorage<IndoorReading[]>(STORAGE_READINGS_KEY, getDemoIndoorReadings()));
      setActivities(safeReadStorage<HouseholdActivity[]>(STORAGE_ACTIVITIES_KEY, getDemoHouseholdActivities()));
      return;
    }

    let cancelled = false;
    (async () => {
      const [profRes, habRes, readRes, actRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("habit_completions").select("habit_id, completed_date").eq("user_id", user.id),
        supabase.from("indoor_readings").select("*").eq("user_id", user.id).order("recorded_at", { ascending: true }),
        supabase.from("household_activities").select("*").eq("user_id", user.id).order("occurred_at", { ascending: false }),
      ]);
      if (cancelled) return;
      if (profRes.data) {
        setProfile({
          display_name: profRes.data.display_name ?? "Family Explorer",
          city: profRes.data.city,
          latitude: profRes.data.latitude,
          longitude: profRes.data.longitude,
          household_size: profRes.data.household_size,
          has_pets: profRes.data.has_pets,
          has_sensitive_members: profRes.data.has_sensitive_members,
        });
        const matchedCity = CITY_PRESETS.find((c) => c.name === profRes.data?.city);
        if (matchedCity) setSelectedCityState(matchedCity);
      }
      const grouped: Record<string, string[]> = {};
      for (const row of habRes.data ?? []) {
        const list = grouped[row.completed_date] ?? [];
        list.push(row.habit_id);
        grouped[row.completed_date] = list;
      }
      setCompletedByDate(grouped);
      setIndoorReadings(
        (readRes.data?.length ?? 0) > 0
          ? (readRes.data ?? []).map((r) => ({
              id: r.id,
              pm25: Number(r.pm25),
              pm10: r.pm10 != null ? Number(r.pm10) : null,
              temperature: r.temperature != null ? Number(r.temperature) : null,
              humidity: r.humidity != null ? Number(r.humidity) : null,
              source: (r.source === "sensor" ? "sensor" : "manual") as "sensor" | "manual",
              notes: r.notes ?? "",
              recorded_at: r.recorded_at,
            }))
          : getDemoIndoorReadings(),
      );
      setActivities(
        (actRes.data?.length ?? 0) > 0
          ? (actRes.data ?? []).map((a) => ({
              id: a.id,
              activity_type: a.activity_type,
              notes: a.notes ?? "",
              occurred_at: a.occurred_at,
            }))
          : getDemoHouseholdActivities(),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [user, authLoading]);

  const { data: airQuality, isLoading: airQualityLoading } = useQuery({
    queryKey: ["air-quality", selectedCity.name],
    queryFn: () => fetchAirQualityForCity(selectedCity),
    staleTime: 1000 * 60 * 10,
  });

  const setSelectedCity = (city: CityPreset) => {
    setSelectedCityState(city);
    localStorage.setItem(STORAGE_CITY_KEY, city.name);
  };

  const todayKey = todayIsoDate();
  const completedTodayIds = completedByDate[todayKey] ?? [];
  const todayScorePct = calculateHabitScorePct(completedTodayIds.length);

  const weeklyHistory = useMemo(() => {
    const out: { day: string; count: number; pct: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const count = (completedByDate[key] ?? []).length;
      out.push({
        day: d.toLocaleDateString("en-US", { weekday: "short" }),
        count,
        pct: calculateHabitScorePct(count),
      });
    }
    return out;
  }, [completedByDate]);

  const weeklyProgressPct = useMemo(() => {
    const sum = weeklyHistory.reduce((acc, d) => acc + d.pct, 0);
    return Math.round(sum / Math.max(1, weeklyHistory.length));
  }, [weeklyHistory]);

  const toggleHabit = async (habitId: string) => {
    const habit = DAILY_HABITS.find((h) => h.id === habitId);
    if (!habit) return;
    const alreadyDone = completedTodayIds.includes(habitId);
    const nextToday = alreadyDone
      ? completedTodayIds.filter((id) => id !== habitId)
      : [...completedTodayIds, habitId];
    const prevMap = completedByDate;
    const nextMap = { ...completedByDate, [todayKey]: nextToday };
    setCompletedByDate(nextMap);

    if (!user) {
      localStorage.setItem(STORAGE_HABITS_KEY, JSON.stringify(nextMap));
      return;
    }
    if (alreadyDone) {
      const { error } = await supabase
        .from("habit_completions")
        .delete()
        .eq("user_id", user.id)
        .eq("habit_id", habitId)
        .eq("completed_date", todayKey);
      if (error) {
        setCompletedByDate(prevMap);
        throw error;
      }
    } else {
      const { error } = await supabase.from("habit_completions").insert({
        user_id: user.id,
        habit_id: habitId,
        category: habit.category,
        completed_date: todayKey,
      });
      if (error) {
        setCompletedByDate(prevMap);
        throw error;
      }
    }
  };

  const addIndoorReading = async (reading: Omit<IndoorReading, "id" | "recorded_at">) => {
    const now = new Date().toISOString();
    const nextItem: IndoorReading = { ...reading, id: `local-${Date.now()}`, recorded_at: now };
    const prevReadings = indoorReadings;
    const withoutDemo = indoorReadings.filter((r) => r.source !== "demo");
    const updated = [...withoutDemo, nextItem];
    setIndoorReadings(updated);
    if (!user) {
      localStorage.setItem(STORAGE_READINGS_KEY, JSON.stringify(updated));
      return;
    }
    const { data, error } = await supabase
      .from("indoor_readings")
      .insert({
        user_id: user.id,
        pm25: reading.pm25,
        pm10: reading.pm10,
        temperature: reading.temperature,
        humidity: reading.humidity,
        source: reading.source,
        notes: reading.notes,
        recorded_at: now,
      })
      .select("id")
      .single();
    if (error) {
      setIndoorReadings(prevReadings);
      throw error;
    }
    if (data?.id) {
      setIndoorReadings((prev) => prev.map((r) => (r.id === nextItem.id ? { ...r, id: data.id } : r)));
    }
  };

  const addActivity = async (activityType: string, notes: string) => {
    const now = new Date().toISOString();
    const nextAct: HouseholdActivity = { id: `act-${Date.now()}`, activity_type: activityType, notes, occurred_at: now };
    const prevActivities = activities;
    const updated = [nextAct, ...activities];
    setActivities(updated);
    if (!user) {
      localStorage.setItem(STORAGE_ACTIVITIES_KEY, JSON.stringify(updated));
      return;
    }
    const { error } = await supabase.from("household_activities").insert({
      user_id: user.id,
      activity_type: activityType,
      notes,
      occurred_at: now,
    });
    if (error) {
      setActivities(prevActivities);
      throw error;
    }
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    const next = { ...profile, ...patch };
    if (user) {
      const { error } = await supabase.from("profiles").upsert({ id: user.id, ...next, updated_at: new Date().toISOString() });
      if (error) throw error;
    }
    setProfile(next);
    const city = CITY_PRESETS.find((item) => item.name === next.city);
    if (city) setSelectedCity(city);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <BreatheWiseContext.Provider
      value={{
        user,
        authLoading,
        profile,
        updateProfile,
        selectedCity,
        setSelectedCity,
        airQuality,
        airQualityLoading,
        completedTodayIds,
        weeklyHistory,
        toggleHabit,
        todayScorePct,
        weeklyProgressPct,
        indoorReadings,
        addIndoorReading,
        activities,
        addActivity,
        signOut,
      }}
    >
      {children}
    </BreatheWiseContext.Provider>
  );
}

export function useBreatheWise() {
  const ctx = useContext(BreatheWiseContext);
  if (!ctx) throw new Error("useBreatheWise must be used inside BreatheWiseProvider");
  return ctx;
}