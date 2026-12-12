import { db } from "@/db";
import { productVersions, products } from "@/db/schema";
import { getProduct, serializeProduct } from "@/lib/catalogue-service";
import { and, desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return Response.json({ error: "Listing not found." }, { status: 404 });
  const history = await db.select().from(productVersions).where(eq(productVersions.productId, id)).orderBy(desc(productVersions.version)).limit(20);
  return Response.json({ product, history: history.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })) });
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const body = await request.json();
    const stock = body.stock === undefined ? undefined : Number(body.stock);
    const price = body.price === undefined ? undefined : Number(body.price);
    if (stock === undefined && price === undefined) throw new Error("Provide stock or price to update.");
    if (stock !== undefined && (!Number.isInteger(stock) || stock < 0 || stock > 10000)) throw new Error("Stock must be a whole number from 0 to 10,000.");
    if (price !== undefined && (!Number.isInteger(price) || price < 1 || price > 100000000)) throw new Error("Enter a valid price.");
    const updated = await db.transaction(async (tx) => {
      const [current] = await tx.select().from(products).where(eq(products.id, id)).limit(1);
      if (!current) return null;
      const [next] = await tx.update(products).set({
        stock: stock ?? current.stock,
        price: price ?? current.price,
        version: current.version + 1,
        updatedAt: new Date(),
      }).where(and(eq(products.id, id), eq(products.version, current.version))).returning();
      if (!next) throw new Error("Listing changed during update. Please try again.");
      await tx.insert(productVersions).values({ productId: id, version: next.version, stock: next.stock, price: next.price });
      return next;
    });
    if (!updated) return Response.json({ error: "Listing not found." }, { status: 404 });
    return Response.json({ product: serializeProduct(updated) });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to update listing." }, { status: 400 });
  }
}
