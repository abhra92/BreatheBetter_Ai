import type { PollutantReading } from "@/lib/aqi/types";
import { defaultReadings, normalizeReading } from "@/lib/aqi";
import { APIError, fetchJSON } from "@/lib/api/fetch";

const BASE = "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69";

export interface DataGovRecord {
  state?: string;
  city?: string;
  station?: string;
  last_update?: string;
  pollutant_id?: string;
  // 2026-11 schema: values moved from pollutant_min/max/avg to *_value; unit field removed.
  pollutant_min?: number | string;
  pollutant_max?: number | string;
  pollutant_avg?: number | string;
  min_value?: number | string;
  max_value?: number | string;
  avg_value?: number | string;
  pollutant_unit?: string;
  [key: string]: unknown;
}

export interface DataGovResponse {
  records?: DataGovRecord[];
  total?: number;
  [key: string]: unknown;
}

const POLLUTANT_MAP: Record<string, string> = {
  pm25: "pm25",
  pm10: "pm10",
  no2: "no2",
  so2: "so2",
  co: "co",
  o3: "o3",
  pm2_5: "pm25",
  particulate_matter_25: "pm25",
  particulate_matter_10: "pm10",
  nitrogen_dioxide: "no2",
  sulphur_dioxide: "so2",
  sulfur_dioxide: "so2",
  carbon_monoxide: "co",
  ozone: "o3",
};

function mapPollutant(id?: string): string | null {
  if (!id) return null;
  const key = String(id).toLowerCase().replace(/[^a-z0-9]/g, "");
  if (POLLUTANT_MAP[key]) return POLLUTANT_MAP[key];
  if (POLLUTANT_MAP[id.toLowerCase()]) return POLLUTANT_MAP[id.toLowerCase()];
  return null;
}

// Records carry no unit since the 2026-11 schema; CPCB reports CO in mg/m³, the rest in µg/m³.
function unitFor(pollutant: string, reported?: string): string {
  if (reported && reported !== "NA") return reported;
  return pollutant === "co" ? "mg/m³" : "µg/m³";
}

function recordAvg(rec: DataGovRecord): number | string | undefined {
  return rec.pollutant_avg ?? rec.avg_value ?? rec.pollutant_max ?? rec.max_value ?? rec.pollutant_min ?? rec.min_value;
}

const normStation = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function fetchDataGovStations(
  apiKey: string,
  filters: { state?: string; city?: string },
  limit = 1000,
): Promise<Array<{ id: string; name: string; city: string; state: string; latitude?: number; longitude?: number }>> {
  if (!apiKey) throw new APIError("DATA_GOV_IN_API_KEY is not configured on the server.", 500);
  const params = new URLSearchParams({
    "api-key": apiKey,
    format: "json",
    limit: String(limit),
  });
  if (filters.state) params.append("filters[state]", filters.state);
  if (filters.city) params.append("filters[city]", filters.city);

  const res = await fetchJSON<DataGovResponse>(`${BASE}?${params}`, { timeoutMs: 20000 });
  const records: DataGovRecord[] = res.records ?? [];
  const seen = new Map<string, { id: string; name: string; city: string; state: string; latitude?: number; longitude?: number }>();
  for (const rec of records) {
    const name = String(rec.station ?? "").trim();
    if (!name) continue;
    const key = normStation(name);
    if (seen.has(key)) continue;
    seen.set(key, {
      id: key,
      name,
      city: String(rec.city ?? ""),
      state: String(rec.state ?? ""),
      latitude: rec.latitude != null ? Number(rec.latitude) : undefined,
      longitude: rec.longitude != null ? Number(rec.longitude) : undefined,
    });
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchDataGovIn(
  apiKey: string,
  filters: Record<string, string>,
  limit = 1000,
  offset = 0,
): Promise<{ readings: PollutantReading[]; total: number; lastUpdate: string | null; station: string | null }> {
  if (!apiKey) throw new APIError("DATA_GOV_IN_API_KEY is not configured on the server.", 500);

  // data.gov.in renamed the auth query param from api_key to api-key; api_key now returns 400.
  const params = new URLSearchParams({
    "api-key": apiKey,
    format: "json",
    limit: String(limit),
    offset: String(offset),
  });
  const { station, ...rest } = filters;
  for (const [k, v] of Object.entries(rest)) {
    if (v) params.append(`filters[${k}]`, v);
  }
  if (station) {
    params.append("filters[station]", station);
  }

  let res = await fetchJSON<DataGovResponse>(`${BASE}?${params}`, { timeoutMs: 20000 });
  let records: DataGovRecord[] = res.records ?? [];

  // Exact station filter can miss due to naming differences (e.g. "RK Puram" vs "R K Puram, Delhi - DPCC").
  // Retry with a normalized substring match against the city-level records.
  if (station && records.length === 0) {
    params.delete("filters[station]");
    res = await fetchJSON<DataGovResponse>(`${BASE}?${params}`, { timeoutMs: 20000 });
    const all: DataGovRecord[] = res.records ?? [];
    const needle = normStation(station);
    const matched = all.filter((r) => normStation(String(r.station ?? "")).includes(needle) || needle.includes(normStation(String(r.station ?? ""))));
    records = matched;
  }

  const byPollutant = new Map<string, DataGovRecord>();
  let lastUpdate: string | null = null;
  for (const rec of records) {
    const mapped = mapPollutant(rec.pollutant_id);
    if (!mapped) continue;
    const avg = recordAvg(rec);
    const reading = normalizeReading(mapped, avg, unitFor(mapped, rec.pollutant_unit), "data.gov.in / CPCB");
    if (!reading.valid) continue;
    const existing = byPollutant.get(mapped);
    if (!existing || String(rec.last_update ?? "") > String(existing.last_update ?? "")) {
      byPollutant.set(mapped, { ...rec, last_update: rec.last_update });
    }
    if (rec.last_update && (!lastUpdate || String(rec.last_update) > lastUpdate)) {
      lastUpdate = String(rec.last_update);
    }
  }

  const readings: PollutantReading[] = defaultReadings().map((d) => {
    const rec = byPollutant.get(d.pollutant);
    if (!rec) return d;
    return normalizeReading(d.pollutant, recordAvg(rec), unitFor(d.pollutant, rec.pollutant_unit), "data.gov.in / CPCB");
  });

  const resolvedStation = records.length ? String(records[0].station ?? "") || null : null;
  return { readings, total: res.total ?? records.length, lastUpdate, station: resolvedStation };
}
