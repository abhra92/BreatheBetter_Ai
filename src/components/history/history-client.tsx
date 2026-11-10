"use client";

import dynamic from "next/dynamic";
import { CalendarIcon, GraphTrendLineIcon, RefreshIcon, SearchIcon } from "@/components/icons";import { useState } from "react";
import PageHeader from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
const PollutantTrend = dynamic(() => import("@/components/charts/pollutant-trend"));

const today = new Date().toISOString().slice(0, 10);
const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

export default function HistoryClient() {
  const [station, setStation] = useState("");
  const [from, setFrom] = useState(monthAgo);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<Array<{ date: string; pm25: number | null; pm10: number | null }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (!station) {
      setError("Enter a station name.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({ station });
      if (from) qs.set("from", from);
      if (to) qs.set("to", to);
      const res = await fetch(`/api/history?${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load historical data.");
      const json = (await res.json()) as {
        readings?: Array<{ value: number | null; unit: string; updated: string; parameter?: string }>;
        lastUpdate?: string | null;
      };
      const byDate = new Map<string, { pm25: number[]; pm10: number[] }>();
      (json.readings ?? []).forEach((r) => {
        const d = String(r.updated ?? "").slice(0, 10);
        if (!d) return;
        if (!byDate.has(d)) byDate.set(d, { pm25: [], pm10: [] });
        if (r.value == null) return;
        const bucket = byDate.get(d)!;
        const p = String(r.parameter ?? "").toLowerCase();
        if (p.includes("pm25")) bucket.pm25.push(r.value);
        if (p.includes("pm10")) bucket.pm10.push(r.value);
      });
      const series = Array.from(byDate.entries())
        .map(([d, b]) => ({
          date: d,
          pm25: b.pm25.length ? b.pm25.reduce((a, b2) => a + b2, 0) / b.pm25.length : null,
          pm10: b.pm10.length ? b.pm10.reduce((a, b2) => a + b2, 0) / b.pm10.length : null,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
      setData(series);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Historical records"
        title="Look back before you go out."
        description="Pull a station's PM2.5 and PM10 history for a date range. Every series is historical data, never mixed with live or forecast values."
      />

      <form
        onSubmit={fetchHistory}
        className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        aria-label="Choose a station and date range"
      >
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label htmlFor="history-station" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Station
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="history-station"
                name="station"
                value={station}
                onChange={(event) => setStation(event.target.value)}
                placeholder="RK Puram"
                className="pl-10"
              />
            </div>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="history-from" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              From
            </label>
            <Input
              id="history-from"
              name="from"
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              max={to}
            />
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="history-to" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              To
            </label>
            <Input
              id="history-to"
              name="to"
              type="date"
              value={to}
              onChange={(event) => setTo(event.target.value)}
              min={from}
              max={today}
            />
          </div>
          <div className="lg:col-span-2">
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden="true" /> : <CalendarIcon className="h-4 w-4" aria-hidden="true" />}
              {loading ? "Loading" : "Load history"}
            </Button>
          </div>
        </div>
      </form>

      {error ? (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive" role="alert" aria-live="polite">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                <GraphTrendLineIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <CardTitle>Particulate trend</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">
                  Daily averages for {station || "the selected station"}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-border bg-background/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Historical
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {loading && !data.length ? (
            <div className="flex h-72 flex-col items-center justify-center gap-4">
              <RefreshIcon className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">Loading historical records…</p>
            </div>
          ) : (
            <PollutantTrend data={data} station={station || "selected station"} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
