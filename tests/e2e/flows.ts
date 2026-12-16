/* FoodLoop end-to-end checks, part 2: every remaining journey and edge case.
   Runs after tests/e2e/run.ts on the same freshly seeded server (npm run test:e2e runs both). */

import { Client, donationBody, finish, inHours, ok, signIn, useIpRange } from './lib';

useIpRange('203.0.113');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const today = () => new Date().toISOString().slice(0, 10);

async function publish(donor: Client, over: Record<string, unknown> = {}) {
  const r = await donor.post('/api/donations', donationBody(over));
  if (r.status !== 200) throw new Error(`publish failed: ${r.status} ${r.text.slice(0, 300)}`);
  return Number(r.json.id);
}
async function pendingRequestId(donor: Client, id: number, recipientId?: number) {
  const r = await donor.get(`/api/donations/${id}`);
  return r.json?.requests?.find((x: any) => x.status === 'pending' && (!recipientId || Number(x.recipient_id) === recipientId))?.id;
}
const statusOf = async (c: Client, id: number) => (await c.get(`/api/donations/${id}`)).json?.donation?.status;

async function main() {
  const donor = await signIn('donor@foodsphere.test');
  const donor2 = await signIn('donor2@foodsphere.test');
  const rec = await signIn('recipient@foodsphere.test');
  const rec2 = await signIn('recipient2@foodsphere.test');
  const rec4 = await signIn('recipient4@foodsphere.test'); // organization still pending verification
  const vol = await signIn('volunteer@foodsphere.test');
  const admin = await signIn('admin@foodsphere.test');
  const me = async (c: Client) => (await c.get('/api/auth/me')).json?.user;
  const recId = Number((await me(rec)).id);
  const rec2Id = Number((await me(rec2)).id);
  const rec4Id = Number((await me(rec4)).id);

  console.log('\n— Donor offers a donation directly (AI match → offer → accept / decline)');
  let id = await publish(donor, { item_name: 'E2E bread rolls', food_category: 'Bakery', quantity_available: 40, unit: 'units' });
  let r = await donor.post(`/api/donations/${id}/offer`, { recipient_id: recId });
  ok(r.status === 200, 'donor offers the donation to a matched recipient');
  ok((await donor.post(`/api/donations/${id}/offer`, { recipient_id: recId })).status === 409, 'offering twice -> 409');
  ok((await donor.post(`/api/donations/${id}/offer`, { recipient_id: rec4Id })).status === 400, 'cannot offer to an unverified organization');
  r = await rec.post(`/api/donations/${id}/respond-offer`, { accept: true });
  ok(r.status === 200 && (await statusOf(donor, id)) === 'accepted', 'recipient accepts the offer -> accepted');
  id = await publish(donor, { item_name: 'E2E fruit box', food_category: 'Fruits', quantity_available: 10, unit: 'kg' });
  await donor.post(`/api/donations/${id}/offer`, { recipient_id: rec2Id });
  r = await rec2.post(`/api/donations/${id}/respond-offer`, { accept: false, reason: 'No space today' });
  ok(r.status === 200 && (await statusOf(donor, id)) === 'available', 'recipient declines an offer; the donation stays available');
  const notes = (await donor.get('/api/notifications')).json?.notifications ?? [];
  ok(notes.some((n: any) => /declined the offer/.test(n.message ?? n.body ?? '')), 'donor is notified of the declined offer, with the reason');
  ok((await rec.post(`/api/donations/${id}/respond-offer`, { accept: true })).status === 404, 'responding to an offer you never got -> 404');

  console.log('\n— Volunteer delivery (claim → at pickup → collected → delivered → recipient confirms)');
  id = await publish(donor, { item_name: 'E2E rice and dal', quantity_available: 30 });
  await rec.post(`/api/donations/${id}/request`, {});
  await donor.post(`/api/donations/${id}/accept`, { request_id: await pendingRequestId(donor, id) });
  r = await rec.post(`/api/donations/${id}/schedule`, { pickup_time: inHours(1), needs_volunteer: true });
  ok(r.status === 200, 'recipient schedules pickup and asks for a volunteer');
  r = await vol.get('/app/tasks');
  ok(r.status === 200 && r.text.includes('E2E rice and dal'), 'volunteer sees the open task on the Tasks page');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'at_pickup' })).status === 409, 'cannot be "at pickup" before claiming the task');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'claim' })).status === 200, 'volunteer claims the task');
  ok(JSON.stringify((await vol.get('/api/collections')).json).includes(`"donation_id":${id}`), "the claimed task is in the volunteer's task list");
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'claim' })).status === 409, 'a task cannot be claimed twice');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'delivered', quantity: 30 })).status === 409, 'cannot deliver before collecting');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'at_pickup' })).status === 200, 'volunteer arrives at pickup');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'collected', quantity: 30 })).status === 200, 'volunteer marks collected');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'delivered', quantity: 99 })).status === 400, 'cannot report delivering more than was donated');
  ok((await vol.post(`/api/donations/${id}/task`, { action: 'delivered', quantity: 30 })).status === 200, 'volunteer reports delivery');
  r = await rec.post(`/api/donations/${id}/confirm-delivery`, { quantity_received: 28, as_expected: false, discrepancy: '2 portions spilled' });
  ok(r.status === 200 && (await statusOf(donor, id)) === 'delivered', 'recipient confirms 28 of 30 with a note -> delivered');
  ok((await (await signIn('volunteer@foodsphere.test')).get(`/api/donations/${id}`)).status === 200, 'assigned volunteer can still open the delivered donation');

  console.log('\n— Several requests, reject, withdraw, cancel');
  id = await publish(donor, { item_name: 'E2E vegetable biryani' });
  ok((await rec.post(`/api/donations/${id}/request`, {})).status === 200 && (await rec2.post(`/api/donations/${id}/request`, {})).status === 200, 'two recipients request the same donation');
  r = await donor.post(`/api/donations/${id}/reject`, { request_id: await pendingRequestId(donor, id, rec2Id), reason: 'Too far for today' });
  ok(r.status === 200, 'donor rejects one request with a reason');
  ok((await rec.post(`/api/donations/${id}/withdraw`, {})).status === 200, 'the other recipient withdraws');
  ok((await statusOf(donor, id)) === 'available', 'with no requests left the donation is available again');
  ok((await donor.post(`/api/donations/${id}/cancel`, { reason: 'Food used in-house' })).status === 200 && (await statusOf(donor, id)) === 'cancelled', 'donor cancels -> cancelled');
  ok((await rec.post(`/api/donations/${id}/request`, {})).status === 409, 'a cancelled donation cannot be requested');

  console.log('\n— Failed pickup');
  id = await publish(donor, { item_name: 'E2E chicken curry', food_category: 'Meat', storage_requirement: 'refrigerated' });
  r = await rec.post(`/api/donations/${id}/request`, {});
  ok(r.status === 400 && /does not accept Meat/.test(r.json?.error?.message ?? ''), 'recipient who does not accept meat cannot request it (safety rule)');
  r = await rec2.post(`/api/donations/${id}/request`, {});
  ok(r.status === 400, 'storage and category safety rules run before any request');
  id = await publish(donor, { item_name: 'E2E dal makhani' });
  await rec.post(`/api/donations/${id}/request`, {});
  await donor.post(`/api/donations/${id}/accept`, { request_id: await pendingRequestId(donor, id) });
  await donor.post(`/api/donations/${id}/schedule`, { pickup_time: inHours(1) });
  r = await rec.post(`/api/donations/${id}/failed`, { reason: 'Van broke down' });
  ok(r.status === 200 && (await statusOf(donor, id)) === 'failed', 'a failed pickup is recorded -> failed');

  console.log('\n— Verification and permissions between users');
  id = await publish(donor, { item_name: 'E2E samosas', food_category: 'Prepared Food' });
  r = await rec4.post(`/api/donations/${id}/request`, {});
  ok(r.status === 403, `an organization pending verification cannot request food (${r.status})`);
  ok((await donor2.patch(`/api/donations/${id}`, donationBody({ item_name: 'Hijacked' }))).status === 403, "a donor cannot edit another donor's donation");
  ok((await donor2.post(`/api/donations/${id}/cancel`, { reason: 'x' })).status === 403, "a donor cannot cancel another donor's donation");
  await rec.post(`/api/donations/${id}/request`, {});
  await donor.post(`/api/donations/${id}/accept`, { request_id: await pendingRequestId(donor, id) });
  r = await rec2.get(`/api/donations/${id}`);
  ok(r.status === 403, 'once accepted, other recipients can no longer open the donation');
  ok((await rec2.post(`/api/donations/${id}/confirm-delivery`, { quantity_received: 1, as_expected: true })).status >= 400, 'another recipient cannot confirm delivery');
  r = await vol.get(`/api/donations/${id}`);
  ok(r.status === 403 || r.json?.donation?.contact_method == null, 'an unassigned volunteer sees no contact details');
  ok((await donor.patch(`/api/donations/${id}`, donationBody())).status === 409, 'an accepted donation can no longer be edited');
  const org4 = (await admin.get('/api/admin/users')).json?.users?.find((u: any) => u.email === 'recipient4@foodsphere.test');
  r = await admin.patch(`/api/admin/users/${org4?.id}/verification`, { status: 'verified', reason: 'Documents checked' });
  ok(r.status === 200, 'admin verifies the pending organization');
  const id2 = await publish(donor, { item_name: 'E2E chapati', food_category: 'Bakery', unit: 'units' });
  ok((await rec4.post(`/api/donations/${id2}/request`, {})).status === 200, 'after verification the organization can request food');

  console.log('\n— Safe-use deadline expiry (waits about a minute)');
  id = await publish(donor, { item_name: 'E2E short-life salad', food_category: 'Vegetables', available_from: inHours(-0.01), safe_until: new Date(Date.now() + 50_000).toISOString() });
  ok((await statusOf(donor, id)) === 'available', 'short-life donation is available');
  await sleep(56_000);
  r = await rec.post(`/api/donations/${id}/request`, {});
  ok(r.status === 409, 'after the deadline it cannot be requested');
  ok((await statusOf(donor, id)) === 'expired', 'the system marks it expired');
  const dn = (await donor.get('/api/notifications')).json?.notifications ?? [];
  ok(dn.some((n: any) => /passed its safe-use deadline/.test(n.message ?? n.body ?? '')), 'donor is told it expired');

  console.log('\n— Report a problem');
  r = await rec.post(`/api/donations/${id2}/report`, { reason: 'Wrong quantity listed', details: 'Listed 25, saw 10' });
  ok(r.status === 200, 'a user reports a donation');
  const an = (await admin.get('/api/notifications')).json?.notifications ?? [];
  ok(an.some((n: any) => /was reported/.test(n.message ?? n.body ?? '')), 'admins are notified of the report');
  ok((await rec.post(`/api/donations/${id2}/report`, { reason: 'x' })).status === 400, 'a report needs a real reason');

  console.log('\n— Inventory');
  r = await donor.post('/api/inventory', { item_name: 'E2E yoghurt', food_category: 'Dairy', quantity: 12, unit: 'units', recorded_date: today(), safe_until: inHours(30), storage_requirement: 'refrigerated' });
  const inv = Number(r.json?.id);
  ok(r.status === 200 && inv, 'donor adds an inventory item');
  ok(JSON.stringify((await donor.get('/api/inventory')).json).includes('E2E yoghurt'), 'inventory list shows it');
  ok((await donor.patch(`/api/inventory/${inv}`, { action: 'sold', quantity: 12 })).status === 200, 'item marked sold');
  ok((await donor2.patch(`/api/inventory/${inv}`, { action: 'wasted' })).status >= 403, "another donor cannot change it");
  ok((await donor.req('DELETE', `/api/inventory/${inv}`)).status === 200, 'item deleted');
  ok((await donor.post('/api/inventory', { item_name: 'x', food_category: 'Dairy', quantity: -1, unit: 'units', recorded_date: 'today', storage_requirement: 'cold' })).status === 400, 'invalid inventory input is refused');

  console.log('\n— Sales history CSV import');
  const tpl = await new Client('203.0.113.200').get('/api/forecasts/template');
  const header = tpl.text.trim().split(/\r?\n/)[0];
  const row = (d: string) => header.split(',').map((c) => ({ date: d, food_category: 'Bakery', purchase_quantity: '50', units_sold: '42', waste_quantity: '8', shelf_life_days: '2', storage_temperature: '25', promotion: '0', weather: 'Sunny' } as Record<string, string>)[c.trim()] ?? '').join(',');
  const csv = [header, row('2026-01-02'), row('2026-01-03')].join('\n');
  r = await donor.post('/api/forecasts/import-data', { file_name: 'history.csv', mode: 'validate', content: csv });
  ok(r.status === 200 && !r.json?.errors?.length, `CSV validates (${JSON.stringify(r.json?.summary ?? r.json?.valid_rows ?? '').slice(0, 60)})`);
  r = await donor.post('/api/forecasts/import-data', { file_name: 'history.csv', mode: 'import', content: csv });
  ok(r.status === 200, 'CSV imports');
  r = await donor.post('/api/forecasts/import-data', { file_name: 'history.csv', mode: 'validate', content: 'name,colour\nx,y' });
  ok(r.status === 200 && r.json?.missingColumns?.length >= 4 && r.json?.summary?.valid === 0, `a CSV with the wrong columns is flagged: missing ${r.json?.missingColumns?.join(', ')}`);
  ok((await donor.post('/api/forecasts/import-data', { file_name: 'history.xlsx', mode: 'validate', content: 'a' })).status === 400, 'only .csv files are accepted');

  console.log('\n— Forecasts');
  r = await donor.post('/api/forecasts/predict', { category: 'all', date: new Date(Date.now() + 86400_000).toISOString().slice(0, 10), weather: 'Rainy', promotion: true });
  ok(r.status === 200, 'forecast for all categories');
  ok((await donor.post('/api/forecasts/predict', { category: 'Bakery', date: '2026/01/01' })).status === 400, 'forecast date format is validated');
  r = await donor.get('/api/forecasts');
  const fid = r.json?.forecasts?.[0]?.id;
  ok(r.status === 200 && fid, 'saved forecasts are listed');
  ok((await donor.get(`/api/forecasts/${fid}`)).status === 200, 'a saved forecast opens');
  ok((await donor.get('/api/forecasts/series?category=Bakery')).status === 200, 'history series loads');
  ok((await donor2.get(`/api/forecasts/${fid}`)).status >= 403, "another donor cannot open someone else's forecast");

  console.log('\n— Matching recommendations and analytics');
  r = await rec.post('/api/matches/recommend', {});
  ok(r.status === 200 && Array.isArray(r.json?.recommendations), `recipient gets recommended donations (${r.json?.recommendations?.length})`);
  ok((await donor.get('/api/analytics/donor')).status === 200, 'donor analytics');
  ok((await rec.get('/api/analytics/recipient')).status === 200, 'recipient analytics');
  ok((await admin.get('/api/analytics/platform')).status === 200, 'platform analytics');
  ok((await donor.get('/api/analytics/platform')).status === 403, 'donors cannot see platform analytics');
  ok((await admin.get('/api/admin/model-monitoring')).status === 200, 'AI model monitoring');
  ok((await admin.get('/api/admin/donations')).status === 200 && (await admin.get('/api/organizations')).status === 200, 'admin donation and organization lists');

  console.log('\n— Notifications');
  r = await rec.get('/api/notifications');
  const unread = (r.json?.notifications ?? []).filter((n: any) => !n.read_at && !n.is_read).length;
  ok(r.status === 200 && unread > 0, `recipient has unread notifications (${unread})`);
  ok((await rec.patch('/api/notifications', { all: true })).status === 200, 'mark all as read');
  r = await rec.get('/api/notifications');
  ok((r.json?.notifications ?? []).every((n: any) => n.read_at || n.is_read), 'all notifications are read');

  console.log('\n— Organization profile');
  r = await donor.get('/api/organizations/me');
  const org = r.json?.organization;
  ok(r.status === 200 && org?.organization_name, `donor organization: ${org?.organization_name}`);
  const upd = { organization_name: org.organization_name, organization_type: org.organization_type, address: org.address, area: org.area, latitude: org.latitude, longitude: org.longitude, phone: org.phone ?? '', contact_person: 'E2E Contact', operating_hours_open: org.operating_hours_open, operating_hours_close: org.operating_hours_close };
  ok((await donor.patch('/api/organizations/me', upd)).status === 200, 'donor updates the contact person');
  ok((await donor.get('/api/organizations/me')).json?.organization?.contact_person === 'E2E Contact', 'the change is saved');

  console.log('\n— New account: register, onboarding, verification, password change, sign out');
  const email = `e2e-${Date.now()}@example.com`;
  const fresh = new Client('203.0.113.150');
  r = await fresh.post('/api/auth/register', { full_name: 'E2E Bakery Owner', email, password: 'Start1234', confirm_password: 'Start1234', role: 'donor', phone: '', accept_terms: true });
  ok(r.status === 200 && r.json?.redirect === '/onboarding', 'a new donor registers and is sent to onboarding');
  ok((await fresh.post('/api/auth/register', { full_name: 'Dup', email, password: 'Start1234', confirm_password: 'Start1234', role: 'donor', accept_terms: true })).status === 409, 'the same email cannot register twice');
  r = await fresh.get('/app');
  ok([302, 307].includes(r.status) && /onboarding/.test(r.headers.get('location') ?? ''), 'the app sends an un-onboarded donor to onboarding');
  r = await fresh.get('/onboarding');
  ok(r.status === 200 && r.text.includes('Tell us about your business') && r.text.includes('organization_name') && !r.text.includes('This page could not load'),
    'the onboarding form renders for a new donor');
  for (const path of ['/app/donations/new', '/app/analytics', '/app/settings']) {
    r = await fresh.get(path);
    ok([302, 307].includes(r.status) && /onboarding/.test(r.headers.get('location') ?? ''), `${path} also sends an un-onboarded donor to onboarding`);
  }
  r = await fresh.post('/api/organizations/me', { organization_name: 'E2E Corner Bakery', organization_type: 'Bakery', address: 'Road 2, Dhanmondi', area: 'Dhanmondi', phone: '', contact_person: 'E2E Owner', operating_hours_open: '08:00', operating_hours_close: '22:00' });
  ok(r.status === 200, `onboarding creates the business profile (${r.status} ${r.json?.error?.message ?? ''})`);
  ok((await fresh.post('/api/donations', donationBody())).status === 403, 'an unverified donor cannot publish yet');
  const otherDevice = new Client('203.0.113.154');
  ok((await otherDevice.post('/api/auth/login', { email, password: 'Start1234' })).status === 200, 'the same account is also signed in on another device');
  ok((await fresh.patch('/api/account', { full_name: 'E2E Bakery Owner', current_password: 'Wrong999', new_password: 'Better5678' })).status === 400, 'password change needs the current password');
  ok((await fresh.patch('/api/account', { full_name: 'E2E Bakery Owner', current_password: 'Start1234', new_password: 'Better5678' })).status === 200, 'password changed');
  ok((await new Client('203.0.113.151').post('/api/auth/login', { email, password: 'Start1234' })).status === 401, 'the old password no longer works');
  ok((await otherDevice.get('/api/auth/me')).status === 401 && (await fresh.get('/api/auth/me')).status === 200, 'changing the password signs out the other device, not this one');
  const again = new Client('203.0.113.152');
  ok((await again.post('/api/auth/login', { email, password: 'Better5678' })).status === 200, 'the new password works');
  ok((await again.post('/api/auth/logout', {})).status === 200 && (await again.get('/api/auth/me')).status === 401, 'signing out ends the session');
  ok((await new Client('203.0.113.153').post('/api/auth/reset-password', { token: 'not-a-real-token-123', password: 'Reset1234', confirm_password: 'Reset1234' })).status === 400, 'a fake reset token is refused');

  console.log('\n— Admin settings');
  r = await admin.get('/api/admin/settings');
  const settings = r.json;
  ok(r.status === 200 && settings?.csv_max_kb, `settings load (CSV limit ${settings?.csv_max_kb} KB)`);
  ok((await admin.patch('/api/admin/settings', { csv_max_kb: 10, demo_mode: true })).status === 400, 'settings are validated');
  ok((await admin.patch('/api/admin/settings', { csv_max_kb: settings?.csv_max_kb, demo_mode: !!settings?.demo_mode })).status === 200, 'settings save');
  ok((await rec.patch('/api/admin/settings', { csv_max_kb: 100, demo_mode: false })).status === 403, 'only admins change settings');

  console.log('\n— Untrusted text is shown safely');
  id = await publish(donor, { item_name: '<script>alert(1)</script> Pitha', description: '<img src=x onerror=alert(2)>' });
  r = await donor.get(`/app/donations/${id}`);
  ok(r.status === 200 && !r.text.includes('<script>alert(1)</script>') && !r.text.includes('<img src=x onerror'), 'HTML typed into a donation is escaped on the page');

  console.log('\n— Sign-up reports every problem at once');
  r = await new Client('203.0.113.160').post('/api/auth/register', { full_name: 'Q', email: 'bad', password: '12345678', confirm_password: 'different', role: 'donor', accept_terms: true });
  const ef = r.json?.error?.fields ?? {};
  ok(r.status === 400 && ef.password && ef.confirm_password && ef.email && ef.full_name, `all field errors in one answer: ${Object.keys(ef).join(', ')}`);
  r = await new Client('203.0.113.161').post('/api/auth/register', { full_name: '', email: '', password: '', confirm_password: '', role: '', accept_terms: false });
  ok(r.json?.error?.fields?.confirm_password === 'Confirm your password.', 'an empty confirmation is reported alongside the other errors');

  console.log('\n— Public contact form');
  const visitor = new Client('203.0.113.170');
  r = await visitor.post('/api/contact', { name: 'A', email: 'x', topic: 'nope', message: 'short' });
  ok(r.status === 400 && ['name', 'email', 'topic', 'message'].every((k) => r.json?.error?.fields?.[k]), 'contact form validates every field');
  r = await visitor.post('/api/contact', { name: 'Rahim Uddin', email: 'rahim@example.com', topic: 'account', message: 'I cannot sign in to my donor account since yesterday, please help.' });
  ok(r.status === 200 && /reached the FoodLoop team/.test(r.json?.message ?? ''), 'a visitor without an account can send a message');
  r = await visitor.post('/api/contact', { name: 'Spam Bot', email: 'bot@example.com', topic: 'other', message: 'Buy cheap things now at our wonderful store today', website: 'http://spam.example' });
  ok(r.status === 200, 'bots that fill the hidden field get a normal answer');
  ok((await visitor.post('/api/contact', { name: 'Rahim Uddin', email: 'rahim@example.com', topic: 'account', message: 'Third message: the earlier mistyped form did not count.' })).status === 200, 'mistyped submissions do not count toward the limit');
  ok((await visitor.post('/api/contact', { name: 'Rahim Uddin', email: 'rahim@example.com', topic: 'account', message: 'Fourth message within half an hour, should be limited.' })).status === 429, 'the contact form is rate limited (3 per 30 minutes)');
  let inbox = (await admin.get('/app/admin/reports')).text;
  ok(inbox.includes('Rahim Uddin') && !inbox.includes('Spam Bot'), 'admins see the real message and not the bot message');
  ok(((await admin.get('/api/notifications')).json?.notifications ?? []).some((n: any) => n.title === 'New contact message'), 'admins are notified of new contact messages');
  const cid = inbox.match(/\/api\/admin\/contact-messages\/(\d+)/)?.[1];
  ok((await rec.patch(`/api/admin/contact-messages/${cid}`, { status: 'handled' })).status === 403, 'only admins can handle contact messages');
  ok((await admin.patch(`/api/admin/contact-messages/${cid}`, { status: 'handled' })).status === 200, 'admin marks the message handled');
  ok((await admin.patch(`/api/admin/contact-messages/${cid}`, { status: 'handled' })).status === 404, 'handling twice is refused');

  console.log('\n— Demo data refresh');
  ok((await rec.get('/api/admin/demo-refresh')).status === 403 && (await rec.post('/api/admin/demo-refresh', {})).status === 403, 'only admins can refresh demo data');
  r = await admin.get('/api/admin/demo-refresh');
  ok(r.status === 200 && r.json?.demo_mode === true, `demo status: ${r.json?.open_donations} open donations, ${r.json?.open_volunteer_tasks} volunteer tasks`);
  const cron = new Client('203.0.113.210');
  const c1 = await cron.get('/api/cron/demo-refresh');
  const c2 = await cron.get('/api/cron/demo-refresh');
  ok(c1.status === 200 && c2.status === 200 && c2.json?.added === 0, `daily refresh is safe to repeat (first added ${c1.json?.added}, second added ${c2.json?.added})`);
  r = await admin.post('/api/admin/demo-refresh', {});
  const flowsMade = (r.json?.created ?? []).map((x: any) => x.flow).sort().join(',');
  ok(r.status === 200 && r.json?.ok && r.json?.added === 6, `admin refresh adds 6 demo donations (${r.json?.problems?.join('; ') || 'no problems'})`);
  ok(flowsMade === 'available,available,available,available,requested,volunteer', `through the real workflow: ${flowsMade}`);
  ok(JSON.stringify((await rec.get('/api/donations')).json).includes('Bananas and Guavas'), 'recipients see the fresh donations');
  ok((await vol.get('/app/tasks')).text.includes('Dal and Rice Meals'), 'volunteers see a fresh open task');
  r = await admin.get('/api/admin/demo-refresh');
  ok(r.json?.stale === false && r.json?.open_volunteer_tasks >= 1, `afterwards the demo is fresh (${r.json?.open_donations} open, ${r.json?.open_volunteer_tasks} task)`);
  const st = (await admin.get('/api/admin/settings')).json;
  await admin.patch('/api/admin/settings', { csv_max_kb: st.csv_max_kb, demo_mode: false });
  r = await admin.post('/api/admin/demo-refresh', {});
  ok(r.status === 200 && r.json?.ok === false && r.json?.added === 0 && /Demo mode is off/.test(r.json?.skipped ?? ''), 'with demo mode off nothing is added');
  await admin.patch('/api/admin/settings', { csv_max_kb: st.csv_max_kb, demo_mode: true });
  ok(JSON.stringify((await admin.get('/api/admin/audit-logs')).json).includes('demo.refresh'), 'refreshes are recorded in the audit log');

  finish('FLOW CHECKS');
}

main().catch((e) => {
  console.error('Flow checks crashed:', e);
  process.exit(1);
});
