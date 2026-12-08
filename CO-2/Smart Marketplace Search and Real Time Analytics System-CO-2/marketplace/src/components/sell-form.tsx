"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Camera, Check, ChevronRight, ImagePlus, Info, MapPin, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { CATEGORY_IMAGES, CATEGORY_NAMES } from "@/lib/catalogue-data";
import { formatPrice } from "@/lib/inputs";

const locations = ["Bengaluru", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad"];

export default function SellForm() {
  const router = useRouter();
  const [form, setForm] = useState({ title: "", category: "Laptops", price: "", condition: "Good", description: "", location: "Bengaluru", seller: "", stock: "1", imageUrl: "" });
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [photoName, setPhotoName] = useState("");
  const setField = (key: keyof typeof form, value: string) => setForm((previous) => ({ ...previous, [key]: value }));

  function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 10_000_000) { setError("Choose an image smaller than 10 MB."); return; }
    setError("");
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
      canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      setField("imageUrl", canvas.toDataURL("image/jpeg", 0.78));
      setPhotoName(file.name);
      URL.revokeObjectURL(objectUrl);
    };
    image.onerror = () => { setError("Could not read that image. Try another file."); URL.revokeObjectURL(objectUrl); };
    image.src = objectUrl;
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPublishing(true); setError("");
    try {
      const response = await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not publish this listing.");
      router.push(`/listing/${data.product.id}`);
      router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not publish this listing."); setPublishing(false); }
  }

  return <main className="sell-page container">
    <div className="sell-breadcrumb"><Link href="/"><ArrowLeft size={16} /> Back to marketplace</Link><span>/</span><span>Post a listing</span></div>
    <div className="sell-heading"><div className="section-eyebrow"><span className="eyebrow-line" /> SELL ON SMARTWEB</div><h1>Give it a <em>new story.</em></h1><p>Great photos and a few honest details are all you need to get started.</p></div>
    <div className="sell-layout"><form className="sell-form-card" onSubmit={publish}>
      <div className="sell-form-section"><div className="sell-step"><span>01</span><div><h2>Tell us about your item</h2><p>Help buyers know exactly what they’re looking at.</p></div></div>
        <label className="form-label">Listing title <span>*</span><input required minLength={5} maxLength={240} value={form.title} onChange={(event) => setField("title", event.target.value)} placeholder="e.g. Dell Inspiron 14 laptop, excellent condition" /><small>Be specific. Good titles get noticed.</small></label>
        <div className="form-two-col"><label className="form-label">Category <span>*</span><select value={form.category} onChange={(event) => setField("category", event.target.value)}>{CATEGORY_NAMES.map((category) => <option key={category}>{category}</option>)}</select></label><label className="form-label">Condition <span>*</span><select value={form.condition} onChange={(event) => setField("condition", event.target.value)}><option>Like new</option><option>Good</option><option>Fair</option></select></label></div>
        <label className="form-label">Description <span>*</span><textarea required minLength={20} maxLength={5000} rows={5} value={form.description} onChange={(event) => setField("description", event.target.value)} placeholder="What makes this item special? Mention its features, age, and any wear." /><small>{form.description.length} / 5,000 characters</small></label>
      </div>
      <div className="sell-form-section"><div className="sell-step"><span>02</span><div><h2>Add a photo</h2><p>Show the real item in its best light.</p></div></div><label className={`photo-upload ${photoName ? "has-photo" : ""}`}><input type="file" accept="image/*" onChange={handlePhoto} /><span className="upload-icon"><ImagePlus size={25} /></span><strong>{photoName || "Click to upload a photo"}</strong><span>{photoName ? "Click to choose a different image" : "PNG or JPG, up to 10 MB"}</span></label><div className="photo-or">OR USE AN IMAGE LINK</div><input className="standalone-input" type="url" value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl} onChange={(event) => { setField("imageUrl", event.target.value); setPhotoName(""); }} placeholder="https://example.com/your-photo.jpg" /><p className="form-hint"><Info size={14} /> No photo? We’ll use a category image for now.</p></div>
      <div className="sell-form-section"><div className="sell-step"><span>03</span><div><h2>Set your price & location</h2><p>Make it easy for local buyers to find you.</p></div></div><div className="form-two-col"><label className="form-label">Price (₹) <span>*</span><input required type="number" min="1" max="100000000" value={form.price} onChange={(event) => setField("price", event.target.value)} placeholder="e.g. 25000" /></label><label className="form-label">Quantity <span>*</span><input required type="number" min="0" max="10000" value={form.stock} onChange={(event) => setField("stock", event.target.value)} /></label></div><div className="form-two-col"><label className="form-label">Your city <span>*</span><select value={form.location} onChange={(event) => setField("location", event.target.value)}>{locations.map((place) => <option key={place}>{place}</option>)}</select></label><label className="form-label">Your name <span>*</span><input required maxLength={120} value={form.seller} onChange={(event) => setField("seller", event.target.value)} placeholder="e.g. Aarav M." /></label></div></div>
      {error && <div className="form-error">{error}</div>}<div className="sell-submit-row"><div><ShieldCheck size={18} /><span>Your listing will be visible on SmartWeb immediately.</span></div><button type="submit" disabled={publishing}>{publishing ? "Publishing..." : "Publish listing"}<ArrowRight size={18} /></button></div>
    </form>
    <aside className="sell-preview-col"><div className="preview-card"><div className="preview-head"><span><Sparkles size={16} /> LIVE PREVIEW</span><span>How buyers will see it</span></div><div className="preview-image"><img src={form.imageUrl || CATEGORY_IMAGES[form.category]} alt="Listing preview" /></div><div className="preview-info"><strong>{form.price ? formatPrice(Number(form.price)) : "₹ Your price"}</strong><h3>{form.title || "Your listing title goes here"}</h3><span><MapPin size={14} />{form.location}</span></div></div><div className="sell-tips"><div><Camera size={19} /></div><h3>A little tip</h3><p>Listings with clear photos and honest descriptions make the best first impression.</p><ul><li><Check size={15} /> Use natural lighting</li><li><Check size={15} /> Mention any wear or marks</li><li><Check size={15} /> Price it fairly</li></ul></div></aside></div>
  </main>;
}
