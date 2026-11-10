import Link from "next/link";
import { ArrowRightIcon, BotIcon, CloudSunIcon, GraphTrendLineIcon, LayerThreeIcon, MapPinIcon, ShieldCheckIcon } from "@/components/icons";
import ModelRating from "@/components/home/model-rating";

const AQI_BANDS = [
  {
    label: "Good",
    range: "0–50",
    color: "var(--aqi-good)",
    note: "Outdoor activity is safe for everyone.",
    from: 0,
    to: 50,
  },
  {
    label: "Satisfactory",
    range: "51–100",
    color: "var(--aqi-satisfactory)",
    note: "Acceptable for most people.",
    from: 50,
    to: 100,
  },
  {
    label: "Moderate",
    range: "101–200",
    color: "var(--aqi-moderate)",
    note: "Sensitive groups may feel discomfort.",
    from: 100,
    to: 200,
  },
  {
    label: "Poor",
    range: "201–300",
    color: "var(--aqi-poor)",
    note: "Reduce prolonged outdoor exertion.",
    from: 200,
    to: 300,
  },
  {
    label: "Very Poor",
    range: "301–400",
    color: "var(--aqi-very-poor)",
    note: "Avoid prolonged outdoor exertion.",
    from: 300,
    to: 400,
  },
  {
    label: "Severe",
    range: "401–500",
    color: "var(--aqi-severe)",
    note: "Avoid all outdoor exertion.",
    from: 400,
    to: 500,
  },
];

function polar(cx: number, cy: number, r: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(from: number, to: number) {
  const start = 180 + (from / 500) * 180;
  const end = 180 + (to / 500) * 180;
  const p0 = polar(150, 150, 118, start);
  const p1 = polar(150, 150, 118, end);
  return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} A 118 118 0 0 1 ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
}

function AirScale() {
  return (
    <div className="panel relative overflow-hidden p-5 sm:p-7">
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#ff6363]/10 blur-3xl air-drift"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Indian AQI
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight">The 0–500 scale</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-lg bg-primary pulse-dot text-primary" aria-hidden="true" />
          CPCB
        </span>
      </div>

      <div className="relative mx-auto mt-2 w-full max-w-[340px]">
        <svg
          viewBox="0 0 300 178"
          className="h-auto w-full"
          role="img"
          aria-label="Indian Air Quality Index scale from 0 to 500, split into Good, Satisfactory, Moderate, Poor, Very Poor and Severe bands"
        >
          <path
            d={arcPath(0, 500)}
            fill="none"
            stroke="var(--border)"
            strokeWidth="24"
            strokeLinecap="round"
            opacity="0.55"
          />
          {AQI_BANDS.map((band) => (
            <path
              key={band.label}
              d={arcPath(band.from + 1, band.to - 1)}
              fill="none"
              stroke={band.color}
              strokeWidth="20"
              strokeLinecap="round"
            />
          ))}
          <text
            x="150"
            y="116"
            textAnchor="middle"
            fill="var(--foreground)"
            fontFamily="var(--font-display)"
            fontSize="52"
          >
            0–500
          </text>
          <text
            x="150"
            y="140"
            textAnchor="middle"
            fill="var(--muted-foreground)"
            fontFamily="var(--font-mono)"
            fontSize="10"
            letterSpacing="2"
          >
            NATIONAL AQI
          </text>
        </svg>
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-border pt-5">
        {AQI_BANDS.map((band) => (
          <div key={band.label} className="flex items-center gap-2.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: band.color }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground/85">
              {band.label}
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">{band.range}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="rounded-xl border border-border bg-background/70 p-3.5 shadow-inner">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Station report
          </p>
          <p className="mt-0.5 text-sm font-semibold">Delhi · select a station</p>
        </div>
        <span className="rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[10px] font-semibold text-primary">
          Live
        </span>
      </div>
      <div className="mt-4 grid grid-cols-[84px_1fr] items-center gap-4">
        <div
          className="relative flex h-[84px] w-[84px] items-center justify-center rounded-full"
          style={{
            background:
              "conic-gradient(from 220deg, var(--aqi-good), var(--aqi-satisfactory), var(--aqi-moderate), var(--aqi-poor), var(--aqi-very-poor), var(--aqi-severe), transparent 0)",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px))",
            WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 8px), #000 calc(100% - 7px))",
          }}
          aria-hidden="true"
        />
        <div className="space-y-2">
          {[
            ["PM2.5", "Fine particles", "68%", "var(--aqi-moderate)"],
            ["PM10", "Coarse particles", "52%", "var(--aqi-satisfactory)"],
            ["NO₂", "Traffic emissions", "34%", "var(--aqi-good)"],
          ].map(([name, detail, width, color]) => (
            <div key={name}>
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-semibold text-foreground">{name}</span>
                <span className="text-muted-foreground">{detail}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full" style={{ width, backgroundColor: color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MapPreview() {
  const dots = [
    { left: "26%", top: "30%", color: "var(--aqi-poor)" },
    { left: "42%", top: "20%", color: "var(--aqi-moderate)" },
    { left: "58%", top: "38%", color: "var(--aqi-satisfactory)" },
    { left: "35%", top: "54%", color: "var(--aqi-very-poor)" },
    { left: "68%", top: "62%", color: "var(--aqi-good)" },
    { left: "50%", top: "72%", color: "var(--aqi-moderate)" },
  ];
  return (
    <div className="relative h-40 overflow-hidden rounded-xl border border-border bg-surface-2">
      <div className="absolute inset-0 opacity-60 hairline-grid" aria-hidden="true" />
      <div className="absolute inset-x-3 top-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <span>Station map</span>
        <span>India</span>
      </div>
      {dots.map((dot) => (
        <span
          key={`${dot.left}-${dot.top}`}
          className="absolute h-2.5 w-2.5 rounded-full ring-2 ring-card"
          style={{ left: dot.left, top: dot.top, backgroundColor: dot.color }}
          aria-hidden="true"
        />
      ))}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg border border-border bg-card/90 px-3 py-2 text-[10px] text-muted-foreground">
        <span>City and station level</span>
        <span className="font-mono">AQI</span>
      </div>
    </div>
  );
}

function AgentPreview() {
  return (
    <div className="space-y-2.5 rounded-xl border border-border bg-background/70 p-3.5">
      <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-[11px] leading-5 text-primary-foreground">
        What does PM2.5 mean?
      </div>
      <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-md border border-border bg-card px-3 py-2 text-[11px] leading-5 text-muted-foreground">
        Fine particles that can reach deep into the lungs. The dashboard shows them next to
        PM10 and the other measured pollutants.
      </div>
      <div className="flex items-center gap-2 pt-1 text-[10px] text-muted-foreground">
        <BotIcon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
        Grounded in the app&apos;s own station data
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -left-48 top-[-10%] -z-10 h-[36rem] w-[36rem] rounded-full blur-[100px] air-drift"
          style={{ background: "radial-gradient(circle, rgba(4,63,150,0.55) 0%, rgba(6,18,37,0) 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-40 top-1/4 -z-10 h-[28rem] w-[28rem] rotate-12 rounded-[4rem] bg-[#ff6363]/25 blur-[80px] air-drift-slow"
          aria-hidden="true"
        />
        <div className="container-page grid min-h-[calc(100svh-4rem)] items-center gap-12 py-14 lg:grid-cols-12 lg:gap-10 lg:py-20">
          <div className="lg:col-span-7 xl:col-span-7">
            <p className="eyebrow enter-up">
              <span className="h-1.5 w-1.5 rounded-lg bg-primary pulse-dot text-primary" aria-hidden="true" />
              Air quality intelligence for India
            </p>
            <h1 className="mt-6 max-w-4xl text-[3.4rem] font-normal leading-[1.05] tracking-[0.004em] text-balance text-white sm:text-6xl lg:text-7xl xl:text-[5rem] enter-up enter-up-delay-1">
              Breathe better.
              <br />
              <span className="text-[#ff6363]">Know your air.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground text-pretty sm:text-lg sm:leading-8 enter-up enter-up-delay-2">
              Real-time AQI from CPCB monitoring stations across India. See the number, the
              pollutant breakdown, and what it means for your health — city by city, station by
              station.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row enter-up enter-up-delay-3">
              <Link
                href="/dashboard"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#e6e6e6] px-6 text-[13px] font-medium text-[#454647] shadow-[rgba(0,0,0,0.03)_0px_7px_3px_0px,rgba(0,0,0,0.25)_0px_4px_4px_0px] transition-colors hover:bg-white"
              >
                Open live dashboard
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/map"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#363739] bg-transparent px-6 text-[13px] font-medium text-[#e6e6e6] transition-colors hover:bg-[#111214] hover:text-white"
              >
                <MapPinIcon className="h-4 w-4 text-[#9c9c9d]" aria-hidden="true" />
                Explore the map
              </Link>
            </div>

            <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-border pt-6 sm:gap-6">
              {[
                ["6", "AQI bands, CPCB methodology"],
                ["3", "live data sources"],
                ["24h", "pollutant averaging window"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-display text-3xl leading-none text-foreground sm:text-4xl">{value}</dt>
                  <dd className="mt-2 text-[11px] font-medium uppercase leading-4 tracking-[0.08em] text-muted-foreground">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 xl:col-span-5">
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="absolute -inset-4 -z-10 rounded-[20px] bg-[#ff6363]/5 blur-2xl" aria-hidden="true" />
              <ModelRating />
              <div className="mt-3">
                <AirScale />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-border/80 bg-surface-2/45">
        <div className="container-page py-16 sm:py-20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow">One console</p>
              <h2 className="mt-4 font-display text-4xl leading-[1.04] tracking-tight text-balance sm:text-5xl">
                The whole picture, not just a number.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                Open the dashboard for a station reading, move to the map for context, and ask the
                agent when you want the plain-language version.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              See the live dashboard
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
            <article className="panel hover-lift p-5 md:col-span-2 lg:col-span-5 lg:p-6">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
                    <GraphTrendLineIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">Station dashboard</h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Overall AQI, the dominant pollutant, and every measured concentration in one
                    report.
                  </p>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">01</span>
              </div>
              <DashboardPreview />
            </article>

            <article className="panel hover-lift p-5 lg:col-span-4 lg:p-6">
              <div className="mb-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
                  <MapPinIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">Station map</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  Colour-coded monitoring stations across states and cities. Tap a station for its
                  reading.
                </p>
              </div>
              <MapPreview />
            </article>

            <article className="panel hover-lift p-5 lg:col-span-3 lg:p-6">
              <div className="mb-5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-primary">
                  <BotIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">Air quality agent</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  Ask about stations, pollutants, precautions, or the forecast in plain language.
                </p>
              </div>
              <AgentPreview />
              <Link
                href="/agents"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                Ask a question
                <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section id="aqi-scale">
        <div className="container-page py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">The scale</p>
              <h2 className="mt-4 font-display text-4xl leading-[1.04] tracking-tight text-balance sm:text-5xl">
                Six bands. Six responses.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                India&apos;s National AQI runs from 0 to 500. The category changes what the number
                means for your lungs, not just how the chart is coloured.
              </p>
              <Link
                href="/health"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Read the health guide
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="mt-8 rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <ShieldCheckIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <p className="text-xs leading-5 text-muted-foreground">
                    General guidance from CPCB categories. Not personalised medical advice.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
              {AQI_BANDS.map((band) => (
                <div
                  key={band.label}
                  className="group flex flex-col rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/35 sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125"
                        style={{ backgroundColor: band.color }}
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold">{band.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">{band.range}</span>
                  </div>
                  <p className="mt-2.5 text-sm leading-6 text-muted-foreground">{band.note}</p>
                  <div className="mt-4 h-1 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full"
                      style={{ backgroundColor: band.color, width: `${((band.to - band.from) / 500) * 100 * 2.4}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border/80 bg-surface-2/45">
        <div className="container-page py-16 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <p className="eyebrow">How it works</p>
              <h2 className="mt-4 font-display text-4xl leading-[1.04] tracking-tight text-balance sm:text-5xl">
                From a station reading to a decision.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                No jargon and no fabricated values. If the data cannot support an AQI, the app says
                so and shows why.
              </p>
            </div>

            <div className="grid gap-4 lg:col-span-7">
              {[
                {
                  icon: MapPinIcon,
                  title: "Choose a place",
                  body: "Pick a state, then a city, then a monitoring station. The station list comes from the live feed.",
                },
                {
                  icon: LayerThreeIcon,
                  title: "Read the breakdown",
                  body: "See every pollutant against the CPCB breakpoints, plus the dominant pollutant driving the overall AQI.",
                },
                {
                  icon: GraphTrendLineIcon,
                  title: "Act with context",
                  body: "Check history, compare locations, or read the health guidance for the band you are in.",
                },
              ].map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] text-muted-foreground">0{index + 1}</p>
                      <h3 className="mt-1 text-base font-semibold">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{step.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel mt-12 flex flex-col items-start justify-between gap-6 overflow-hidden p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="relative max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                Start with today
              </p>
              <h2 className="mt-2 font-display text-3xl leading-tight tracking-tight sm:text-4xl">
                Check the air before you step outside.
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                One station reading, one pollutant breakdown, one clear next step.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:bg-primary/92"
              >
                Open dashboard
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/health"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#363739] bg-transparent px-6 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                <CloudSunIcon className="h-4 w-4 text-primary" aria-hidden="true" />
                Health guide
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
