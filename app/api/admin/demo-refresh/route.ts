import { apiUser, handle, rateLimit } from '@/lib/api';
import { demoStatus, refreshDemoData } from '@/lib/demo';

export const dynamic = 'force-dynamic';

export const GET = handle(async () => {
  await apiUser(['admin']);
  return demoStatus();
});

/** Admin button: always adds a fresh set (while demo mode is on). */
export const POST = handle(async (req) => {
  const user = await apiUser(['admin']);
  rateLimit(req, 'demo-refresh', 5, 10 * 60_000);
  return refreshDemoData(user.id, true);
});
