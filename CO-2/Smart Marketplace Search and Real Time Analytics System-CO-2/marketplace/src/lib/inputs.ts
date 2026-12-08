import type { SearchFilters } from "@/lib/catalogue-service";

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function parseSearchFilters(params: Record<string, string | string[] | undefined>): SearchFilters {
  const numeric = (value: string | undefined) => {
    if (value === undefined || value.trim() === "") return undefined;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : undefined;
  };
  return {
    q: one(params.q)?.trim().slice(0, 150),
    category: one(params.category)?.trim().slice(0, 80),
    minPrice: numeric(one(params.minPrice)),
    maxPrice: numeric(one(params.maxPrice)),
    condition: one(params.condition)?.trim().slice(0, 32),
    location: one(params.location)?.trim().slice(0, 100),
    sort: one(params.sort),
    page: numeric(one(params.page)) || 1,
    available: one(params.available) !== "false",
  };
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') { cell += '"'; index++; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell.trim()); cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[index + 1] === "\n") index++;
      row.push(cell.trim()); cell = "";
      if (row.some(Boolean)) rows.push(row);
      row = [];
    } else cell += char;
  }
  if (quoted) throw new Error("CSV has an unclosed quoted value");
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function formatPrice(price: number) {
  return `₹${new Intl.NumberFormat("en-IN").format(price)}`;
}
