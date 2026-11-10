import type { Metadata } from "next";
import DashboardClient from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "Live AQI Dashboard",
  description: "Real-time air quality index across Indian cities and monitoring stations.",
};

export default function DashboardPage() {
  return <DashboardClient />;
}
