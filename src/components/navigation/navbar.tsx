"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRightIcon, BotIcon, BurgerMenuThreeIcon, MultipleCrossCancelIcon } from "@/components/icons";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/map", label: "Live map" },
  { href: "/forecast", label: "Forecast" },
  { href: "/history", label: "History" },
  { href: "/compare", label: "Compare" },
  { href: "/health", label: "Health" },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header className="sticky top-4 z-[1200]">
        <nav
          className="container-page flex h-14 items-center justify-between gap-4 rounded-lg border border-[#363739] bg-[#07080a]/70 px-4 backdrop-blur-[48px]"
          aria-label="Primary"
        >
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="BreatheBetter AI home">
            <span
              aria-hidden="true"
              className="block h-3.5 w-3.5 rotate-45 rounded-[3px] bg-[#ff6363]"
            />
            <span className="text-[13px] font-medium text-white">BreatheBetter</span>
          </Link>

          <div className="hidden items-center gap-1 lg:flex">
            {links.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "rounded-md px-3 py-2 text-[13px] font-medium transition-colors",
                    active ? "text-white" : "text-[#9c9c9d] hover:text-white",
                  ].join(" ")}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/agents"
              className="hidden h-9 items-center gap-2 rounded-lg bg-[#e6e6e6] px-3 text-[13px] font-medium text-[#454647] transition-colors hover:bg-white lg:inline-flex"
            >
              <BotIcon className="h-4 w-4" aria-hidden="true" />
              Ask the agent
            </Link>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#363739] text-[#e6e6e6] transition-colors hover:bg-[#111214] lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              {open ? <MultipleCrossCancelIcon className="h-5 w-5" aria-hidden="true" /> : <BurgerMenuThreeIcon className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </header>

      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-[4.5rem] z-[1100] overflow-y-auto border-t border-[#363739] bg-[#040506] lg:hidden"
        >
          <div className="container-page flex min-h-full flex-col py-6">
            <p className="px-1 pb-3 font-mono text-[10px] uppercase tracking-[0.05em] text-[#6a6b6c]">
              Explore
            </p>
            <ul className="space-y-1">
              {links.map((link) => {
                const active = isActive(pathname, link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={[
                        "flex min-h-12 items-center justify-between rounded-lg border px-4 py-3 text-base font-medium transition-colors",
                        active
                          ? "border-[#363739] bg-[#111214] text-white"
                          : "border-transparent text-[#9c9c9d] hover:bg-[#111214] hover:text-white",
                      ].join(" ")}
                    >
                      {link.label}
                      <ArrowRightIcon className="h-4 w-4 text-[#6a6b6c]" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 grid gap-2">
              <Link
                href="/agents"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#e6e6e6] px-4 text-sm font-medium text-[#454647]"
              >
                <BotIcon className="h-4 w-4" aria-hidden="true" />
                Ask the air quality agent
              </Link>
              <Link
                href="/about"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#363739] px-4 text-sm font-medium text-[#e6e6e6] hover:bg-[#111214]"
              >
                About & methodology
              </Link>
            </div>

            <p className="mt-auto pt-8 font-mono text-[12px] leading-5 text-[#6a6b6c]">
              CPCB / data.gov.in | XKDR | Open-Meteo | General guidance, not medical advice
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
