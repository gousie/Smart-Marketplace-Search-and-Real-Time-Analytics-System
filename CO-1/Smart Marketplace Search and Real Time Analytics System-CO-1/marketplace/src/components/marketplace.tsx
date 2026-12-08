"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Heart, Laptop, MapPin, Search, ShieldCheck, SlidersHorizontal, Sparkles, Tag, X } from "lucide-react";
import ProductCard from "@/components/product-card";
import type { SearchFilters, getMarketplaceProducts, ProductView } from "@/lib/catalogue-service";
import { CATEGORY_NAMES } from "@/lib/catalogue-data";
import { formatPrice } from "@/lib/inputs";

type MarketplaceData = Awaited<ReturnType<typeof getMarketplaceProducts>>;

function paramsFor(filters: SearchFilters, changes: Partial<SearchFilters> = {}) {
  const next = { ...filters, ...changes };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.category && next.category !== "All") params.set("category", next.category);
  if (next.minPrice !== undefined) params.set("minPrice", String(next.minPrice));
  if (next.maxPrice !== undefined) params.set("maxPrice", String(next.maxPrice));
  if (next.condition) params.set("condition", next.condition);
  if (next.location) params.set("location", next.location);
  if (next.sort && next.sort !== "recommended") params.set("sort", next.sort);
  if (next.available === false) params.set("available", "false");
  if (next.page && next.page > 1) params.set("page", String(next.page));
  return params;
}

export default function Marketplace({ initialData, filters }: { initialData: MarketplaceData; filters: SearchFilters }) {
  const router = useRouter();
  const [items, setItems] = useState<ProductView[]>(initialData.items);
  const [page, setPage] = useState(initialData.page);
  const [hasMore, setHasMore] = useState(initialData.hasMore);
  const [loading, setLoading] = useState(false);
  const [minPrice, setMinPrice] = useState(filters.minPrice?.toString() ?? "");
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice?.toString() ?? "");
  const [condition, setCondition] = useState(filters.condition ?? "");
  const [available, setAvailable] = useState(filters.available !== false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const isSearching = Boolean(filters.q || filters.category || filters.minPrice !== undefined || filters.maxPrice !== undefined || filters.condition || filters.location);

  useEffect(() => {
    setItems(initialData.items); setPage(initialData.page); setHasMore(initialData.hasMore);
    setMinPrice(filters.minPrice?.toString() ?? ""); setMaxPrice(filters.maxPrice?.toString() ?? "");
    setCondition(filters.condition ?? ""); setAvailable(filters.available !== false);
  }, [initialData, filters]);

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/?${paramsFor(filters, {
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      condition: condition || undefined,
      available,
      page: 1,
    })}`);
    setShowMobileFilters(false);
  }

  async function loadMore() {
    setLoading(true);
    try {
      const response = await fetch(`/api/products?${paramsFor(filters, { page: page + 1 })}`);
      if (!response.ok) throw new Error("Could not load more listings");
      const data: MarketplaceData = await response.json();
      setItems((previous) => [...previous, ...data.items]);
      setPage(data.page);
      setHasMore(data.hasMore);
    } finally { setLoading(false); }
  }

  const sidebar = <form className="filter-sidebar" onSubmit={applyFilters}>
    <div className="filter-heading"><span><SlidersHorizontal size={18} /> Filters</span><Link href="/">Clear all</Link></div>
    <div className="filter-group"><h3>Categories</h3><div className="filter-category-list">
      <Link href={`/?${paramsFor(filters, { category: undefined, page: 1 })}`} className={!filters.category ? "selected" : ""}><span>All categories</span><small>{initialData.categoryCounts.All}</small></Link>
      {CATEGORY_NAMES.map((category) => <Link key={category} href={`/?${paramsFor(filters, { category, page: 1 })}`} className={filters.category === category ? "selected" : ""}><span>{category}</span><small>{initialData.categoryCounts[category] ?? 0}</small></Link>)}
    </div></div>
    <div className="filter-group"><h3>Price range <span>(₹)</span></h3><div className="price-inputs"><label><span>Min</span><input type="number" min="0" placeholder="₹ 0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} /></label><span className="price-dash">—</span><label><span>Max</span><input type="number" min="0" placeholder="₹ Any" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} /></label></div></div>
    <div className="filter-group"><h3>Condition</h3><div className="condition-options">{["", "Like new", "Good", "Fair"].map((value) => <label key={value || "any"} className="radio-row"><input type="radio" name="condition" checked={condition === value} onChange={() => setCondition(value)} /><span>{value || "Any condition"}</span></label>)}</div></div>
    <div className="filter-group availability-group"><label className="checkbox-row"><input type="checkbox" checked={available} onChange={(event) => setAvailable(event.target.checked)} /><span>Available listings only</span></label></div>
    <button type="submit" className="apply-filter-button">Apply filters <ArrowRight size={16} /></button>
    <div className="sidebar-tip"><Sparkles size={18} /><p>Great finds don’t stay around forever. Save the ones you love.</p></div>
  </form>;

  return <main>
    {!isSearching && <div className="container home-top">
      <section className="hero-banner">
        <div className="hero-content"><span className="hero-eyebrow"><span className="hero-eyebrow-dot" /> THE SMARTER WAY TO FIND MORE</span><h1>Good finds.<br /><em>Better stories.</em></h1><p>From everyday essentials to the things you’ve been dreaming of—discover amazing deals from people around you.</p><div className="hero-actions"><a href="#listings" className="hero-primary">Explore listings <ArrowUpRight size={18} /></a><span className="hero-note"><span className="hero-note-icon"><Check size={13} strokeWidth={3} /></span> New finds every day</span></div></div>
        <div className="hero-sticker"><span>GREAT FINDS</span><strong>start here</strong><Sparkles size={16} /></div>
      </section>
      <div className="quick-searches"><span>POPULAR RIGHT NOW</span><Link href="/?q=lightweight+laptop+for+programming&category=Laptops&maxPrice=60000"><Laptop size={16} /> Laptops under ₹60,000 <ArrowUpRight size={14} /></Link><Link href="/?category=Mobiles"><Search size={15} /> Pre-loved phones <ArrowUpRight size={14} /></Link><Link href="/?category=Furniture"><Search size={15} /> Home & furniture <ArrowUpRight size={14} /></Link><div className="quick-trust"><ShieldCheck size={17} /> Simple local discovery</div></div>
    </div>}

    <section className="container listing-section" id="listings">
      <div className="section-heading"><div><div className="section-eyebrow"><span className="eyebrow-line" /> {isSearching ? "YOUR SEARCH RESULTS" : "EXPLORE THE MARKETPLACE"}</div><h2>{filters.q ? <>Results for <em>“{filters.q}”</em></> : filters.category ? <>Explore <em>{filters.category}</em></> : <>Fresh finds, <em>just for you.</em></>}</h2><p>{isSearching ? `${new Intl.NumberFormat("en-IN").format(initialData.total)} listings match your search` : "Discover something worth a second look."}</p></div><div className="heading-right"><span className="listing-count">{new Intl.NumberFormat("en-IN").format(initialData.total)} items</span><button type="button" className="mobile-filter-button" onClick={() => setShowMobileFilters(true)}><SlidersHorizontal size={16} /> Filters</button><label className="sort-control"><span>Sort by</span><select value={filters.sort || "recommended"} onChange={(event) => router.push(`/?${paramsFor(filters, { sort: event.target.value, page: 1 })}`)}><option value="recommended">Recommended</option><option value="newest">Newest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><ChevronDown size={15} /></label></div></div>
      {(filters.q || filters.category || filters.maxPrice !== undefined || filters.location) && <div className="active-filters">{filters.q && <span><Search size={13} /> {filters.q}</span>}{filters.category && <span>{filters.category}</span>}{filters.maxPrice !== undefined && <span>Up to {formatPrice(filters.maxPrice)}</span>}{filters.location && <span><MapPin size={13} />{filters.location}</span>}<Link href="/">Clear search <X size={13} /></Link></div>}
      <div className="browse-layout">
        <aside className="desktop-sidebar">{sidebar}</aside>
        <div className="browse-main">
          {items.length > 0 ? <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-state"><div className="empty-icon"><Search size={32} /></div><h3>No listings found</h3><p>Try a different keyword or loosen your filters to see more great finds.</p><Link href="/">Browse all listings <ArrowRight size={16} /></Link></div>}
          {hasMore && <div className="load-more-wrap"><p>Showing {items.length} of {initialData.total} finds</p><button type="button" onClick={loadMore} disabled={loading}>{loading ? "Finding more..." : "Show more listings"}<ArrowRight size={17} /></button></div>}
        </div>
      </div>
    </section>
    <section className="container sell-cta-strip"><div className="sell-cta-symbol"><Tag size={25} /></div><div><span>YOUR NEXT CHAPTER STARTS HERE</span><h3>Something to sell? Let it find a new home.</h3><p>List an item in minutes and connect with people nearby.</p></div><Link href="/sell">Post a listing <ArrowUpRight size={18} /></Link></section>
    {showMobileFilters && <div className="filter-overlay" onClick={() => setShowMobileFilters(false)}><div className="filter-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-title">Filters <button onClick={() => setShowMobileFilters(false)} aria-label="Close filters"><X size={22} /></button></div>{sidebar}</div></div>}
  </main>;
}
