import { ReportView } from '@/components/ReportView';
import { readConsent, readReport } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function EmbedReportPage({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const [report, consent, sp] = await Promise.all([readReport(), readConsent(), searchParams]);
  return <ReportView report={report} consent={consent} deleted={sp.deleted === '1'} mode="embed" />;
}
