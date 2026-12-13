import nodemailer from 'nodemailer';

/**
 * Transactional email. Three ways to turn it on (set in Vercel → Settings → Environment Variables):
 *  - Brevo (easiest): BREVO_API_KEY only. The sender is the account's confirmed sender address (looked up once),
 *    or BREVO_SENDER if set. Free plan: 300 emails a day, no domain needed.
 *  - SMTP, e.g. a Gmail account: SMTP_USER + SMTP_PASS (a Google "App Password", not the account password).
 *    SMTP_HOST / SMTP_PORT default to Gmail (smtp.gmail.com, 465). Works for any recipient without owning a domain.
 *  - Resend: RESEND_API_KEY, plus EMAIL_FROM on a domain verified in Resend (without one, Resend only delivers to
 *    the Resend account's own address).
 * Brevo, then SMTP, then Resend: the first one configured is used. Without either, nothing is sent and callers fall back to their own behaviour.
 */
const smtpConfigured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);
export const emailConfigured = () => !!process.env.BREVO_API_KEY || smtpConfigured() || !!process.env.RESEND_API_KEY;
export const emailProvider = () =>
  process.env.BREVO_API_KEY ? 'brevo' : smtpConfigured() ? 'smtp' : process.env.RESEND_API_KEY ? 'resend' : 'none';

type Message = { to: string; subject: string; text: string; html: string };

async function sendSmtp(msg: Message): Promise<boolean> {
  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
  // Gmail only sends "from" its own address, so that is the default sender.
  await transport.sendMail({ from: process.env.EMAIL_FROM || `FoodLoop <${process.env.SMTP_USER}>`, ...msg });
  return true;
}

const brevoApi = () => process.env.BREVO_API_URL || 'https://api.brevo.com/v3';
let brevoSender: Promise<{ name: string; email: string }> | null = null;

/** The sender Brevo will accept: BREVO_SENDER, or the first active sender on the account (the sign-up address). */
function getBrevoSender() {
  if (process.env.BREVO_SENDER) return Promise.resolve({ name: 'FoodLoop', email: process.env.BREVO_SENDER });
  const get = (path: string) =>
    fetch(`${brevoApi()}${path}`, {
      headers: { 'api-key': String(process.env.BREVO_API_KEY), accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
  brevoSender ??= (async () => {
    // A confirmed sender on the account; failing that, the account's own (sign-up) address, which Brevo confirms.
    const r = await get('/senders');
    if (r.ok) {
      const { senders = [] } = (await r.json()) as { senders?: { email: string; active?: boolean }[] };
      const sender = senders.find((x) => x.active !== false) ?? senders[0];
      if (sender) return { name: 'FoodLoop', email: sender.email };
    }
    const a = await get('/account');
    if (!a.ok) throw Object.assign(new Error('sender lookup failed'), { code: `HTTP ${r.status}/${a.status}` });
    const { email } = (await a.json()) as { email?: string };
    if (!email) throw Object.assign(new Error('no sender'), { code: 'NO_CONFIRMED_SENDER' });
    return { name: 'FoodLoop', email };
  })()
    .catch((e) => {
      brevoSender = null; // try again next time
      throw e;
    });
  return brevoSender;
}

async function sendBrevo(msg: Message): Promise<boolean> {
  const sender = await getBrevoSender();
  const r = await fetch(`${brevoApi()}/smtp/email`, {
    method: 'POST',
    headers: { 'api-key': String(process.env.BREVO_API_KEY), 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender, to: [{ email: msg.to }], subject: msg.subject, htmlContent: msg.html, textContent: msg.text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) console.error('[email] Brevo refused the message with status', r.status);
  return r.ok;
}

async function sendResend(msg: Message): Promise<boolean> {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || 'FoodLoop <onboarding@resend.dev>', ...msg, to: [msg.to] }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) console.error('[email] Resend refused the message with status', r.status);
  return r.ok;
}

export async function sendEmail(msg: Message): Promise<boolean> {
  if (!emailConfigured()) return false;
  try {
    const provider = emailProvider();
    const ok = provider === 'brevo' ? await sendBrevo(msg) : provider === 'smtp' ? await sendSmtp(msg) : await sendResend(msg);
    if (ok) console.log(`[email] sent "${msg.subject}" via ${emailProvider()}`); // never log the address or the body
    return ok;
  } catch (e) {
    // Error messages can quote the server's reply; keep only the error code (e.g. EAUTH = wrong App Password).
    const code = (e as { code?: string; responseCode?: number })?.code ?? (e as { responseCode?: number })?.responseCode;
    console.error(`[email] ${emailProvider()} send failed:`, code ?? (e instanceof Error ? e.name : 'unknown error'));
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
