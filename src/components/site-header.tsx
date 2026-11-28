"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Bike, CarFront, ChevronDown, Grid2X2, Heart, Headphones, Laptop, LayoutDashboard, MapPin, Menu, Plus, Search, Smartphone, Sofa, Sparkles, X } from "lucide-react";
import { getFavoriteIds, recordEvent } from "@/lib/client-state";

const categories = [
  { label: "All categories", value: "", icon: Grid2X2 },
  { label: "Laptops", value: "Laptops", icon: Laptop },
  { label: "Mobiles", value: "Mobiles", icon: Smartphone },
  { label: "Electronics", value: "Electronics", icon: Headphones },
  { label: "Bikes", value: "Bikes", icon: Bike },
  { label: "Vehicles", value: "Vehicles", icon: CarFront },
];
const locations = ["All India", "Bengaluru", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad"];

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`brand ${light ? "brand-light" : ""}`} aria-label="Smart Marketplace Search and Real Time Analytics System home">
      <span className="brand-icon"><Sparkles size={22} strokeWidth={2.5} /></span>
      <span className="brand-text">
        Smart Marketplace Search<br />
        and Real Time Analytics System
      </span>
    </Link>
  );
}

export default function SiteHeader({ query = "", activeCategory = "", initialLocation = "" }: { query?: string; activeCategory?: string; initialLocation?: string }) {
  const router = useRouter();
  const [search, setSearch] = useState(query);
  const [location, setLocation] = useState(initialLocation || "All India");
  const [locationOpen, setLocationOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [favoriteCount, setFavoriteCount] = useState(0);

  useEffect(() => { setSearch(query); }, [query]);
  useEffect(() => { setLocation(initialLocation || "All India"); }, [initialLocation]);
  useEffect(() => {
    const update = () => setFavoriteCount(getFavoriteIds().length);
    update();
    window.addEventListener("smartweb:favorites-changed", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("smartweb:favorites-changed", update); window.removeEventListener("storage", update); };
  }, []);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    if (location !== "All India") params.set("location", location);
    recordEvent("search", { query: search.trim() });
    router.push(params.toString() ? `/?${params}` : "/");
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="header-topline">
        <div className="container top-inner">
          <span><span className="top-dot" /> Find more. Spend less. Live better.</span>
          <span className="top-right">A fresh way to buy and sell locally <ArrowUpRight size={13} /></span>
        </div>
      </div>
      <div className="container header-main">
        <Brand />
        <form className="header-search" onSubmit={submitSearch} role="search">
          <div className="location-wrap">
            <button type="button" className="location-button" onClick={() => setLocationOpen(!locationOpen)} aria-expanded={locationOpen}>
              <MapPin size={18} strokeWidth={2.2} /><span>{location}</span><ChevronDown size={15} className={locationOpen ? "rotated" : ""} />
            </button>
            {locationOpen && (
              <div className="location-menu">
                <p>Choose a location</p>
                {locations.map((place) => (
                  <button
                    key={place}
                    type="button"
                    className={location === place ? "selected" : ""}
                    onClick={() => {
                      setLocation(place);
                      setLocationOpen(false);
                    }}
                  >
                    <MapPin size={14} />
                    {place}
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="search-divider" />
          <Search className="search-leading" size={19} strokeWidth={2} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for laptops, phones, furniture..."
            aria-label="Search listings"
          />
          <button type="submit" className="search-submit">
            <Search size={18} />
            <span>Search</span>
          </button>
        </form>
        <nav className="header-actions" aria-label="Main navigation">
          <Link href="/favorites" className="header-action">
            <span className="action-icon">
              <Heart size={20} strokeWidth={2} />
              {favoriteCount > 0 && <b className="favorite-count">{favoriteCount}</b>}
            </span>
            <span>Saved</span>
          </Link>
          <Link href="/lab" className="header-action lab-nav">
            <LayoutDashboard size={20} strokeWidth={2} />
            <span>Catalogue lab</span>
          </Link>
          <Link href="/sell" className="sell-button">
            <Plus size={19} strokeWidth={2.5} />
            <span>Sell an item</span>
          </Link>
        </nav>
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {menuOpen && (
        <div className="mobile-menu container">
          <Link href="/favorites" onClick={() => setMenuOpen(false)}>
            <Heart size={18} /> Saved listings
          </Link>
          <Link href="/lab" onClick={() => setMenuOpen(false)}>
            <LayoutDashboard size={18} /> Catalogue lab
          </Link>
          <Link href="/sell" onClick={() => setMenuOpen(false)}>
            <Plus size={18} /> Sell an item
          </Link>
        </div>
      )}
      <div className="category-strip">
        <nav className="container category-inner" aria-label="Browse categories">
          {categories.map(({ label, value, icon: Icon }) => (
            <Link
              key={label}
              href={value ? `/?category=${encodeURIComponent(value)}` : "/"}
              className={`category-link ${activeCategory === value ? "active" : ""}`}
            >
              <Icon size={17} strokeWidth={2} />
              <span>{label}</span>
            </Link>
          ))}
          <Link href="/lab" className="category-extra">
            How we search <ArrowUpRight size={15} />
          </Link>
        </nav>
      </div>
    </header>
  );
}