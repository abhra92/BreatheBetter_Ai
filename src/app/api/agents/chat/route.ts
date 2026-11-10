import { NextResponse } from "next/server";
import { categorize } from "@/lib/aqi";
import { CATEGORY_META } from "@/lib/aqi/categories";

interface ChatRequest {
  message: string;
}

const CITIES: Record<string, string> = {
  delhi: "Delhi",
  mumbai: "Mumbai",
  kolkata: "Kolkata",
  bengaluru: "Bengaluru",
  chennai: "Chennai",
  hyderabad: "Hyderabad",
  lucknow: "Lucknow",
  patna: "Patna",
};

function extractCity(text: string): string | null {
  const lower = text.toLowerCase();
  for (const [key, name] of Object.entries(CITIES)) {
    if (lower.includes(key)) return name;
  }
  return null;
}

function extractAQINumber(text: string): number | null {
  const match = text.match(/\b(\d{1,3})\b/);
  return match ? Number(match[1]) : null;
}

function healthAdvice(aqi: number): string {
  const cat = categorize(aqi);
  const meta = CATEGORY_META[cat];
  return `${cat} (${meta.range}). ${meta.health} ${meta.caution}`;
}

export async function POST(req: Request): Promise<NextResponse> {
  let body: ChatRequest;
  try {
    body = (await req.json()) as ChatRequest;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const message = String(body.message ?? "").trim();
  if (!message) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  const lower = message.toLowerCase();
  const city = extractCity(message);
  const aqiNum = extractAQINumber(message);

  let reply: string;

  if (aqiNum != null) {
    reply = `An AQI of ${aqiNum} is ${healthAdvice(aqiNum)}`;
  } else if (city) {
    reply = `I don't have live readings for ${city} right now. Open the Dashboard, select ${city}, and refresh to see the current AQI from the nearest CPCB monitoring station.`;
  } else if (
    lower.includes("health") ||
    lower.includes("precaution") ||
    lower.includes("safe") ||
    lower.includes("mask")
  ) {
    reply =
      "General guidance: check the local AQI before going outdoors. When AQI is Poor (201\u2013300) or worse, reduce prolonged or heavy outdoor exertion. Sensitive groups (children, older adults, people with asthma or heart disease) should take extra care. Keep windows closed and use air purifiers when air is Very Poor or Severe. This is not medical advice.";
  } else if (lower.includes("forecast") || lower.includes("tomorrow")) {
    reply =
      "Use the Forecast page for the five-day model forecast (Open-Meteo / CAMS). It's labelled MODEL FORECAST \u2014 not observed CPCB measurements \u2014 and shows PM2.5 and PM10 trends by day.";
  } else if (lower.includes("station") || lower.includes("map")) {
    reply =
      "Use the Live Map to see colour-coded monitoring station markers across India, or the Dashboard to pick a specific state, city, and station.";
  } else if (lower.includes("pm2.5") || lower.includes("pm10") || lower.includes("pollutant")) {
    reply =
      "PM2.5 are fine particles (\u22642.5 micrometres) that can reach deep into the lungs. PM10 are coarser particles (2.5\u201310 micrometres) that mainly irritate the eyes, nose, and throat. Both are tracked on the Dashboard pollutant cards.";
  } else if (lower.includes("hello") || lower.includes("hi") || lower.includes("help")) {
    reply =
      "Hi! I'm the BreatheBetter AI agent. Ask me about live AQI for a city (e.g. \"AQI in Delhi\"), health precautions for an AQI number (e.g. \"is 250 safe?\"), or the forecast. I can also point you to the Dashboard, Map, History, and Forecast pages.";
  } else {
    reply =
      "I'm not sure about that. Try asking about a city's AQI, health precautions for an AQI number, the forecast, or monitoring stations. You can also use the Dashboard, Map, History, Compare, Forecast, and Health pages.";
  }

  return NextResponse.json({ reply });
}
