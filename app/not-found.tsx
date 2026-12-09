import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { StatusPage } from '@/components/site/status-page';

export const metadata = { title: 'Page not found — FoodLoop' };

export default function NotFound() {
  return (
    <StatusPage code="404" title="We couldn't find that page" message="The link may be old, or the page may have moved. Nothing was lost.">
      <Button asChild><Link href="/app">Go to your dashboard</Link></Button>
      <Button asChild variant="outline"><Link href="/">FoodLoop home</Link></Button>
    </StatusPage>
  );
}
