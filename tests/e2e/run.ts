/* FoodLoop end-to-end checks against a running server with a freshly seeded database.
   Local:  npm run build && npm run db:init && npm start   (then, in another terminal)  npm run test:e2e
   CI:     .github/workflows/ci.yml does the same on every push.
   BASE_URL defaults to http://localhost:3000. Never point this at the live site: it creates and changes data. */

const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
if (/vercel\.app|foodloop/i.test(new URL(BASE).hostname)) {
  console.error('Refusing to run end-to-end tests against a deployed site.');
  process.exit(2);
}
const PASSWORD = 'Demo@1234';
let fails = 0;
let passes = 0;
function ok(cond: unknown, msg: string) {
  if (cond) passes++;
  else fails++;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`);
}

type Res = { status: number; json: any; text: string; headers: Headers };

/** Minimal browser-like client: keeps the session cookie and uses its own IP so rate limits do not collide. */
class Client {
  cookie = '';
  constructor(public ip: string) {}
  async req(method: string, path: string, body?: unknown, raw?: string): Promise<Res> {
    const headers: Record<string, string> = { 'x-forwarded-for': this.ip };
    if (this.cookie) headers.cookie = this.cookie;
    if (body !== undefined || raw !== undefined) headers['content-type'] = 'application/json';
    const r = await fetch(BASE + path, { method, headers, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)), redirect: 'manual' });
    const set = r.headers.get('set-cookie');
    if (set) this.cookie = set.split(';')[0];
    const text = await r.text();
    let json: any = null;
    try { json = JSON.parse(text); } catch { /* not JSON */ }
    return { status: r.status, json, text, headers: r.headers };
  }
  get = (p: string) => this.req('GET', p);
  post = (p: string, b: unknown = {}) => this.req('POST', p, b);
  patch = (p: string, b: unknown) => this.req('PATCH', p, b);
}

let ipSeq = 0;
async function signIn(email: string): Promise<Client> {
  const c = new Client(`198.51.100.${++ipSeq}`);
  const r = await c.post('/api/auth/login', { email, password: PASSWORD });
  if (r.status !== 200) throw new Error(`login failed for ${email}: ${r.status} ${r.text.slice(0, 200)}`);
  return c;
}

const inHours = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();
const SAFETY = ['stored', 'not served', 'deadline verified', 'allergens complete'];
const donationBody = (over: Record<string, unknown> = {}) => ({
  item_name: 'E2E vegetable curry',
  food_category: 'Prepared Food',
  quantity_available: 25,
  unit: 'portions',
  available_from: inHours(0.1),
  safe_until: inHours(6),
  storage_requirement: 'ambient',
  pickup_address: 'House 12, Road 5, Mirpur 10',
  packaging: 'Sealed food containers',
  allergens: 'none',
  contact_method: 'Phone call',
  safety_checks: SAFETY,
  ...over,
});

async function main() {
  const anon = new Client('198.51.100.250');

  console.log('\n— Platform');
  let r = await anon.get('/api/health');
  ok(r.status === 200 && r.json?.ok && r.json.db === 'ok' && r.json.schema === r.json.schema_latest, `health: db ${r.json?.db}, schema ${r.json?.schema}/${r.json?.schema_latest}`);
  r = await anon.get('/');
  ok(r.status === 200 && r.text.includes('FoodLoop'), 'home page renders');
  for (const h of ['content-security-policy', 'strict-transport-security', 'x-frame-options', 'x-content-type-options', 'referrer-policy', 'permissions-policy'])
    ok(!!r.headers.get(h), `security header: ${h}`);
  ok(!r.headers.get('x-powered-by'), 'X-Powered-By is hidden');
  for (const p of ['/docs', '/about', '/login', '/register', '/privacy', '/terms']) ok((await anon.get(p)).status === 200, `public page ${p}`);
  r = await anon.get('/no-such-page');
  ok(r.status === 404 && r.text.includes('find that page'), 'branded 404 page');

  console.log('\n— Sign-in and permissions');
  ok((await anon.post('/api/auth/login', { email: 'donor@foodsphere.test', password: 'wrong-pass-1' })).status === 401, 'wrong password -> 401');
  ok((await anon.get('/api/auth/me')).status === 401, 'not signed in -> 401');
  const donor = await signIn('donor@foodsphere.test');
  const rec = await signIn('recipient@foodsphere.test');
  const vol = await signIn('volunteer@foodsphere.test');
  const admin = await signIn('admin@foodsphere.test');
  r = await donor.get('/api/auth/me');
  ok(r.status === 200 && r.json?.user?.role === 'donor', 'donor session works (/api/auth/me)');
  ok((await rec.get('/api/admin/overview')).status === 403, 'recipient cannot open admin API (403)');
  ok((await vol.post('/api/donations', donationBody())).status === 403, 'volunteer cannot publish donations (403)');
  ok((await rec.post('/api/donations/extract', { text: '20 boxes of rice' })).status === 403, 'AI extraction is donor-only (403)');
  ok((await admin.get('/api/admin/overview')).status === 200, 'admin overview loads');
  r = await anon.post('/api/auth/register', { full_name: 'x', email: 'bad', password: '1' });
  ok(r.status === 400 && r.json?.error?.fields, 'registration validates fields (400 with field errors)');

  console.log('\n— Donation journey: publish → request → accept → schedule → collect → deliver');
  r = await donor.post('/api/donations', donationBody({ safe_until: inHours(-1) }));
  ok(r.status === 400 && r.json?.error?.fields?.safe_until, 'past safe-use deadline is refused');
  r = await donor.post('/api/donations', donationBody({ safety_checks: ['one'] }));
  ok(r.status === 400 && r.json?.error?.fields?.safety_checks, 'all food-safety statements are required');
  r = await donor.post('/api/donations', donationBody());
  ok(r.status === 200 && r.json?.id, `donation published (id ${r.json?.id}, ${r.json?.matches} eligible recipients)`);
  const id = Number(r.json?.id);

  r = await donor.get(`/api/donations/${id}/matches`);
  const matches = r.json?.matches ?? [];
  ok(r.status === 200 && matches.length > 0, `AI matching ranks recipients (${matches.length} eligible)`);
  ok(matches.every((m: any, i: number) => i === 0 || matches[i - 1].score >= m.score), 'matches are sorted by score');

  r = await rec.get(`/api/donations/${id}`);
  ok(r.status === 200 && r.json?.donation?.contact_method == null && /after acceptance/.test(r.json?.donation?.pickup_address), 'recipient sees no contact or exact address before acceptance');
  r = await rec.post(`/api/donations/${id}/request`, { notes: 'We can collect within the hour.' });
  ok(r.status === 200, 'recipient requests the donation');
  ok((await rec.post(`/api/donations/${id}/request`, {})).status === 409, 'duplicate request -> 409');
  ok((await rec.post(`/api/donations/${id}/accept`, { request_id: 1 })).status === 403, 'recipient cannot accept requests (403)');

  r = await donor.get(`/api/donations/${id}`);
  const reqId = r.json?.requests?.find((x: any) => x.status === 'pending')?.id;
  ok(r.json?.donation?.status === 'requested' && reqId, `donor sees the pending request (#${reqId})`);
  r = await donor.post(`/api/donations/${id}/accept`, { request_id: reqId });
  ok(r.status === 200, 'donor accepts the request');
  ok((await donor.post(`/api/donations/${id}/accept`, { request_id: reqId })).status === 409, 'accepting twice -> 409 (no double booking)');
  r = await rec.get(`/api/donations/${id}`);
  ok(r.json?.donation?.pickup_address === 'House 12, Road 5, Mirpur 10', 'accepted recipient now sees the exact pickup address');

  ok((await donor.post(`/api/donations/${id}/schedule`, { pickup_time: inHours(8) })).status === 400, 'pickup after the safe-use deadline is refused');
  r = await donor.post(`/api/donations/${id}/schedule`, { pickup_time: inHours(1), needs_volunteer: false });
  ok(r.status === 200, 'collection scheduled before the deadline');
  r = await donor.post(`/api/donations/${id}/collected`, { quantity: 25 });
  ok(r.status === 200, 'marked collected');
  r = await rec.post(`/api/donations/${id}/confirm-delivery`, { quantity_received: 25, as_expected: true });
  ok(r.status === 200, 'recipient confirms delivery');
  r = await donor.get(`/api/donations/${id}`);
  const hist = (r.json?.history ?? []).map((h: any) => h.to_status);
  ok(r.json?.donation?.status === 'delivered', `final status: ${r.json?.donation?.status}`);
  ok(['available', 'requested', 'accepted', 'scheduled', 'collected', 'delivered'].every((s) => hist.includes(s)), `full status history recorded (${hist.join(' → ')})`);
  ok((await donor.post(`/api/donations/${id}/cancel`, { reason: 'test' })).status === 409, 'a delivered donation cannot be cancelled (409)');

  console.log('\n— AI features');
  r = await donor.post('/api/forecasts/predict', { category: 'Prepared Food', date: new Date(Date.now() + 86400_000).toISOString().slice(0, 10), weather: 'Sunny', promotion: false });
  ok(r.status === 200 && r.text.length > 50, 'leftover forecast runs');
  r = await donor.post('/api/donations/extract', { text: '20 boxes of chicken biryani, ready at 8pm, good until 11pm, contains nuts. Call 01712-345678' });
  const f = r.json?.fields ?? {};
  ok(r.status === 200 && f.item_name === 'Chicken biryani' && f.quantity_available === 20 && f.allergens === 'nuts', `AI quick fill: ${f.item_name}, ${f.quantity_available}, allergens ${f.allergens}`);
  ok(!r.text.includes('345678') && r.json?.notes?.some((n: string) => /Contact details were removed/.test(n)), 'phone number removed before AI processing');
  r = await vol.post('/api/assistant', { question: 'Can a volunteer cancel a donation?' });
  ok(r.status === 200 && r.json?.answer?.startsWith('Cancel a donation') && r.json?.hits?.length, 'assistant answers a rule question from the knowledge graph, with sources');
  r = await vol.post('/api/assistant', { question: 'How cold must refrigerated food be kept until pickup?' });
  ok(r.status === 200 && /5\s*°C/.test(r.json?.answer ?? ''), 'assistant answers the storage temperature question (5°C)');
  r = await vol.post('/api/assistant', { question: 'What is the capital of France?' });
  ok(r.json?.generator === 'refusal' && (r.json?.hits ?? []).length === 0, 'assistant refuses off-topic questions');
  ok((await donor.get('/api/weather?date=bad')).status === 400, 'weather endpoint validates the date');
  ok((await vol.get('/api/weather?date=2030-01-01')).status === 403, 'weather endpoint is for donors and admins');

  console.log('\n— Files');
  r = await anon.get('/api/forecasts/template');
  ok(r.status === 200 && /foodloop_sales_history_template\.csv/.test(r.headers.get('content-disposition') ?? ''), 'CSV template downloads as foodloop_*.csv');
  r = await donor.get('/api/analytics/export');
  ok(r.status === 200 && /foodloop_impact_report\.csv/.test(r.headers.get('content-disposition') ?? ''), 'impact report downloads as foodloop_*.csv');
  r = await donor.get('/ocr/worker.min.js');
  ok(r.status === 200, 'OCR engine is served by FoodLoop itself (/ocr)');

  console.log('\n— Admin');
  r = await admin.get('/api/admin/users');
  const users = r.json?.users ?? [];
  const victim = users.find((u: any) => u.email === 'donor2@foodsphere.test');
  ok(r.status === 200 && victim, `admin lists users (${users.length})`);
  const donor2 = await signIn('donor2@foodsphere.test');
  ok((await admin.patch(`/api/admin/users/${victim?.id}/status`, { status: 'suspended', reason: 'E2E test' })).status === 200, 'admin suspends an account');
  ok((await donor2.get('/api/auth/me')).status === 401, 'suspended user is signed out everywhere');
  ok((await admin.patch(`/api/admin/users/${victim?.id}/status`, { status: 'active', reason: 'E2E test done' })).status === 200, 'admin reactivates the account');
  const me = (await admin.get('/api/auth/me')).json?.user;
  ok((await admin.patch(`/api/admin/users/${me?.id}/status`, { status: 'suspended', reason: 'oops' })).status === 400, 'admin cannot suspend their own account');
  r = await admin.get('/api/admin/audit-logs');
  ok(r.status === 200 && JSON.stringify(r.json).includes('user.suspend'), 'audit log records the suspension');

  console.log('\n— Robustness');
  r = await donor.req('POST', '/api/donations/extract', undefined, '{"text": "' + 'a'.repeat(1_100_000) + '"}');
  ok(r.status === 413, 'request over 1 MB -> 413');
  r = await donor.req('POST', '/api/donations/extract', undefined, '{not json');
  ok(r.status === 400, 'invalid JSON -> 400');
  ok([401, 503].includes((await anon.post('/api/integrations/n8n', { event: 'x' })).status), 'n8n callback is refused without the shared secret (401, or 503 when none is configured)');
  r = await anon.post('/api/auth/forgot-password', { email: 'someone@example.com' });
  ok(r.status === 200 && /reset link has been sent|not set up on this site/.test(r.json?.message ?? ''), 'forgot password answers the same way for any address');
  const flood = new Client('198.51.100.240');
  const codes: number[] = [];
  for (let i = 0; i < 12; i++) codes.push((await flood.post('/api/auth/login', { email: 'nobody@example.com', password: 'wrong-pass-1' })).status);
  ok(codes.slice(0, 10).every((c) => c === 401) && codes.slice(10).every((c) => c === 429), `login rate limit: 10 tries, then 429 (${codes.join(',')})`);
  ok((await signIn('recipient2@foodsphere.test')) instanceof Client, 'other users can still sign in while one address is blocked');

  console.log(`\n${passes} passed, ${fails} failed`);
  console.log(fails ? 'E2E CHECKS FAILED' : 'ALL E2E CHECKS PASSED');
  process.exit(fails ? 1 : 0);
}

main().catch((e) => {
  console.error('E2E run crashed:', e);
  process.exit(1);
});
