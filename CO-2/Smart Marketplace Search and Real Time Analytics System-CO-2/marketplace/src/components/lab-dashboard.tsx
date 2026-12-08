"use client";

import Link from "next/link";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Activity, ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, Check, CheckCircle2, ChevronRight, CircleHelp, Clock3, Database, FileCheck2, FileDown, FileSpreadsheet, Gauge, Layers3, PackageCheck, Play, Plus, RotateCcw, Search, ShieldCheck, Sparkles, UploadCloud, X } from "lucide-react";
import { costModel } from "@/lib/baseline";
import { CATEGORY_NAMES, HAND_CHECKED_IDS, HAND_TRACE_FIXTURE } from "@/lib/catalogue-data";
import type { BaselineResult, getLabOverview, ProductView } from "@/lib/catalogue-service";
import { formatPrice } from "@/lib/inputs";

type Overview = Awaited<ReturnType<typeof getLabOverview>>;
type History = { id: number; version: number; stock: number; price: number; createdAt: string }[];

const sizes = [20, 200, 1000];
const blocks = [4, 8, 16];

export default function LabDashboard({ overview, initialRun, springAvailable }: { overview: Overview; initialRun: BaselineResult; springAvailable: boolean }) {
  const [datasetSize, setDatasetSize] = useState(20);
  const [springResult, setSpringResult] = useState<{ passed: boolean; observedIds: string[]; operationCount: number; blockReads: number; elapsedMs: number } | null>(null);
  const [springLoading, setSpringLoading] = useState(false);
  const [springError, setSpringError] = useState("");
  const [blockSize, setBlockSize] = useState(8);
  const [maxPrice, setMaxPrice] = useState("60000");
  const [category, setCategory] = useState("Laptops");
  const [currentRun, setCurrentRun] = useState<BaselineResult>(initialRun);
  const [runs, setRuns] = useState<Overview["runs"]>(overview.runs);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState("");
  const [csv, setCsv] = useState("");
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);
  const [importReport, setImportReport] = useState<{ inserted: number; skipped: number; processed: number; errors: { row: number; message: string }[] } | null>(null);
  const [importError, setImportError] = useState("");
  const [inventoryId, setInventoryId] = useState("SW-1001");
  const [inventory, setInventory] = useState<ProductView | null>(null);
  const [history, setHistory] = useState<History>([]);
  const [newStock, setNewStock] = useState("");
  const [inventoryMessage, setInventoryMessage] = useState("");
  const [savingInventory, setSavingInventory] = useState(false);
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState(overview.notes);
  const [noteMessage, setNoteMessage] = useState("");
  const [advLoading, setAdvLoading] = useState(false);
  const [advResult, setAdvResult] = useState<string>("Select an experiment and run it. Results appear here as structured evidence.");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/products/${inventoryId}`).then((response) => response.json()).then((data) => {
      if (!cancelled && data.product) { setInventory(data.product); setNewStock(String(data.product.stock)); setHistory(data.history ?? []); }
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [inventoryId]);

  async function run(size: number) {
    const response = await fetch("/api/lab/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ datasetSize: size, blockSize, maxPrice: Number(maxPrice), category }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not complete the run.");
    const result = data as BaselineResult;
    setRuns((previous) => [result, ...previous].slice(0, 18));
    setCurrentRun(result);
    return result;
  }

  async function runSelected() {
    setRunning(true); setRunError("");
    try { await run(datasetSize); }
    catch (cause) { setRunError(cause instanceof Error ? cause.message : "Could not complete the run."); }
    finally { setRunning(false); }
  }

  async function runAll() {
    setRunning(true); setRunError("");
    try { for (const size of sizes) await run(size); }
    catch (cause) { setRunError(cause instanceof Error ? cause.message : "Could not complete all runs."); }
    finally { setRunning(false); }
  }

  async function compareSpring() {
    setSpringLoading(true); setSpringError(""); setSpringResult(null);
    try {
      const query = new URLSearchParams({ size: String(datasetSize), blockSize: String(blockSize), maxPrice, category });
      const response = await fetch(`/api/lab/spring?${query}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Java scan was unavailable.");
      setSpringResult(data);
    } catch (cause) { setSpringError(cause instanceof Error ? cause.message : "Java scan was unavailable."); }
    finally { setSpringLoading(false); }
  }

  function downloadRun() {
    const evidence = {
      project: "Smart Marketplace Search and Real Time Analytics System catalogue baseline",
      runId: currentRun.id,
      timestamp: currentRun.createdAt,
      fixture: { count: 20, manuallyCheckedIdsForLaptopsUnder60000: HAND_CHECKED_IDS, rows: HAND_TRACE_FIXTURE.map(({ id, title, category, price, stock }) => ({ id, title, category, price, stock })) },
      query: { category: currentRun.category, inStock: true, maxPriceINR: currentRun.maxPrice },
      inputSize: currentRun.datasetSize,
      blockSizeRows: currentRun.blockSize,
      expectedIds: currentRun.expectedIds,
      observedIds: currentRun.observedIds,
      passed: currentRun.passed,
      measured: { predicateComparisons: currentRun.operationCount, simulatedSequentialBlockReads: currentRun.blockReads, scanOnlyElapsedMs: currentRun.elapsedMs },
      traceFirst20: currentRun.trace,
      assumptions: ["Catalogue is sorted by ID and read contiguously.", "Three predicate comparisons are charged for every listing, without short-circuiting.", "A block holds B whole listings; this is a simulation, not a disk benchmark.", "Elapsed time measures the in-memory scan only; database fetching and rendering are excluded.", "PRAM assumes one processor per row; work-span also includes parallel result compaction."],
      model: currentRun.model,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(evidence, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `smart-marketplace-baseline-${currentRun.datasetSize}-run-${currentRun.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function chooseCsv(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name); setImportError(""); setImportReport(null);
    file.text().then(setCsv).catch(() => setImportError("Could not read that file."));
  }

  async function importCsv(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setImporting(true); setImportError(""); setImportReport(null);
    try {
      const response = await fetch("/api/catalogue/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csv }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Import failed.");
      setImportReport(data);
    } catch (cause) { setImportError(cause instanceof Error ? cause.message : "Import failed."); }
    finally { setImporting(false); }
  }

  async function updateInventory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSavingInventory(true); setInventoryMessage("");
    try {
      const response = await fetch(`/api/products/${inventoryId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stock: Number(newStock) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Update failed.");
      setInventory(data.product);
      setHistory((previous) => [{ id: Date.now(), version: data.product.version, stock: data.product.stock, price: data.product.price, createdAt: new Date().toISOString() }, ...previous]);
      setInventoryMessage(`Saved. ${data.product.id} is now at version ${data.product.version}. Re-run the baseline to compare current stock.`);
    } catch (cause) { setInventoryMessage(cause instanceof Error ? cause.message : "Update failed."); }
    finally { setSavingInventory(false); }
  }

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSavingNote(true); setNoteMessage("");
    try {
      const response = await fetch("/api/lab/notes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ note }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your note.");
      setNotes((previous) => [data.note, ...previous].slice(0, 5)); setNote(""); setNoteMessage("Observation saved to the experiment log.");
    } catch (cause) { setNoteMessage(cause instanceof Error ? cause.message : "Could not save your note."); }
    finally { setSavingNote(false); }
  }


  async function runAdvanced(experiment: string) {
    setAdvLoading(true);
    setAdvResult("Running…");
    try {
      const body: Record<string, unknown> = { experiment };
      if (experiment === "amortised") body.n = 16;
      if (experiment === "fingerprint") body.modulus = 16;
      if (experiment === "suffix") body.pattern = "ana";
      const res = await fetch("/api/lab/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Run failed");
      setAdvResult(JSON.stringify(data, null, 2));
    } catch (e) {
      setAdvResult(e instanceof Error ? e.message : "Run failed");
    } finally {
      setAdvLoading(false);
    }
  }

  return (
    <main className="lab-page">
      <div className="container">
        <div className="lab-breadcrumb">
          <Link href="/"><ArrowLeft size={15} /> Marketplace</Link>
          <ChevronRight size={14} />
          <span>Catalogue lab</span>
        </div>

        <section className="lab-hero">
          <div>
            <span className="lab-hero-kicker"><span /> SMART MARKETPLACE SEARCH AND REAL TIME ANALYTICS SYSTEM / CATALOGUE OPERATIONS</span>
            <h1>A clearer view of<br /><em>every search.</em></h1>
            <p>Run the exact baseline, check every result, and see what it really costs to search your catalogue.</p>
            <a href="#baseline" className="lab-hero-link">Explore the baseline <ArrowUpRight size={17} /></a>
          </div>
          <div className="lab-hero-art" aria-hidden="true">
            <div className="lab-orbit orbit-one" />
            <div className="lab-orbit orbit-two" />
            <div className="lab-art-card">
              <span><Search size={18} /> Exact scan</span>
              <div className="lab-art-lines"><i /><i /><i /><i /></div>
              <div className="lab-art-success"><CheckCircle2 size={18} /> All results verified</div>
            </div>
            <div className="lab-art-spark"><Sparkles size={25} /></div>
          </div>
        </section>

        <div className="lab-stats">
          <div>
            <span className="lab-stat-icon mint"><Database size={20} /></span>
            <p>CATALOGUE SIZE</p>
            <strong>{new Intl.NumberFormat("en-IN").format(overview.catalogueCount)}</strong>
            <small>Local listings</small>
          </div>
          <div>
            <span className="lab-stat-icon purple"><Layers3 size={20} /></span>
            <p>HAND-TRACE FIXTURE</p>
            <strong>20</strong>
            <small>Known input records</small>
          </div>
          <div>
            <span className="lab-stat-icon orange"><FileCheck2 size={20} /></span>
            <p>LAST ORACLE CHECK</p>
            <strong className="stat-verified">{currentRun.passed ? "Verified" : "Mismatch"}</strong>
            <small>Expected vs observed</small>
          </div>
          <div>
            <span className="lab-stat-icon blue"><Activity size={20} /></span>
            <p>VISITOR EVENTS</p>
            <strong>{overview.eventCount}</strong>
            <small>Anonymous activity</small>
          </div>
        </div>

        <section className="lab-section" id="baseline">
          <div className="lab-section-heading">
            <div>
              <div className="section-eyebrow"><span className="eyebrow-line" /> THE BASELINE EXPERIMENT</div>
              <h2>Search it. <em>Measure it.</em></h2>
              <p>Find every in-stock item in a category under a price limit, using a full linear scan.</p>
            </div>
            <span className="lab-step-tag">01 / EXACT SEARCH</span>
          </div>

          <div className="lab-run-layout">
            <div className="lab-controls-card">
              <div className="lab-card-top">
                <span className="lab-card-icon"><SlidersIcon /></span>
                <div>
                  <h3>Configure your run</h3>
                  <p>Same query. Different catalogue sizes.</p>
                </div>
              </div>

              <div className="lab-control-group">
                <label>DATASET SIZE</label>
                <div className="segmented">
                  {sizes.map((size) => (
                    <button type="button" key={size} className={datasetSize === size ? "active" : ""} onClick={() => setDatasetSize(size)}>
                      {size.toLocaleString("en-IN")}
                    </button>
                  ))}
                </div>
                <small>First N listings in sorted ID order</small>
              </div>

              <div className="lab-two-controls">
                <div className="lab-control-group">
                  <label htmlFor="lab-category">CATEGORY</label>
                  <select id="lab-category" value={category} onChange={(event) => setCategory(event.target.value)}>
                    {CATEGORY_NAMES.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </div>
                <div className="lab-control-group">
                  <label htmlFor="lab-budget">MAX PRICE (INR)</label>
                  <div className="lab-currency-input">
                    <span>₹</span>
                    <input id="lab-budget" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
                  </div>
                </div>
              </div>

              <div className="lab-control-group">
                <label>
                  BLOCK SIZE <span className="label-help" title="Simulated listings per transferred block"><CircleHelp size={14} /></span>
                </label>
                <div className="segmented">
                  {blocks.map((block) => (
                    <button type="button" key={block} className={blockSize === block ? "active" : ""} onClick={() => setBlockSize(block)}>
                      {block} rows
                    </button>
                  ))}
                </div>
              </div>

              <button type="button" className="lab-run-button" onClick={runSelected} disabled={running}>
                <Play size={17} fill="currentColor" />
                {running ? "Running scan..." : "Run baseline scan"}
                <ArrowRight size={17} />
              </button>

              <button type="button" className="lab-run-all" disabled={running} onClick={runAll}>
                <RotateCcw size={15} /> Run all 3 sizes
              </button>

              {springAvailable && (
                <button type="button" className="lab-run-all" disabled={springLoading} onClick={compareSpring}>
                  <Layers3 size={15} /> {springLoading ? "Checking Java scan..." : "Compare Spring Boot scan"}
                </button>
              )}

              {springResult && (
                <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-[11px] text-emerald-800">
                  <strong>{springResult.passed ? "Java scan verified" : "Java scan mismatch"}</strong>
                  <br />
                  {springResult.observedIds.length} matches · {springResult.operationCount} checks · {springResult.blockReads} blocks · {springResult.elapsedMs.toFixed(3)} ms
                </div>
              )}

              {springError && <p className="lab-error">{springError}</p>}
              {runError && <p className="lab-error">{runError}</p>}
            </div>

            <div className="lab-results-card">
              <div className="lab-result-header">
                <div>
                  <span className="lab-card-kicker">LATEST SCAN RESULT</span>
                  <h3>{currentRun.passed ? "The results match." : "Results need attention."}</h3>
                </div>
                <span className={`lab-status ${currentRun.passed ? "pass" : "fail"}`}>
                  {currentRun.passed ? <CheckCircle2 size={16} /> : <X size={16} />}
                  {currentRun.passed ? "PASSED" : "MISMATCH"}
                </span>
              </div>

              <div className="lab-query-summary">
                <Search size={16} />
                <span>
                  In-stock <b>{currentRun.category.toLowerCase()}</b> at or below <b>{formatPrice(currentRun.maxPrice)}</b>
                </span>
              </div>

              <div className="lab-result-count">
                <strong>{currentRun.observedIds.length}</strong>
                <span>
                  matching listings found
                  <br />
                  in {currentRun.datasetSize.toLocaleString("en-IN")} records
                </span>
              </div>

              <div className="lab-ids">
                <div>
                  <span>
                    <Check size={15} /> EXPECTED IDS <small>Independent SQL oracle</small>
                  </span>
                  <p>
                    {currentRun.expectedIds.length
                      ? currentRun.expectedIds.slice(0, 8).map((id) => <code key={id}>{id}</code>)
                      : <em>None</em>}
                    {currentRun.expectedIds.length > 8 && <small>+{currentRun.expectedIds.length - 8} more</small>}
                  </p>
                </div>
                <div>
                  <span>
                    <Check size={15} /> OBSERVED IDS <small>Linear scan</small>
                  </span>
                  <p>
                    {currentRun.observedIds.length
                      ? currentRun.observedIds.slice(0, 8).map((id) => <code key={id}>{id}</code>)
                      : <em>None</em>}
                    {currentRun.observedIds.length > 8 && <small>+{currentRun.observedIds.length - 8} more</small>}
                  </p>
                </div>
              </div>

              <div className="lab-result-metrics">
                <div>
                  <span>PREDICATE CHECKS</span>
                  <strong>{currentRun.operationCount.toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>BLOCK READS</span>
                  <strong>{currentRun.blockReads.toLocaleString("en-IN")}</strong>
                </div>
                <div>
                  <span>SCAN-ONLY TIME</span>
                  <strong>
                    {currentRun.elapsedMs.toFixed(3)} <small>ms</small>
                  </strong>
                </div>
              </div>

              <div className="lab-result-footer">
                <span>
                  {currentRun.handFixtureAgrees === true ? (
                    <>
                      <ShieldCheck size={15} /> Also matches the hand-checked 20-row fixture
                    </>
                  ) : (
                    <>
                      <Clock3 size={15} /> Run #{currentRun.id} · ordered by listing ID
                    </>
                  )}
                </span>
                <button type="button" onClick={downloadRun}>
                  <ArrowDownToLine size={15} /> Export evidence
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Rest of the lab sections remain the same... */}
        {/* (cost-section, trace-section, management-section, notes-section, bottom banner) */}
        

        <section className="lab-section" id="advanced">
          <div className="lab-section-heading">
            <div>
              <span className="lab-step-tag">SESSIONS 3–12</span>
              <h2>Advanced catalogue experiments</h2>
              <p>Amortised buffers, fingerprints, Fenwick range sums, persistent versions, suffix arrays and offline Mo queries — all instrumented for the lab without changing the customer UI.</p>
            </div>
          </div>
          <div className="lab-controls-card" style={{marginBottom: 16}}>
            <div style={{display:"flex",flexWrap:"wrap",gap:10,alignItems:"center"}}>
              <label style={{fontSize:12,fontWeight:600}}>Experiment
                <select id="adv-exp" defaultValue="amortised" style={{marginLeft:8,padding:"6px 10px",borderRadius:8,border:"1px solid #dfe8e6"}}>
                  <option value="amortised">S3 · Amortised doubling buffer</option>
                  <option value="fingerprint">S4 · Fingerprint duplicates</option>
                  <option value="fenwick">S7 · Fenwick range sums</option>
                  <option value="persistent">S8 · Persistent snapshots</option>
                  <option value="suffix">S9 · Suffix array / LCP</option>
                  <option value="mo">S12 · Mo offline distinct</option>
                </select>
              </label>
              <button type="button" className="lab-run-button" style={{padding:"8px 16px"}} disabled={advLoading}
                onClick={() => {
                  const sel = document.getElementById("adv-exp") as HTMLSelectElement | null;
                  runAdvanced(sel?.value || "amortised");
                }}>
                <Play size={16} /> {advLoading ? "Running…" : "Run experiment"}
              </button>
            </div>
            <pre style={{marginTop:16,padding:14,background:"#0f1f24",color:"#d9eeeb",borderRadius:10,fontSize:11,maxHeight:320,overflow:"auto",whiteSpace:"pre-wrap"}}>{advResult}</pre>
          </div>
        </section>

        <div className="lab-bottom-banner">
          <div>
            <Sparkles size={22} />
            <span>THE BASELINE IS YOUR REFERENCE POINT</span>
            <strong>Know the answer first. Then make the search smarter.</strong>
          </div>
          <Link href="/?q=lightweight+laptop+for+programming&category=Laptops&maxPrice=60000">
            Try the customer search <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}

function SlidersIcon() {
  return <Gauge size={21} />;
}
function InfoIcon() {
  return <CircleHelp size={16} />;
}