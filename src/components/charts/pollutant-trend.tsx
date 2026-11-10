"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

interface Point {
  date: string;
  pm25: number | null;
  pm10: number | null;
}

interface PollutantTrendProps {
  data: Point[];
  station?: string;
}

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--foreground)",
  fontSize: 12,
};

export default function PollutantTrend({ data, station }: PollutantTrendProps) {
  const hasData = data.some((d) => d.pm25 != null || d.pm10 != null);
  if (!hasData) {
    return (
      <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-border bg-background/60">
        <p className="text-sm text-muted-foreground">
          No historical data available for {station ?? "this station"}.
        </p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={340}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={24} />
        <YAxis tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "var(--foreground)", fontWeight: 600 }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Line
          type="monotone"
          dataKey="pm25"
          name="PM2.5"
          stroke="var(--primary)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="pm10"
          name="PM10"
          stroke="var(--aqi-poor)"
          strokeWidth={2.5}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
