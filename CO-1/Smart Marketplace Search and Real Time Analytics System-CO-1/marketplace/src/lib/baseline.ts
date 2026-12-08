export type ScanRow = {
  id: string;
  title: string;
  category: string;
  price: number;
  stock: number;
};

export type TraceRow = {
  id: string;
  title: string;
  category: string;
  price: number;
  stock: number;
  categoryMatch: boolean;
  inStock: boolean;
  withinBudget: boolean;
  included: boolean;
};

export type ScanResult = {
  observedIds: string[];
  operationCount: number;
  blockReads: number;
  trace: TraceRow[];
};

/** A deliberately simple baseline: inspect every row and evaluate all three predicates. */
export function runLinearScan<T extends ScanRow>(rows: T[], category: string, maxPrice: number, blockSize: number): ScanResult {
  if (!Number.isInteger(blockSize) || blockSize < 1) throw new Error("Block size must be a positive integer");
  const observedIds: string[] = [];
  const trace: TraceRow[] = [];
  let operationCount = 0;
  let blockReads = 0;

  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    if (index % blockSize === 0) blockReads += 1;
    const categoryMatch = row.category === category;
    const inStock = row.stock > 0;
    const withinBudget = row.price <= maxPrice;
    operationCount += 3;
    const included = categoryMatch && inStock && withinBudget;
    if (included) observedIds.push(row.id);
    if (index < 20) trace.push({ id: row.id, title: row.title, category: row.category, price: row.price, stock: row.stock, categoryMatch, inStock, withinBudget, included });
  }

  return { observedIds, operationCount, blockReads, trace };
}

export function costModel(size: number, blockSize: number) {
  return {
    ramComparisons: 3 * size,
    sequentialBlockReads: Math.ceil(size / blockSize),
    cacheObliviousMisses: Math.ceil(size / blockSize),
    parallelWork: 5 * size,
    parallelSpan: 3 + Math.ceil(Math.log2(Math.max(1, size))),
    idealPramPredicateSteps: 3,
  };
}
