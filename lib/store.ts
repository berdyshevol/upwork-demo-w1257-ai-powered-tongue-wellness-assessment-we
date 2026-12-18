import 'server-only';
import { cookies } from 'next/headers';
import type { Consent, Report } from './schema';

// ADR 0001: everything the visitor creates lives in THEIR cookies, never in server memory.
export const REPORT_COOKIE = 'tw-report';
export const CONSENT_COOKIE = 'tw-consent';
const MAX_COOKIE = 3800; // browsers cap a cookie at ~4 KB including name and attributes

const prod = process.env.NODE_ENV === 'production';
// In production the tool is iframed into the practice's site, so cookies must work
// in a third-party frame: SameSite=None + Secure + Partitioned (CHIPS).
const OPTS = {
  path: '/',
  httpOnly: true,
  sameSite: prod ? ('none' as const) : ('lax' as const),
  secure: prod,
  partitioned: prod,
  maxAge: 60 * 60 * 24 * 7,
};

const enc = (v: unknown) => Buffer.from(JSON.stringify(v), 'utf8').toString('base64url');
function dec<T>(raw: string | undefined): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, 'base64url').toString('utf8')) as T;
  } catch {
    return null; // tampered or truncated: treat as absent
  }
}

export async function readReport() {
  return dec<Report>((await cookies()).get(REPORT_COOKIE)?.value);
}
export async function readConsent() {
  return dec<Consent>((await cookies()).get(CONSENT_COOKIE)?.value);
}

/** Shrinks the report until it fits a single cookie; returns the bytes written. */
export function fitReport(r: Report): string {
  const copy: Report = structuredClone(r);
  let value = enc(copy);
  const keys = ['tcm', 'ayurveda', 'oralHealth'] as const;
  let guard = 0;
  while (value.length > MAX_COOKIE && guard++ < 40) {
    const longest = keys.reduce((a, b) => (JSON.stringify(copy[a]).length >= JSON.stringify(copy[b]).length ? a : b));
    const p = copy[longest];
    if (p.suggestions.length > 1) p.suggestions.pop();
    else if (p.observations.length > 1) p.observations.pop();
    else if (copy.summary.features.length) copy.summary.features.pop();
    else p.interpretation = p.interpretation.slice(0, Math.max(60, p.interpretation.length - 60)) + '…';
    value = enc(copy);
  }
  return value;
}

/** ONLY from a server action or route handler. */
export async function writeReport(r: Report) {
  (await cookies()).set(REPORT_COOKIE, fitReport(r), OPTS);
}
export async function writeConsent(c: Consent) {
  (await cookies()).set(CONSENT_COOKIE, enc(c), OPTS);
}
export async function deleteAll() {
  const jar = await cookies();
  for (const name of [REPORT_COOKIE, CONSENT_COOKIE]) jar.set(name, '', { ...OPTS, maxAge: 0 });
}
