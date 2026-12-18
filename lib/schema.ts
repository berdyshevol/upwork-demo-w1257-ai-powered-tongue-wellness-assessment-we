import { z } from 'zod';

const s = (max: number, d: string) => z.string().min(1).max(400).describe(d).transform((v) => clip(v, max));
function clip(v: string, max: number) {
  const t = v.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : t.slice(0, max - 1).trimEnd() + '…';
}

export const Perspective = z.object({
  observations: z.array(s(110, 'one visual observation')).min(1).max(6).describe('2-3 short observations').transform((a) => a.slice(0, 3)),
  interpretation: s(300, 'educational interpretation in this tradition, 1-2 sentences, no diagnosis'),
  suggestions: z.array(s(110, 'general wellness suggestion')).min(1).max(6).describe('2-3 general suggestions').transform((a) => a.slice(0, 3)),
});

/** What the AI must return. Same schema for every provider and the shared fallback. */
export const ReportCore = z.object({
  summary: z.object({
    color: s(60, 'tongue body color'),
    coating: s(90, 'coating color/thickness'),
    shape: s(90, 'shape, size, edges'),
    moisture: s(70, 'moisture level'),
    features: z.array(s(80, 'notable feature')).max(8).describe('0-4 notable features').transform((a) => a.slice(0, 4)),
  }),
  tcm: Perspective,
  ayurveda: Perspective,
  oralHealth: Perspective,
});
export type ReportCore = z.output<typeof ReportCore>;

export const SOURCES = ['byok', 'shared', 'sample', 'mock'] as const;
export type Source = (typeof SOURCES)[number];

export type Report = ReportCore & { generatedAt: string; source: Source; model?: string };

export const ConsentInput = z.object({
  email: z.string().trim().max(120).email('Please enter a valid email address.'),
  sendReport: z.boolean(),
  marketing: z.boolean(),
});
export type Consent = z.output<typeof ConsentInput> & { consentedAt: string };

/** Plain JSON-schema-ish description for prompts that cannot pass a schema object (shared fallback). */
export const REPORT_SHAPE = `{"summary":{"color":str,"coating":str,"shape":str,"moisture":str,"features":[str]},"tcm":P,"ayurveda":P,"oralHealth":P} where P={"observations":[2-3 str],"interpretation":str,"suggestions":[2-3 str]}`;
