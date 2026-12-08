import { db } from "@/db";
import { products } from "@/db/schema";
import { HAND_CHECKED_IDS } from "@/lib/catalogue-data";
import { ensureSeeded } from "@/lib/catalogue-service";
import { and, asc, eq, gt, inArray, lte } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const size = Number(params.get("size") ?? 20);
  const category = params.get("category") ?? "Laptops";
  const maxPrice = Number(params.get("maxPrice") ?? 60000);
  if (![20, 200, 1000].includes(size) || !Number.isInteger(maxPrice) || maxPrice < 0 || maxPrice > 100000000 || category.length > 80) {
    return Response.json({ error: "Invalid snapshot query." }, { status: 400 });
  }
  await ensureSeeded();
  const rows = await db.select({ id: products.id, title: products.title, category: products.category, price: products.price, stock: products.stock })
    .from(products).orderBy(asc(products.id)).limit(size);
  const expected = rows.length ? await db.select({ id: products.id }).from(products)
    .where(and(inArray(products.id, rows.map((row) => row.id)), eq(products.category, category), gt(products.stock, 0), lte(products.price, maxPrice)))
    .orderBy(asc(products.id)) : [];
  return Response.json({ rows, expectedIds: expected.map((row) => row.id), handCheckedIds: HAND_CHECKED_IDS, ordering: "id ASC" });
}
