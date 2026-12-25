# BreatheBetter AI

**Breathe Better. Build Smarter.** Technology for Cleaner Air.

An air-quality intelligence platform for India: live AQI from CPCB monitoring stations, historical trends, location comparison, model-based forecasts, and health guidance — built with Next.js 16, React, Tailwind CSS, and shadcn-style UI primitives.

Built for the **Lets Code Diwali Challenge 2026** — Theme: Technology for Cleaner Air.

## Features

- **Live AQI dashboard** — observed readings from CPCB/data.gov.in monitoring stations, computed with the official Indian National AQI methodology (pollutant breakpoints, linear interpolation, sub-indices, max-valid-sub-index aggregation).
- **Pollutant cards** — PM2.5, PM10, NO2, SO2, CO, O3 with units and category badges.
- **Live pollution map** — Leaflet/OpenStreetMap markers for monitoring stations across India.
- **Historical tracker** — daily PM2.5/PM10 trends from XKDR India Air Quality API, with date-range selection.
- **Location comparison** — compare AQI and pollutants across up to three locations.
- **Forecast dashboard** — five-day model forecast (Open-Meteo / CAMS), clearly labelled MODEL FORECAST.
- **Health & safety** — CPCB AQI categories, health implications, precautions (general guidance, not medical advice).
- **About** — methodology, data sources, attribution, limitations.
- Dark/light theme, responsive mobile navigation, loading/error/empty states.

## Technology stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| UI | Custom shadcn-style primitives (Button, Card, Badge, Input, etc.) |
| Icons | Lucide React |
| Charts | Recharts |
| Maps | Leaflet + React Leaflet |
| Animation | Framer Motion |
| Validation | Zod |
| Dates | date-fns |
| Tests | Vitest + jsdom |
| Deployment | Vercel |

## API integrations

| Provider | Usage | Key required |
|----------|-------|--------------|
| data.gov.in / CPCB | Live real-time AQI observations (resource `3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69`) | `DATA_GOV_IN_API_KEY` |
| XKDR India Air Quality | Historical measurements, station metadata | `XKDR_API_KEY` |
| Open-Meteo | 5-day air-quality forecast (CAMS model) | None |
| WAQI (aqicn.org) | Optional station-level AQI | `WAQI_TOKEN` (optional) |

## AQI methodology (Indian National AQI, CPCB)

- Pollutant-specific breakpoint tables (PM2.5, PM10, NO2, SO2, CO, O3).
- Linear interpolation within breakpoints.
- Per-pollutant sub-index; overall AQI = maximum valid sub-index.
- Overall AQI computed only when at least three pollutants have valid data, including PM2.5 or PM10.
- PM2.5/PM10/SO2/NO2 use 24-hour averaging; CO/O3 use 8-hour averaging.
- Categories: Good (0–50), Satisfactory (51–100), Moderate (101–200), Poor (201–300), Very Poor (301–400), Severe (401–500).

When averaging-window data is unavailable, the UI shows "Insufficient data for AQI" — no fabricated values.

## Data labels

Every series is explicitly labelled:

- `OBSERVED` — live CPCB/data.gov.in station readings
- `HISTORICAL` — XKDR historical records
- `MODEL FORECAST` — Open-Meteo/CAMS model estimates (not CPCB AQI)

Observed, historical, and forecast data are never mixed on an unlabeled chart.

## Project structure

```
src/
├── app/
│   ├── api/air-quality, stations, history, forecast, comparison  (Route Handlers)
│   ├── dashboard, map, history, compare, forecast, health, about
│   ├── layout.tsx, page.tsx, globals.css
├── components/
│   ├── ui/                 (Button, Card, Badge, Input, Skeleton, Separator)
│   ├── dashboard/          (DashboardClient, AQIGauge)
│   ├── charts/             (PollutantTrend, ComparisonBar)
│   ├── maps/               (PollutionMap, MapWrapper)
│   ├── history/, forecast/, compare/
│   ├── navigation/         (Navbar)
├── lib/
│   ├── api/                (fetch, data-gov-in, xkdr, open-meteo, index)
│   ├── aqi/                (index, breakpoints, categories, types, tests)
├── hooks/, types/
```

## Environment variables

Create `.env.local` from `.env.example`:

```env
DATA_GOV_IN_API_KEY=
XKDR_API_KEY=
WAQI_TOKEN=
```

All credentials are server-only (never `NEXT_PUBLIC_`). When a key is absent, that integration is gracefully disabled and the UI explains how to configure it.

- `DATA_GOV_IN_API_KEY` — live observations (register at data.gov.in).
- `XKDR_API_KEY` — historical data and stations (register at https://airquality.xkdr.org/signup).
- `WAQI_TOKEN` — optional WAQI station AQI (https://aqicn.org/data-platform/token/).

## Getting a data.gov.in API key

1. Go to https://data.gov.in/ and register/login.
2. Request an API key from your profile.
3. Use the CPCB "Real-Time Air Quality Index" resource ID `3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69`.

## Getting an XKDR API key

1. Sign up at https://airquality.xkdr.org/signup.
2. Create a token in your account dashboard.
3. Set `XKDR_API_KEY`.

## Installation

```powershell
# Clone
git clone <your-fork-url>
cd BreatheBetter_Ai

# Install dependencies
npm install

# Configure environment
copy .env.example .env.local
# Then add your API keys in .env.local

# Run locally
npm run dev

# Open http://localhost:3000
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run test` | Vitest test suite |

## Testing

`npm run test` runs the Vitest suite covering AQI interpolation, breakpoints, minimum-data rules, missing data, and category boundaries (24 tests).

## Deployment on Vercel

1. Push the repository to GitHub (no secrets — `.env.local` is gitignored).
2. Import the project in Vercel.
3. Add the environment variables (`DATA_GOV_IN_API_KEY`, `XKDR_API_KEY`, optional `WAQI_TOKEN`) in Project Settings → Environment Variables.
4. Deploy. Framework preset: Next.js.

## Data limitations

- Monitoring-station coverage varies by city/state; some locations may have no valid data.
- Observed and forecast data come from different providers with different methods; never combined without labels.
- Open-Meteo values are CAMS model estimates, labelled MODEL FORECAST, not CPCB AQI.
- Health information is general CPCB guidance, not medical advice.
- No statistics, testimonials, or measurements are fabricated.

## Attribution

- Central Pollution Control Board (CPCB) via data.gov.in — Real-Time Air Quality Index at various locations.
- XKDR India Air Quality API (airquality.xkdr.org).
- Open-Meteo Air Quality API (CAMS model data).
- OpenStreetMap contributors (map tiles).

## License

MIT — built for the Lets Code Diwali Challenge 2026.
