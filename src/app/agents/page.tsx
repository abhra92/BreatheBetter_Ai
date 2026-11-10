import type { Metadata } from "next";
import AgentsClient from "@/components/agents/agents-client";

export const metadata: Metadata = {
  title: "Air Quality Agent",
  description: "Ask the BreatheBetter AI agent about air quality, stations, and health guidance.",
};

export default function AgentsPage() {
  return <AgentsClient />;
}
