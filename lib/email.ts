/**
 * Transactional email through Resend's HTTP API (free tier, no SDK needed).
 * Set RESEND_API_KEY (and EMAIL_FROM once you have a verified domain) in Vercel to turn it on.
 * Without a key nothing is sent and callers fall back to their own behaviour.
 */
export const emailConfigured = () => !!process.env.RESEND_API_KEY;

export async function sendEmail(msg: { to: string; subject: string; text: string; html: string }): Promise<boolean> {
  if (!emailConfigured()) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'FoodLoop <onboarding@resend.dev>', ...msg, to: [msg.to] }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error('[email] send failed with status', r.status); // never log the address or the body
    return r.ok;
  } catch (e) {
    console.error('[email] send failed', e instanceof Error ? e.message : e);
    return false;
  }
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function passwordResetEmail(name: string, link: string) {
  const text = `Hi ${name},\n\nSomeone asked to reset the password for your FoodLoop account. Open this link within 1 hour to choose a new password:\n\n${link}\n\nIf this was not you, ignore this email and your password stays the same.\n\nFoodLoop`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:480px;color:#1c2a22">
<p>Hi ${escape(name)},</p>
<p>Someone asked to reset the password for your FoodLoop account. The link works for 1 hour.</p>
<p><a href="${escape(link)}" style="display:inline-block;background:#1e5139;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Choose a new password</a></p>
<p style="color:#5b6b61;font-size:14px">If this was not you, ignore this email and your password stays the same.</p>
<p>FoodLoop</p></div>`;
  return { subject: 'Reset your FoodLoop password', text, html };
}
