import { z } from 'zod';

/** Contact form rules, shared by the browser form and the API. */
export const CONTACT_TOPICS = [
  ['account', "I can't sign in / account help"],
  ['partnership', 'Joining as a business or organization'],
  ['donation', 'A question about a donation'],
  ['other', 'Something else'],
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(100, 'Name is too long.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address so we can reply.').max(160),
  topic: z.enum(['account', 'partnership', 'donation', 'other'], { errorMap: () => ({ message: 'Choose a topic.' }) }),
  message: z.string().trim().min(20, 'Please write at least 20 characters.').max(2000, 'Please keep it under 2,000 characters.'),
  website: z.string().max(200).optional(), // hidden from people; bots that fill it in are ignored
});

