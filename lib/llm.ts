'use client';
// BYOK: the visitor's key goes browser -> provider directly. Our server never sees it.
import { generateText, Output, type LanguageModel } from 'ai';
import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenAI } from '@ai-sdk/openai';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { ReportCore } from './schema';
import { VISION_PROMPT } from './prompt';
import type { Byok } from './byok';
import sample from '@/data/sampleReport.json';

export function getModel({ provider, apiKey, model }: Byok): LanguageModel {
  switch (provider) {
    case 'anthropic':
      return createAnthropic({ apiKey, headers: { 'anthropic-dangerous-direct-browser-access': 'true' } })(model);
    case 'openai':
      return createOpenAI({ apiKey })(model);
    case 'google':
      return createGoogleGenerativeAI({ apiKey })(model);
    default:
      throw new Error(`Unknown provider ${provider}`);
  }
}

/** Analyze a downscaled JPEG (base64, no data: prefix) with the visitor's own key. */
export async function analyzeWithByok(byok: Byok, jpegBase64: string): Promise<ReportCore> {
  if (byok.provider === 'mock') {
    // Deterministic test double (localStorage.byok = {provider:"mock"}). No network.
    await new Promise((r) => setTimeout(r, 300));
    return ReportCore.parse(sample);
  }
  const { output } = await generateText({
    model: getModel(byok),
    output: Output.object({ schema: ReportCore }),
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: VISION_PROMPT },
          { type: 'image', image: jpegBase64, mediaType: 'image/jpeg' },
        ],
      },
    ],
  });
  return output;
}
