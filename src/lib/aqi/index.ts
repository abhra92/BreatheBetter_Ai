import type {
  AQICalculation,
  Breakpoint,
  PollutantId,
  PollutantReading,
  SubIndex,
} from "./types";
import { BREAKPOINTS, PRIMARY_POLLUTANTS } from "./breakpoints";

export function interpolate(
  concentration: number,
  bp: Breakpoint,
): number {
  return (
    ((bp.indexHigh - bp.indexLow) /
      (bp.concentrationHigh - bp.concentrationLow)) *
      (concentration - bp.concentrationLow) +
    bp.indexLow
  );
}

function findBreakpoint(
  pollutant: PollutantId,
  concentration: number,
): Breakpoint | null {
  const bps = BREAKPOINTS[pollutant];
  if (!bps) return null;
  for (const bp of bps) {
    if (
      concentration >= bp.concentrationLow &&
      concentration <= bp.concentrationHigh
    ) {
      return bp;
    }
  }
  return null;
}

export function calculateSubIndex(
  pollutant: PollutantId,
  concentration: number,
): { subIndex: number; valid: boolean } {
  if (concentration < 0 || !Number.isFinite(concentration)) {
    return { subIndex: 0, valid: false };
  }
  const bp = findBreakpoint(pollutant, concentration);
  if (!bp) return { subIndex: 0, valid: false };
  return { subIndex: Math.round(interpolate(concentration, bp)), valid: true };
}

export function calculateAQI(readings: PollutantReading[]): AQICalculation {
  const validReadings = readings.filter((r) => r.valid && Number.isFinite(r.concentration) && r.concentration >= 0);

  const subIndices: SubIndex[] = validReadings.map((r) => {
    const { subIndex, valid } = calculateSubIndex(r.pollutant, r.concentration);
    return {
      pollutant: r.pollutant,
      concentration: r.concentration,
      subIndex,
      valid,
    };
  });

  const validSubIndices = subIndices.filter((s) => s.valid);

  let reason: string | undefined;
  if (validSubIndices.length < 3) {
    reason = "Insufficient data for AQI: at least three valid pollutants required.";
  } else if (
    !validSubIndices.some((s) => PRIMARY_POLLUTANTS.includes(s.pollutant))
  ) {
    reason = "Insufficient data for AQI: at least one of PM2.5 or PM10 required.";
  }

  if (reason) {
    return {
      overallAQI: null,
      category: null,
      dominantPollutant: null,
      subIndices,
      valid: false,
      reason,
    };
  }

  const max = validSubIndices.reduce(
    (best, cur) => (cur.subIndex > best.subIndex ? cur : best),
    validSubIndices[0],
  );

  return {
    overallAQI: max.subIndex,
    category: categorize(max.subIndex),
    dominantPollutant: max.pollutant,
    subIndices,
    valid: true,
  };
}

export function categorize(aqi: number): "Good" | "Satisfactory" | "Moderate" | "Poor" | "Very Poor" | "Severe" {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate";
  if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor";
  return "Severe";
}

export function normalizeReading(
  pollutant: string,
  value: unknown,
  unit: string,
  source: string,
): PollutantReading {
  const n = Number(value);
  return {
    pollutant: pollutant as PollutantId,
    concentration: n,
    unit,
    valid: value != null && value !== "" && Number.isFinite(n) && n >= 0,
    source,
  };
}

export type { PollutantReading } from "./types";

export function defaultReadings(): PollutantReading[] {
  return ["pm25", "pm10", "no2", "so2", "co", "o3"].map((p) => ({
    pollutant: p as PollutantId,
    concentration: 0,
    unit: "",
    valid: false,
    source: "",
  }));
}
