export interface ForecastHour {
  time: string;
  pm2_5: number | null;
  pm10: number | null;
  carbon_monoxide: number | null;
  nitrogen_dioxide: number | null;
  sulphur_dioxide: number | null;
  ozone: number | null;
  us_aqi: number | null;
  european_aqi: number | null;
}

export interface AirQualityForecast {
  latitude: number;
  longitude: number;
  hourly: ForecastHour[];
  hourlyUnits: Record<string, string>;
}

export async function fetchAirQualityForecast(latitude: number, longitude: number): Promise<AirQualityForecast> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: "pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,european_aqi",
    forecast_days: "5",
    timezone: "auto",
  });

  const res = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Open-Meteo forecast failed (${res.status})`);

  const data = await res.json();
  const times: string[] = data.hourly?.time ?? [];
  const build = (key: string): (number | null)[] => data.hourly?.[key] ?? times.map(() => null);
  const units: Record<string, string> = data.hourly_units ?? {};

  const hourly: ForecastHour[] = times.map((t, i) => ({
    time: t,
    pm2_5: build("pm2_5")[i] ?? null,
    pm10: build("pm10")[i] ?? null,
    carbon_monoxide: build("carbon_monoxide")[i] ?? null,
    nitrogen_dioxide: build("nitrogen_dioxide")[i] ?? null,
    sulphur_dioxide: build("sulphur_dioxide")[i] ?? null,
    ozone: build("ozone")[i] ?? null,
    us_aqi: build("us_aqi")[i] ?? null,
    european_aqi: build("european_aqi")[i] ?? null,
  }));

  return {
    latitude: data.latitude ?? latitude,
    longitude: data.longitude ?? longitude,
    hourly,
    hourlyUnits: units,
  };
}
