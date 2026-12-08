/**
 * Algorithm modules for Sessions 1–12 (Algorithm Engineering lab).
 * Each function is self-contained and instrumented for operation counts / traces
 * so the Catalogue Lab can demonstrate cost models without changing the public UI.
 */

export type ProductLike = {
  id: string;
  title: string;
  description?: string;
  category: string;
  price: number;
  stock: number;
};

// ---------- Session 1 / 2: Linear scan (already in baseline.ts) ----------
// Re-exported helpers live in baseline.ts

// ---------- Session 3: Amortised analysis – doubling buffer ----------
export type BufferTrace = {
  appendIndex: number;
  capacityBefore: number;
  capacityAfter: number;
  copies: number;
  cost: number; // 1 for cheap append, or capacityBefore for resize+copy
};

export function simulateDoublingBuffer(n: number): {
  traces: BufferTrace[];
  totalCopies: number;
  totalCost: number;
  amortisedCost: number;
} {
  let capacity = 1;
  let size = 0;
  let totalCopies = 0;
  let totalCost = 0;
  const traces: BufferTrace[] = [];

  for (let i = 0; i < n; i++) {
    const capacityBefore = capacity;
    let copies = 0;
    let cost = 1;
    if (size === capacity) {
      // resize: double and copy existing elements
      copies = size;
      capacity = capacity * 2;
      totalCopies += copies;
      cost = 1 + copies; // the new append + the copies
    }
    size += 1;
    totalCost += cost;
    traces.push({
      appendIndex: i + 1,
      capacityBefore,
      capacityAfter: capacity,
      copies,
      cost,
    });
  }

  return {
    traces,
    totalCopies,
    totalCost,
    amortisedCost: totalCost / Math.max(1, n),
  };
}

/** Accounting-method credit: each cheap append pays 3, expensive pays with saved credit. */
export function accountingDerivation(n: number) {
  // Standard doubling: total cost ≤ 3n
  return {
    totalCostUpperBound: 3 * n,
    amortisedPerAppend: 3,
    explanation:
      "Charge 3 credits per append. One credit pays the append itself; two credits are banked. " +
      "When capacity doubles from k to 2k we need k credits to pay for the copy; exactly k appends " +
      "have occurred since the previous resize, each banking 2, so 2k credits are available.",
  };
}

// ---------- Session 4: Fingerprints / expected complexity ----------
export function simpleHash(s: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) % mod;
  }
  return h;
}

export type FingerprintResult = {
  candidates: { id: string; fingerprint: number; exactMatch: boolean }[];
  collisionsForced: number;
  naiveComparisons: number;
  candidateComparisons: number;
  falsePositives: number;
};

/**
 * Fingerprint-based duplicate candidate check.
 * Deliberately tiny modulus forces collisions for the exercise.
 */
export function fingerprintDuplicateCheck(
  descriptions: { id: string; text: string }[],
  modulus = 16
): FingerprintResult {
  const seen = new Map<number, { id: string; text: string }[]>();
  const candidates: FingerprintResult["candidates"] = [];
  let collisionsForced = 0;
  let candidateComparisons = 0;
  let falsePositives = 0;

  for (const item of descriptions) {
    const fp = simpleHash(item.text, modulus);
    const bucket = seen.get(fp) ?? [];
    for (const prev of bucket) {
      candidateComparisons += 1;
      const exact = prev.text === item.text;
      candidates.push({ id: item.id, fingerprint: fp, exactMatch: exact });
      if (!exact) falsePositives += 1;
      if (fp === simpleHash(prev.text, modulus) && prev.text !== item.text) {
        collisionsForced += 1;
      }
    }
    bucket.push(item);
    seen.set(fp, bucket);
  }

  const naiveComparisons = (descriptions.length * (descriptions.length - 1)) / 2;
  return {
    candidates,
    collisionsForced,
    naiveComparisons,
    candidateComparisons,
    falsePositives,
  };
}

// ---------- Session 7: Fenwick (Binary Indexed Tree) for range sums ----------
export class FenwickTree {
  private tree: number[];
  readonly n: number;
  public updates = 0;
  public queries = 0;

  constructor(n: number) {
    this.n = n;
    this.tree = new Array(n + 1).fill(0);
  }

  /** Point update: add delta at index i (1-based). */
  update(i: number, delta: number) {
    this.updates += 1;
    for (; i <= this.n; i += i & -i) this.tree[i] += delta;
  }

  /** Prefix sum [1..i]. */
  prefix(i: number): number {
    this.queries += 1;
    let s = 0;
    for (; i > 0; i -= i & -i) s += this.tree[i];
    return s;
  }

  /** Range sum [l..r] inclusive (1-based). */
  rangeSum(l: number, r: number): number {
    if (l > r) return 0;
    return this.prefix(r) - this.prefix(l - 1);
  }

  static fromArray(arr: number[]): FenwickTree {
    const ft = new FenwickTree(arr.length);
    for (let i = 0; i < arr.length; i++) ft.update(i + 1, arr[i]);
    return ft;
  }
}

// ---------- Session 8: Path-copying persistence (simplified) ----------
export type PersistNode = {
  id: number;
  value: number;
  left: PersistNode | null;
  right: PersistNode | null;
};

let nodeCounter = 0;
function makeNode(value: number, left: PersistNode | null = null, right: PersistNode | null = null): PersistNode {
  return { id: ++nodeCounter, value, left, right };
}

/** Very small persistent BST-like structure for demo (not balanced). */
export class PersistentMap {
  roots: PersistNode[] = [];
  versions = 0;

  constructor() {
    this.roots.push(null as unknown as PersistNode); // V0 empty
  }

  private insertPath(node: PersistNode | null, key: number, value: number): PersistNode {
    if (!node) return makeNode(value);
    if (key < node.value) {
      return makeNode(node.value, this.insertPath(node.left, key, value), node.right);
    }
    if (key > node.value) {
      return makeNode(node.value, node.left, this.insertPath(node.right, key, value));
    }
    // equal – update value (path copy)
    return makeNode(value, node.left, node.right);
  }

  /** Create a new version by inserting/updating key. Returns version id. */
  update(key: number, value: number): number {
    const prev = this.roots[this.roots.length - 1] ?? null;
    const next = this.insertPath(prev, key, value);
    this.roots.push(next);
    this.versions += 1;
    return this.versions;
  }

  private find(node: PersistNode | null, key: number): number | null {
    if (!node) return null;
    if (key === node.value) return node.value; // simplified: value == key for demo
    if (key < node.value) return this.find(node.left, key);
    return this.find(node.right, key);
  }

  /** Query a historical version (0-based). */
  query(version: number, key: number): number | null {
    const root = this.roots[version] ?? null;
    return this.find(root, key);
  }

  nodeCount(version: number): number {
    const count = (n: PersistNode | null): number => (n ? 1 + count(n.left) + count(n.right) : 0);
    return count(this.roots[version] ?? null);
  }
}

// ---------- Session 9: Suffix array (naive for small texts) ----------
export function buildSuffixArray(text: string): number[] {
  const n = text.length;
  const suffixes = Array.from({ length: n }, (_, i) => i);
  suffixes.sort((a, b) => {
    // compare text[a..] and text[b..]
    let i = a;
    let j = b;
    while (i < n && j < n) {
      if (text[i] !== text[j]) return text[i] < text[j] ? -1 : 1;
      i++;
      j++;
    }
    return (n - a) - (n - b);
  });
  return suffixes;
}

export function buildLCP(text: string, sa: number[]): number[] {
  const n = text.length;
  const lcp = new Array(n).fill(0);
  const rank = new Array(n);
  for (let i = 0; i < n; i++) rank[sa[i]] = i;
  let k = 0;
  for (let i = 0; i < n; i++) {
    if (rank[i] === 0) {
      k = 0;
      continue;
    }
    const j = sa[rank[i] - 1];
    while (i + k < n && j + k < n && text[i + k] === text[j + k]) k++;
    lcp[rank[i]] = k;
    if (k > 0) k--;
  }
  return lcp;
}

export function substringSearch(text: string, pattern: string, sa: number[]): number[] {
  // binary search on suffix array
  const n = text.length;
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const suf = text.slice(sa[mid], sa[mid] + pattern.length);
    if (suf < pattern) lo = mid + 1;
    else hi = mid;
  }
  const start = lo;
  hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const suf = text.slice(sa[mid], sa[mid] + pattern.length);
    if (suf <= pattern) lo = mid + 1;
    else hi = mid;
  }
  const hits: number[] = [];
  for (let i = start; i < lo; i++) hits.push(sa[i]);
  return hits.sort((a, b) => a - b);
}

// ---------- Session 12: Mo's algorithm sketch for offline range distinct ----------
export type MoQuery = { l: number; r: number; idx: number };

export function moOrder(queries: MoQuery[], n: number): MoQuery[] {
  const block = Math.max(1, Math.floor(Math.sqrt(n)));
  return [...queries].sort((a, b) => {
    const ba = Math.floor(a.l / block);
    const bb = Math.floor(b.l / block);
    if (ba !== bb) return ba - bb;
    return ba % 2 === 0 ? a.r - b.r : b.r - a.r;
  });
}

/**
 * Offline range-distinct counts using Mo's ordering.
 * Returns answers in original query order and total window moves.
 */
export function moRangeDistinct(
  arr: number[],
  queries: { l: number; r: number }[] // 0-based inclusive
): { answers: number[]; moves: number } {
  const n = arr.length;
  const qs: MoQuery[] = queries.map((q, idx) => ({ ...q, idx }));
  const ordered = moOrder(qs, n);
  const freq = new Map<number, number>();
  let distinct = 0;
  let cl = 0;
  let cr = -1;
  let moves = 0;
  const answers = new Array(queries.length).fill(0);

  const add = (i: number) => {
    const v = arr[i];
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f === 1) distinct += 1;
  };
  const remove = (i: number) => {
    const v = arr[i];
    const f = (freq.get(v) ?? 0) - 1;
    if (f === 0) {
      freq.delete(v);
      distinct -= 1;
    } else freq.set(v, f);
  };

  for (const q of ordered) {
    while (cl > q.l) {
      cl -= 1;
      add(cl);
      moves += 1;
    }
    while (cr < q.r) {
      cr += 1;
      add(cr);
      moves += 1;
    }
    while (cl < q.l) {
      remove(cl);
      cl += 1;
      moves += 1;
    }
    while (cr > q.r) {
      remove(cr);
      cr -= 1;
      moves += 1;
    }
    answers[q.idx] = distinct;
  }
  return { answers, moves };
}
