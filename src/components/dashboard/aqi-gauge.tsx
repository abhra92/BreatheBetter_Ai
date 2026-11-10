"use client";

import { categoryColor } from "@/lib/aqi/categories";
import { categorize } from "@/lib/aqi";

interface AQIGaugeProps {
  aqi: number | null;
  size?: number;
}

export default function AQIGauge({ aqi, size = 200 }: AQIGaugeProps) {
  const cat = aqi === null ? null : categorize(aqi);
  const color = categoryColor(cat);
  const mapped = aqi === null ? 0 : Math.min(Math.max(aqi, 0), 500);
  const progress = mapped / 500;

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arc = circumference * 0.75;
  const dash = Math.max(progress * arc, 0.001);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg
        role="img"
        aria-label={`Air quality index: ${aqi ?? "no data"}${cat ? `, ${cat}` : ""}`}
        viewBox="0 0 220 220"
        style={{ width: size, maxWidth: "100%", height: "auto" }}
      >
        <circle
          cx="110"
          cy="110"
          r={radius}
          stroke="var(--border)"
          strokeWidth="13"
          fill="none"
          strokeDasharray={`${arc} ${circumference}`}
          strokeLinecap="round"
          transform="rotate(135 110 110)"
        />
        {aqi !== null ? (
          <circle
            cx="110"
            cy="110"
            r={radius}
            stroke={color}
            strokeWidth="13"
            fill="none"
            strokeDasharray={`${dash} ${circumference}`}
            strokeLinecap="round"
            transform="rotate(135 110 110)"
            style={{ transition: "stroke-dasharray 0.7s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.3s ease" }}
          />
        ) : null}
        <text
          x="110"
          y="112"
          textAnchor="middle"
          fill="var(--foreground)"
          fontSize="46"
          fontWeight="600"
          fontFamily="var(--font-geist-sans)"
        >
          {aqi === null ? "—" : Math.round(aqi)}
        </text>
        <text
          x="110"
          y="137"
          textAnchor="middle"
          fill="var(--muted-foreground)"
          fontSize="10"
          letterSpacing="2"
          fontFamily="var(--font-geist-mono)"
        >
          {cat ? cat.toUpperCase() : "NO READING"}
        </text>
        <text
          x="110"
          y="160"
          textAnchor="middle"
          fill="var(--muted-foreground)"
          fontSize="9"
          letterSpacing="1.5"
          fontFamily="var(--font-geist-mono)"
        >
          INDIAN AQI
        </text>
        <text x="26" y="188" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-geist-mono)">
          0
        </text>
        <text x="194" y="188" textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontFamily="var(--font-geist-mono)">
          500
        </text>
      </svg>
    </div>
  );
}
