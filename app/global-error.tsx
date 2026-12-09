'use client';

/** Last-resort error screen when the root layout itself fails; it must render its own <html> and use inline styles. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: 'hsl(42 38% 97%)', color: 'hsl(150 12% 13%)' }}>
        <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ maxWidth: 420, textAlign: 'center' }}>
            <p style={{ color: 'hsl(152 46% 22%)', fontWeight: 600, letterSpacing: '.05em', textTransform: 'uppercase', fontSize: 13 }}>FoodLoop</p>
            <h1 style={{ fontSize: 26, margin: '8px 0' }}>FoodLoop is having trouble right now</h1>
            <p style={{ color: 'hsl(150 6% 38%)' }}>
              Please try again in a moment{error.digest ? ` (code ${error.digest})` : ''}.
            </p>
            <button onClick={reset} style={{ marginTop: 20, padding: '10px 18px', borderRadius: 8, border: 0, background: 'hsl(152 46% 22%)', color: 'hsl(42 38% 97%)', fontSize: 15, cursor: 'pointer' }}>
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
