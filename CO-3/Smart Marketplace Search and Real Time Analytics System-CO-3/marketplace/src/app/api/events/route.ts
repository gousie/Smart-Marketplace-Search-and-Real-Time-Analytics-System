import { db } from "@/db";
import { activityEvents } from "@/db/schema";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = typeof body.type === "string" ? body.type : "";
    if (!["search", "view", "contact"].includes(type)) return Response.json({ error: "Invalid event." }, { status: 400 });
    const anonymousId = typeof body.anonymousId === "string" ? body.anonymousId.slice(0, 80) : "anonymous";
    const query = typeof body.query === "string" ? body.query.slice(0, 200) : null;
    const productId = typeof body.productId === "string" ? body.productId.slice(0, 40) : null;
    await db.insert(activityEvents).values({ type, anonymousId, query, productId });
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Unable to record event." }, { status: 400 });
  }
}
