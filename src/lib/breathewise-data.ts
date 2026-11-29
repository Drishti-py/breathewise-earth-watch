export type HabitCategory = "home" | "transportation" | "neighbourhood" | "animals";

export interface HabitItem {
  id: string;
  title: string;
  category: HabitCategory;
  description: string;
  whyItMatters: string;
  effort: "Easy" | "Medium" | "Mindful";
  points: number;
  illustration: string;
}

export const HABIT_CATEGORIES: { id: HabitCategory; label: string; shortLabel: string }[] = [
  { id: "home", label: "At home", shortLabel: "Home" },
  { id: "transportation", label: "Transportation", shortLabel: "Travel" },
  { id: "neighbourhood", label: "Neighbourhood", shortLabel: "Community" },
  { id: "animals", label: "Protect animals", shortLabel: "Pets" },
];

export const DAILY_HABITS: HabitItem[] = [
  {
    id: "home-exhaust",
    title: "Use kitchen exhaust while cooking",
    category: "home",
    description: "Run the chimney or exhaust fan whenever frying, grilling, or tempering spices.",
    whyItMatters: "Cooking fumes can spike indoor PM2.5 within minutes if not vented outside.",
    effort: "Easy",
    points: 10,
    illustration: "exhaust",
  },
  {
    id: "home-no-incense",
    title: "Skip incense & indoor burning",
    category: "home",
    description: "Choose fresh flowers or essential-oil diffusers instead of smoke-producing sticks.",
    whyItMatters: "Burning incense and scented candles releases fine particulates indoors.",
    effort: "Easy",
    points: 10,
    illustration: "candle",
  },
  {
    id: "home-no-plastic-burn",
    title: "Avoid burning plastic, leaves & waste",
    category: "home",
    description: "Keep dry leaves and household wrappers out of backyard or roadside fires.",
    whyItMatters: "Open burning releases toxic smoke that lingers in neighbourhood air.",
    effort: "Easy",
    points: 10,
    illustration: "leaf",
  },
  {
    id: "home-wet-mop",
    title: "Wet mop floors instead of dry sweeping",
    category: "home",
    description: "Use a damp cloth or mop to trap settled dust rather than kicking it airborne.",
    whyItMatters: "Dry brooms resuspend PM10 and allergens right where children breathe.",
    effort: "Medium",
    points: 10,
    illustration: "mop",
  },
  {
    id: "home-ventilate",
    title: "Ventilate when outdoor air is cleaner",
    category: "home",
    description: "Open cross-windows during lower-AQI afternoon windows to refresh indoor air.",
    whyItMatters: "Timed ventilation flushes trapped CO2 and indoor pollutants safely.",
    effort: "Easy",
    points: 10,
    illustration: "window",
  },
  {
    id: "travel-skip-trips",
    title: "Avoid unnecessary vehicle trips",
    category: "transportation",
    description: "Skip a short solo car or scooter trip today when a local option works.",
    whyItMatters: "Cold-start short drives emit disproportionately high tailpipe pollutants.",
    effort: "Medium",
    points: 10,
    illustration: "car",
  },
  {
    id: "travel-public-transit",
    title: "Take metro, bus, or carpool",
    category: "transportation",
    description: "Share a ride or use public transit for your main commute or school run.",
    whyItMatters: "Fewer vehicles on congested roads lowers street-level NO2 and PM2.5.",
    effort: "Medium",
    points: 10,
    illustration: "bus",
  },
  {
    id: "travel-no-idling",
    title: "Switch off engine at red lights",
    category: "transportation",
    description: "Turn off the ignition when waiting longer than 30 seconds in traffic or pickup zones.",
    whyItMatters: "Eliminating idling cuts local exhaust clouds around pedestrians and schools.",
    effort: "Easy",
    points: 10,
    illustration: "key",
  },
  {
    id: "travel-combine-errands",
    title: "Combine errands into one loop",
    category: "transportation",
    description: "Group grocery, pharmacy, and family stops into a single planned outing.",
    whyItMatters: "Fewer total kilometres driven directly reduces household tailpipe emissions.",
    effort: "Easy",
    points: 10,
    illustration: "route",
  },
  {
    id: "travel-walk-cycle",
    title: "Walk or cycle on clean-air paths",
    category: "transportation",
    description: "Choose leafy side streets for short errands when outdoor AQI allows.",
    whyItMatters: "Zero-emission trips keep neighbourhood air quieter and cleaner.",
    effort: "Mindful",
    points: 10,
    illustration: "bike",
  },
  {
    id: "community-segregate",
    title: "Segregate wet & dry household waste",
    category: "neighbourhood",
    description: "Keep kitchen organics separate from recyclables before collection.",
    whyItMatters: "Clean segregation prevents landfill fires and neighbourhood waste burning.",
    effort: "Easy",
    points: 10,
    illustration: "bins",
  },
  {
    id: "community-compost",
    title: "Compost kitchen peels & scraps",
    category: "neighbourhood",
    description: "Add fruit peels, coffee grounds, and dry leaves to a home or community bin.",
    whyItMatters: "Composting turns organic waste into soil instead of methane and smoke.",
    effort: "Medium",
    points: 10,
    illustration: "sprout",
  },
  {
    id: "community-report-burn",
    title: "Prevent open waste burning nearby",
    category: "neighbourhood",
    description: "Gently remind neighbours or report smouldering garbage piles to local civic helplines.",
    whyItMatters: "One smouldering pile can pollute an entire residential block overnight.",
    effort: "Mindful",
    points: 10,
    illustration: "shield",
  },
  {
    id: "community-reduce-dust",
    title: "Sprinkle water on dusty entrances",
    category: "neighbourhood",
    description: "Lightly dampen bare soil or swept porch corners to keep coarse dust down.",
    whyItMatters: "Road and yard dust is a major contributor to urban PM10 levels.",
    effort: "Easy",
    points: 10,
    illustration: "droplet",
  },
  {
    id: "community-share-tips",
    title: "Share a clean-air tip with neighbours",
    category: "neighbourhood",
    description: "Encourage one friend, family member, or building group to adopt a green habit.",
    whyItMatters: "Collective neighbourhood habits multiply clean-air benefits for everyone.",
    effort: "Mindful",
    points: 10,
    illustration: "heart",
  },
  {
    id: "pets-indoor-play",
    title: "Keep pets away from severe smog",
    category: "animals",
    description: "Shorten outdoor walks during high-AQI hours and switch to indoor enrichment.",
    whyItMatters: "Dogs and cats breathe closer to the ground where exhaust settles.",
    effort: "Easy",
    points: 10,
    illustration: "paw",
  },
  {
    id: "pets-clean-bed",
    title: "Prepare a clean indoor resting nook",
    category: "animals",
    description: "Place pet bedding away from open windows, kitchens, and dusty doorways.",
    whyItMatters: "Filtered, draft-free resting areas ease respiratory strain for animals.",
    effort: "Easy",
    points: 10,
    illustration: "home",
  },
  {
    id: "pets-no-fumes",
    title: "Keep pets clear of smoke & sprays",
    category: "animals",
    description: "Avoid aerosol cleaners, mosquito coils, and cooking smoke around pets.",
    whyItMatters: "Animals have sensitive airways that react quickly to household fumes.",
    effort: "Easy",
    points: 10,
    illustration: "cloud",
  },
  {
    id: "pets-vet-check",
    title: "Watch breathing & follow vet advice",
    category: "animals",
    description: "Keep fresh water handy and consult a vet if pets cough or seem lethargic.",
    whyItMatters: "Early attention protects older pets and flat-faced breeds during smog spells.",
    effort: "Mindful",
    points: 10,
    illustration: "stethoscope",
  },
];

export interface EarthStage {
  stage: 1 | 2 | 3 | 4;
  label: string;
  title: string;
  subtitle: string;
  minPct: number;
  maxPct: number;
}

export function getEarthStage(scorePct: number): EarthStage {
  if (scorePct <= 25) {
    return {
      stage: 1,
      label: "Needs Care (0–25%)",
      title: "Earth needs our help!",
      subtitle: "Smog clouds are heavy today. Complete a few gentle habits to help Earth breathe easier.",
      minPct: 0,
      maxPct: 25,
    };
  }
  if (scorePct <= 50) {
    return {
      stage: 2,
      label: "Recovering (26–50%)",
      title: "Earth is starting to recover!",
      subtitle: "Fresh sprouts are appearing and the grey clouds are beginning to thin.",
      minPct: 26,
      maxPct: 50,
    };
  }
  if (scorePct <= 75) {
    return {
      stage: 3,
      label: "Growing Healthy (51–75%)",
      title: "Earth is feeling much brighter!",
      subtitle: "Flowers are blooming and songbirds are returning to cleaner skies.",
      minPct: 51,
      maxPct: 75,
    };
  }
  return {
    stage: 4,
    label: "Thriving (76–100%)",
    title: "Earth is thriving with you!",
    subtitle: "Clear skies, vibrant greenery, and warm sunshine powered by your daily care.",
    minPct: 76,
    maxPct: 100,
  };
}

export interface CityPreset {
  name: string;
  region: string;
  lat: number;
  lon: number;
}

export const CITY_PRESETS: CityPreset[] = [
  { name: "New Delhi", region: "India", lat: 28.6139, lon: 77.209 },
  { name: "Mumbai", region: "India", lat: 19.076, lon: 72.8777 },
  { name: "Bengaluru", region: "India", lat: 12.9716, lon: 77.5946 },
  { name: "Kolkata", region: "India", lat: 22.5726, lon: 88.3639 },
  { name: "Chennai", region: "India", lat: 13.0827, lon: 80.2707 },
  { name: "London", region: "UK", lat: 51.5074, lon: -0.1278 },
  { name: "San Francisco", region: "USA", lat: 37.7749, lon: -122.4194 },
];

export interface PollutionZone {
  id: string;
  name: string;
  area: string;
  lat: number;
  lon: number;
  radiusMeters: number;
  level: "red" | "orange" | "yellow";
  aqi: number;
  pm25: number;
  stationName: string;
  primarySource: string;
  cleanerRouteTip: string;
}

export function getZonesForCity(city: CityPreset): PollutionZone[] {
  const { lat, lon, name } = city;
  return [
    {
      id: "zone-industrial",
      name: `${name} Industrial Corridor`,
      area: "East Freight & Factory Belt",
      lat: lat + 0.028,
      lon: lon + 0.036,
      radiusMeters: 1700,
      level: "red",
      aqi: 248,
      pm25: 168,
      stationName: "CPCB / Municipal East Station",
      primarySource: "Heavy diesel freight & industrial stacks",
      cleanerRouteTip: "Approach via the northern tree-lined ring road instead of the freight bypass.",
    },
    {
      id: "zone-junction",
      name: `${name} Central Highway Junction`,
      area: "Main Arterial Interchange",
      lat: lat - 0.022,
      lon: lon + 0.025,
      radiusMeters: 1450,
      level: "red",
      aqi: 214,
      pm25: 142,
      stationName: "Highway Traffic Monitor #4",
      primarySource: "Peak-hour traffic congestion & road dust",
      cleanerRouteTip: "Take the parallel metro line or inner residential avenues between 8–11 AM.",
    },
    {
      id: "zone-market",
      name: `${name} Old Market District`,
      area: "Commercial Core",
      lat: lat + 0.015,
      lon: lon - 0.026,
      radiusMeters: 1200,
      level: "orange",
      aqi: 156,
      pm25: 89,
      stationName: "Market Square Air Sensor",
      primarySource: "Stop-and-go two-wheelers & construction dust",
      cleanerRouteTip: "Park on the western perimeter and walk 400m through the shaded pedestrian lane.",
    },
    {
      id: "zone-park",
      name: `${name} Botanical Greenbelt`,
      area: "West Parklands",
      lat: lat - 0.018,
      lon: lon - 0.032,
      radiusMeters: 1300,
      level: "yellow",
      aqi: 88,
      pm25: 34,
      stationName: "Greenbelt Reference Station",
      primarySource: "Regional urban background haze",
      cleanerRouteTip: "Best area for morning errands or short outdoor walks with lower street exhaust.",
    },
  ];
}

export interface AqiBadgeInfo {
  label: string;
  tone: "good" | "moderate" | "unhealthy-sensitive" | "unhealthy" | "severe";
  advice: string;
}

export function getAqiCategory(aqi: number): AqiBadgeInfo {
  if (aqi <= 50) {
    return {
      label: "Good",
      tone: "good",
      advice: "Air is clean and fresh. Great time to open windows and enjoy outdoor walks.",
    };
  }
  if (aqi <= 100) {
    return {
      label: "Moderate",
      tone: "moderate",
      advice: "Acceptable air quality. Sensitive family members may prefer shorter intense outdoor play.",
    };
  }
  if (aqi <= 150) {
    return {
      label: "Unhealthy for Sensitive",
      tone: "unhealthy-sensitive",
      advice: "Children, elders, and pets should limit prolonged outdoor exertion near busy roads.",
    };
  }
  if (aqi <= 200) {
    return {
      label: "Unhealthy",
      tone: "unhealthy",
      advice: "Keep windows closed during peak traffic, run kitchen exhaust, and wear an N95 outdoors.",
    };
  }
  return {
    label: "Very Unhealthy",
    tone: "severe",
    advice: "Minimize unnecessary outdoor exposure, use a well-fitted N95/KN95 mask, and filter indoor air.",
  };
}

export interface IndoorReading {
  id: string;
  pm25: number;
  pm10: number | null;
  temperature: number | null;
  humidity: number | null;
  source: "sensor" | "manual" | "demo";
  notes: string;
  recorded_at: string;
}

export interface HouseholdActivity {
  id: string;
  activity_type: string;
  notes: string;
  occurred_at: string;
}

export const HOUSEHOLD_ACTIVITY_TYPES = [
  "Cooking / frying",
  "Incense or candles",
  "Dusting and sweeping",
  "Windows opened (outdoor air)",
  "Poor ventilation",
  "Nearby traffic / road dust",
];

export const TARGET_DAILY_HABITS = 8;
export const INDOOR_SPIKE_THRESHOLD_PM25 = 55;

export function calculateHabitScorePct(completedCount: number, target = TARGET_DAILY_HABITS): number {
  if (!Number.isFinite(completedCount) || !Number.isFinite(target) || target <= 0) return 0;
  const clamped = Math.max(0, completedCount);
  return Math.min(100, Math.round((clamped / target) * 100));
}

export function classifyIndoorPm25(pm25: number): { label: string; isSpike: boolean; guidance: string } {
  if (pm25 <= 12) return { label: "Good", isSpike: false, guidance: "Indoor fine particles are low." };
  if (pm25 <= 35) return { label: "Moderate", isSpike: false, guidance: "Acceptable indoor air; keep exhaust on while cooking." };
  if (pm25 < INDOOR_SPIKE_THRESHOLD_PM25) {
    return { label: "Elevated", isSpike: false, guidance: "Sensitive family members may notice irritation; ventilate if outdoor air is cleaner." };
  }
  return { label: "Spike", isSpike: true, guidance: "Elevated indoor PM2.5 spike; check cooking, incense, or open windows." };
}

export type IndoorReadingValidationResult =
  | { ok: true; data: { pm25: number; pm10: number | null; temperature: number | null; humidity: number | null } }
  | { ok: false; error: string };

export function validateIndoorReadingInput(input: {
  pm25: string;
  pm10?: string;
  temperature?: string;
  humidity?: string;
}): IndoorReadingValidationResult {
  const pm25Raw = input.pm25.trim();
  const parsedPm25 = Number(pm25Raw);
  if (!pm25Raw || !Number.isFinite(parsedPm25) || parsedPm25 < 0 || parsedPm25 > 1000) {
    return { ok: false, error: "Please enter a valid PM2.5 value between 0 and 1000 µg/m³." };
  }

  const parseOptional = (raw: string | undefined, min: number, max: number, label: string): number | null | string => {
    const trimmed = raw?.trim() ?? "";
    if (!trimmed) return null;
    const val = Number(trimmed);
    if (!Number.isFinite(val) || val < min || val > max) {
      return `Please enter a valid ${label} between ${min} and ${max}.`;
    }
    return val;
  };

  const parsedPm10 = parseOptional(input.pm10, 0, 2000, "PM10 (µg/m³)");
  if (typeof parsedPm10 === "string") return { ok: false, error: parsedPm10 };

  const parsedTemp = parseOptional(input.temperature, -20, 60, "temperature (°C)");
  if (typeof parsedTemp === "string") return { ok: false, error: parsedTemp };

  const parsedHumidity = parseOptional(input.humidity, 0, 100, "humidity (%)");
  if (typeof parsedHumidity === "string") return { ok: false, error: parsedHumidity };

  return { ok: true, data: { pm25: parsedPm25, pm10: parsedPm10, temperature: parsedTemp, humidity: parsedHumidity } };
}

export function getDemoIndoorReadings(): IndoorReading[] {
  const now = Date.now();
  const day = 86400000;
  return [
    { id: "demo-1", pm25: 28, pm10: 44, temperature: 23.5, humidity: 48, source: "demo", notes: "Demo baseline — morning", recorded_at: new Date(now - 6 * day).toISOString() },
    { id: "demo-2", pm25: 34, pm10: 52, temperature: 24.0, humidity: 46, source: "demo", notes: "Demo baseline — afternoon", recorded_at: new Date(now - 5 * day).toISOString() },
    { id: "demo-3", pm25: 82, pm10: 112, temperature: 25.4, humidity: 51, source: "demo", notes: "Demo spike — evening frying without exhaust", recorded_at: new Date(now - 4 * day).toISOString() },
    { id: "demo-4", pm25: 31, pm10: 48, temperature: 23.8, humidity: 49, source: "demo", notes: "Demo baseline — after wet mopping", recorded_at: new Date(now - 3 * day).toISOString() },
    { id: "demo-5", pm25: 69, pm10: 94, temperature: 24.6, humidity: 45, source: "demo", notes: "Demo spike — windows open during rush hour", recorded_at: new Date(now - 2 * day).toISOString() },
    { id: "demo-6", pm25: 26, pm10: 40, temperature: 23.2, humidity: 50, source: "demo", notes: "Demo baseline — calm evening", recorded_at: new Date(now - 1 * day).toISOString() },
    { id: "demo-7", pm25: 32, pm10: 49, temperature: 23.9, humidity: 47, source: "demo", notes: "Demo reading — today", recorded_at: new Date(now - 3600000).toISOString() },
  ];
}

export function getDemoHouseholdActivities(): HouseholdActivity[] {
  const now = Date.now();
  const day = 86400000;
  return [
    { id: "act-1", activity_type: "Cooking / frying", notes: "Stir-fry dinner before turning on kitchen exhaust", occurred_at: new Date(now - 4 * day).toISOString() },
    { id: "act-2", activity_type: "Windows opened (outdoor air)", notes: "Balcony door left open during evening traffic", occurred_at: new Date(now - 2 * day).toISOString() },
    { id: "act-3", activity_type: "Dusting and sweeping", notes: "Switched to damp cloth wiping in living room", occurred_at: new Date(now - 1 * day).toISOString() },
  ];
}