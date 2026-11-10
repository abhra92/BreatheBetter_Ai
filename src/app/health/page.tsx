import type { Metadata } from "next";
import { ArrowRightIcon, CloudSunIcon, ShieldCheckIcon, StethoscopeIcon } from "@/components/icons";
import Link from "next/link";
import PageHeader from "@/components/layout/page-header";
import { CATEGORY_META } from "@/lib/aqi/categories";
import type { AQICategory } from "@/lib/aqi/types";

export const metadata: Metadata = {
  title: "Health & Safety",
  description: "Health guidance for the six Indian AQI categories.",
};

const categories: AQICategory[] = [
  "Good",
  "Satisfactory",
  "Moderate",
  "Poor",
  "Very Poor",
  "Severe",
];

const PM_NOTES = [
  {
    name: "PM2.5",
    title: "Fine particles",
    body: "2.5 micrometres or smaller. They can travel deep into the lungs and enter the bloodstream.",
    icon: CloudSunIcon,
  },
  {
    name: "PM10",
    title: "Coarse particles",
    body: "Between 2.5 and 10 micrometres. They mainly irritate the eyes, nose, and throat.",
    icon: ShieldCheckIcon,
  },
];

const PRECAUTIONS = [
  "Check the local AQI before outdoor activity.",
  "Reduce prolonged or heavy exertion when AQI is in the Poor range or worse.",
  "Sensitive groups — children, older adults, and people with asthma or heart disease — should take extra care.",
  "Keep windows closed and use air purifiers when outdoor air is Very Poor or Severe.",
];

export default function HealthPage() {
  return (
    <div className="container-page py-10 lg:py-14">
      <PageHeader
        eyebrow="Health & safety"
        title="What the number means for your body."
        description="Guidance based on the Central Pollution Control Board (CPCB) National Air Quality Index categories. This is general information, not personalised medical advice."
        actions={
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#363739] bg-transparent px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Check today&apos;s AQI
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="mb-8 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => {
            const meta = CATEGORY_META[cat];
            return (
              <div
                key={cat}
                className="flex flex-col gap-1 border-b border-r border-border p-4 last:border-r-0 lg:border-b-0"
              >
                <span className="h-1.5 w-full rounded-full" style={{ backgroundColor: meta.color }} />
                <span className="mt-2 text-sm font-semibold">{meta.label}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{meta.range}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const meta = CATEGORY_META[cat];
          return (
            <article
              key={cat}
              className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-28px_rgba(9,32,25,0.3)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                    style={{ backgroundColor: meta.color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold">{meta.label}</span>
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{meta.range}</span>
              </div>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">{meta.health}</p>
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">What to do</p>
                <p className="mt-1.5 text-sm leading-6 text-foreground/85">{meta.caution}</p>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
              <StethoscopeIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">PM2.5 vs PM10</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {PM_NOTES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="rounded-xl border border-border bg-background/60 p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs font-semibold text-primary">{item.name}</p>
                    <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-sm font-semibold">{item.title}</p>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-primary">
              <ShieldCheckIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-tight">General precautions for poor air</h2>
          </div>
          <ul className="mt-4 space-y-3">
            {PRECAUTIONS.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-lg bg-primary" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
