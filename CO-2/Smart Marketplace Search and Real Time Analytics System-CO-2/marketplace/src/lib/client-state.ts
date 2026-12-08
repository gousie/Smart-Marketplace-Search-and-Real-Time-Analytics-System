export const FAVORITES_KEY = "smartweb:favorites";
const VISITOR_KEY = "smartweb:visitor";

export function getFavoriteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch { return []; }
}

export function toggleFavorite(id: string): boolean {
  const favorites = getFavoriteIds();
  const saved = !favorites.includes(id);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(saved ? [...favorites, id] : favorites.filter((item) => item !== id)));
  window.dispatchEvent(new Event("smartweb:favorites-changed"));
  return saved;
}

export function getVisitorId() {
  if (typeof window === "undefined") return "anonymous";
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export function recordEvent(type: "search" | "view" | "contact", extras: { query?: string; productId?: string } = {}) {
  if (typeof window === "undefined") return;
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type, anonymousId: getVisitorId(), ...extras }),
    keepalive: true,
  }).catch(() => undefined);
}
