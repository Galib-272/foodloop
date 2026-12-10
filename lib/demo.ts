import { getDb, nowIso } from './db';
import { audit } from './audit';
import type { SessionUser } from './auth';
import { acceptRequest, insertDonation, requestDonation, scheduleCollection, type DonationInput } from './donations';
import { getOrgByUser } from './orgs';

/**
 * Keeps the public demo alive. Demo donations have real safe-use deadlines, so after a day or two every listing has
 * expired and recipients and volunteers see empty pages. A refresh publishes a small set of fresh donations through
 * the normal workflow functions (same safety rules, status history, notifications), only while demo mode is on.
 * It never deletes or edits existing data.
 */
export const DEMO_OPEN_TARGET = 4; // fewer open donations than this means the demo looks empty

const SAFETY = ['stored', 'not served', 'deadline verified', 'allergens complete'];
type Template = { donor: 'donor' | 'donor2'; item: string; category: string; qty: number; unit: string; storage: string; hours: number;
  packaging: string; allergens: string; flow?: 'requested' | 'volunteer' };
const TEMPLATES: Template[] = [
  { donor: 'donor', item: 'Chicken Biryani', category: 'Prepared Food', qty: 30, unit: 'portions', storage: 'refrigerated', hours: 8, packaging: 'Sealed food containers', allergens: 'none' },
  { donor: 'donor', item: 'Bread Loaves', category: 'Bakery', qty: 40, unit: 'units', storage: 'ambient', hours: 20, packaging: 'Paper bags', allergens: 'gluten' },
  { donor: 'donor2', item: 'Mixed Vegetables', category: 'Vegetables', qty: 25, unit: 'kg', storage: 'refrigerated', hours: 18, packaging: 'Crates', allergens: 'none' },
  { donor: 'donor2', item: 'Bananas and Guavas', category: 'Fruits', qty: 15, unit: 'kg', storage: 'ambient', hours: 16, packaging: 'Crates', allergens: 'none' },
  { donor: 'donor', item: 'Vegetable Khichuri', category: 'Prepared Food', qty: 24, unit: 'portions', storage: 'refrigerated', hours: 7, packaging: 'Sealed food containers', allergens: 'none', flow: 'requested' },
  { donor: 'donor2', item: 'Dal and Rice Meals', category: 'Prepared Food', qty: 35, unit: 'portions', storage: 'refrigerated', hours: 9, packaging: 'Sealed food containers', allergens: 'none', flow: 'volunteer' },
];

function demoUser(email: string): SessionUser | null {
  const row = getDb()
    .prepare(
      `SELECT u.id, u.full_name, u.email, u.role, u.account_status, u.phone, u.onboarded,
              o.id AS org_id, o.organization_name AS org_name, o.verification_status
       FROM users u LEFT JOIN organizations o ON o.user_id = u.id WHERE u.email = ?`
    )
    .get(email);
  return (row as unknown as SessionUser) ?? null;
}

export function demoStatus() {
  const db = getDb();
  const now = nowIso();
  const open = Number(db.prepare(`SELECT COUNT(*) AS n FROM donations WHERE status IN ('available','requested') AND safe_until > ?`).get(now)?.n ?? 0);
  const tasks = Number(
    db.prepare(`SELECT COUNT(*) AS n FROM collections c JOIN donations d ON d.id = c.donation_id
                WHERE c.assigned_volunteer_id IS NULL AND c.status = 'scheduled' AND d.status = 'scheduled' AND d.safe_until > ?`).get(now)?.n ?? 0
  );
  const demoMode = (db.prepare(`SELECT value FROM settings WHERE key = 'demo_mode'`).get()?.value ?? '0') === '1';
  return { demo_mode: demoMode, open_donations: open, open_volunteer_tasks: tasks, stale: open < DEMO_OPEN_TARGET || tasks === 0 };
}

/** Publishes fresh demo donations when demo mode is on and the demo looks empty (or always, with force). */
export function refreshDemoData(actorId: number | null, force = false) {
  const before = demoStatus();
  if (!before.demo_mode) return { ok: false as const, skipped: 'Demo mode is off. Turn it on in Admin → Settings first.', before, added: 0 };
  if (!force && !before.stale) return { ok: true as const, skipped: 'The demo already has fresh donations.', before, added: 0 };

  const donors = { donor: demoUser('donor@foodsphere.test'), donor2: demoUser('donor2@foodsphere.test') };
  const recipient = demoUser('recipient@foodsphere.test');
  if (!donors.donor || !donors.donor2 || !recipient) return { ok: false as const, skipped: 'The demo accounts are missing.', before, added: 0 };

  const created: { id: number; item: string; flow: string }[] = [];
  const problems: string[] = [];
  for (const t of TEMPLATES) {
    const donor = donors[t.donor]!;
    const org = getOrgByUser(donor.id);
    if (!org || donor.verification_status !== 'verified' || donor.account_status !== 'active') {
      problems.push(`${t.item}: ${donor.email} is not an active, verified donor`);
      continue;
    }
    const input = {
      item_name: t.item, food_category: t.category, quantity_available: t.qty, unit: t.unit,
      available_from: new Date(Date.now() - 5 * 60_000).toISOString(), safe_until: new Date(Date.now() + t.hours * 3600_000).toISOString(),
      storage_requirement: t.storage, pickup_address: org.address, packaging: t.packaging, allergens: t.allergens,
      contact_method: 'Phone call', safety_checks: SAFETY,
    } as unknown as DonationInput;
    try {
      const id = insertDonation(donor, input, 'Demo donation published (demo data refresh)');
      if (t.flow) {
        requestDonation(recipient, id, 'We can collect today.');
        if (t.flow === 'volunteer') {
          const req = getDb().prepare(`SELECT id FROM donation_requests WHERE donation_id = ? AND recipient_id = ? AND status = 'pending'`).get(id, recipient.id);
          acceptRequest(donor, id, Number(req?.id));
          scheduleCollection(donor, id, new Date(Date.now() + 2 * 3600_000).toISOString(), true);
        }
      }
      created.push({ id, item: t.item, flow: t.flow ?? 'available' });
    } catch (e) {
      problems.push(`${t.item}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const after = demoStatus();
  audit(actorId, 'demo.refresh', 'settings', null, actorId ? 'Admin refreshed the demo data' : 'Daily automatic demo refresh',
    { open_before: before.open_donations, open_after: after.open_donations, created: created.length });
  return { ok: problems.length === 0, added: created.length, created, problems, before, after };
}
