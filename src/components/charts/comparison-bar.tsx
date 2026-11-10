"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface LocationAQI {
  name: string;
  aqi: number | null;
}

interface ComparisonBarProps {
  data: LocationAQI[];
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--foreground)",
  fontSize: 12,
};

export default function ComparisonBar({ data }: ComparisonBarProps) {
  const hasData = data.some((d) => d.aqi != null);
  if (!hasData) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-background/60">
        <p className="text-sm text-muted-foreground">No comparable AQI data available.</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} />
        <YAxis tickLine={false} axisLine={false} />
        <Tooltip
          cursor={{ fill: "var(--muted)", opacity: 0.35 }}
          contentStyle={tooltipStyle}
          labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
        />
        <Bar dataKey="aqi" name="AQI" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={64} />
      </BarChart>
    </ResponsiveContainer>
  );
}
