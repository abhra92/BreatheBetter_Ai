"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { GitBranchIcon, MapPinIcon, RefreshIcon } from "@/components/icons";
import PageHeader from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const ComparisonBar = dynamic(() => import("@/components/charts/comparison-bar"));

interface LocObs {
  state: string;
  city: string;
  station: string;
  lastUpdate: string | null;
  readings: Array<{ pollutant: string; concentration: number; valid: boolean; unit: string }>;
  aqi: { overallAQI: number | null; category: string | null; valid: boolean; dominantPollutant: string | null };
  source: string;
}

const empty = () => ({ state: "", city: "", station: "" });

export default function CompareClient() {
  const [locs, setLocs] = useState<Array<{ state: string; city: string; station: string }>>([
    empty(),
    empty(),
    empty(),
  ]);
  const [results, setResults] = useState<LocObs[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const vals = locs.filter((l) => l.city.trim());
    if (vals.length === 0) {
      setError("Enter at least one city.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        locations: vals.map((l) => `${l.state}|${l.city}|${l.station}`).join(","),
      });
      const res = await fetch(`/api/comparison?${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Comparison failed.");
      const json = await res.json();
      setResults(json.locations ?? []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error.");
    } finally {
      setLoading(false);
    }
  };

  const setField = (i: number, field: string, value: string) => {
    setLocs((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));
  };

  const chartData = (results ?? []).map((r) => ({
    name: `${r.city}, ${r.state}`,
    aqi: r.aqi.overallAQI ?? null,
  }));

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Compare"
        title="Put three places side by side."
        description="Enter up to three cities and optional stations to compare their current AQI, PM2.5, PM10, and NO₂ readings."
      />

      <form
        onSubmit={run}
        className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        aria-label="Choose locations to compare"
      >
        <div className="space-y-3">
          {locs.map((l, i) => (
            <div key={i} className="grid gap-3 rounded-xl border border-border bg-background/55 p-3 sm:p-4 lg:grid-cols-12 lg:items-end">
              <div className="flex items-center gap-2 lg:col-span-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent font-mono text-xs font-semibold text-primary">
                  {i + 1}
                </span>
                <span className="text-xs font-medium text-muted-foreground lg:hidden">Location {i + 1}</span>
              </div>
              <div className="lg:col-span-3">
                <label htmlFor={`compare-state-${i}`} className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  State
                </label>
                <Input
                  id={`compare-state-${i}`}
                  name={`state-${i}`}
                  value={l.state}
                  onChange={(event) => setField(i, "state", event.target.value)}
                  placeholder="Delhi"
                />
              </div>
              <div className="lg:col-span-4">
                <label htmlFor={`compare-city-${i}`} className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  City
                </label>
                <Input
                  id={`compare-city-${i}`}
                  name={`city-${i}`}
                  value={l.city}
                  onChange={(event) => setField(i, "city", event.target.value)}
                  placeholder="Delhi"
                />
              </div>
              <div className="lg:col-span-4">
                <label htmlFor={`compare-station-${i}`} className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Station <span className="font-normal normal-case tracking-normal">(optional)</span>
                </label>
                <div className="relative">
                  <MapPinIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id={`compare-station-${i}`}
                    name={`station-${i}`}
                    value={l.station}
                    onChange={(event) => setField(i, "station", event.target.value)}
                    placeholder="RK Puram"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">At least one city is required. Blank rows are ignored.</p>
          <Button type="submit" disabled={loading} className="sm:min-w-40">
            {loading ? <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden="true" /> : <GitBranchIcon className="h-4 w-4" aria-hidden="true" />}
            {loading ? "Comparing" : "Compare locations"}
          </Button>
        </div>
      </form>

      {error ? (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive" role="alert" aria-live="polite">
          {error}
        </div>
      ) : null}

      {loading && !results ? (
        <div className="flex h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card">
          <RefreshIcon className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">Fetching comparison…</p>
        </div>
      ) : results && results.length > 0 ? (
        <div className="space-y-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>AQI comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <ComparisonBar data={chartData} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Pollutant snapshot</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="pb-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">City</th>
                        <th className="pb-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">AQI</th>
                        <th className="pb-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">PM2.5</th>
                        <th className="pb-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">PM10</th>
                        <th className="pb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">NO₂</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r) => (
                        <tr key={`${r.city}|${r.state}`} className="border-b border-border/60 last:border-0">
                          <td className="py-3 pr-4 text-sm font-medium text-foreground">
                            {r.city}
                            <span className="block text-[11px] font-normal text-muted-foreground">{r.state}</span>
                          </td>
                          <td className="py-3 pr-4 font-mono text-sm font-semibold">
                            {r.aqi.valid ? String(r.aqi.overallAQI) : "—"}
                          </td>
                          {["pm25", "pm10", "no2"].map((p) => {
                            const rd = r.readings.find((x) => x.pollutant === p);
                            return (
                              <td key={p} className="py-3 pr-4 font-mono text-sm text-muted-foreground">
                                {rd?.valid ? rd.concentration.toFixed(1) : "—"}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sources and update times</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border/70">
                {results.map((r) => (
                  <li key={`${r.city}|${r.state}`} className="flex flex-col gap-1 py-3 text-xs text-muted-foreground first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-medium text-foreground">
                      {r.city}, {r.state}
                    </span>
                    <span className="font-mono">
                      {r.source} · {r.lastUpdate ?? "—"}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
