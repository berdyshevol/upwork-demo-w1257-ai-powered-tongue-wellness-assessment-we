// BYOK path: the browser already got the report straight from the visitor's provider.
// It posts only the TEXT report here so it can be kept in the visitor's own httpOnly cookie.
import { NextResponse } from 'next/server';
import { ReportCore } from '@/lib/schema';
import { writeReport } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { report?: unknown; source?: unknown; model?: unknown } | null;
  const parsed = ReportCore.safeParse(body?.report);
  if (!parsed.success) return NextResponse.json({ error: 'The AI answer did not match the report format.' }, { status: 422 });
  const source = body?.source === 'mock' ? 'mock' : 'byok';
  const model = typeof body?.model === 'string' ? body.model.slice(0, 40) : undefined;
  await writeReport({ ...parsed.data, generatedAt: new Date().toISOString(), source, model });
  return NextResponse.json({ ok: true });
}
