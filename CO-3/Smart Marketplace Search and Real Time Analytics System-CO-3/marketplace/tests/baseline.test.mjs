import test from "node:test";
import assert from "node:assert/strict";
import { runLinearScan, costModel } from "../src/lib/baseline.ts";
import { HAND_CHECKED_IDS, HAND_TRACE_FIXTURE, makeCatalogue } from "../src/lib/catalogue-data.ts";

const asRows = (items) => items.map((item) => ({ id: item.id, title: item.title, category: item.category, price: item.price, stock: item.stock ?? 1 }));
const reference = (rows, category, limit) => rows.filter((row) => row.category === category && row.stock > 0 && row.price <= limit).map((row) => row.id);

test("the 20-row fixture matches the manually checked laptop IDs", () => {
  const rows = asRows(HAND_TRACE_FIXTURE);
  const result = runLinearScan(rows, "Laptops", 60000, 8);
  assert.deepEqual(result.observedIds, HAND_CHECKED_IDS);
  assert.deepEqual(result.observedIds, reference(rows, "Laptops", 60000));
  assert.equal(result.operationCount, 60);
  assert.equal(result.blockReads, 3);
  assert.equal(result.trace.length, 20);
});

test("20, 200 and 1000 rows agree with an independent filter", () => {
  const catalogue = asRows(makeCatalogue());
  for (const size of [20, 200, 1000]) {
    const rows = catalogue.slice(0, size);
    const result = runLinearScan(rows, "Laptops", 60000, 8);
    assert.deepEqual(result.observedIds, reference(rows, "Laptops", 60000));
    assert.equal(result.operationCount, 3 * size);
    assert.equal(result.blockReads, Math.ceil(size / 8));
    assert.equal(result.trace.length, 20);
  }
});

test("block size changes transfers but never changes the exact answer", () => {
  const rows = asRows(makeCatalogue().slice(0, 200));
  const answers = [4, 8, 16].map((block) => runLinearScan(rows, "Laptops", 60000, block));
  assert.deepEqual(answers.map((result) => result.blockReads), [50, 25, 13]);
  assert.deepEqual(answers[0].observedIds, answers[1].observedIds);
  assert.deepEqual(answers[1].observedIds, answers[2].observedIds);
});

test("stock and price boundaries are exact", () => {
  const rows = asRows(HAND_TRACE_FIXTURE);
  assert.ok(runLinearScan(rows, "Laptops", 38999, 4).observedIds.includes("SW-1001"));
  assert.ok(!runLinearScan(rows, "Laptops", 32990, 4).observedIds.includes("SW-1005"));
  assert.deepEqual(runLinearScan([], "Laptops", 60000, 8).observedIds, []);
  assert.throws(() => runLinearScan(rows, "Laptops", 60000, 0));
});

test("the fixture and generated catalogue are deterministic and uniquely identified", () => {
  const first = makeCatalogue();
  const second = makeCatalogue();
  assert.equal(first.length, 1000);
  assert.deepEqual(first, second);
  assert.equal(new Set(first.map((row) => row.id)).size, 1000);
  assert.deepEqual(first.slice(0, 20).map((row) => row.id), HAND_TRACE_FIXTURE.map((row) => row.id));
  assert.deepEqual(costModel(1000, 8), { ramComparisons: 3000, sequentialBlockReads: 125, cacheObliviousMisses: 125, parallelWork: 5000, parallelSpan: 13, idealPramPredicateSteps: 3 });
});
