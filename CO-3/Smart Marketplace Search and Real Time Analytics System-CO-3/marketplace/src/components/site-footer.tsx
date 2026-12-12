import Link from "next/link";
import { ArrowUpRight, Heart, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/site-header";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-about">
          <Brand light />
          <p>Good things deserve a second story. Discover local finds, connect with sellers and make more of what already exists.</p>
          <div className="footer-trust">
            <ShieldCheck size={16} /> Built for thoughtful local finds
          </div>
        </div>
        <div className="footer-column">
          <h4>Explore</h4>
          <Link href="/">All listings</Link>
          <Link href="/?category=Laptops">Laptops</Link>
          <Link href="/?category=Mobiles">Mobiles</Link>
          <Link href="/?category=Furniture">Furniture</Link>
        </div>
        <div className="footer-column">
          <h4>Smart Marketplace Search and Real Time Analytics System</h4>
          <Link href="/sell">Sell an item</Link>
          <Link href="/favorites">Saved listings</Link>
          <Link href="/lab">Catalogue lab</Link>
          <Link href="/?category=Electronics">Electronics</Link>
        </div>
        <div className="footer-cta">
          <span className="footer-cta-icon"><Heart size={20} /></span>
          <h4>One great find can change everything.</h4>
          <Link href="/">Find yours <ArrowUpRight size={16} /></Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Smart Marketplace Search and Real Time Analytics System. Made for better finds.</span>
        <span>Buy thoughtfully. Sell simply.</span>
      </div>
    </footer>
  );
}