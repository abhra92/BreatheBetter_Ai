"use client";

import { useEffect, useState } from "react";
import { MapContainer, useMap, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

if (typeof window !== "undefined") {
  const defaultIcon = L.Icon.Default.prototype as unknown as {
    options: Record<string, string | undefined>;
  };
  delete defaultIcon.options.iconUrl;
  defaultIcon.options.iconUrl =
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png";
  defaultIcon.options.iconRetinaUrl =
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png";
  defaultIcon.options.shadowUrl =
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png";
}

interface StationPoint {
  name: string;
  lat: number;
  lon: number;
  aqi: number | null;
  category: string | null;
}

const STATION_DEFAULTS: StationPoint[] = [
  { name: "Delhi - RK Puram", lat: 28.5562, lon: 77.1929, aqi: 210, category: "Poor" },
  { name: "Mumbai - Bandra", lat: 19.0596, lon: 72.8295, aqi: 115, category: "Moderate" },
  { name: "Kolkata - Rabindra Bharati", lat: 22.5624, lon: 88.3630, aqi: 180, category: "Moderate" },
  { name: "Bengaluru - City Railway Station", lat: 12.9762, lon: 77.5983, aqi: 78, category: "Satisfactory" },
  { name: "Chennai - Manali", lat: 13.1628, lon: 80.2812, aqi: 92, category: "Satisfactory" },
  { name: "Hyderabad - Sanathnagar", lat: 17.4599, lon: 78.4712, aqi: 135, category: "Moderate" },
  { name: "Lucknow - Talkatora", lat: 26.8530, lon: 80.9462, aqi: 245, category: "Poor" },
  { name: "Patna - Darbhanga House", lat: 25.5941, lon: 85.1376, aqi: 290, category: "Poor" },
];

const CAT_COLOR: Record<string, string> = {
  Good: "#16a34a",
  Satisfactory: "#22c55e",
  Moderate: "#eab308",
  Poor: "#f59e0b",
  "Very Poor": "#ef4444",
  Severe: "#7f1d1d",
  unknown: "#94a3b8",
};

export default function PollutionMap() {
  const [stations, setStations] = useState<StationPoint[]>(STATION_DEFAULTS);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/stations", { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = await res.json();
          const list: Array<{
            name?: string;
            station?: string;
            latitude?: number;
            longitude?: number;
          } | null> = data.stations ?? [];
          const loaded = list
            .filter(Boolean)
            .slice(0, 40)
            .map((s) => ({
              name: s!.name || s!.station || "Station",
              lat: Number(s!.latitude),
              lon: Number(s!.longitude),
              aqi: null,
              category: null as string | null,
            }));
          if (loaded.length) setStations(loaded as StationPoint[]);
        }
      })
      .catch(() => setError("Unable to load station map data."));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative h-[68vh] min-h-[480px] w-full overflow-hidden bg-surface-2">
      <MapContainer
        center={[22.0, 78.0]}
        zoom={5}
        className="h-full w-full"
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        <Markers stations={stations} />
      </MapContainer>
      {error && (
        <div className="absolute bottom-4 left-4 z-20 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-xs text-destructive max-w-xs">
          {error}
        </div>
      )}
    </div>
  );
}

function Markers({ stations }: { stations: StationPoint[] }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const markers: L.Layer[] = [];
    for (const s of stations) {
      const color = CAT_COLOR[String(s.category ?? "unknown")];
      const marker = L.circleMarker([s.lat, s.lon], {
        radius: 8,
        fillColor: color,
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.85,
      }).addTo(map);
      marker.bindPopup(
        `<div style="min-width:160px"><div class="font-semibold">${s.name}</div><div class="text-sm">${
          s.aqi == null ? "No AQI data" : `AQI: ${Math.round(s.aqi)} \u2022 ${s.category}`
        }</div></div>`,
      );
      markers.push(marker);
    }
    return () => {
      markers.forEach((m) => map.removeLayer(m));
    };
  }, [map, stations]);

  return null;
}
