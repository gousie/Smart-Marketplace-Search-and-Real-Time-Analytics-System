"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, MapPin } from "lucide-react";
import type { ProductView } from "@/lib/catalogue-service";
import { getFavoriteIds, toggleFavorite } from "@/lib/client-state";
import { formatPrice } from "@/lib/inputs";

export function FavoriteButton({ id, className = "" }: { id: string; className?: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const sync = () => setSaved(getFavoriteIds().includes(id));
    sync();
    window.addEventListener("smartweb:favorites-changed", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("smartweb:favorites-changed", sync); window.removeEventListener("storage", sync); };
  }, [id]);
  return <button type="button" className={`favorite-button ${saved ? "is-saved" : ""} ${className}`} aria-label={saved ? "Remove from saved listings" : "Save listing"} title={saved ? "Remove from saved listings" : "Save listing"} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setSaved(toggleFavorite(id)); }}><Heart size={20} strokeWidth={2} fill={saved ? "currentColor" : "none"} /></button>;
}

export default function ProductCard({ product }: { product: ProductView }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <Link href={`/listing/${encodeURIComponent(product.id)}`} className="product-image-link" aria-label={`View ${product.title}`}><img src={product.imageUrl} alt={product.title} loading="lazy" /></Link>
        {product.featured && <span className="featured-badge">FEATURED</span>}
        {product.stock === 0 && <span className="sold-badge">SOLD OUT</span>}
        <FavoriteButton id={product.id} />
      </div>
      <div className="product-info">
        <div className="product-price-row"><strong>{formatPrice(product.price)}</strong><span>{product.condition}</span></div>
        <Link href={`/listing/${encodeURIComponent(product.id)}`} className="product-title">{product.title}</Link>
        <p className="product-description">{product.description}</p>
        <div className="product-meta"><span><MapPin size={13} />{product.location}</span><span>{product.id.startsWith("USR-") ? "New listing" : "Recently listed"}</span></div>
      </div>
    </article>
  );
}
