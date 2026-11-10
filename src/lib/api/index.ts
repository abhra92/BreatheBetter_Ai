import type { PollutantReading } from "@/lib/aqi/types";
import { calculateAQI } from "@/lib/aqi";
import { APIError } from "@/lib/api/fetch";
import { fetchDataGovIn, fetchDataGovStations } from "@/lib/api/data-gov-in";
import { fetchXKDRMeasurements, fetchXKDRStations } from "@/lib/api/xkdr";
import { fetchAirQualityForecast } from "@/lib/api/open-meteo";

export interface LiveObservation {
  state: string;
  city: string;
  station: string;
  lastUpdate: string | null;
  readings: PollutantReading[];
  aqi: ReturnType<typeof calculateAQI>;
  source: string;
}

export async function getLiveObservation({
  state,
  city,
  station,
}: { state: string; city: string; station?: string }): Promise<LiveObservation> {
  const dataGovKey = process.env.DATA_GOV_IN_API_KEY;
  const xkdrKey = process.env.XKDR_API_KEY;

  let readings: PollutantReading[] = [];
  let source = "";
  let lastUpdate: string | null = null;
  let resolvedStation = station ?? "";

  const errors: string[] = [];
  if (dataGovKey) {
    const filters: Record<string, string> = { state, city };
    if (station) filters.station = station;
    try {
      const result = await fetchDataGovIn(dataGovKey, filters);
      if (result.readings.some((r) => r.valid)) {
        readings = result.readings;
        source = "data.gov.in / CPCB";
        lastUpdate = result.lastUpdate;
        resolvedStation = result.station ?? station ?? resolvedStation;
      } else {
        errors.push("data.gov.in returned no matching measurements");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[air-quality] data.gov.in error:", msg);
      errors.push(msg);
    }
  } else {
    errors.push("DATA_GOV_IN_API_KEY is not configured on the server");
  }

  if (!readings.some((r) => r.valid) && xkdrKey) {
    try {
      const result = await fetchXKDRMeasurements(xkdrKey, { station, city, state, limit: 100 });
      if (result.readings.some((r) => r.valid)) {
        readings = result.readings;
        source = "XKDR India Air Quality";
        lastUpdate = result.lastUpdate;
        resolvedStation = station ?? result.station ?? resolvedStation;
      } else {
        errors.push("XKDR returned no matching measurements");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[air-quality] xkdr error:", msg);
      errors.push(msg);
    }
  }

  if (!readings.some((r) => r.valid)) {
    if (process.env.NODE_ENV !== "production") {
      console.error("[air-quality] no data. state=%s city=%s station=%s errors=%j", state, city, station, errors);
    }
    throw new APIError(
      errors.length ? `No measurements available for this location (${errors.join("; ")})` : "No measurements available for this location",
      502,
    );
  }

  const aqi = calculateAQI(readings);

  return {
    state,
    city,
    station: resolvedStation || "Unknown station",
    lastUpdate,
    readings,
    aqi,
    source,
  };
}

export async function getStations({
  state,
  city,
}: { state?: string; city?: string }): Promise<Array<{ id: string; name: string; city: string; state: string; latitude?: number; longitude?: number }>> {
  const dataGovKey = process.env.DATA_GOV_IN_API_KEY;
  if (dataGovKey) {
    try {
      const stations = await fetchDataGovStations(dataGovKey, { state, city });
      if (stations.length) return stations;
    } catch (err) {
      console.error("[stations] data.gov.in error:", err instanceof Error ? err.message : err);
    }
  }
  const xkdrKey = process.env.XKDR_API_KEY;
  if (!xkdrKey) return [];
  try {
    const all = await fetchXKDRStations(xkdrKey);
    return all.filter((s) => (!state || s.state === state) && (!city || s.city === city));
  } catch (err) {
    console.error("[stations] xkdr error:", err instanceof Error ? err.message : err);
    return [];
  }
}

export async function getForecast(latitude: number, longitude: number) {
  return fetchAirQualityForecast(latitude, longitude);
}

export function requireConfig(keys: string[]): { missing: string[]; ok: boolean } {
  const missing = keys.filter((k) => !process.env[k]);
  return { missing, ok: missing.length === 0 };
}
