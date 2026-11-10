import { NextResponse } from "next/server";
import { z } from "zod";
import { fetchXKDRMeasurements } from "@/lib/api/xkdr";

const QuerySchema = z.object({
  station: z.string().min(1),
  city: z.string().optional(),
  state: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const parsed = QuerySchema.safeParse({
    station: searchParams.get("station"),
    city: searchParams.get("city") || undefined,
    state: searchParams.get("state") || undefined,
    from: searchParams.get("from") || undefined,
    to: searchParams.get("to") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
  }

  const token = process.env.XKDR_API_KEY;
  if (!token) {
    return NextResponse.json({ error: "Historical data provider not configured." }, { status: 503 });
  }

  try {
    const result = await fetchXKDRMeasurements(token, {
      station: parsed.data.station,
      city: parsed.data.city,
      state: parsed.data.state,
      dateFrom: parsed.data.from,
      dateTo: parsed.data.to,
      limit: 1000,
    });
    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[history] error:", err);
    return NextResponse.json({ error: "Unable to fetch historical data." }, { status: 502 });
  }
}
