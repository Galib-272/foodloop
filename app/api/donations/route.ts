import { donationPayload, emitEvent } from '@/lib/automation';
import { apiUser, handle, parseBody } from '@/lib/api';
import { donationSchema } from '@/lib/validation';
import { listDonations } from '@/lib/donation-queries';
import { getDonation, insertDonation, redact, requireVerified, viewerFor } from '@/lib/donations';
import { matchesForDonation } from '@/lib/matching';
import { notify } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export const GET = handle(async (req) => {
  const user = await apiUser();
  const u = new URL(req.url);
  const status = u.searchParams.get('status')?.split(',').filter(Boolean);
  const category = u.searchParams.get('category') || undefined;
  const q = u.searchParams.get('q') || undefined;
  if (user.role === 'donor') return { donations: listDonations({ donorId: user.id, status, category, q }) };
  if (user.role === 'admin') return { donations: listDonations({ status, category, q }) };
  // Recipients and volunteers only see open listings, with contact details redacted.
  const list = listDonations({ status: ['available', 'requested'], category, q, activeOnly: true });
  return { donations: list.map((d) => redact(d, viewerFor(user, d))) };
});

export const POST = handle(async (req) => {
  const user = await apiUser(['donor']);
  requireVerified(user, 'publish donations');
  const d = await parseBody(req, donationSchema);
  const id = insertDonation(user, d);
  // Notify the best-matching eligible recipients.
  const donation = getDonation(id)!;
  const { matches } = matchesForDonation(donation);
  for (const m of matches.slice(0, 3)) {
    notify(m.recipient_user_id, 'New suitable donation', `${d.item_name} (${d.quantity_available} ${d.unit}) is available in ${donation.area}. Match score ${m.score}/100.`, `/app/donations/${id}`, { type: 'donation', id });
  }
  await emitEvent('donation.created', { ...donationPayload(donation), eligible_recipients: matches.length,
    top_matches: matches.slice(0, 3).map((m) => ({ organization: m.org.organization_name, score: m.score })) });
  return { ok: true, id, matches: matches.length };
});
