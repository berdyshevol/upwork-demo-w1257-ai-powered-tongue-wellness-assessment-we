'use client';
import { useActionState } from 'react';
import { saveConsent, type ConsentState } from '@/app/actions';
import { Checkbox } from './ui/checkbox';

export function ConsentForm() {
  const [state, action, pending] = useActionState<ConsentState, FormData>(saveConsent, {});
  return (
    <form action={action} className="card space-y-4" noValidate>
      <div>
        <h2 className="text-lg font-semibold">Keep a copy, if you like</h2>
        <p className="text-sm text-ink/70">Both boxes are optional and separate. Ticking one does not tick the other.</p>
      </div>
      <label className="block text-sm font-medium">
        <span>Email address</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          className="mt-1 w-full rounded-xl border border-ink/20 px-3 py-2.5 text-base"
          placeholder="you@example.com"
        />
      </label>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox name="sendReport" aria-label="Email me my report" />
        <span>Email me my report</span>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <Checkbox name="marketing" aria-label="Send me news and offers from the practice" />
        <span>Send me news and offers from the practice</span>
      </label>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      <button className="btn w-full sm:w-auto" disabled={pending}>{pending ? 'Saving…' : 'Save my choices'}</button>
      <p className="text-xs text-ink/50">Demo: no email is actually sent and no mailing list exists. Your choices are stored only in your browser.</p>
    </form>
  );
}
