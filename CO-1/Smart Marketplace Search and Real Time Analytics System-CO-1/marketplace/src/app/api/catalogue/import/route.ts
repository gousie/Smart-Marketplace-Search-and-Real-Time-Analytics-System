import { db } from "@/db";
import { products, type NewProduct } from "@/db/schema";
import { CATEGORY_IMAGES, CATEGORY_NAMES } from "@/lib/catalogue-data";
import { ensureSeeded } from "@/lib/catalogue-service";
import { parseCsv } from "@/lib/inputs";

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const body = await request.json();
    const csv = typeof body.csv === "string" ? body.csv : "";
    if (!csv.trim() || csv.length > 1_000_000) throw new Error("Provide a CSV file smaller than 1 MB.");
    const rows = parseCsv(csv);
    if (rows.length < 2 || rows.length > 1001) throw new Error("CSV must contain a header and 1 to 1,000 listings.");
    const header = rows[0].map((value) => value.toLowerCase().replace(/[^a-z]/g, ""));
    const read = (row: string[], field: string) => row[header.indexOf(field)] ?? "";
    if (!["title", "description", "category", "price", "stock"].every((field) => header.includes(field))) {
      throw new Error("CSV needs title, description, category, price and stock columns.");
    }
    const errors: { row: number; message: string }[] = [];
    const valid: NewProduct[] = [];
    const batchId = Date.now().toString(36).toUpperCase();
    for (let index = 1; index < rows.length; index++) {
      const row = rows[index];
      const title = read(row, "title").trim();
      const description = read(row, "description").trim();
      const category = read(row, "category").trim();
      const price = Number(read(row, "price"));
      const stock = Number(read(row, "stock"));
      const image = read(row, "imageurl").trim();
      const id = read(row, "id").trim() || `IMP-${batchId}-${index}`;
      if (id.length > 40 || title.length < 5 || title.length > 240 || description.length < 20 || !CATEGORY_NAMES.includes(category as (typeof CATEGORY_NAMES)[number]) || !Number.isInteger(price) || price < 1 || !Number.isInteger(stock) || stock < 0) {
        errors.push({ row: index + 1, message: "Invalid ID, title, description, category, price or stock." });
        continue;
      }
      if (image) {
        try { if (!["http:", "https:"].includes(new URL(image).protocol)) throw new Error(); }
        catch { errors.push({ row: index + 1, message: "Image URL must be http or https." }); continue; }
      }
      valid.push({
        id, title, description, category, price, stock,
        condition: ["Like new", "Good", "Fair"].includes(read(row, "condition")) ? read(row, "condition") : "Good",
        location: read(row, "location").trim().slice(0, 100) || "Bengaluru",
        seller: read(row, "seller").trim().slice(0, 120) || "SmartWeb seller",
        imageUrl: image || CATEGORY_IMAGES[category],
        featured: false,
      });
    }
    let inserted = 0;
    for (const product of valid) {
      const result = await db.insert(products).values(product).onConflictDoNothing().returning({ id: products.id });
      inserted += result.length;
    }
    return Response.json({ inserted, skipped: valid.length - inserted, errors, processed: rows.length - 1 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Import failed." }, { status: 400 });
  }
}
