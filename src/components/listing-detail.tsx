"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Heart, Mail, MapPin, MessageCircle, PackageCheck, Share2, ShieldCheck, Sparkles, X } from "lucide-react";
import ProductCard, { FavoriteButton } from "@/components/product-card";
import type { ProductView } from "@/lib/catalogue-service";
import { formatPrice } from "@/lib/inputs";
import { recordEvent } from "@/lib/client-state";

export default function ListingDetail({ product, related }: { product: ProductView; related: ProductView[] }) {
  const [contactOpen, setContactOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(`Hi, is the ${product.title} still available?`);

  useEffect(() => { recordEvent("view", { productId: product.id }); }, [product.id]);

  async function sendInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSending(true); setError("");
    try {
      const response = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId: product.id, name, email, message }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to send your message.");
      recordEvent("contact", { productId: product.id });
      setSent(true);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to send your message."); }
    finally { setSending(false); }
  }

  async function share() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2200); }
    catch { setCopied(false); }
  }

  return <main className="detail-page container">
    <nav className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={14} /><Link href={`/?category=${encodeURIComponent(product.category)}`}>{product.category}</Link><ChevronRight size={14} /><span>{product.title}</span></nav>
    <div className="detail-layout">
      <div className="detail-left"><div className="detail-image"><img src={product.imageUrl} alt={product.title} />{product.featured && <span className="featured-badge">FEATURED</span>}</div>
        <div className="detail-description-card"><div className="detail-section-label"><span className="eyebrow-line" /> ABOUT THIS ITEM</div><h2>Details & description</h2><p>{product.description}</p><div className="detail-facts"><div><span>Category</span><strong>{product.category}</strong></div><div><span>Condition</span><strong>{product.condition}</strong></div><div><span>Availability</span><strong>{product.stock > 0 ? `${product.stock} available` : "Sold out"}</strong></div><div><span>Listing ID</span><strong>{product.id}</strong></div></div></div>
      </div>
      <div className="detail-right"><div className="detail-price-card"><div className="detail-price-top"><span>{product.stock > 0 ? "AVAILABLE NOW" : "CURRENTLY UNAVAILABLE"}</span><div className="detail-tools"><FavoriteButton id={product.id} /><button type="button" onClick={share} title="Copy listing link" aria-label="Copy listing link"><Share2 size={19} /></button></div></div><strong className="detail-price">{formatPrice(product.price)}</strong><h1>{product.title}</h1><div className="detail-location"><MapPin size={16} />{product.location}<span>·</span>Recently listed</div><div className="detail-rule" /><button type="button" className="message-button" disabled={product.stock === 0} onClick={() => { setContactOpen(true); setSent(false); }}><MessageCircle size={19} /> Message seller <ArrowRight size={18} /></button><button type="button" className="share-inline" onClick={share}>{copied ? <Check size={16} /> : <Share2 size={16} />}{copied ? "Link copied!" : "Share this listing"}</button></div>
        <div className="seller-card"><span className="seller-overline">MEET THE SELLER</span><div className="seller-profile"><div className="seller-avatar">{product.seller.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase()}</div><div><strong>{product.seller}</strong><span>SmartWeb seller</span></div><span className="seller-check"><Check size={15} /></span></div><div className="seller-location"><MapPin size={15} /> Based in {product.location}</div></div>
        <div className="safe-card"><div className="safe-icon"><ShieldCheck size={20} /></div><div><strong>Meet smart, trade safely</strong><p>Meet in a public place, inspect the item and only pay when you’re happy with it.</p></div></div>
      </div>
    </div>
    {related.length > 0 && <section className="related-section"><div className="related-heading"><div><div className="section-eyebrow"><span className="eyebrow-line" /> YOU MIGHT ALSO LIKE</div><h2>More to <em>explore.</em></h2></div><Link href={`/?category=${encodeURIComponent(product.category)}`}>View all {product.category.toLowerCase()} <ArrowRight size={17} /></Link></div><div className="related-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
    <div className="detail-back"><Link href="/"><ArrowLeft size={16} /> Back to all listings</Link></div>
    {contactOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setContactOpen(false); }}><div className="contact-modal" role="dialog" aria-modal="true" aria-label="Message seller"><button type="button" className="modal-close" onClick={() => setContactOpen(false)} aria-label="Close"><X size={21} /></button>{sent ? <div className="message-success"><div><Check size={30} /></div><h2>Message sent!</h2><p>Your message about <strong>{product.title}</strong> has been saved. The seller can follow up using your email.</p><button type="button" onClick={() => setContactOpen(false)}>Back to listing <ArrowRight size={16} /></button></div> : <><div className="modal-eyebrow"><Mail size={16} /> CONNECT WITH THE SELLER</div><h2>Start a conversation</h2><p>Ask {product.seller} a question about this item.</p><div className="modal-product"><img src={product.imageUrl} alt="" /><div><strong>{product.title}</strong><span>{formatPrice(product.price)}</span></div></div><form onSubmit={sendInquiry}><div className="modal-field-row"><label>Your name<input required minLength={2} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" /></label><label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label></div><label>Your message<textarea required minLength={10} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} /></label>{error && <div className="form-error">{error}</div>}<button type="submit" disabled={sending}>{sending ? "Sending..." : "Send message"}<ArrowRight size={17} /></button></form><div className="modal-footnote"><PackageCheck size={15} /> No payment is handled on SmartWeb.</div></>}</div></div>}
  </main>;
}
