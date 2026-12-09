'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { StatusPage } from '@/components/site/status-page';

/** Shown when a page fails to render. The user can retry without losing their sign-in. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[page] render error', error.digest ?? '', error.message);
  }, [error]);
  return (
    <StatusPage
      code="Something went wrong"
      title="This page could not load"
      message={`Please try again. If it keeps happening, tell an administrator${error.digest ? ` and mention code ${error.digest}` : ''}.`}>
      <Button onClick={reset}>Try again</Button>
      <Button asChild variant="outline"><Link href="/app">Go to your dashboard</Link></Button>
    </StatusPage>
  );
}
