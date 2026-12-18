'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import tips from '@/data/captureTips.json';
import { BYOK_HINT, loadByok, type Byok } from '@/lib/byok';
import { checkFile, prepare } from '@/lib/image';

type Phase = 'capture' | 'preview' | 'analyzing';
const POLL_LIMIT_MS = 3 * 60 * 1000;

export function AssessFlow({ mode = 'site' }: { mode?: 'site' | 'embed' }) {
  const router = useRouter();
  const [byok, setByok] = useState<Byok | null>(null);
  const [phase, setPhase] = useState<Phase>('capture');
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string>('');
  const [elapsed, setElapsed] = useState(0);
  const cancelled = useRef(false);

  useEffect(() => setByok(loadByok()), []);
  useEffect(() => () => { cancelled.current = true; }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  const reportPath = mode === 'embed' ? '/embed/report' : '/report';

  function pick(f: File | undefined) {
    setError(null);
    if (!f) return;
    const problem = checkFile(f);
    if (problem) {
      setError(problem);
      return;
    }
    setFile(f);
    setUrl(URL.createObjectURL(f));
    setPhase('preview');
  }

  function retake() {
    setFile(null);
    setUrl(null);
    setError(null);
    setPhase('capture');
  }

  async function analyze() {
    if (!file) return;
    setError(null);
    setPhase('analyzing');
    const started = Date.now();
    const tick = setInterval(() => setElapsed(Math.round((Date.now() - started) / 1000)), 1000);
    try {
      setProgress('Preparing your photo on this device…');
      const { jpegBase64, features } = await prepare(file);

      if (byok) {
        setProgress(byok.provider === 'mock' ? 'Analyzing (test model)…' : `Analyzing with your ${byok.provider} key (${byok.model})…`);
        const { analyzeWithByok } = await import('@/lib/llm');
        const report = await analyzeWithByok(byok, jpegBase64);
        const res = await fetch('/api/report', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ report, source: byok.provider === 'mock' ? 'mock' : 'byok', model: byok.model }),
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Could not save the report.');
      } else {
        setProgress('Sending colour measurements (not the photo)…');
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ features }),
        });
        let job = (await res.json()) as { status: string; id?: number; error?: string };
        if (job.status === 'running') {
          setProgress("Answering on the author's shared key, this takes a while. Add your own key in Settings for instant replies.");
          while (job.status === 'running') {
            if (cancelled.current) return;
            if (Date.now() - started > POLL_LIMIT_MS)
              throw new Error('The shared AI is taking longer than 3 minutes. Please try again later, or add your own key in Settings.');
            await new Promise((r) => setTimeout(r, 2000));
            job = await (await fetch(`/api/analyze?id=${job.id}`)).json();
          }
        }
        if (job.status !== 'done') throw new Error(job.error || 'Analysis failed. Please try again.');
      }
      router.push(reportPath);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed. Please try again.');
      setPhase('preview');
    } finally {
      clearInterval(tick);
    }
  }

  return (
    <section className="space-y-5">
      <div className="card">
        <h2 className="text-lg font-semibold">Capture tips</h2>
        <ul className="mt-3 space-y-2">
          {tips.map((t) => (
            <li key={t.id} className="text-sm">
              <span className="font-medium">{t.title}.</span> <span className="text-ink/70">{t.detail}</span>
            </li>
          ))}
        </ul>
      </div>

      {byok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-2 text-sm text-brand">
          Live AI with your own {byok.provider} key. The photo goes from this browser straight to {byok.provider}; it never passes through our server.
        </p>
      ) : (
        <div className="rounded-xl border border-accent/60 bg-[#fdf6f4] px-4 py-3 text-sm">
          <p>{BYOK_HINT}</p>
          <p className="mt-1 text-ink/70">
            Without a key the check runs on the author&apos;s shared AI (slow, it queues), using colour measurements taken on your device.{' '}
            {mode === 'site' ? <Link href="/settings" className="font-medium text-brand underline">Open Settings</Link> : null}
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {phase === 'capture' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="btn cursor-pointer">
            <span>Take photo</span>
            <input data-testid="camera-input" type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <label className="btn-ghost cursor-pointer">
            <span>Upload a photo</span>
            <input data-testid="upload-input" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" className="sr-only" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <p className="text-xs text-ink/60 sm:col-span-2">JPEG, PNG or HEIC, up to 5 MB. iPhones convert HEIC automatically when you use Take photo.</p>
        </div>
      )}

      {phase !== 'capture' && url && (
        <div className="card space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Your tongue photo preview" className="mx-auto max-h-80 rounded-xl object-contain" />
          {phase === 'preview' ? (
            <div className="grid grid-cols-2 gap-3">
              <button className="btn-ghost" onClick={retake}>Retake</button>
              <button className="btn" onClick={analyze}>Analyze</button>
            </div>
          ) : (
            <div role="status" className="space-y-2 text-center text-sm">
              <div className="mx-auto h-1.5 w-full overflow-hidden rounded bg-brand-100">
                <div className="h-full w-1/3 animate-pulse rounded bg-brand" />
              </div>
              <p>{progress}</p>
              <p className="text-ink/50">{elapsed}s elapsed</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
