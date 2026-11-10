import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, CalendarIcon, CloudSunIcon, DatabaseIcon, GraphTrendLineIcon, AlertTriangleIcon } from "@/components/icons";
import PageHeader from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About & Methodology",
  description: "BreatheBetter AI data sources, AQI methodology, and limitations.",
};

const sources = [
  {
    name: "CPCB / data.gov.in",
    role: "Live observations",
    detail:
      "Real-Time Air Quality Index at monitoring locations. Requires DATA_GOV_IN_API_KEY.",
    icon: DatabaseIcon,
  },
  {
    name: "XKDR India Air Quality API",
    role: "Historical records",
    detail: "Historical pollutant records by station. Requires XKDR_API_KEY.",
    icon: CalendarIcon,
  },
  {
    name: "Open-Meteo Air Quality API",
    role: "Model forecast",
    detail:
      "CAMS model estimates for PM2.5 and PM10. No key required. Always labelled MODEL FORECAST.",
    icon: CloudSunIcon,
  },
];

export default function AboutPage() {
  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="About"
        title="Method before the number."
        description="BreatheBetter AI is an air-quality intelligence platform for India. It combines live monitoring station data, historical records, and model forecasts to help you understand the air you breathe."
        actions={
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Open dashboard
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                <GraphTrendLineIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <CardTitle className="text-xl">AQI calculation</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
            <p>
              We use the official Indian National AQI methodology (CPCB): pollutant-specific
              breakpoint tables, linear interpolation, per-pollutant sub-indices, and the overall
              AQI as the maximum valid sub-index. An overall AQI is computed only when at least
              three pollutants have valid data, including PM2.5 or PM10. Otherwise we show
              &quot;Insufficient data for AQI&quot; — never a fabricated value.
            </p>
            <ul className="space-y-2">
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-lg bg-primary" aria-hidden="true" />
                <span>
                  Categories: Good (0–50), Satisfactory (51–100), Moderate (101–200), Poor
                  (201–300), Very Poor (301–400), Severe (401–500).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-lg bg-primary" aria-hidden="true" />
                <span>
                  PM2.5, PM10, SO2, and NO2 use 24-hour averaging; CO and O3 use 8-hour averaging.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-lg bg-primary" aria-hidden="true" />
                <span>The dominant pollutant is the one with the highest sub-index.</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                <DatabaseIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <CardTitle className="text-xl">Data sources</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {sources.map((source) => {
              const Icon = source.icon;
              return (
                <div key={source.name} className="rounded-xl border border-border bg-background/60 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">{source.name}</p>
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                    {source.role}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{source.detail}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-12">
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
                <AlertTriangleIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <CardTitle className="text-xl">Data limitations</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {[
                "Measurements come from government monitoring stations; coverage varies by city and station.",
                "Live and forecast data are never mixed on the same chart; every series is labelled OBSERVED, HISTORICAL, or MODEL FORECAST.",
                "No statistics, testimonials, or measurements are fabricated.",
                "Health information is general guidance from CPCB, not medical advice.",
              ].map((item) => (
                <div key={item} className="flex gap-3 rounded-xl border border-border bg-background/60 p-4">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-lg bg-primary" aria-hidden="true" />
                  <p className="text-sm leading-6 text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        Built for the Lets Code Diwali Challenge 2026. Theme: Technology for Cleaner Air.
      </p>
    </div>
  );
}
