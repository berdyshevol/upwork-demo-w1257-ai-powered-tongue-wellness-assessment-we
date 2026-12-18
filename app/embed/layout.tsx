// Chrome-free: no site header or footer, so it sits cleanly inside the practice's own page.
export default function EmbedLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-2xl px-4 py-5">{children}</main>;
}
