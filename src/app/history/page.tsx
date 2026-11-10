import type { Metadata } from "next";
import HistoryClient from "@/components/history/history-client";

export const metadata: Metadata = {
  title: "Historical Pollution",
  description: "Historical air quality trends by city and station.",
};

export default function HistoryPage() {
  return <HistoryClient />;
}
