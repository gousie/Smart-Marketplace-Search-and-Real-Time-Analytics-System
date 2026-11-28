import { executeBaseline } from "@/lib/catalogue-service";
import { CATEGORY_NAMES } from "@/lib/catalogue-data";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const datasetSize = Number(body.datasetSize ?? 20);
    const blockSize = Number(body.blockSize ?? 8);
    const maxPrice = Number(body.maxPrice ?? 60000);
    const category = typeof body.category === "string" ? body.category : "Laptops";
    if (![20, 200, 1000].includes(datasetSize)) throw new Error("Choose a dataset of 20, 200 or 1,000 listings.");
    if (![4, 8, 16].includes(blockSize)) throw new Error("Choose a block size of 4, 8 or 16 rows.");
    if (!Number.isInteger(maxPrice) || maxPrice < 0 || maxPrice > 100000000) throw new Error("Enter a valid price limit.");
    if (!CATEGORY_NAMES.includes(category as (typeof CATEGORY_NAMES)[number])) throw new Error("Choose a valid category.");
    return Response.json(await executeBaseline(datasetSize, blockSize, maxPrice, category));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "The run could not be completed." }, { status: 400 });
  }
}
