import type { AQICategory, AQICategoryMeta } from "./types";

export const CATEGORY_META: Record<AQICategory, AQICategoryMeta> = {
  Good: {
    label: "Good",
    range: "0\u201350",
    color: "#16a34a",
    dotColor: "#16a34a",
    health: "Air quality is good, and outdoor activities are safe for everyone.",
    caution: "No special precautions needed.",
  },
  Satisfactory: {
    label: "Satisfactory",
    range: "51\u2013100",
    color: "#22c55e",
    dotColor: "#22c55e",
    health: "Air quality is acceptable for most people.",
    caution: "Unusually sensitive people may consider reducing prolonged outdoor exertion.",
  },
  Moderate: {
    label: "Moderate",
    range: "101\u2013200",
    color: "#eab308",
    dotColor: "#ca8a04",
    health: "Sensitive groups may experience minor breathing discomfort.",
    caution: "People with asthma or heart conditions should limit prolonged outdoor exertion.",
  },
  Poor: {
    label: "Poor",
    range: "201\u2013300",
    color: "#f59e0b",
    dotColor: "#d97706",
    health: "Breathing discomfort may occur for people with asthma, heart disease, or children and older adults.",
    caution: "Reduce prolonged or heavy outdoor exertion. Take more breaks and do less intense activities.",
  },
  "Very Poor": {
    label: "Very Poor",
    range: "301\u2013400",
    color: "#ef4444",
    dotColor: "#b91c1c",
    health: "Respiratory effects possible even for healthy people on prolonged exposure.",
    caution: "Avoid prolonged outdoor exertion. Consider staying indoors and using air purifiers.",
  },
  Severe: {
    label: "Severe",
    range: "401\u2013500",
    color: "#7f1d1d",
    dotColor: "#450a0a",
    health: "Serious health effects possible for everyone; aggravation of heart or lung disease.",
    caution: "Avoid all outdoor exertion. Stay indoors, keep windows closed, and use air purifiers if available.",
  },
};

export function categoryColor(category: AQICategory | null): string {
  if (!category) return "#6b7280";
  return CATEGORY_META[category].color;
}
