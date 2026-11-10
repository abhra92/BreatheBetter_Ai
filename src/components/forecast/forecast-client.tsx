"use client";

import { useState } from "react";
import { CalendarIcon, CloudSunIcon, MapPinIcon, RefreshIcon } from "@/components/icons";
import { format } from "date-fns";
import PageHeader from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Badge from "@/components/ui/badge";

const PRESETS = [
  { label: "Delhi", lat: "28.6139", lon: "77.2090" },
  { label: "Mumbai", lat: "19.0760", lon: "72.8777" },
  { label: "Bengaluru", lat: "12.9716", lon: "77.5946" },
  { label: "Kolkata", lat: "22.5726", lon: "88.3639" },
];

export default function ForecastClient() {
  const [lat, setLat] = useState("28.6139");
  const [lon, setLon] = useState("77.2090");
  const [data, setData] = useState<ForecastHour[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchForecast = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/forecast?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`,
        { cache: "no-store" },
      );
      if (!res.ok) throw new Error("Forecast unavailable for these coordinates.");
      const json = await res.json();
      setData(json.hourly ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error.");
    } finally {
      setLoading(false);
    }
  };

  const daily = (hours: ForecastHour[]) => {
    const byDay = new Map<string, ForecastHour[]>();
    hours.forEach((h) => {
      const d = h.time.slice(0, 10);
      if (!byDay.has(d)) byDay.set(d, []);
      byDay.get(d)!.push(h);
    });
    return Array.from(byDay.entries()).map(([d, hs]) => ({
      date: d,
      label: format(new Date(d), "EEE MMM d"),
      pm25: avg(hs.map((h) => h.pm2_5)),
      pm10: avg(hs.map((h) => h.pm10)),
    }));
  };

  const avg = (vals: (number | null)[]) => {
    const vs = vals.filter((v) => v != null);
    return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
  };

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Model forecast"
        title="Five days, from the model."
        description="A CAMS model forecast from Open-Meteo. These are estimates, not observed CPCB readings, and are never mixed with live station data on the same chart."
        actions={<Badge variant="outline">Open-Meteo · CAMS</Badge>}
      />

      <form
        onSubmit={fetchForecast}
        className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        aria-label="Choose coordinates for the forecast"
      >
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label htmlFor="latitude" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Latitude
            </label>
            <Input id="latitude" name="latitude" value={lat} onChange={(event) => setLat(event.target.value)} inputMode="decimal" />
          </div>
          <div className="lg:col-span-4">
            <label htmlFor="longitude" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Longitude
            </label>
            <Input id="longitude" name="longitude" value={lon} onChange={(event) => setLon(event.target.value)} inputMode="decimal" />
          </div>
          <div className="lg:col-span-4">
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CloudSunIcon className="h-4 w-4" aria-hidden="true" />}
              {loading ? "Loading" : "Load forecast"}
            </Button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <MapPinIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Quick coordinates
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setLat(preset.lat);
                setLon(preset.lon);
              }}
              className="rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-colors hover:border-primary/35 hover:bg-secondary"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </form>

      {error ? (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive" role="alert" aria-live="polite">
          {error}
        </div>
      ) : null}

      {loading && !data ? (
        <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card">
          <RefreshIcon className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Loading forecast…</p>
        </div>
      ) : data ? (
        <div>
          <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarIcon className="h-4 w-4 text-primary" aria-hidden="true" />
            Daily means derived from hourly model values
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {daily(data).map((d) => (
              <Card key={d.date} className="hover-lift">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{d.label}</CardTitle>
                  <p className="font-mono text-[10px] text-muted-foreground">{d.date}</p>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-semibold tabular-nums tracking-tight">
                    {d.pm25 != null ? d.pm25.toFixed(1) : "—"}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">PM2.5 · µg/m³</p>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                    <span className="text-muted-foreground">PM10</span>
                    <span className="font-mono font-medium text-foreground">
                      {d.pm10 != null ? d.pm10.toFixed(1) : "—"} µg/m³
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-10 text-center">
          <CloudSunIcon className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium">Enter coordinates or pick a city above.</p>
          <p className="mt-1 text-xs text-muted-foreground">The five-day model forecast will appear here.</p>
        </div>
      )}
    </div>
  );
}

interface ForecastHour {
  time: string;
  pm2_5: number | null;
  pm10: number | null;
  carbon_monoxide: number | null;
  nitrogen_dioxide: number | null;
  sulphur_dioxide: number | null;
  ozone: number | null;
  us_aqi: number | null;
  european_aqi: number | null;
}
