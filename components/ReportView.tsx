import Link from 'next/link';
import type { Consent, Report } from '@/lib/schema';
import { BYOK_HINT } from '@/lib/byok';
import { ReportTabs } from './ReportTabs';
import { ConsentForm } from './ConsentForm';
import { DeleteData } from './DeleteData';

const SOURCE_LABEL: Record<Report['source'], string> = {
  byok: 'Live AI, your own key',
  shared: "Live AI, author's shared key",
  sample: 'Sample report',
  mock: 'Test model',
};

export function ReportView({ report, consent, deleted, mode }: { report: Report | null; consent: Consent | null; deleted: boolean; mode: 'site' | 'embed' }) {
  const startHref = mode === 'embed' ? '/embed' : '/assess';
  return (
    <div className="space-y-5">
      {deleted && (
        <p role="status" className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand">
          Your report and consent record have been deleted.
        </p>
      )}

      {!report ? (
        <div className="card text-center">
          <h1 className="text-xl font-semibold">No report yet</h1>
          <p className="mt-2 text-sm text-ink/70">Take or upload a tongue photo to get your educational report.</p>
          <Link href={startHref} className="btn mt-4">Start an assessment</Link>
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-2xl font-bold">Your tongue wellness report</h1>
            <p className="mt-1 text-xs text-ink/60">
              <span className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand">{SOURCE_LABEL[report.source]}{report.model && report.source === 'byok' ? ` · ${report.model}` : ''}</span>{' '}
              Generated {new Date(report.generatedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC.
              Educational, not a diagnosis.
            </p>
            {report.source === 'sample' && (
              <p className="mt-3 rounded-xl border border-accent/60 bg-[#fdf6f4] px-4 py-3 text-sm">
                Live AI is not available on this deployment, so this is a pre-written example of what a report looks like, not an analysis of your photo.{' '}
                <span className="font-medium">{BYOK_HINT}</span>
              </p>
            )}
          </div>

          <section data-testid="summary" className="card">
            <h2 className="font-semibold">Overall observations</h2>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              {([['Color', report.summary.color], ['Coating', report.summary.coating], ['Shape', report.summary.shape], ['Moisture', report.summary.moisture]] as const).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-paper p-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">{k}</dt>
                  <dd className="mt-0.5">{v}</dd>
                </div>
              ))}
              <div className="rounded-xl bg-paper p-3 sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink/50">Notable features</dt>
                <dd className="mt-0.5">{report.summary.features.length ? report.summary.features.join(' · ') : 'None noted'}</dd>
              </div>
            </dl>
          </section>

          <ReportTabs report={report} />

          {consent ? (
            <section data-testid="consent-confirmation" className="card space-y-2 text-sm">
              <h2 className="text-lg font-semibold">Your choices are recorded</h2>
              <p>Email: <strong>{consent.email}</strong></p>
              <p>Email me my report: <strong data-testid="consent-report">{consent.sendReport ? 'Yes' : 'No'}</strong></p>
              <p>News and offers: <strong data-testid="consent-marketing">{consent.marketing ? 'Yes' : 'No'}</strong></p>
              <p className="text-xs text-ink/50">Recorded {new Date(consent.consentedAt).toISOString().replace('T', ' ').slice(0, 16)} UTC, each choice separately.</p>
            </section>
          ) : (
            <ConsentForm />
          )}
        </>
      )}

      {(report || consent) && (
        <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-ink/70">Your report and choices live only in this browser for up to 7 days.</p>
          <DeleteData from={mode} />
        </div>
      )}
      {report && (
        <Link href={startHref} className="block text-center text-sm text-brand underline">Start a new check</Link>
      )}
    </div>
  );
}
