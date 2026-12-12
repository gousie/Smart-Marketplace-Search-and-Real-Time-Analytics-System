"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import ProductCard from "@/components/product-card";
import type { ProductView } from "@/lib/catalogue-service";
import { getFavoriteIds } from "@/lib/client-state";

export default function FavoritesView() {
  const [items, setItems] = useState<ProductView[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function sync() {
      const ids = getFavoriteIds();
      if (!ids.length) { setItems([]); setLoading(false); return; }
      try {
        const response = await fetch(`/api/products?ids=${encodeURIComponent(ids.join(","))}`);
        const data = await response.json();
        setItems((data.items as ProductView[]).sort((a, b) => ids.indexOf(b.id) - ids.indexOf(a.id)));
      } catch { setItems([]); }
      finally { setLoading(false); }
    }
    sync();
    window.addEventListener("smartweb:favorites-changed", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("smartweb:favorites-changed", sync); window.removeEventListener("storage", sync); };
  }, []);
  return <main className="favorites-page container"><div className="section-eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL SHORTLIST</div><div className="favorites-heading"><div><h1>Saved <em>finds.</em></h1><p>All the things you loved, in one lovely place.</p></div><span className="favorites-count"><Heart size={16} /> {items.length} saved</span></div>{loading ? <div className="favorites-loading">Loading your finds...</div> : items.length ? <><div className="favorites-grid">{items.map((product) => <ProductCard key={product.id} product={product} />)}</div><div className="favorites-bottom"><Sparkles size={18} /> Still exploring? There’s plenty more to discover. <Link href="/">Browse listings <ArrowRight size={16} /></Link></div></> : <div className="favorites-empty"><div className="favorites-empty-icon"><Heart size={39} /></div><h2>Your saved list is waiting.</h2><p>Tap the heart on any listing to keep your favorite finds close by.</p><Link href="/">Explore listings <ArrowRight size={17} /></Link></div>}</main>;
}
