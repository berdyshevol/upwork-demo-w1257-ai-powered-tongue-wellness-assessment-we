# Tongue Wellness Check (demo prototype)

## Live demo

https://upwork-demo-w1257-ai-powered-tongue.vercel.app


A mobile-first Next.js demo for a holistic dental practice: a patient takes or uploads a photo of their tongue, a vision AI model
describes it, and they get an **educational** (not diagnostic) report from three perspectives: Traditional Chinese Medicine,
Ayurveda and biological dentistry / oral health.

## What it demonstrates

- **AI integration**: structured, schema-validated (Zod) report from a vision model via the Vercel AI SDK. Bring your own key
  (Anthropic, OpenAI or Google) in `/settings`, and the photo goes straight from the browser to that provider.
  Without a key, the app uses the author's shared, queued AI endpoint (`DEMO_LLM_URL`, server-side only), which receives colour
  measurements taken on the device rather than the photo. If that is not configured either, a clearly labelled sample report is shown.
- **Privacy**: the photo is never written to disk, a database or blob storage. The report and consent live only in the
  visitor's own httpOnly cookies (7 days), and **Delete my data** expires them.
- **Separate consent**: two independent, unticked boxes ("Email me my report" / "Send me news and offers").
  No email is actually sent in the demo.
- **Embeddable**: `/embed` is a chrome-free version of the flow, and `/embed?snippet=1` gives a copyable `<iframe>` snippet for a
  WordPress Custom HTML block.
- **Plain-language data flow**: `/how-it-works`, including the production path to HIPAA readiness (BAA-covered AI provider and hosting).

Branding (practice name, logo, palette) is placeholder and lives in `data/branding.json`, `public/logo.svg` and `app/globals.css`.
Clinical copy is placeholder too (`data/`, `lib/prompt.ts`).

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Optional: `DEMO_LLM_URL=https://… pnpm dev` turns on the shared keyless AI fallback.

## Tests

```bash
pnpm exec playwright install chromium
pnpm test           # or PORT=3157 pnpm test if port 3000 is busy
```

The Playwright suite stubs the AI with a `mock` provider in `localStorage.byok` and runs with `DEMO_LLM_URL` unset, so it never
calls a real model.
