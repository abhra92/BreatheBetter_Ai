import type { Breakpoint, PollutantId } from "./types";

export const BREAKPOINTS: Record<PollutantId, Breakpoint[]> = {
  pm25: [
    { concentrationLow: 0, concentrationHigh: 30, indexLow: 0, indexHigh: 50 },
    { concentrationLow: 31, concentrationHigh: 60, indexLow: 51, indexHigh: 100 },
    { concentrationLow: 61, concentrationHigh: 90, indexLow: 101, indexHigh: 200 },
    { concentrationLow: 91, concentrationHigh: 120, indexLow: 201, indexHigh: 300 },
    {
      concentrationLow: 121,
      concentrationHigh: 250,
      indexLow: 301,
      indexHigh: 400,
    },
    { concentrationLow: 251, concentrationHigh: Infinity, indexLow: 401, indexHigh: 500 },
  ],
  pm10: [
    { concentrationLow: 0, concentrationHigh: 50, indexLow: 0, indexHigh: 50 },
    { concentrationLow: 51, concentrationHigh: 100, indexLow: 51, indexHigh: 100 },
    {
      concentrationLow: 101,
      concentrationHigh: 250,
      indexLow: 101,
      indexHigh: 200,
    },
    {
      concentrationLow: 251,
      concentrationHigh: 350,
      indexLow: 201,
      indexHigh: 300,
    },
    {
      concentrationLow: 351,
      concentrationHigh: 430,
      indexLow: 301,
      indexHigh: 400,
    },
    { concentrationLow: 430, concentrationHigh: Infinity, indexLow: 401, indexHigh: 500 },
  ],
  no2: [
    { concentrationLow: 0, concentrationHigh: 40, indexLow: 0, indexHigh: 50 },
    { concentrationLow: 41, concentrationHigh: 80, indexLow: 51, indexHigh: 100 },
    {
      concentrationLow: 81,
      concentrationHigh: 180,
      indexLow: 101,
      indexHigh: 200,
    },
    {
      concentrationLow: 181,
      concentrationHigh: 280,
      indexLow: 201,
      indexHigh: 300,
    },
    {
      concentrationLow: 281,
      concentrationHigh: 400,
      indexLow: 301,
      indexHigh: 400,
    },
    { concentrationLow: 400, concentrationHigh: Infinity, indexLow: 401, indexHigh: 500 },
  ],
  so2: [
    { concentrationLow: 0, concentrationHigh: 40, indexLow: 0, indexHigh: 50 },
    { concentrationLow: 41, concentrationHigh: 80, indexLow: 51, indexHigh: 100 },
    {
      concentrationLow: 81,
      concentrationHigh: 380,
      indexLow: 101,
      indexHigh: 200,
    },
    {
      concentrationLow: 381,
      concentrationHigh: 800,
      indexLow: 201,
      indexHigh: 300,
    },
    {
      concentrationLow: 801,
      concentrationHigh: 1600,
      indexLow: 301,
      indexHigh: 400,
    },
    { concentrationLow: 1600, concentrationHigh: Infinity, indexLow: 401, indexHigh: 500 },
  ],
  co: [
    { concentrationLow: 0, concentrationHigh: 1, indexLow: 0, indexHigh: 50 },
    { concentrationLow: 1.1, concentrationHigh: 2, indexLow: 51, indexHigh: 100 },
    {
      concentrationLow: 2.1,
      concentrationHigh: 10,
      indexLow: 101,
      indexHigh: 200,
    },
    {
      concentrationLow: 10.1,
      concentrationHigh: 17,
      indexLow: 201,
      indexHigh: 300,
    },
    {
      concentrationLow: 17.1,
      concentrationHigh: 34,
      indexLow: 301,
      indexHigh: 400,
    },
    { concentrationLow: 34, concentrationHigh: Infinity, indexLow: 401, indexHigh: 500 },
  ],
  o3: [
    { concentrationLow: 0, concentrationHigh: 50, indexLow: 0, indexHigh: 50 },
    { concentrationLow: 51, concentrationHigh: 100, indexLow: 51, indexHigh: 100 },
    {
      concentrationLow: 101,
      concentrationHigh: 168,
      indexLow: 101,
      indexHigh: 200,
    },
    {
      concentrationLow: 169,
      concentrationHigh: 208,
      indexLow: 201,
      indexHigh: 300,
    },
    {
      concentrationLow: 209,
      concentrationHigh: 748,
      indexLow: 301,
      indexHigh: 400,
    },
    { concentrationLow: 748, concentrationHigh: Infinity, indexLow: 401, indexHigh: 500 },
  ],
};

export const POLLUNIT_MAP: Record<string, string> = {
  pm25: "\u00B5g/m\u00B3",
  pm10: "\u00B5g/m\u00B3",
  no2: "\u00B5g/m\u00B3",
  so2: "\u00B5g/m\u00B3",
  co: "mg/m\u00B3",
  o3: "\u00B5g/m\u00B3",
};

export const POLLUTANT_LABELS: Record<string, string> = {
  pm25: "PM2.5",
  pm10: "PM10",
  no2: "NO2",
  so2: "SO2",
  co: "CO",
  o3: "O3",
};

export const PRIMARY_POLLUTANTS: PollutantId[] = ["pm25", "pm10"];
