import type { Metadata, Viewport } from 'next';
import branding from '@/data/branding.json';
import './globals.css';

export const metadata: Metadata = {
  title: `${branding.toolName} · ${branding.name}`,
  description: 'An educational tongue wellness check from three perspectives: TCM, Ayurveda and biological dentistry.',
  icons: { icon: branding.logo },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: branding.colors.primary };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
