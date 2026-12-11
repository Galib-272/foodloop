import type { z } from 'zod';
import { CONTACT_TOPICS, type contactSchema } from './contact-shared';

export { CONTACT_TOPICS, contactSchema } from './contact-shared';
import { getDb, nowIso } from './db';
import { audit, notify } from './audit';

export function saveContactMessage(m: z.infer<typeof contactSchema>) {
  const db = getDb();
  const id = Number(
    db.prepare('INSERT INTO contact_messages (name, email, topic, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(m.name, m.email, m.topic, m.message, 'new', nowIso()).lastInsertRowid
  );
  for (const a of db.prepare(`SELECT id FROM users WHERE role = 'admin' AND account_status = 'active'`).all())
    notify(Number(a.id), 'New contact message', `${m.name} wrote about: ${CONTACT_TOPICS.find(([k]) => k === m.topic)?.[1]}`, '/app/admin/reports#contact');
  return id;
}

export function listContactMessages(limit = 100) {
  return getDb()
    .prepare(`SELECT c.*, u.full_name AS handler_name FROM contact_messages c LEFT JOIN users u ON u.id = c.handled_by
              ORDER BY CASE c.status WHEN 'new' THEN 0 ELSE 1 END, c.created_at DESC LIMIT ?`)
    .all(limit);
}

export function markContactHandled(adminId: number, id: number) {
  const r = getDb().prepare(`UPDATE contact_messages SET status = 'handled', handled_by = ?, handled_at = ? WHERE id = ? AND status = 'new'`)
    .run(adminId, nowIso(), id);
  if (Number(r.changes) > 0) audit(adminId, 'contact.handled', 'contact_message', id, null, { status: 'handled' });
  return Number(r.changes) > 0;
}
