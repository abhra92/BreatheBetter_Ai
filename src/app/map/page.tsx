import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, MapPinIcon } from "@/components/icons";
import PageHeader from "@/components/layout/page-header";
import MapWrapper from "@/components/maps/map-wrapper";

export const metadata: Metadata = {
  title: "Live Pollution Map",
  description: "Interactive map of monitoring stations across India.",
};

const legend = [
  { label: "Good", color: "var(--aqi-good)" },
  { label: "Satisfactory", color: "var(--aqi-satisfactory)" },
  { label: "Moderate", color: "var(--aqi-moderate)" },
  { label: "Poor", color: "var(--aqi-poor)" },
  { label: "Very Poor", color: "var(--aqi-very-poor)" },
  { label: "Severe", color: "var(--aqi-severe)" },
];

export default function MapPage() {
  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Live map"
        title="See where the air changes."
        description="Monitoring station readings across Indian states and cities. Zoom, pan, and open a station marker for its latest available reading."
        actions={
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Station dashboard
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-38px_rgba(9,32,25,0.4)]">
        <MapWrapper />
        <div className="pointer-events-none absolute right-4 top-4 z-[500] max-w-[calc(100%-2rem)] rounded-xl border border-border bg-card/92 p-3 shadow-sm backdrop-blur">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <MapPinIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Station colour key
          </p>
          <ul className="mt-2 grid grid-cols-3 gap-x-4 gap-y-1.5 sm:grid-cols-6">
            {legend.map((item) => (
              <li key={item.label} className="flex items-center gap-1.5 text-[10px] text-foreground/85">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
                {item.label}
              </li>
            ))}
          </ul>
        </div>
        <div className="pointer-events-none absolute bottom-4 left-4 z-[500] rounded-lg border border-border bg-card/92 px-3 py-1.5 text-[10px] text-muted-foreground backdrop-blur">
          Map data © OpenStreetMap contributors
        </div>
      </div>

      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Station coordinates come from the live station list. Markers without a current AQI are
        shown in grey and labelled No AQI data.
      </p>
    </div>
  );
}
