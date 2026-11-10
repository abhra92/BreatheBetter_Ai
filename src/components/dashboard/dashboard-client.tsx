"use client";

import { AlertCircleIcon, ArrowRightIcon, RefreshIcon } from "@/components/icons";
import Link from "next/link";
import { useEffect, useState } from "react";
import PageHeader from "@/components/layout/page-header";
import Button from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Badge from "@/components/ui/badge";

import AQIGauge from "@/components/dashboard/aqi-gauge";
import { defaultReadings } from "@/lib/aqi";
import type { PollutantReading } from "@/lib/aqi/types";
import { CATEGORY_META } from "@/lib/aqi/categories";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

interface Observation {
  state: string;
  city: string;
  station: string;
  lastUpdate: string | null;
  readings: PollutantReading[];
  aqi: {
    overallAQI: number | null;
    category: string | null;
    dominantPollutant: string | null;
    valid: boolean;
    reason?: string;
    subIndices: Array<{ pollutant: string; concentration: number; subIndex: number; valid: boolean }>;
  };
  source: string;
}

const POLLUTANT_NAMES: Record<string, string> = {
  pm25: "PM2.5",
  pm10: "PM10",
  no2: "NO₂",
  so2: "SO₂",
  co: "CO",
  o3: "O₃",
};

function categorizeFromValue(value: number) {
  if (value <= 50) return "Good";
  if (value <= 100) return "Satisfactory";
  if (value <= 200) return "Moderate";
  if (value <= 300) return "Poor";
  if (value <= 400) return "Very Poor";
  return "Severe";
}

const selectClass =
  "flex h-11 w-full appearance-none rounded-lg border border-[#363739] bg-[rgba(255,255,255,0.05)] px-3 py-2 text-base text-white transition-colors hover:border-[#454647] focus-visible:border-[#9c9c9d] focus-visible:outline-none disabled:opacity-50";

function titleCaseCity(value: string) {
  return value.trim().replace(/\b\w/g, (character) => character.toUpperCase());
}

interface StationOption {
  id: string;
  name: string;
  city: string;
  state: string;
}

export default function DashboardClient() {
  const [obs, setObs] = useState<Observation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState("Delhi");
  const [city, setCity] = useState("Delhi");
  const [station, setStation] = useState("");
  const [stations, setStations] = useState<StationOption[] | null>(null);
  const [stationsError, setStationsError] = useState<string | null>(null);

  const stationsLoading = stations === null && !stationsError;
  const stationList = stations ?? [];
  const cities = Array.from(new Set(stationList.filter((s) => s.state === state).map((s) => s.city))).sort();
  const stateStations = stationList.filter((s) => s.state === state && s.city === city);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/stations?state=${encodeURIComponent(state)}`, { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.error ?? `Station list request failed (${res.status}).`);
        }
        return res.json();
      })
      .then((data: { stations?: StationOption[] }) => {
        if (controller.signal.aborted) return;
        const list = data.stations ?? [];
        setStations(list);
        setStationsError(null);
        const cityList = Array.from(new Set(list.filter((s) => s.state === state).map((s) => s.city))).sort();
        setCity((prev) => {
          if (cityList.length && !cityList.includes(prev)) {
            setStation("");
            return cityList[0];
          }
          return prev;
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setStations([]);
        setStationsError(err instanceof Error ? err.message : "Unable to load station list.");
      });
    return () => controller.abort();
  }, [state]);

  const fetchObs = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setLoading(true);
    setError(null);
    const normalizedCity = titleCaseCity(city);
    try {
      const qs = new URLSearchParams({ state, city: normalizedCity });
      if (station.trim()) qs.set("station", station.trim());
      const res = await fetch(`/api/air-quality?${qs}`, { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error ?? `Air quality request failed (${res.status}).`);
      setCity(normalizedCity);
      setObs(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error.");
    } finally {
      setLoading(false);
    }
  };

  const readings = obs?.readings ?? defaultReadings();
  const liveUnavailable = Boolean(obs && !obs.aqi.valid && !obs.source);

  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Live observations"
        title="The air, station by station."
        description="Pick a state, city, and station to read the current AQI, the pollutant breakdown, and the dominant pollutant driving the number."
        actions={
          <Link
            href="/about"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#363739] bg-transparent px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            About the data
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <form
        onSubmit={fetchObs}
        className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
        aria-label="Choose a monitoring station"
      >
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label htmlFor="state" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              State
            </label>
            <select
              id="state"
              name="state"
              value={state}
              onChange={(event) => {
                setState(event.target.value);
                setCity("");
                setStation("");
                setStations(null);
                setStationsError(null);
              }}
              className={selectClass}
            >
              {INDIAN_STATES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="city" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              City{stationsLoading ? " (loading…)" : cities.length ? ` (${cities.length})` : ""}
            </label>
            <select
              id="city"
              name="city"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
                setStation("");
              }}
              className={selectClass}
              disabled={stationsLoading || !cities.length}
            >
              {!cities.length && <option value="">{stationsLoading ? "Loading cities…" : "No cities with monitors"}</option>}
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="station" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Station <span className="font-normal normal-case tracking-normal text-muted-foreground/80">({stateStations.length} available)</span>
            </label>
            <select
              id="station"
              name="station"
              value={station}
              onChange={(event) => setStation(event.target.value)}
              className={selectClass}
              disabled={!city || stationsLoading || !stateStations.length}
            >
              <option value="">All stations in {city || "city"} (latest per pollutant)</option>
              {stateStations.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <RefreshIcon className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshIcon className="h-4 w-4" aria-hidden="true" />}
              {loading ? "Loading" : "Refresh"}
            </Button>
          </div>
        </div>
      </form>

      {stationsError ? (
        <div className="mb-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400" role="status">
          Station list unavailable: {stationsError}
        </div>
      ) : null}

      {error ? (
        <div
          className="mb-5 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          role="alert"
          aria-live="polite"
        >
          <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Could not load this station.</p>
            <p className="mt-0.5 text-destructive/90">{error}</p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <Card>
            <CardHeader className="pb-0">
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Air Quality Index</CardTitle>
                <Badge variant={obs?.aqi.valid ? "default" : "outline"}>
                  {obs?.aqi.valid ? "Live" : "Awaiting reading"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <AQIGauge aqi={obs?.aqi.overallAQI ?? null} size={240} />
              {obs?.aqi.valid && obs.aqi.category ? (
                <p className="mt-3 text-center text-sm font-semibold text-foreground">{obs.aqi.category}</p>
              ) : liveUnavailable ? (
                <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                  The live sources returned no usable records for this place.{" "}
                  <Link href="/forecast" className="font-semibold text-primary hover:underline">
                    Use the model forecast
                  </Link>
                  .
                </p>
              ) : obs?.aqi.reason ? (
                <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">{obs.aqi.reason}</p>
              ) : (
                <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                  Select a station and refresh to read the current index.
                </p>
              )}
              {obs?.aqi.dominantPollutant && obs.aqi.valid ? (
                <p className="mt-1 text-center text-[11px] text-muted-foreground">
                  Dominant pollutant:{" "}
                  <span className="font-mono font-semibold text-foreground">
                    {POLLUTANT_NAMES[obs.aqi.dominantPollutant] ?? obs.aqi.dominantPollutant.toUpperCase()}
                  </span>
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Station details</CardTitle>
            </CardHeader>
            <CardContent>
              {obs ? (
                <dl className="space-y-3 text-sm">
                  {[
                    ["Station", obs.station && obs.station !== "Unknown station" ? obs.station : "Not resolved"],
                    ["City, state", `${obs.city}, ${obs.state}`],
                    ["Source", obs.source || "Unavailable"],
                    ["Last updated", obs.lastUpdate ?? "—"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-start justify-between gap-4 border-b border-border/70 pb-3 last:border-0 last:pb-0">
                      <dt className="shrink-0 text-xs text-muted-foreground">{label}</dt>
                      <dd className="text-right text-xs font-medium text-foreground">{value}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  Station name, source, and last-update time appear here after the first reading.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="lg:col-span-8">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Pollutant concentrations</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">Units exactly as reported by the source.</p>
              </div>
              <Badge variant="outline">CPCB breakpoints</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {loading && !obs ? (
              <div className="flex h-72 flex-col items-center justify-center gap-4">
                <RefreshIcon className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">Fetching observations…</p>
              </div>
            ) : (
              <div className="space-y-2">
                {readings.map((reading) => {
                  const valid = reading.valid && reading.concentration != null;
                  const meta = valid ? CATEGORY_META[categorizeFromValue(reading.concentration) as keyof typeof CATEGORY_META] : null;
                  return (
                    <div
                      key={reading.pollutant}
                      className="grid grid-cols-12 items-center gap-3 rounded-xl border border-border bg-background/55 px-3.5 py-3 text-sm transition-colors hover:border-primary/30"
                    >
                      <div className="col-span-3 flex items-center gap-2.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: meta?.color ?? "var(--muted-foreground)" }}
                          aria-hidden="true"
                        />
                        <span className="font-semibold text-foreground">
                          {POLLUTANT_NAMES[reading.pollutant] ?? reading.pollutant.toUpperCase()}
                        </span>
                      </div>
                      <div className="col-span-4 font-mono text-base font-semibold tabular-nums text-foreground">
                        {valid ? reading.concentration.toFixed(1) : "—"}
                      </div>
                      <div className="col-span-3 text-xs text-muted-foreground">{reading.unit || "Unit unavailable"}</div>
                      <div className="col-span-2 flex justify-end">
                        {valid && meta ? (
                          <Badge variant="outline" className="h-6 px-2 text-[10px]" style={{ color: meta.color }}>
                            {meta.label}
                          </Badge>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">Not reported</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-5 rounded-xl border border-border bg-surface-2/70 p-4">
              <p className="text-xs leading-5 text-muted-foreground">
                An overall AQI is shown only when at least three pollutants are valid and PM2.5 or
                PM10 is among them. Concentrations are never estimated.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
