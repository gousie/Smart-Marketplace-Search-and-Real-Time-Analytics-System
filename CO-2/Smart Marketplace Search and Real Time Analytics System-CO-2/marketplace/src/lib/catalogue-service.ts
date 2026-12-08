import { db } from "@/db";
import { activityEvents, evaluationRuns, experimentNotes, products, type Product } from "@/db/schema";
import { CATEGORY_NAMES, HAND_CHECKED_IDS, makeCatalogue } from "@/lib/catalogue-data";
import { costModel, runLinearScan } from "@/lib/baseline";
import { and, asc, desc, eq, gt, inArray, lte, sql } from "drizzle-orm";

export type ProductView = Omit<Product, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };
export type SearchFilters = {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  location?: string;
  sort?: string;
  page?: number;
  available?: boolean;
};

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(products);
      if (count >= 1000) return;
      const catalogue = makeCatalogue();
      for (let offset = 0; offset < catalogue.length; offset += 100) {
        await db.insert(products).values(catalogue.slice(offset, offset + 100)).onConflictDoNothing();
      }
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

export function serializeProduct(product: Product): ProductView {
  return { ...product, createdAt: product.createdAt.toISOString(), updatedAt: product.updatedAt.toISOString() };
}

const synonymGroups: Record<string, string[]> = {
  laptop: ["laptop", "notebook", "macbook", "ultrabook", "computer"],
  laptops: ["laptop", "notebook", "macbook", "ultrabook", "computer"],
  programming: ["programming", "coding", "developer", "development"],
  coding: ["programming", "coding", "developer", "development"],
  lightweight: ["lightweight", "slim", "portable", "compact"],
  phone: ["phone", "smartphone", "iphone", "galaxy", "mobile"],
  mobile: ["phone", "smartphone", "iphone", "galaxy", "mobile"],
  cycle: ["cycle", "bicycle", "bike"],
  bike: ["cycle", "bicycle", "bike"],
};

function relevanceScore(product: Product, query: string): number {
  const tokens = query.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((term) => term.length > 1 && !["for", "with", "and", "the", "a", "in", "near", "me"].includes(term));
  if (tokens.length === 0) return 1;
  const lowerTitle = product.title.toLowerCase();
  const lowerDescription = product.description.toLowerCase();
  const lowerCategory = product.category.toLowerCase();
  if (tokens.some((term) => ["laptop", "laptops", "notebook", "macbook"].includes(term)) && product.category !== "Laptops") return 0;
  if (tokens.some((term) => ["phone", "mobile", "smartphone"].includes(term)) && product.category !== "Mobiles") return 0;
  return tokens.reduce((score, term) => {
    const variations = synonymGroups[term] ?? [term];
    if (variations.some((word) => lowerTitle.includes(word))) return score + 5;
    if (variations.some((word) => lowerCategory.includes(word))) return score + 3;
    if (variations.some((word) => lowerDescription.includes(word))) return score + 1;
    return score;
  }, 0);
}

export async function getMarketplaceProducts(filters: SearchFilters = {}, pageSize = 12) {
  await ensureSeeded();
  const all = await db.select().from(products);
  const counts: Record<string, number> = { All: 0 };
  for (const category of CATEGORY_NAMES) counts[category] = 0;
  for (const product of all) {
    if (product.stock > 0) {
      counts.All++;
      counts[product.category] = (counts[product.category] ?? 0) + 1;
    }
  }

  const query = (filters.q ?? "").trim();
  const results = all.map((product) => ({ product, score: query ? relevanceScore(product, query) : 0 })).filter(({ product, score }) => {
    if (filters.available !== false && product.stock <= 0) return false;
    if (filters.category && filters.category !== "All" && product.category !== filters.category) return false;
    if (filters.minPrice !== undefined && product.price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false;
    if (filters.condition && product.condition !== filters.condition) return false;
    if (filters.location && product.location !== filters.location) return false;
    if (query && score === 0) return false;
    return true;
  });

  results.sort((a, b) => {
    if (filters.sort === "price-low") return a.product.price - b.product.price || a.product.id.localeCompare(b.product.id);
    if (filters.sort === "price-high") return b.product.price - a.product.price || a.product.id.localeCompare(b.product.id);
    if (filters.sort === "newest") return b.product.createdAt.getTime() - a.product.createdAt.getTime() || b.product.id.localeCompare(a.product.id);
    if (a.product.featured !== b.product.featured) return Number(b.product.featured) - Number(a.product.featured);
    if (query && b.score !== a.score) return b.score - a.score;
    return a.product.id.localeCompare(b.product.id);
  });

  const page = Math.max(1, Math.min(100, filters.page ?? 1));
  const start = (page - 1) * pageSize;
  return {
    items: results.slice(start, start + pageSize).map(({ product }) => serializeProduct(product)),
    total: results.length,
    page,
    hasMore: start + pageSize < results.length,
    categoryCounts: counts,
    catalogueCount: all.length,
  };
}

export async function getProduct(id: string) {
  await ensureSeeded();
  const [product] = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return product ? serializeProduct(product) : null;
}

export async function getProductsByIds(ids: string[]) {
  await ensureSeeded();
  if (ids.length === 0) return [];
  const found = await db.select().from(products).where(inArray(products.id, ids.slice(0, 100)));
  return found.map(serializeProduct);
}

export async function executeBaseline(datasetSize: number, blockSize: number, maxPrice: number, category = "Laptops") {
  await ensureSeeded();
  const rows = await db.select().from(products).orderBy(asc(products.id)).limit(datasetSize);
  const started = process.hrtime.bigint();
  const scan = runLinearScan(rows, category, maxPrice, blockSize);
  const elapsedMs = Number(process.hrtime.bigint() - started) / 1_000_000;

  // Independent database predicate, applied to the exact same ordered prefix.
  const expectedRows = rows.length ? await db.select({ id: products.id }).from(products)
    .where(and(inArray(products.id, rows.map((row) => row.id)), eq(products.category, category), gt(products.stock, 0), lte(products.price, maxPrice)))
    .orderBy(asc(products.id)) : [];
  const expectedIds = expectedRows.map((row) => row.id);
  const passed = JSON.stringify(scan.observedIds) === JSON.stringify(expectedIds);
  const [saved] = await db.insert(evaluationRuns).values({
    datasetSize: rows.length, category, maxPrice, blockSize,
    operationCount: scan.operationCount, blockReads: scan.blockReads,
    elapsedMs, expectedIds, observedIds: scan.observedIds, passed,
  }).returning();

  return {
    id: saved.id,
    datasetSize: rows.length,
    category,
    maxPrice,
    blockSize,
    operationCount: scan.operationCount,
    blockReads: scan.blockReads,
    elapsedMs,
    expectedIds,
    observedIds: scan.observedIds,
    passed,
    trace: scan.trace,
    model: costModel(rows.length, blockSize),
    handCheckedIds: HAND_CHECKED_IDS,
    handFixtureAgrees: rows.length === 20 && category === "Laptops" && maxPrice === 60000 ? JSON.stringify(expectedIds) === JSON.stringify(HAND_CHECKED_IDS) : null,
    oracle: "Independent PostgreSQL filter on the same ordered catalogue prefix",
    createdAt: saved.createdAt.toISOString(),
  };
}

export type BaselineResult = Awaited<ReturnType<typeof executeBaseline>>;

export async function getLabOverview() {
  await ensureSeeded();
  const [countRow] = await db.select({ count: sql<number>`count(*)::int` }).from(products);
  const runs = await db.select().from(evaluationRuns).orderBy(desc(evaluationRuns.createdAt), desc(evaluationRuns.id)).limit(15);
  const notes = await db.select().from(experimentNotes).orderBy(desc(experimentNotes.createdAt)).limit(5);
  const [events] = await db.select({ count: sql<number>`count(*)::int` }).from(activityEvents);
  return {
    catalogueCount: countRow.count,
    eventCount: events.count,
    runs: runs.map((run) => ({ ...run, createdAt: run.createdAt.toISOString() })),
    notes: notes.map((note) => ({ ...note, createdAt: note.createdAt.toISOString() })),
  };
}
