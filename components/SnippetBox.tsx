'use client';
import { useState } from 'react';

export function SnippetBox({ snippet }: { snippet: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
    } catch {
      /* clipboard blocked: the text is still selectable below */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }
  return (
    <div className="card space-y-3">
      <h2 className="font-semibold">Add this tool to your website</h2>
      <p className="text-sm text-ink/70">
        In WordPress, add a <strong>Custom HTML</strong> block to any page and paste this snippet. The tool below is exactly what
        visitors will see: no header, no footer, your colours.
      </p>
      <pre data-testid="iframe-snippet" className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-ink p-3 text-xs text-white">
        {snippet}
      </pre>
      <button className="btn-ghost" onClick={copy}>Copy snippet</button>
      {copied && <span className="ml-3 text-sm text-brand">Copied!</span>}
    </div>
  );
}
