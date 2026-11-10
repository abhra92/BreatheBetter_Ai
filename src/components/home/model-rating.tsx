"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CloudSunIcon, RefreshIcon } from "@/components/icons";
import { calculateAQI, normalizeReading } from "@/lib/aqi";
import { CATEGORY_META } from "@/lib/aqi/categories";
import type { AQICalculation } from "@/lib/aqi/types";

const CITIES = [
  { label: "Delhi", lat: "28.6139", lon: "77.2090" },
  { label: "Mumbai", lat: "19.0760", lon: "72.8777" },
  { label: "Bengaluru", lat: "12.9716", lon: "77.5946" },
  { label: "Kolkata", lat: "22.5726", lon: "88.3639" },
];

const POLLUTANT_LABELS: Record<string, string> = {
  pm25: "PM2.5",
  pm10: "PM10",
  no2: "NO₂",
  so2: "SO₂",
  co: "CO",
  o3: "O₃",
};

interface ForecastHour {
  time: string;
  pm2_5: number | null;
  pm10: number | null;
  carbon_monoxide: number | null;
  nitrogen_dioxide: number | null;
  sulphur_dioxide: number | null;
  ozone: number | null;
}

function ratingFor(hour: ForecastHour): AQICalculation {
  return calculateAQI([
    normalizeReading("pm25", hour.pm2_5, "µg/m³", "CAMS"),
    normalizeReading("pm10", hour.pm10, "µg/m³", "CAMS"),
    normalizeReading("no2", hour.nitrogen_dioxide, "µg/m³", "CAMS"),
    normalizeReading("so2", hour.sulphur_dioxide, "µg/m³", "CAMS"),
    normalizeReading(
      "co",
      hour.carbon_monoxide == null ? null : hour.carbon_monoxide / 1000,
      "mg/m³",
      "CAMS",
    ),
    normalizeReading("o3", hour.ozone, "µg/m³", "CAMS"),
  ]);
}

export default function ModelRating() {
  const [cityIndex, setCityIndex] = useState(0);
  const [hour, setHour] = useState<ForecastHour | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const city = CITIES[cityIndex];
    const controller = new AbortController();

    fetch(`/api/forecast?lat=${city.lat}&lon=${city.lon}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Model rating unavailable.");
        const json = await res.json();
        const hours = (json.hourly ?? []) as ForecastHour[];
        if (!hours.length) throw new Error("No model hours returned.");

        const now = Date.now();
        const closest = hours.reduce((best, item) => {
          const diff = Math.abs(new Date(item.time).getTime() - now);
          return diff < best.diff ? { item, diff } : best;
        }, { item: hours[0], diff: Number.POSITIVE_INFINITY });

        setHour(closest.item);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Model rating unavailable.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [cityIndex]);

  const rating = hour ? ratingFor(hour) : null;
  const meta = rating?.category ? CATEGORY_META[rating.category] : null;
  const city = CITIES[cityIndex];
  const modelTime = hour?.time.slice(11, 16);
  const position = rating?.overallAQI == null ? 0 : Math.min(100, Math.max(0, (rating.overallAQI / 500) * 100));

  return (
    <section
      className="panel overflow-hidden"
      aria-label="CAMS model air quality rating"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            CAMS model rating
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {city.label}
            {modelTime ? ` · ${modelTime} model hour` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Choose a city for the model rating">
          {CITIES.map((item, index) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                if (index === cityIndex) return;
                setLoading(true);
                setError(null);
                setCityIndex(index);
              }}
              aria-pressed={index === cityIndex}
              className={[
                "rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors",
                index === cityIndex
                  ? "border-primary/30 bg-accent text-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-[142px] px-4 py-4" aria-live="polite">
        {loading ? (
          <div className="flex h-[110px] items-center gap-3 text-sm text-muted-foreground">
            <RefreshIcon className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
            Loading current model rating
          </div>
        ) : error || !rating?.valid || rating.overallAQI == null || !meta ? (
          <div className="flex h-[110px] flex-col justify-center">
            <p className="text-sm font-semibold">No valid model rating</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              {error ?? rating?.reason ?? "The model did not return enough pollutants for an AQI."}
            </p>
          </div>
        ) : (
          <>
            <div className="flex items-end justify-between gap-4">
              <div className="flex items-end gap-3">
                <span className="font-display text-6xl leading-none tracking-tight text-foreground sm:text-7xl">
                  {rating.overallAQI}
                </span>
                <div className="pb-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      borderColor: `color-mix(in oklab, ${meta.color} 40%, transparent)`,
                      backgroundColor: `color-mix(in oklab, ${meta.color} 12%, transparent)`,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden="true" />
                    {meta.label}
                  </span>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                    Dominant pollutant:{" "}
                    <span className="font-semibold text-foreground/85">
                      {POLLUTANT_LABELS[rating.dominantPollutant ?? ""] ?? "–"}
                    </span>
                  </p>
                </div>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">AQI / 500</span>
            </div>

            <div className="mt-4">
              <div className="relative h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ width: `${position}%`, backgroundColor: meta.color }}
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[9px] text-muted-foreground">
                <span>0</span>
                <span>100</span>
                <span>200</span>
                <span>300</span>
                <span>400</span>
                <span>500</span>
              </div>
            </div>

            <p className="mt-3 line-clamp-2 text-xs leading-5 text-muted-foreground">{meta.caution}</p>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border bg-surface-2/50 px-4 py-2.5 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CloudSunIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          Model estimate, not a CPCB station reading.
        </span>
        <Link href="/forecast" className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline">
          Forecast
          <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
