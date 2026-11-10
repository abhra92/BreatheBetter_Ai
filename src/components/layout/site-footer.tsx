import Link from "next/link";

const primaryLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/map", label: "Live map" },
  { href: "/forecast", label: "Forecast" },
  { href: "/history", label: "History" },
  { href: "/compare", label: "Compare" },
  { href: "/health", label: "Health guide" },
  { href: "/agents", label: "Air quality agent" },
  { href: "/about", label: "About & methodology" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-[#363739] bg-[#040506]">
      <div className="container-page grid gap-12 py-14 lg:grid-cols-12 lg:py-16">
        <div className="lg:col-span-5">
          <Link href="/" className="inline-flex items-center gap-3" aria-label="BreatheBetter AI home">
            <span
              aria-hidden="true"
              className="block h-4 w-4 rotate-45 rounded-[4px] bg-[#ff6363]"
            />
            <span className="text-[15px] font-medium text-white">BreatheBetter AI</span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-6 text-muted-foreground">
            Air quality intelligence for India. Station-level observations, historical trends,
            model forecasts, and plain-language health guidance.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#363739] bg-transparent px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-lg bg-primary" aria-hidden="true" />
            CPCB methodology · station level
          </p>
        </div>

        <div className="lg:col-span-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Explore
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            {primaryLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-foreground/85 underline-offset-4 transition-colors hover:text-primary hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Data sources
          </h2>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            <li>CPCB / data.gov.in — live observations</li>
            <li>XKDR — historical records</li>
            <li>Open-Meteo / CAMS — model forecast</li>
          </ul>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:col-span-12">
          <p>© 2026 BreatheBetter AI. Built for cleaner air.</p>
          <p>
            General health information, not medical advice. Forecast values are model estimates,
            not observed CPCB readings.
          </p>
        </div>
      </div>
    </footer>
  );
}
