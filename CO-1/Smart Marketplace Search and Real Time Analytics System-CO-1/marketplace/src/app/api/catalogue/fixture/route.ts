import { fixtureCsv } from "@/lib/catalogue-data";

export async function GET() {
  return new Response(fixtureCsv(), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="smartweb-20-listing-fixture.csv"',
      "Cache-Control": "no-store",
    },
  });
}
