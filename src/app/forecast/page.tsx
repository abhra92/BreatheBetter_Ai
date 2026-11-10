import type { Metadata } from "next";
import ForecastClient from "@/components/forecast/forecast-client";

export const metadata: Metadata = {
  title: "Air Quality Forecast",
  description: "Five-day air quality forecast from Open-Meteo (CAMS model).",
};

export default function ForecastPage() {
  return <ForecastClient />;
}
