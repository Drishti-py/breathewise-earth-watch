import { useEffect, useRef } from "react";
import L from "leaflet";
import type { CityPreset, PollutionZone } from "@/lib/breathewise-data";

interface RedZoneLeafletMapProps {
  city: CityPreset;
  zones: PollutionZone[];
  selectedZoneId: string | null;
  onSelectZone: (zone: PollutionZone) => void;
}

const ZONE_COLORS: Record<PollutionZone["level"], { stroke: string; fill: string }> = {
  red: { stroke: "#C95B4E", fill: "#DC8E83" },
  orange: { stroke: "#D4884E", fill: "#E9B6A5" },
  yellow: { stroke: "#C9A438", fill: "#F3D77A" },
};

export default function RedZoneLeafletMap({
  city,
  zones,
  selectedZoneId,
  onSelectZone,
}: RedZoneLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [city.lat, city.lon],
      zoom: 12,
      scrollWheelZoom: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);
    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    map.setView([city.lat, city.lon], 12, { animate: true });
    group.clearLayers();

    // Current location marker
    L.circleMarker([city.lat, city.lon], {
      radius: 9,
      color: "#355E45",
      fillColor: "#355E45",
      fillOpacity: 0.9,
      weight: 3,
    })
      .bindPopup(`<strong>Your Home Area</strong><br/>${city.name}`)
      .addTo(group);

    for (const zone of zones) {
      const colors = ZONE_COLORS[zone.level];
      const isSelected = zone.id === selectedZoneId;

      L.circle([zone.lat, zone.lon], {
        radius: zone.radiusMeters,
        color: colors.stroke,
        fillColor: colors.fill,
        fillOpacity: isSelected ? 0.5 : 0.32,
        weight: isSelected ? 3 : 1.5,
      })
        .on("click", () => onSelectZone(zone))
        .addTo(group);

      L.circleMarker([zone.lat, zone.lon], {
        radius: 7,
        color: "#355E45",
        fillColor: colors.stroke,
        fillOpacity: 1,
        weight: 2,
      })
        .bindPopup(
          `<strong>${zone.name}</strong><br/>Station: ${zone.stationName}<br/>Est. AQI: ${zone.aqi} · PM2.5: ${zone.pm25} µg/m³`,
        )
        .on("click", () => onSelectZone(zone))
        .addTo(group);
    }
  }, [city, zones, selectedZoneId, onSelectZone]);

  return <div ref={containerRef} className="h-[380px] w-full rounded-2xl z-0" />;
}