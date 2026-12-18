// Keyless path. The visitor has no API key of their own, so the AI call goes through
// the author's shared, queued endpoint (DEMO_LLM_URL) — server-side only, no token.
// It receives colour measurements taken in the browser, never the photo.
// Without DEMO_LLM_URL (e.g. someone redeployed this public repo) the fallback is OFF
// and the visitor gets the clearly-labelled sample report plus the BYOK hint.
import { NextResponse } from 'next/server';
import { ReportCore } from '@/lib/schema';
import { extractJson, featurePrompt } from '@/lib/prompt';
import { writeReport } from '@/lib/store';
import sample from '@/data/sampleReport.json';

export const dynamic = 'force-dynamic';

const base = () => process.env.DEMO_LLM_URL || '';

async function storeSample() {
  await writeReport({ ...ReportCore.parse(sample), generatedAt: new Date().toISOString(), source: 'sample' });
  return NextResponse.json({ status: 'done', source: 'sample' });
}

export async function POST(req: Request) {
  let features = '';
  try {
    const body = (await req.json()) as { features?: unknown };
    features = typeof body.features === 'string' ? body.features.slice(0, 1200) : '';
  } catch {
    return NextResponse.json({ status: 'error', error: 'Bad request.' }, { status: 400 });
  }
  if (!base()) return storeSample();
  if (!features) return NextResponse.json({ status: 'error', error: 'No photo measurements were sent.' }, { status: 400 });

  try {
    const created = await fetch(base(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt: featurePrompt(features), profile: 'simple' }),
      cache: 'no-store',
    });
    if (created.status === 429)
      return NextResponse.json(
        { status: 'error', error: 'The shared AI is busy right now. Please try again in a minute, or add your own key in Settings.' },
        { status: 429 },
      );
    if (!created.ok) throw new Error(`gateway ${created.status}`);
    const { id } = (await created.json()) as { id: number };
    return NextResponse.json({ status: 'running', id });
  } catch {
    return NextResponse.json({ status: 'error', error: 'Could not reach the shared AI. Please try again shortly.' }, { status: 502 });
  }
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!base() || !/^\d{1,12}$/.test(id)) return NextResponse.json({ status: 'error', error: 'Unknown job.' }, { status: 400 });
  try {
    const res = await fetch(`${base()}/${id}`, { cache: 'no-store' });
    if (res.status === 429) return NextResponse.json({ status: 'running' });
    const job = (await res.json()) as { status: string; response?: string; error?: string };
    if (job.status === 'running') return NextResponse.json({ status: 'running' });
    if (job.status !== 'done' || !job.response)
      return NextResponse.json({ status: 'error', error: job.error || 'The shared AI could not finish this analysis.' });
    const parsed = ReportCore.safeParse(extractJson(job.response));
    if (!parsed.success)
      return NextResponse.json({ status: 'error', error: 'The shared AI returned an unexpected format. Please try again.' });
    await writeReport({ ...parsed.data, generatedAt: new Date().toISOString(), source: 'shared' });
    return NextResponse.json({ status: 'done', source: 'shared' });
  } catch {
    return NextResponse.json({ status: 'error', error: 'The shared AI returned an unreadable answer. Please try again.' });
  }
}
