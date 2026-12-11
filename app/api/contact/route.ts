import { handle, parseBody, rateLimit } from '@/lib/api';
import { contactSchema, saveContactMessage } from '@/lib/contact';

export const dynamic = 'force-dynamic';

/** Public contact form (also for people who cannot sign in). Rate limited; messages are only visible to admins. */
export const POST = handle(async (req) => {
  const m = await parseBody(req, contactSchema, 20_000); // typos are not counted against the limit below
  rateLimit(req, 'contact', 3, 30 * 60_000);
  if (!m.website) saveContactMessage(m); // a filled-in hidden field means a bot: accept quietly, store nothing
  return { ok: true, message: 'Thank you. Your message has reached the FoodLoop team and we will reply by email.' };
});
