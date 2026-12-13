import Link from 'next/link';
import './globals.css';

// Global fallback for requests that don't match any locale segment.
// The localized not-found at [locale]/not-found.tsx handles in-app 404s.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <head>
        <title>Page not found | Esposito–Dossantos Foundation</title>
        <meta name="robots" content="noindex" />
      </head>
      <body className="flex min-h-screen items-center justify-center bg-navy-900 text-ivory">
        <div className="px-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-champagne">
            Esposito–Dossantos Foundation
          </p>
          <p className="mt-6 font-serif text-6xl font-semibold text-champagne">404</p>
          <h1 className="mt-4 text-lg text-ivory/80">This page could not be found.</h1>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="inline-block rounded-full bg-champagne px-6 py-3 text-sm font-semibold text-navy-900">
              Return home
            </Link>
            <Link href="/donate" className="inline-block rounded-full border border-ivory/30 px-6 py-3 text-sm font-semibold text-ivory">
              Donate
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
