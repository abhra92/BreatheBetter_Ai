import type { Metadata } from "next";
import CompareClient from "@/components/compare/compare-client";

export const metadata: Metadata = {
  title: "Compare Locations",
  description: "Compare air quality across up to three locations.",
};

export default function ComparePage() {
  return <CompareClient />;
}
