import Link from 'next/link';
import branding from '@/data/branding.json';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header data-testid="site-header" className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={branding.logo} alt="" className="h-8 w-8" />
            <span>
              {branding.name}
              <span className="block text-xs font-normal text-ink/60">{branding.toolName}</span>
            </span>
          </Link>
          <nav className="flex gap-3 text-sm text-brand">
            <Link href="/how-it-works">How it works</Link>
            <Link href="/embed?snippet=1">Embed</Link>
            <Link href="/settings">Settings</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
      <footer data-testid="site-footer" className="border-t border-ink/10 bg-white px-4 py-4 text-center text-xs text-ink/60">
        Educational information only, not a medical or dental diagnosis. Your report and choices are kept only in your own browser
        cookies for up to 7 days, and you can delete them at any time.
      </footer>
    </div>
  );
}
