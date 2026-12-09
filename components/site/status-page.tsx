import Link from 'next/link';
import { Leaf } from 'lucide-react';

/** Shared layout for the 404 and error pages: plain, on-brand, works without the app shell. */
export function StatusPage({ code, title, message, children }: { code: string; title: string; message: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md text-center">
        <Link href="/" className="mx-auto mb-8 inline-flex items-center gap-2.5 rounded-md" aria-label="FoodLoop home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Leaf className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold">
            Food<span className="text-primary">Loop</span>
          </span>
        </Link>
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">{code}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-3 text-muted-foreground">{message}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
      </div>
    </main>
  );
}
