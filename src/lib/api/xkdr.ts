import type { PollutantReading } from "@/lib/aqi/types";
import { defaultReadings, normalizeReading } from "@/lib/aqi";
import { APIError, fetchJSON } from "@/lib/api/fetch";

const BASE = "https://airquality.xkdr.org";

export interface XKDRMeasurement {
  station?: string;
  station_name?: string;
  city?: string;
  state?: string;
  parameter?: string;
  value?: number;
  unit?: string;
  last_updated?: string;
  date?: string;
  latitude?: number;
  longitude?: number;
  [key: string]: unknown;
}

export interface XKDRStation {
  station_id?: string;
  station_name?: string;
  city_name?: string;
  state_name?: string;
  latitude?: number;
  longitude?: number;
  [key: string]: unknown;
}

// XKDR wraps every collection as { meta, data }; tolerate a bare array too.
function unwrapRows<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const rows = (payload as { data?: unknown }).data;
    if (Array.isArray(rows)) return rows as T[];
  }
  return [];
}

const PARAM_MAP: Record<string, string> = {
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

function mapParam(p?: string): string | null {
  if (!p) return null;
  const key = String(p).toLowerCase().replace(/[^a-z0-9]/g, "");
  return PARAM_MAP[key] ?? PARAM_MAP[String(p).toLowerCase()] ?? null;
}

export async function fetchXKDRMeasurements(
  token: string,
  opts: { station?: string; city?: string; state?: string; dateFrom?: string; dateTo?: string; limit?: number },
): Promise<{ readings: PollutantReading[]; lastUpdate: string | null; station?: string }> {
  if (!token) throw new APIError("XKDR_API_KEY is not configured on the server.", 500);

  const params = new URLSearchParams();
  if (opts.station) params.set("station", opts.station);
  if (opts.city) params.set("city", opts.city);
  if (opts.state) params.set("state", opts.state);
  if (opts.dateFrom) params.set("date_from", opts.dateFrom);
  if (opts.dateTo) params.set("date_to", opts.dateTo);
  if (opts.limit) params.set("limit", String(opts.limit));

  const payload = await fetchJSON<unknown>(`${BASE}/v1/measurements?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
    timeoutMs: 20000,
  });
  const res = unwrapRows<XKDRMeasurement>(payload);

  const latestByParam = new Map<string, { value: number; unit: string; updated: string }>();
  let lastUpdate: string | null = null;
  let station: string | undefined;

  for (const m of res) {
    const mapped = mapParam(m.parameter);
    if (!mapped) continue;
    const updated = String(m.last_updated ?? m.date ?? "");
    if (updated && (!lastUpdate || updated > lastUpdate)) lastUpdate = updated;
    station = m.station_name ?? m.station ?? station;
    const existing = latestByParam.get(mapped);
    if (!existing || updated > existing.updated) {
      latestByParam.set(mapped, { value: Number(m.value), unit: String(m.unit ?? ""), updated });
    }
  }

  const readings: PollutantReading[] = defaultReadings().map((d) => {
    const entry = latestByParam.get(d.pollutant);
    if (!entry) return d;
    return normalizeReading(d.pollutant, entry.value, entry.unit, "XKDR India Air Quality");
  });

  return { readings, lastUpdate, station };
}

export async function fetchXKDRStations(token: string): Promise<Array<{ id: string; name: string; city: string; state: string; latitude?: number; longitude?: number }>> {
  if (!token) return [];
  try {
    const payload = await fetchJSON<unknown>(`${BASE}/v1/stations`, {
      headers: { Authorization: `Bearer ${token}` },
      timeoutMs: 15000,
    });
    return unwrapRows<XKDRStation>(payload)
      .map((s) => ({
        id: String(s.station_id ?? ""),
        name: String(s.station_name ?? ""),
        city: String(s.city_name ?? ""),
        state: String(s.state_name ?? ""),
        latitude: Number(s.latitude),
        longitude: Number(s.longitude),
      }))
      .filter((s) => Boolean(s.id && s.name));
  } catch {
    return [];
  }
}
