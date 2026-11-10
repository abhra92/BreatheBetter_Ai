import { NextResponse } from "next/server";
import { z } from "zod";
import { getStations } from "@/lib/api";

const QuerySchema = z.object({
  state: z.string().optional(),
  city: z.string().optional(),
});

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const parsed = QuerySchema.safeParse({
    state: searchParams.get("state") || undefined,
    city: searchParams.get("city") || undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters." }, { status: 400 });
  }

  try {
    const stations = await getStations(parsed.data);
    return NextResponse.json({ stations });
  } catch (err: unknown) {
    console.error("[stations] error:", err);
    const message = err instanceof Error ? err.message : "Unable to fetch stations.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
