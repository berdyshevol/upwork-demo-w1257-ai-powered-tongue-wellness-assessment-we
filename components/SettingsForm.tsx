'use client';
import { useEffect, useState } from 'react';
import { BYOK_KEY, PROVIDERS, loadByok, type Provider } from '@/lib/byok';

export function SettingsForm() {
  const [provider, setProvider] = useState<Provider>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS[0].models[0]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const saved = loadByok();
    if (saved && saved.provider !== 'mock') {
      setProvider(saved.provider);
      setApiKey(saved.apiKey);
      setModel(saved.model);
    }
  }, []);

  const p = PROVIDERS.find((x) => x.id === provider)!;

  return (
    <form
      className="card space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!apiKey.trim()) return setMsg('Paste a key first.');
        localStorage.setItem(BYOK_KEY, JSON.stringify({ provider, apiKey: apiKey.trim(), model }));
        setMsg('Saved in this browser only.');
      }}
    >
      <label className="block text-sm font-medium">
        <span>Provider</span>
        <select
          className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5"
          value={provider}
          onChange={(e) => {
            const next = e.target.value as Provider;
            setProvider(next);
            setModel(PROVIDERS.find((x) => x.id === next)!.models[0]);
            setMsg('');
          }}
        >
          {PROVIDERS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
      </label>
      <label className="block text-sm font-medium">
        <span>{p.label} API key</span>
        <input
          type="password"
          autoComplete="off"
          className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2.5"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder={provider === 'anthropic' ? 'sk-ant-…' : provider === 'openai' ? 'sk-…' : 'AIza…'}
        />
      </label>
      <label className="block text-sm font-medium">
        <span>Model</span>
        <select className="mt-1 w-full rounded-xl border border-ink/20 bg-white px-3 py-2.5" value={model} onChange={(e) => setModel(e.target.value)}>
          {p.models.map((m, i) => <option key={m} value={m}>{m}{i === 0 ? ' (default)' : ''}</option>)}
        </select>
      </label>
      <div className="flex gap-3">
        <button type="submit" className="btn">Save</button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            localStorage.removeItem(BYOK_KEY);
            setApiKey('');
            setMsg('Key removed from this browser.');
          }}
        >
          Clear
        </button>
      </div>
      {msg && <p role="status" className="text-sm text-brand">{msg}</p>}
    </form>
  );
}
