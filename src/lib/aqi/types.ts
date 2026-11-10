export type PollutantId =
  | "pm25"
  | "pm10"
  | "no2"
  | "so2"
  | "co"
  | "o3";

export interface Breakpoint {
  concentrationLow: number;
  concentrationHigh: number;
  indexLow: number;
  indexHigh: number;
}

export interface PollutantReading {
  pollutant: PollutantId;
  concentration: number;
  unit: string;
  valid: boolean;
  source: string;
}

export interface SubIndex {
  pollutant: PollutantId;
  concentration: number;
  subIndex: number;
  valid: boolean;
}

export interface AQICalculation {
  overallAQI: number | null;
  category: AQICategory | null;
  dominantPollutant: PollutantId | null;
  subIndices: SubIndex[];
  valid: boolean;
  reason?: string;
}

export type AQICategory =
  | "Good"
  | "Satisfactory"
  | "Moderate"
  | "Poor"
  | "Very Poor"
  | "Severe";

export interface AQICategoryMeta {
  label: AQICategory;
  range: string;
  color: string;
  dotColor: string;
  health: string;
  caution: string;
}

export interface NormalizedObservation {
  state: string;
  city: string;
  station: string;
  lastUpdate: string | null;
  pollutants: PollutantReading[];
}
