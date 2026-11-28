import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import LabDashboard from "@/components/lab-dashboard";
import { executeBaseline, getLabOverview } from "@/lib/catalogue-service";

export const dynamic = "force-dynamic";

export default async function LabPage() {
  const before = await getLabOverview();
  const initialRun = await executeBaseline(20, 8, 60000);
  if (!before.runs.some((run) => run.datasetSize === 200 && run.blockSize === 8)) await executeBaseline(200, 8, 60000);
  if (!before.runs.some((run) => run.datasetSize === 1000 && run.blockSize === 8)) await executeBaseline(1000, 8, 60000);
  const overview = await getLabOverview();
  return <><SiteHeader /><LabDashboard overview={overview} initialRun={initialRun} springAvailable={Boolean(process.env.SMARTWEB_SPRING_URL)} /><SiteFooter /></>;
}
