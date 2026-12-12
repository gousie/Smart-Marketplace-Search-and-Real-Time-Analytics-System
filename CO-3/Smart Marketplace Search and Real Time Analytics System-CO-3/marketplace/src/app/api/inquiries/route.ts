import { db } from "@/db";
import { inquiries, products } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productId = typeof body.productId === "string" ? body.productId : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    if (name.length < 2 || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200 || message.length < 10 || message.length > 2000) {
      throw new Error("Please enter your name, a valid email and a message of at least 10 characters.");
    }
    const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1);
    if (!product) throw new Error("This listing is no longer available.");
    const [saved] = await db.insert(inquiries).values({ productId, name, email, message }).returning({ id: inquiries.id });
    return Response.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to send message." }, { status: 400 });
  }
}
