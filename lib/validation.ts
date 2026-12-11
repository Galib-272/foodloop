import { z } from 'zod';
import { BUSINESS_TYPES, FOOD_CATEGORIES, ORG_TYPES, STORAGE, UNITS } from './constants';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM (24-hour).');
const trimmed = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `${label} is required.`).max(max, `${label} is too long.`);

/** Password rules shared by sign-up, password reset and account settings (browser and server). */
export const passwordRule = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .max(128, 'Use at most 128 characters.')
  .regex(/[A-Za-z]/, 'Add at least one letter.')
  .regex(/\d/, 'Add at least one number.');

/** Checked alongside the other fields (as an intersection), so a missing or different confirmation is reported in
 *  the same pass as every other field error, not only after everything else is valid. */
export const confirmPasswordRule = z
  .object({ password: z.unknown(), confirm_password: z.unknown() })
  .superRefine((d, ctx) => {
    if (!d.confirm_password) ctx.addIssue({ code: 'custom', path: ['confirm_password'], message: 'Confirm your password.' });
    else if (d.password !== d.confirm_password) ctx.addIssue({ code: 'custom', path: ['confirm_password'], message: 'Passwords do not match.' });
  });

export const registerSchema = z
  .object({
    full_name: trimmed(2, 100, 'Full name'),
    email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(160),
    password: passwordRule,
    confirm_password: z.string(),
    role: z.enum(['donor', 'recipient', 'volunteer'], {
      errorMap: () => ({ message: 'Choose an account type.' }),
    }),
    phone: z
      .string()
      .trim()
      .max(20)
      .regex(/^$|^\+?[0-9\s-]{7,20}$/, 'Enter a valid phone number.')
      .optional(),
    accept_terms: z.literal(true, {
      errorMap: () => ({ message: 'You must accept the Terms and Privacy Policy.' }),
    }),
  })
  .and(confirmPasswordRule);

export const resetPasswordSchema = z
  .object({ token: z.string().min(10, 'This reset link is invalid.'), password: passwordRule, confirm_password: z.string() })
  .and(confirmPasswordRule);

export const forgotPasswordSchema = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email address.') });

/** First error message per field, in the shape the forms show (used by the API and by the forms before sending). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

/** Validates in the browser with the same schema the server uses; null when valid. */
export function checkForm(schema: z.ZodTypeAny, data: unknown): Record<string, string> | null {
  const r = schema.safeParse(data);
  return r.success ? null : fieldErrors(r.error);
}

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

const orgBase = {
  organization_name: trimmed(2, 120, 'Name'),
  address: trimmed(5, 200, 'Address'),
  area: trimmed(2, 80, 'Area or city'),
  latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
  longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
  phone: z.string().trim().max(20).optional(),
  contact_person: trimmed(2, 100, 'Contact person'),
  operating_hours_open: time,
  operating_hours_close: time,
  verification_details: z.string().trim().max(500).optional(),
};

export const donorOrgSchema = z.object({
  ...orgBase,
  organization_type: z.enum(BUSINESS_TYPES, { errorMap: () => ({ message: 'Choose a business type.' }) }),
});

export const recipientOrgSchema = z.object({
  ...orgBase,
  organization_type: z.enum(ORG_TYPES, { errorMap: () => ({ message: 'Choose an organization type.' }) }),
  accepted_categories: z.array(z.enum(FOOD_CATEGORIES)).min(1, 'Choose at least one food category.'),
  storage_capabilities: z.array(z.enum(STORAGE)).min(1, 'Choose at least one storage capability.'),
  receiving_capacity: z.coerce.number().positive('Capacity must be greater than 0.').max(100000),
  required_quantity: z.coerce.number().min(0).max(100000),
});

export const inventorySchema = z.object({
  item_name: trimmed(2, 120, 'Item name'),
  food_category: z.enum(FOOD_CATEGORIES),
  quantity: z.coerce.number().min(0, 'Quantity cannot be negative.').max(1_000_000),
  unit: z.enum(UNITS),
  recorded_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD.'),
  safe_until: z.string().optional().nullable(),
  shelf_life_days: z.coerce.number().min(0).max(3650).optional().nullable(),
  storage_requirement: z.enum(STORAGE),
});

export const donationSchema = z
  .object({
    item_name: trimmed(2, 120, 'Food item name'),
    food_category: z.enum(FOOD_CATEGORIES, { errorMap: () => ({ message: 'Choose a food category.' }) }),
    quantity_available: z.coerce.number().positive('Quantity must be greater than 0.').max(100000),
    unit: z.enum(UNITS),
    prepared_at: z.string().optional().nullable(),
    available_from: z.string().min(1, 'Available-from time is required.'),
    safe_until: z.string().min(1, 'A verified safe-use deadline is required.'),
    storage_requirement: z.enum(STORAGE),
    pickup_address: trimmed(5, 200, 'Pickup address'),
    area: z.string().trim().max(80).optional(),
    latitude: z.coerce.number().min(-90).max(90).nullable().optional(),
    longitude: z.coerce.number().min(-180).max(180).nullable().optional(),
    description: z.string().trim().max(1000).optional(),
    packaging: trimmed(2, 200, 'Packaging information'),
    allergens: z.string().trim().max(200).optional(),
    handling_instructions: z.string().trim().max(500).optional(),
    contact_method: trimmed(2, 120, 'Contact method'),
    notes: z.string().trim().max(500).optional(),
    forecast_id: z.coerce.number().int().positive().optional().nullable(),
    inventory_id: z.coerce.number().int().positive().optional().nullable(),
    safety_checks: z
      .array(z.string())
      .refine((a) => a.length >= 4, 'Please confirm every food-safety statement.'),
  })
  .superRefine((d, ctx) => {
    const safe = Date.parse(d.safe_until);
    const from = Date.parse(d.available_from);
    if (Number.isNaN(safe)) ctx.addIssue({ code: 'custom', path: ['safe_until'], message: 'Invalid date/time.' });
    else if (safe <= Date.now())
      ctx.addIssue({ code: 'custom', path: ['safe_until'], message: 'The safe-use deadline has already passed.' });
    if (Number.isNaN(from)) ctx.addIssue({ code: 'custom', path: ['available_from'], message: 'Invalid date/time.' });
    else if (!Number.isNaN(safe) && from >= safe)
      ctx.addIssue({ code: 'custom', path: ['available_from'], message: 'Must be before the safe-use deadline.' });
  });

export const SAFETY_CHECKS = [
  'The food has been stored at the correct temperature since preparation.',
  'The food has not been served to customers or left out unsafely.',
  'The safe-use deadline entered is accurate and verified by me.',
  'Allergen and packaging information is complete to the best of my knowledge.',
];
