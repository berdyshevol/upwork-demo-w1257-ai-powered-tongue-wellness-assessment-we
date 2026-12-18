const FLOW = [
  { who: 'Your phone', what: 'You take or upload the photo. It is shrunk and checked right here on your device. Nothing is uploaded yet.' },
  { who: 'AI model', what: 'The photo goes to a vision AI model just long enough to be described. With your own key it goes straight from your phone to that AI company; without one, only colour measurements are sent, never the image.' },
  { who: 'Our server', what: 'Receives the written report only (text, no photo), checks it matches the report format, and hands it back to your browser.' },
  { who: 'Your browser', what: 'Keeps the report and your email choices in a private cookie for up to 7 days. "Delete my data" removes them instantly.' },
];

const RETENTION = [
  { item: 'Tongue photo', where: 'Your phone\'s memory, then the AI model for one request', kept: 'Not retained. Never written to disk, a database or file storage.' },
  { item: 'Report', where: 'A private cookie in your browser', kept: 'Up to 7 days, or until you tap "Delete my data".' },
  { item: 'Email & consent', where: 'A private cookie in your browser', kept: 'Up to 7 days, or until you tap "Delete my data". Each choice recorded separately.' },
  { item: 'Your own API key (optional)', where: 'This browser\'s local storage', kept: 'Until you press Clear in Settings. Never sent to our server.' },
];

export default function HowItWorks() {
  return (
    <article className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">How your photo is handled</h1>
        <p className="mt-2 text-ink/75">
          <strong>Your photo is never stored.</strong> It is used once to write your report and then thrown away. Here is the whole
          journey in four steps.
        </p>
      </div>

      <ol data-testid="data-flow" className="space-y-2">
        {FLOW.map((s, i) => (
          <li key={s.who} className="relative">
            <div className="card flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
              <div>
                <h2 className="font-semibold">{s.who}</h2>
                <p className="text-sm text-ink/75">{s.what}</p>
              </div>
            </div>
            {i < FLOW.length - 1 && <div aria-hidden className="mx-auto h-4 w-0.5 bg-brand/40" />}
          </li>
        ))}
      </ol>

      <section className="card overflow-x-auto">
        <h2 className="mb-3 font-semibold">What is kept, where, and for how long</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-ink/50">
            <tr><th className="py-2 pr-3">Information</th><th className="py-2 pr-3">Where it goes</th><th className="py-2">How long</th></tr>
          </thead>
          <tbody>
            {RETENTION.map((r) => (
              <tr key={r.item} className="border-t border-ink/10 align-top">
                <td className="py-2 pr-3 font-medium">{r.item}</td>
                <td className="py-2 pr-3">{r.where}</td>
                <td className="py-2">{r.kept}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-xs text-ink/60">This demo sends no emails and keeps no list of leads. The practice sees nothing unless that is added in production.</p>
      </section>

      <section className="card space-y-2 text-sm">
        <h2 className="text-lg font-semibold">The production path to HIPAA readiness</h2>
        <p>This demo is built privacy-first, but it is not yet a HIPAA-covered system. For a live practice deployment we would:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Use one AI provider under a signed <strong>Business Associate Agreement (BAA)</strong> with zero data retention, and route the photo through our server to that provider only.</li>
          <li>Host on a BAA-eligible plan (for example Vercel Enterprise, AWS or Google Cloud with a BAA) with access logging.</li>
          <li>Store consent records and report emails in an encrypted, BAA-covered database with audit logs, instead of browser cookies.</li>
          <li>Send report emails through a BAA-covered email service, with a separate, unticked opt-in for marketing.</li>
          <li>Keep the photo in memory only, as now: nothing written to disk, logs or backups.</li>
        </ul>
      </section>
    </article>
  );
}
