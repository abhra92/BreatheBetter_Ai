export class APIError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "APIError";
    this.status = status;
  }
}

export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {},
): Promise<Response> {
  const { timeoutMs = 15000, ...rest } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, ...rest });
    return res;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new APIError(`Upstream timed out after ${timeoutMs}ms: ${new URL(url).host}`, 504);
    }
    const cause = err instanceof Error ? (err.cause as { code?: string } | undefined)?.code : undefined;
    throw new APIError(
      `Upstream unreachable: ${new URL(url).host}${cause ? ` (${cause})` : ""}`,
      502,
    );
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJSON<T>(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {},
): Promise<T> {
  const res = await fetchWithTimeout(url, options);
  if (!res.ok) {
    let body = "";
    try {
      body = await res.text();
    } catch {}
    throw new APIError(`Upstream request failed (${res.status}): ${body.slice(0, 200)}`, res.status);
  }
  return res.json() as Promise<T>;
}
