import { REPORT_SHAPE } from './schema';

const RULES =
  'You write EDUCATIONAL wellness notes, never a diagnosis. No disease names, no treatment claims, no supplements or dosages. ' +
  'Keep every string short (observations and suggestions under 100 characters, interpretation under 280). ' +
  'Write for a patient in plain language.';

export const VISION_PROMPT =
  'Look at this photo of a person\'s extended tongue. Describe what you see (color, coating, shape, moisture, notable features), ' +
  'then give observations, an educational interpretation and general wellness suggestions from three perspectives: ' +
  'Traditional Chinese Medicine (tcm), Ayurveda (ayurveda) and biological dentistry / oral health (oralHealth). ' +
  'If the photo is not a tongue, say so in summary.color and keep the rest generic. ' + RULES;

/** Shared fallback is text-only: it receives colour measurements taken in the browser, never the photo. */
export function featurePrompt(features: string) {
  return (
    'A tongue photo was measured in the patient\'s browser (the image itself is not available to you). Measurements:\n' +
    features +
    '\nInfer a cautious visual description from these measurements, then give observations, an educational interpretation and ' +
    'general wellness suggestions from Traditional Chinese Medicine (tcm), Ayurveda (ayurveda) and biological dentistry / oral health (oralHealth). ' +
    RULES +
    '\nReply with ONLY minified JSON, no markdown, exactly this shape: ' +
    REPORT_SHAPE
  );
}

/** Pull the first JSON object out of a model reply that may carry fences or chatter. */
export function extractJson(text: string): unknown {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('no JSON object in reply');
  return JSON.parse(text.slice(start, end + 1));
}
