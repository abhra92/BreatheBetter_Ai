"use client";

import { ChevronDownIcon, ChevronUpIcon } from "@/components/icons";
import type { PollutantReading } from "@/lib/aqi/types";
import { POLLUTANT_LABELS } from "@/lib/aqi/breakpoints";

interface PollutantCardProps {
  reading: PollutantReading;
  highlight?: boolean;
}

function statusStyle(value: number | null) {
  if (value === null) return "border-border bg-background";
  if (value <= 50) return "border-aqi-good/30 bg-aqi-good/10 text-aqi-good";
  if (value <= 100) return "border-aqi-satisfactory/30 bg-aqi-satisfactory/10 text-aqi-satisfactory";
  if (value <= 200) return "border-aqi-moderate/30 bg-aqi-moderate/10 text-aqi-moderate";
  if (value <= 300) return "border-aqi-poor/30 bg-aqi-poor/10 text-aqi-poor";
  if (value <= 400) return "border-aqi-very-poor/30 bg-aqi-very-poor/10 text-aqi-very-poor";
  return "border-aqi-severe/30 bg-aqi-severe/10 text-aqi-severe";
}

export default function PollutantCard({ reading, highlight }: PollutantCardProps) {
  const valid = reading.valid && reading.concentration != null;
  const label = POLLUTANT_LABELS[reading.pollutant] ?? reading.pollutant;
  const cls = statusStyle(valid ? reading.concentration : null);
  const arrow = valid ? (reading.concentration > 75 ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />) : null;

  return (
    <div className={["rounded-2xl border bg-card p-4 text-sm", highlight ? "ring-2 ring-primary" : "", cls].filter(Boolean).join(" ")}>
      <div className="flex items-center justify-between mb-1">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">{reading.unit}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-foreground font-mono">
          {valid ? reading.concentration.toFixed(1) : "—"}
        </span>
        {arrow}
      </div>
      {!valid && (
        <p className="mt-1 text-xs text-muted-foreground">No data</p>
      )}
    </div>
  );
}
