import Link from 'next/link';
import { Flag, Mail } from 'lucide-react';
import { ActionButton } from '@/components/app/action-button';
import { EmptyState, PageHeader, Pill, StatusBadge } from '@/components/app/ui';
import { listReports } from '@/lib/admin';
import { CONTACT_TOPICS, listContactMessages } from '@/lib/contact';
import { did, fmtDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Reported Issues — FoodLoop' };

export default function Reports() {
  const reports = listReports();
  const messages = listContactMessages();
  const topic = (k: unknown) => CONTACT_TOPICS.find(([key]) => key === k)?.[1] ?? String(k);
  return (
    <>
      <PageHeader title="Reported Issues" description="Reports from donors, recipients and volunteers, and messages from the public Contact page. Resolutions are recorded in the audit log." />
      {reports.length === 0 ? <EmptyState icon={Flag} title="No reports" /> : (
        <ul className="space-y-3">
          {reports.map((r) => (
            <li key={r.id} className="rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{r.reason}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.donation_id ? <><Link href={`/app/donations/${r.donation_id}`} className="font-medium text-secondary hover:underline">{did(Number(r.donation_id))} · {r.item_name}</Link> · </> : null}
                    by {r.reporter_name} ({r.reporter_role}) · {fmtDateTime(String(r.created_at))}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {r.donation_status && <StatusBadge status={String(r.donation_status)} />}
                  <Pill tone={r.status === 'open' ? 'red' : 'default'}>{r.status === 'open' ? 'Open' : r.status === 'resolved' ? 'Resolved' : 'Dismissed'}</Pill>
                </div>
              </div>
              {r.details && <p className="mt-3 rounded-lg bg-muted p-3 text-sm">{r.details}</p>}
              {r.status === 'open' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <ActionButton endpoint={`/api/admin/reports/${r.id}`} method="PATCH" body={{ status: 'resolved' }} label="Resolve"
                    confirm={{ title: 'Resolve this report', reason: { label: 'Resolution (shared with the reporter)', required: true, field: 'resolution' }, confirmLabel: 'Resolve' }} />
                  <ActionButton endpoint={`/api/admin/reports/${r.id}`} method="PATCH" body={{ status: 'dismissed' }} label="Dismiss" variant="outline"
                    confirm={{ title: 'Dismiss this report', reason: { label: 'Reason (shared with the reporter)', required: true, field: 'resolution' }, confirmLabel: 'Dismiss' }} />
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">{r.resolution} — {r.resolver_name}, {fmtDateTime(String(r.resolved_at))}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <section id="contact" className="mt-12 scroll-mt-24">
        <h2 className="text-lg font-semibold">Contact messages</h2>
        <p className="mt-1 text-sm text-muted-foreground">From the public Contact page (people do not need an account to write). Reply by email, then mark the message handled.</p>
        {messages.length === 0 ? <div className="mt-4"><EmptyState icon={Mail} title="No contact messages" /></div> : (
          <ul className="mt-4 space-y-3">
            {messages.map((m) => (
              <li key={Number(m.id)} className="rounded-xl border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{topic(m.topic)}</p>
                    <p className="text-sm text-muted-foreground">
                      {String(m.name)} · <a className="font-medium text-secondary hover:underline" href={`mailto:${String(m.email)}`}>{String(m.email)}</a> · {fmtDateTime(String(m.created_at))}
                    </p>
                  </div>
                  <Pill tone={m.status === 'new' ? 'red' : 'default'}>{m.status === 'new' ? 'New' : 'Handled'}</Pill>
                </div>
                <p className="mt-3 whitespace-pre-line rounded-lg bg-muted p-3 text-sm">{String(m.message)}</p>
                {m.status === 'new' ? (
                  <div className="mt-3"><ActionButton endpoint={`/api/admin/contact-messages/${m.id}`} method="PATCH" body={{ status: 'handled' }} label="Mark handled" variant="outline" success="Marked as handled." /></div>
                ) : (
                  <p className="mt-3 text-sm text-muted-foreground">Handled by {String(m.handler_name ?? 'an admin')}, {fmtDateTime(String(m.handled_at))}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
