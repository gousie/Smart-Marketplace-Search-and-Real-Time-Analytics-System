import { notFound } from "next/navigation";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import ListingDetail from "@/components/listing-detail";
import { getMarketplaceProducts, getProduct } from "@/lib/catalogue-service";

export const dynamic = "force-dynamic";

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const related = await getMarketplaceProducts({ category: product.category }, 5);
  return <><SiteHeader /><ListingDetail product={product} related={related.items.filter((item) => item.id !== product.id).slice(0, 4)} /><SiteFooter /></>;
}
