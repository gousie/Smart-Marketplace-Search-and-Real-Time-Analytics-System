export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const base = process.env.SMARTWEB_SPRING_URL;
  if (!base) return Response.json({ error: "Spring baseline service is not configured." }, { status: 503 });
  try {
    const incoming = new URL(request.url).searchParams;
    const query = new URLSearchParams();
    for (const key of ["size", "blockSize", "maxPrice", "category"]) {
      const value = incoming.get(key);
      if (value) query.set(key, value);
    }
    const response = await fetch(`${base.replace(/\/$/, "")}/api/baseline?${query}`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch {
    return Response.json({ error: "Could not reach the Spring baseline service." }, { status: 502 });
  }
}
