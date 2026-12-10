import { z } from 'zod';
import { getDb } from '@/lib/db';
import { randomToken, sha256 } from '@/lib/password';
import { handle, parseBody, rateLimit } from '@/lib/api';
import { emailConfigured, passwordResetEmail, sendEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const MIN_RESPONSE_MS = 1500;
const SENT = 'If an account exists for that email, a reset link has been sent.';
const UNAVAILABLE = 'Password reset by email is not set up on this site yet. Please contact the FoodLoop team for help.';

export const POST = handle(async (req) => {
  const started = Date.now();
  rateLimit(req, 'forgot', 5, 15 * 60_000);
  const { email } = await parseBody(req, z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email address.') }));
  const dev = process.env.NODE_ENV !== 'production';
  // Production without an email service: say so plainly (same answer for every address, so nothing is revealed).
  if (!emailConfigured() && !dev) {
    console.warn('[auth] password reset requested, but RESEND_API_KEY is not set');
    return { ok: true, message: UNAVAILABLE };
  }
  const user = getDb().prepare('SELECT id, full_name FROM users WHERE email = ?').get(email);
  if (user) {
    const token = randomToken();
    getDb()
      .prepare('INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
      .run(sha256(token), user.id, new Date(Date.now() + 3600_000).toISOString());
    // APP_URL pins the link to the real site, so a forged Host header cannot redirect it elsewhere.
    const link = `${process.env.APP_URL || new URL(req.url).origin}/reset-password?token=${token}`;
    if (emailConfigured()) await sendEmail({ to: email, ...passwordResetEmail(String(user.full_name), link) });
    else console.log(`\n[FoodLoop] Development only — password reset link (valid 1 hour):\n${link}\n`);
  }
  // Always respond the same way, after the same minimum time (sending an email takes a while), so neither the answer
  // nor the response time reveals which emails have an account.
  await new Promise((r) => setTimeout(r, Math.max(0, MIN_RESPONSE_MS - (Date.now() - started))));
  return { ok: true, message: SENT };
});
