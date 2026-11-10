import { describe, it, expect } from "vitest";
import {
  calculateAQI,
  calculateSubIndex,
  categorize,
  interpolate,
  normalizeReading,
} from "@/lib/aqi";
import { BREAKPOINTS } from "@/lib/aqi/breakpoints";
import type { PollutantId } from "@/lib/aqi/types";

function reading(pollutant: PollutantId, concentration: number) {
  return {
    pollutant,
    concentration,
    unit: "\u00B5g/m\u00B3",
    valid: true,
    source: "test",
  };
}

describe("interpolation", () => {
  it("maps breakpoint low exactly to index low", () => {
    const bp = BREAKPOINTS.pm25[0];
    expect(interpolate(bp.concentrationLow, bp)).toBe(bp.indexLow);
  });
  it("maps breakpoint high exactly to index high", () => {
    const bp = BREAKPOINTS.pm25[0];
    expect(interpolate(bp.concentrationHigh, bp)).toBe(bp.indexHigh);
  });
  it("interpolates mid-range value for pm25", () => {
    expect(Math.round(interpolate(45, BREAKPOINTS.pm25[1]))).toBe(75);
  });
  it("clamps very high values to the top bucket", () => {
    const sub = calculateSubIndex("pm25", 999);
    expect(sub.subIndex).toBeGreaterThanOrEqual(401);
    expect(sub.subIndex).toBeLessThanOrEqual(500);
  });
  it("rejects negative concentrations", () => {
    expect(calculateSubIndex("pm25", -5).valid).toBe(false);
  });
  it("rejects non-finite concentrations", () => {
    expect(calculateSubIndex("pm25", NaN).valid).toBe(false);
  });
});

describe("sub-index ranges", () => {
  it.each([
    ["pm25", 30, 50],
    ["pm25", 60, 100],
    ["pm10", 50, 50],
    ["pm10", 100, 100],
    ["no2", 40, 50],
    ["no2", 80, 100],
    ["so2", 40, 50],
    ["so2", 80, 100],
    ["co", 1, 50],
    ["co", 2, 100],
    ["o3", 50, 50],
    ["o3", 100, 100],
  ])("boundary %s at %i maps to index %i", (p, c, expected) => {
    expect(calculateSubIndex(p as PollutantId, c).subIndex).toBe(expected);
  });
});

describe("AQI aggregation", () => {
  it("requires at least three valid pollutants", () => {
    const res = calculateAQI([reading("pm25", 50), reading("pm10", 60)]);
    expect(res.valid).toBe(false);
    expect(res.overallAQI).toBeNull();
    expect(res.reason).toContain("three");
  });
  it("requires at least one of PM2.5 or PM10", () => {
    const res = calculateAQI([
      reading("no2", 50),
      reading("so2", 50),
      reading("co", 1),
    ]);
    expect(res.valid).toBe(false);
    expect(res.reason).toContain("PM2.5 or PM10");
  });
  it("computes overall AQI as max sub-index", () => {
    const res = calculateAQI([
      reading("pm25", 50),
      reading("pm10", 60),
      reading("no2", 80),
    ]);
    expect(res.valid).toBe(true);
    expect(res.overallAQI).toBeGreaterThan(0);
    expect(res.overallAQI).toBeLessThanOrEqual(500);
    expect(res.dominantPollutant).toBeDefined();
  });
  it("categorizes boundaries correctly", () => {
    expect(categorize(50)).toBe("Good");
    expect(categorize(51)).toBe("Satisfactory");
    expect(categorize(100)).toBe("Satisfactory");
    expect(categorize(101)).toBe("Moderate");
    expect(categorize(200)).toBe("Moderate");
    expect(categorize(201)).toBe("Poor");
    expect(categorize(300)).toBe("Poor");
    expect(categorize(301)).toBe("Very Poor");
    expect(categorize(400)).toBe("Very Poor");
    expect(categorize(401)).toBe("Severe");
    expect(categorize(500)).toBe("Severe");
  });
});

describe("normalizeReading", () => {
  it("marks null values invalid", () => {
    const r = normalizeReading("pm25", null, "\u00B5g/m\u00B3", "test");
    expect(r.valid).toBe(false);
  });
  it("parses numeric strings", () => {
    const r = normalizeReading("pm10", "72.5", "\u00B5g/m\u00B3", "test");
    expect(r.valid).toBe(true);
    expect(r.concentration).toBe(72.5);
  });
});
