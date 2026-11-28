import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import Marketplace from "@/components/marketplace";
import { getMarketplaceProducts } from "@/lib/catalogue-service";
import { parseSearchFilters } from "@/lib/inputs";

export const dynamic = "force-dynamic";

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function HomePage({ searchParams }: PageProps) {
  const filters = parseSearchFilters(await searchParams);
  const data = await getMarketplaceProducts(filters);
  return <><SiteHeader query={filters.q} activeCategory={filters.category} initialLocation={filters.location} /><Marketplace initialData={data} filters={filters} /><SiteFooter /></>;
}
