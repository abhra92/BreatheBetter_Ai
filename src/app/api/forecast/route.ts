import { NextResponse } from "next/server";
import { z } from "zod";
import { getForecast } from "@/lib/api";

const QuerySchema = z.object({
  lat: z.string().transform((v) => Number(v)).refine((v) => Number.isFinite(v), "Invalid latitude"),
  lon: z.string().transform((v) => Number(v)).refine((v) => Number.isFinite(v), "Invalid longitude"),
});

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const parsed = QuerySchema.safeParse({
    lat: searchParams.get("lat"),
    lon: searchParams.get("lon"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coordinates." }, { status: 400 });
  }

  try {
    const forecast = await getForecast(parsed.data.lat, parsed.data.lon);
    return NextResponse.json(forecast);
  } catch (err: unknown) {
    console.error("[forecast] error:", err);
    return NextResponse.json({ error: "Unable to fetch forecast data." }, { status: 502 });
  }
}
