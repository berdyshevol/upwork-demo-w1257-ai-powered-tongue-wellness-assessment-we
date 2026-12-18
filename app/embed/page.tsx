import { headers } from 'next/headers';
import { EmbedFlow } from '@/components/EmbedFlow';
import { SnippetBox } from '@/components/SnippetBox';
import branding from '@/data/branding.json';

export const dynamic = 'force-dynamic';

export default async function EmbedPage({ searchParams }: { searchParams: Promise<{ snippet?: string }> }) {
  const sp = await searchParams;
  let snippet = '';
  if (sp.snippet === '1') {
    const h = await headers();
    const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
    const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https');
    snippet = `<iframe src="${proto}://${host}/embed" title="${branding.toolName}" style="width:100%;min-height:900px;border:0" allow="camera" loading="lazy"></iframe>`;
  }
  return (
    <div className="space-y-6">
      {snippet && <SnippetBox snippet={snippet} />}
      {snippet && <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Preview of the embedded tool</p>}
      <EmbedFlow />
    </div>
  );
}
