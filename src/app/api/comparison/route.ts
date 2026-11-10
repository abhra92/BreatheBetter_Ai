import { NextResponse } from "next/server";
import { getLiveObservation } from "@/lib/api";

export async function GET(req: Request): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const locationsParam = searchParams.get("locations");
  const locations = locationsParam ? locationsParam.split(",").filter(Boolean) : [];

  if (locations.length === 0 || locations.length > 3) {
    return NextResponse.json({ error: "Provide between 1 and 3 locations." }, { status: 400 });
  }

  try {
    const results = await Promise.all(
      locations.map(async (loc) => {
        const [state, city, station] = loc.split("|");
        return getLiveObservation({ state: state ?? "", city: city ?? "", station: station || undefined });
      }),
    );
    return NextResponse.json({ locations: results });
  } catch (err: unknown) {
    console.error("[comparison] error:", err);
    return NextResponse.json({ error: "Unable to fetch comparison data." }, { status: 502 });
  }
}
