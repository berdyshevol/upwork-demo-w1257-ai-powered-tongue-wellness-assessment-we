'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Checkbox } from './ui/checkbox';
import branding from '@/data/branding.json';
import perspectives from '@/data/perspectives.json';

export function Disclaimer({ onStart }: { onStart?: () => void }) {
  const [ack, setAck] = useState(false);
  const router = useRouter();
  return (
    <section className="space-y-5">
      <div>
        <p className="text-sm font-medium uppercase tracking-wide text-brand">{branding.name}</p>
        <h1 className="mt-1 text-3xl font-bold leading-tight">{branding.toolName}</h1>
        <p className="mt-2 text-ink/75">{branding.tagline}</p>
      </div>
      <ul className="grid gap-2 sm:grid-cols-3">
        {perspectives.map((p) => (
          <li key={p.id} className="rounded-xl bg-brand-50 p-3 text-sm">
            <span className="font-semibold text-brand">{p.label}</span>
          </li>
        ))}
      </ul>
      <div className="card border-accent/60 bg-[#fdf6f4]">
        <h2 className="font-semibold">Before you start</h2>
        <p className="mt-1 text-sm text-ink/80">
          This check is <strong>educational, not a diagnosis</strong>. It describes what an AI model sees in a photo and how three
          traditions talk about it. It cannot detect disease and does not replace an exam by your dentist or doctor. If you have
          pain, sores that last more than two weeks, or other concerns, please book a visit.
        </p>
        <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm">
          <Checkbox checked={ack} onCheckedChange={(v) => setAck(v === true)} aria-label="I understand this is educational information, not a medical diagnosis" />
          <span>I understand this is educational information, not a medical diagnosis.</span>
        </label>
      </div>
      <button className="btn w-full sm:w-auto" disabled={!ack} onClick={() => (onStart ? onStart() : router.push('/assess'))}>
        I understand, start
      </button>
      <p className="text-xs text-ink/60">Your photo is analyzed and then discarded. It is never stored.</p>
    </section>
  );
}
