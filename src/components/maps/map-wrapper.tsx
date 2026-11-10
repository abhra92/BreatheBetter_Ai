"use client";

import dynamic from "next/dynamic";

const PollutionMap = dynamic(() => import("./pollution-map").then((mod) => mod.default), {
  ssr: false,
});

export default function MapWrapper() {
  return <PollutionMap />;
}
