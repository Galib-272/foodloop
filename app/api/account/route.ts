import { z } from 'zod';
import { getDb, nowIso } from '@/lib/db';
import { apiUser, badRequest, handle, parseBody, rateLimit } from '@/lib/api';
import { signOutOtherSessions } from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/password';
import { audit } from '@/lib/audit';
import { passwordRule } from '@/lib/validation';

export const dynamic = 'force-dynamic';

const schema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required.').max(100),
  phone: z.string().trim().max(20).regex(/^$|^\+?[0-9\s-]{7,20}$/, 'Enter a valid phone number.').optional(),
  current_password: z.string().optional(),
  new_password: z.string().optional(),
});

export const PATCH = handle(async (req) => {
  const user = await apiUser();
  const b = await parseBody(req, schema);
  const db = getDb();
  if (b.new_password) {
    rateLimit(req, 'password-change', 10, 15 * 60_000); // limits guessing the current password with a stolen session
    const rule = passwordRule.safeParse(b.new_password);
    if (!rule.success) throw badRequest('Please correct the highlighted fields.', { new_password: rule.error.issues[0].message });
    const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id)!;
    if (!b.current_password || !verifyPassword(b.current_password, String(row.password_hash)))
      throw badRequest('Please correct the highlighted fields.', { current_password: 'Current password is incorrect.' });
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(b.new_password), user.id);
    const ended = await signOutOtherSessions(user.id); // anyone else signed in to this account is signed out
    audit(user.id, 'user.password_change', 'user', user.id, null, { other_sessions_ended: ended });
  }
  db.prepare('UPDATE users SET full_name = ?, phone = ?, updated_at = ? WHERE id = ?').run(b.full_name, b.phone || null, nowIso(), user.id);
  return { ok: true };
});
