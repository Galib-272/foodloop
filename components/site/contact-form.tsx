'use client';

import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FormAlert, selectClass } from '@/components/forms/field';
import { apiFetch } from '@/lib/client';
import { checkForm } from '@/lib/validation';
import { focusFirstError } from '@/lib/form-client';
import { CONTACT_TOPICS, contactSchema } from '@/lib/contact-shared';

const ids: Record<string, string> = { name: 'c-name', email: 'c-email', topic: 'c-topic', message: 'c-message' };

export function ContactForm() {
  const [v, setV] = useState({ name: '', email: '', topic: '', message: '', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<{ text: string; tone: 'error' | 'success' } | null>(null);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof v, val: string) => setV((s) => ({ ...s, [k]: val }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const invalid = checkForm(contactSchema, v);
    if (invalid) {
      setErrors(invalid);
      setAlert({ text: 'Please correct the highlighted fields.', tone: 'error' });
      focusFirstError(invalid, ids);
      return;
    }
    setLoading(true);
    const { data, error } = await apiFetch<{ message: string }>('/api/contact', { body: v });
    setLoading(false);
    if (error) {
      setErrors(error.fields ?? {});
      setAlert({ text: error.message, tone: 'error' });
      return;
    }
    setErrors({});
    setAlert({ text: data!.message, tone: 'success' });
    setV({ name: '', email: '', topic: '', message: '', website: '' });
  }

  return (
    <section className="mt-12 rounded-2xl border bg-card p-6 sm:p-8" aria-labelledby="contact-form-title">
      <h2 id="contact-form-title" className="text-xl font-semibold">Send us a message</h2>
      <p className="mt-1 text-sm text-muted-foreground">Works without an account, including if you cannot sign in. Only FoodLoop administrators read these messages.</p>
      <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
        <FormAlert message={alert?.text} tone={alert?.tone} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="c-name" label="Your name" error={errors.name} required>
            <Input id="c-name" autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field id="c-email" label="Email for our reply" error={errors.email} required>
            <Input id="c-email" type="email" autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
        </div>
        <Field id="c-topic" label="Topic" error={errors.topic} required>
          <select id="c-topic" className={selectClass} value={v.topic} onChange={(e) => set('topic', e.target.value)}>
            <option value="">Choose a topic</option>
            {CONTACT_TOPICS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </Field>
        <Field id="c-message" label="Message" error={errors.message} required hint="At least 20 characters. Please don't include passwords.">
          <Textarea id="c-message" rows={5} value={v.message} onChange={(e) => set('message', e.target.value)} />
        </Field>
        {/* Spam trap: hidden from people and screen readers; bots tend to fill it in. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="c-website">Website</label>
          <input id="c-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} />
        </div>
        <Button type="submit" className="gap-2" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />} Send message
        </Button>
      </form>
    </section>
  );
}
