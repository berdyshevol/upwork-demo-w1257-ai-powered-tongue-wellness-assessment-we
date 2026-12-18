// Tailwind v4 reads its theme from app/globals.css (@theme). This file is kept
// so the brand palette is easy to find; colors live in data/branding.json too.
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
};

export default config;
