import { NextResponse } from "next/server";
import { z } from "zod";
import { getLiveObservation } from "@/lib/api";
import { APIError } from "@/lib/api/fetch";

const QuerySchema = z.object({
  state: z.string().min(1),
  city: z.string().min(1),
  station: z.string().optional(),
});

function titleCaseCity(value: string) {
  return value.trim().replace(/\b\w/g, (character) => character.toUpperCase());
}

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const parsed = QuerySchema.safeParse({
    state: searchParams.get("state"),
    city: titleCaseCity(searchParams.get("city") ?? ""),
    station: searchParams.get("station") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
  }

  try {
    const observation = await getLiveObservation(parsed.data);
    return NextResponse.json(observation);
  } catch (err: unknown) {
    console.error("[air-quality] error:", err);
    const message = err instanceof Error ? err.message : "Unable to fetch live air quality data.";
    const status = err instanceof APIError ? err.status : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
