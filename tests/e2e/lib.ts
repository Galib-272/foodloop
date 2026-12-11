/* Shared helpers for the end-to-end suites (tests/e2e/*.ts). */

export const BASE = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
if (/vercel\.app|foodloop/i.test(new URL(BASE).hostname)) {
  console.error('Refusing to run end-to-end tests against a deployed site.');
  process.exit(2);
}
export const PASSWORD = 'Demo@1234';
export let fails = 0;
export let passes = 0;
export function ok(cond: unknown, msg: string) {
  if (cond) passes++;
  else fails++;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${msg}`);
}

export type Res = { status: number; json: any; text: string; headers: Headers };

/** Minimal browser-like client: keeps the session cookie and uses its own IP so rate limits do not collide. */
export class Client {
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
let ipPrefix = '198.51.100';
/** Each suite uses its own address range so the shared login rate limit never mixes them up. */
export const useIpRange = (prefix: string) => { ipPrefix = prefix; };
export async function signIn(email: string): Promise<Client> {
  const c = new Client(`${ipPrefix}.${++ipSeq}`);
  const r = await c.post('/api/auth/login', { email, password: PASSWORD });
  if (r.status !== 200) throw new Error(`login failed for ${email}: ${r.status} ${r.text.slice(0, 200)}`);
  return c;
}

export const inHours = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();
/** Tomorrow at the given hour in Dhaka (UTC+6), so time-of-day rules (receiving hours) don't depend on when tests run. */
export const tomorrowDhaka = (hour: number) => {
  const d = new Date(Date.now() + 6 * 3_600_000 + 86_400_000);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour - 6)).toISOString();
};

export const SAFETY = ['stored', 'not served', 'deadline verified', 'allergens complete'];
export const donationBody = (over: Record<string, unknown> = {}) => ({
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

export function finish(name: string) {
  console.log(`\n${passes} passed, ${fails} failed`);
  console.log(fails ? `${name} FAILED` : `ALL ${name} PASSED`);
  process.exit(fails ? 1 : 0);
}
