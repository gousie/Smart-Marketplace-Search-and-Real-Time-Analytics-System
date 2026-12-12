import { db } from "@/db";
import { products } from "@/db/schema";
import { CATEGORY_IMAGES, CATEGORY_NAMES } from "@/lib/catalogue-data";
import { getMarketplaceProducts, getProductsByIds, serializeProduct } from "@/lib/catalogue-service";
import { parseSearchFilters } from "@/lib/inputs";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const ids = params.get("ids");
  if (ids !== null) {
    const items = await getProductsByIds(ids.split(",").map((id) => id.trim()).filter(Boolean));
    return Response.json({ items });
  }
  const filters = parseSearchFilters(Object.fromEntries(params.entries()));
  const result = await getMarketplaceProducts(filters);
  return Response.json(result);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";
    const category = typeof body.category === "string" ? body.category : "";
    const condition = typeof body.condition === "string" ? body.condition.trim() : "Good";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const seller = typeof body.seller === "string" ? body.seller.trim() : "";
    const price = Number(body.price);
    const stock = Number(body.stock ?? 1);
    if (title.length < 5 || title.length > 240) throw new Error("Title must be between 5 and 240 characters.");
    if (description.length < 20 || description.length > 5000) throw new Error("Please write a description of at least 20 characters.");
    if (!CATEGORY_NAMES.includes(category as (typeof CATEGORY_NAMES)[number])) throw new Error("Choose a valid category.");
    if (!Number.isInteger(price) || price < 1 || price > 100000000) throw new Error("Enter a valid price in rupees.");
    if (!Number.isInteger(stock) || stock < 0 || stock > 10000) throw new Error("Enter a valid stock quantity.");
    if (!location || location.length > 100 || !seller || seller.length > 120) throw new Error("Add your name and location.");
    if (!["Like new", "Good", "Fair"].includes(condition)) throw new Error("Choose a valid condition.");
    let imageUrl = CATEGORY_IMAGES[category];
    if (typeof body.imageUrl === "string" && body.imageUrl.trim()) {
      const value = body.imageUrl.trim();
      if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value) && value.length < 1_500_000) imageUrl = value;
      else {
        const parsed = new URL(value);
        if (!["https:", "http:"].includes(parsed.protocol)) throw new Error("Image URL must start with https:// or http://.");
        imageUrl = parsed.toString();
      }
    }
    const id = `USR-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 5).toUpperCase()}`;
    const [product] = await db.insert(products).values({ id, title, description, category, price, stock, condition, location, seller, imageUrl, featured: false }).returning();
    return Response.json({ product: serializeProduct(product) }, { status: 201 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to create listing." }, { status: 400 });
  }
}
