import React, { Suspense, useMemo, useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { MapPin, Navigation, Search, ShieldCheck } from "lucide-react";
import { useBreatheWise } from "@/hooks/useBreatheWiseState";
import { getZonesForCity, type PollutionZone } from "@/lib/breathewise-data";

const RedZoneLeafletMap = React.lazy(() => import("@/components/RedZoneLeafletMap"));

export const Route = createFileRoute("/red-zone-map")({
  head: () => ({
    meta: [
      { title: "Red Zone Map — BreatheWise" },
      { name: "description", content: "Explore nearby pollution hotspots, compare zones, and get a practical red-zone safety plan." },
      { property: "og:title", content: "Red Zone Map — BreatheWise" },
      { property: "og:description", content: "Explore nearby pollution hotspots, compare zones, and get a practical red-zone safety plan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RedZoneMapPage,
});

function RedZoneMapPage() {
  const { selectedCity } = useBreatheWise();
  const zones = useMemo(() => getZonesForCity(selectedCity), [selectedCity]);
  const [query, setQuery] = useState("");
  const [selectedZone, setSelectedZone] = useState<PollutionZone>(zones[0]!);

  const filteredZones = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return zones;
    return zones.filter(
      (z) =>
        z.name.toLowerCase().includes(q) ||
        z.area.toLowerCase().includes(q) ||
        z.stationName.toLowerCase().includes(q),
    );
  }, [query, zones]);

  const activeZone = zones.find((z) => z.id === selectedZone.id) ?? zones[0]!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Nearby Pollution Hotspots</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Illustrative hotspot zones around {selectedCity.name}. Select any destination for a practical safety plan.
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destination or station..."
            className="w-full rounded-full border border-border bg-card py-2 pl-10 pr-4 text-xs font-medium outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-border bg-card p-4 shadow-sm lg:col-span-7">
          <ClientOnly fallback={<div className="h-[380px] animate-pulse rounded-2xl bg-muted" />}>
            <Suspense fallback={<div className="h-[380px] animate-pulse rounded-2xl bg-muted" />}>
              <RedZoneLeafletMap
                city={selectedCity}
                zones={filteredZones}
                selectedZoneId={activeZone.id}
                onSelectZone={setSelectedZone}
              />
            </Suspense>
          </ClientOnly>
          <div className="mt-3 flex flex-wrap items-center gap-4 px-1 text-xs font-semibold text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-coral" /> Red Zone (High)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-peach" /> Orange Zone (Elevated)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-sunshine" /> Yellow Zone (Moderate)
            </span>
            <span className="ml-auto text-[11px]">Demo zone overlays · OpenStreetMap</span>
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          <h2 className="font-display text-lg font-extrabold">Compare Nearby Locations</h2>
          {filteredZones.map((zone) => {
            const isActive = zone.id === activeZone.id;
            const badgeBg =
              zone.level === "red"
                ? "bg-coral/30 text-foreground"
                : zone.level === "orange"
                  ? "bg-peach/40 text-foreground"
                  : "bg-sunshine/40 text-foreground";
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                  isActive ? "border-primary bg-secondary/70" : "border-border bg-card hover:bg-secondary/30"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 font-display text-sm font-extrabold">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span>{zone.name}</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground">{zone.stationName}</div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeBg}`}>
                    AQI {zone.aqi}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Navigation className="h-3 w-3 text-primary" />
                  <span>{zone.cleanerRouteTip}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Practical 6-Step Red-Zone Safety Plan */}
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
              <ShieldCheck className="h-4 w-4" />
              <span>Practical Safety Plan</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold">
              Visiting {activeZone.name} Safely
            </h2>
            <p className="text-xs text-muted-foreground">
              When you must travel through a polluted zone, small preparations meaningfully reduce your family&apos;s exposure.
            </p>
          </div>
          <span className="rounded-full bg-coral/25 px-3 py-1 text-xs font-bold">
            Est. PM2.5: {activeZone.pm25} µg/m³ · {activeZone.primarySource}
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "1. Before leaving home",
              body: "Check hourly AQI, pack a spare well-fitted mask, carry water, and keep any prescribed inhalers handy.",
            },
            {
              title: "2. Respiratory protection",
              body: "Wear a snug N95 or KN95 mask with nose clip pressed flat. Cloth or loose surgical masks let fine PM2.5 pass through.",
            },
            {
              title: "3. Route considerations",
              body: activeZone.cleanerRouteTip,
            },
            {
              title: "4. Minimize outdoor exposure",
              body: "Switch car A/C to recirculate mode, keep windows closed in traffic jams, and avoid lingering near idling diesel vehicles.",
            },
            {
              title: "5. Precautions at destination",
              body: "Complete errands indoors where possible and avoid strenuous brisk walking right beside arterial roads.",
            },
            {
              title: "6. After returning home",
              body: "Wash hands and face, rinse nasal passages with saline if irritated, change dusty outer layers, and keep shoes at the door.",
            },
          ].map((step) => (
            <div key={step.title} className="rounded-2xl border border-border bg-background p-4">
              <h3 className="font-display text-sm font-extrabold text-primary">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}