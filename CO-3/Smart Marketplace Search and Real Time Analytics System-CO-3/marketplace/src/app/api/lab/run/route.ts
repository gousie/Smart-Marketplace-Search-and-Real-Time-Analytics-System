import { executeBaseline } from "@/lib/catalogue-service";
import { CATEGORY_NAMES } from "@/lib/catalogue-data";
import {
  simulateDoublingBuffer,
  accountingDerivation,
  fingerprintDuplicateCheck,
  FenwickTree,
  PersistentMap,
  buildSuffixArray,
  buildLCP,
  substringSearch,
  moRangeDistinct,
} from "@/lib/algorithms";
import { db } from "@/db";
import { products } from "@/db/schema";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const experiment = typeof body.experiment === "string" ? body.experiment : "baseline";

    if (experiment === "baseline") {
      const datasetSize = Number(body.datasetSize ?? 20);
      const blockSize = Number(body.blockSize ?? 8);
      const maxPrice = Number(body.maxPrice ?? 60000);
      const category = typeof body.category === "string" ? body.category : "Laptops";
      if (![20, 200, 1000].includes(datasetSize)) throw new Error("Choose a dataset of 20, 200 or 1,000 listings.");
      if (![4, 8, 16].includes(blockSize)) throw new Error("Choose a block size of 4, 8 or 16 rows.");
      if (!Number.isInteger(maxPrice) || maxPrice < 0 || maxPrice > 100000000) throw new Error("Enter a valid price limit.");
      if (!CATEGORY_NAMES.includes(category as (typeof CATEGORY_NAMES)[number])) throw new Error("Choose a valid category.");
      return Response.json(await executeBaseline(datasetSize, blockSize, maxPrice, category));
    }

    if (experiment === "amortised") {
      const n = Math.min(64, Math.max(1, Number(body.n ?? 16)));
      const sim = simulateDoublingBuffer(n);
      const accounting = accountingDerivation(n);
      return Response.json({
        experiment: "amortised",
        n,
        ...sim,
        accounting,
        explanation:
          "Most appends cost O(1). Occasional resizing copies the whole buffer. Accounting and potential methods prove the amortised cost stays constant.",
      });
    }

    if (experiment === "fingerprint") {
      const rows = await db.select({ id: products.id, description: products.description }).from(products).orderBy(asc(products.id)).limit(30);
      const modulus = Math.max(4, Math.min(64, Number(body.modulus ?? 16)));
      const items = rows.map((r) => ({ id: r.id, text: r.description }));
      const result = fingerprintDuplicateCheck(items, modulus);
      return Response.json({
        experiment: "fingerprint",
        modulus,
        itemCount: items.length,
        ...result,
        explanation:
          "Short fingerprints reduce comparison work but can collide. Exact verification is still required; a matching fingerprint never proves equality.",
      });
    }

    if (experiment === "fenwick") {
      const sales = Array.from({ length: 16 }, (_, i) => ((i * 17) % 50) + 1);
      const ft = FenwickTree.fromArray(sales);
      const queries = [
        { l: 1, r: 4 },
        { l: 3, r: 9 },
        { l: 1, r: 16 },
        { l: 8, r: 8 },
      ];
      const results = queries.map((q) => ({
        ...q,
        sum: ft.rangeSum(q.l, q.r),
        naive: sales.slice(q.l - 1, q.r).reduce((a, b) => a + b, 0),
      }));
      ft.update(5, 10);
      const afterUpdate = ft.rangeSum(3, 9);
      return Response.json({
        experiment: "fenwick",
        sales,
        queries: results,
        afterUpdatePoint5Plus10: afterUpdate,
        updates: ft.updates,
        queriesCount: ft.queries,
        explanation:
          "Fenwick supports point update and prefix/range sum in O(log n). Lazy segment trees additionally support range updates.",
      });
    }

    if (experiment === "persistent") {
      const pm = new PersistentMap();
      pm.update(10, 10);
      pm.update(20, 20);
      pm.update(10, 15);
      const checks = [
        { version: 0, key: 10, value: pm.query(0, 10) },
        { version: 1, key: 10, value: pm.query(1, 10) },
        { version: 2, key: 20, value: pm.query(2, 20) },
        { version: 3, key: 10, value: pm.query(3, 10) },
        { version: 1, key: 10, value: pm.query(1, 10) },
      ];
      return Response.json({
        experiment: "persistent",
        versionsCreated: pm.versions,
        nodeCounts: [0, 1, 2, 3].map((v) => ({ version: v, nodes: pm.nodeCount(v) })),
        checks,
        explanation:
          "Path-copying shares unchanged nodes across versions. Querying an old root still returns the historical value.",
      });
    }

    if (experiment === "suffix") {
      const text = "banana$apple$bandana$";
      const sa = buildSuffixArray(text);
      const lcp = buildLCP(text, sa);
      const pattern = typeof body.pattern === "string" ? body.pattern : "ana";
      const hits = substringSearch(text, pattern, sa);
      return Response.json({
        experiment: "suffix",
        text,
        suffixArray: sa,
        lcp,
        pattern,
        hits,
        suffixes: sa.slice(0, 12).map((i) => text.slice(i)),
        explanation:
          "Suffix array sorts all starting positions. LCP exposes shared prefixes. Document separators prevent false cross-record matches.",
      });
    }

    if (experiment === "mo") {
      const arr = [1, 2, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4];
      const queries = [
        { l: 0, r: 3 },
        { l: 2, r: 7 },
        { l: 5, r: 11 },
        { l: 0, r: 11 },
        { l: 4, r: 6 },
      ];
      const { answers, moves } = moRangeDistinct(arr, queries);
      const naive = queries.map((q) => new Set(arr.slice(q.l, q.r + 1)).size);
      return Response.json({
        experiment: "mo",
        array: arr,
        queries,
        answers,
        naive,
        moves,
        explanation:
          "Mo's algorithm reorders offline queries to minimise window movement. Suitable when all queries are known in advance.",
      });
    }

    throw new Error(`Unknown experiment: ${experiment}`);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "The run could not be completed." }, { status: 400 });
  }
}
