import { NextResponse } from 'next/server';
import { ZodError, type ZodSchema } from 'zod';
import { getCurrentUser, type SessionUser } from './auth';
import type { Role } from './constants';
import { getDb } from './db';
import { sha256 } from './password';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>
  ) {
    super(message);
  }
}

export const badRequest = (msg: string, fields?: Record<string, string>) =>
  new ApiError(400, 'bad_request', msg, fields);
export const forbidden = (msg = 'You do not have permission to perform this action.') =>
  new ApiError(403, 'forbidden', msg);
export const notFound = (msg = 'Not found.') => new ApiError(404, 'not_found', msg);
export const conflict = (msg: string) => new ApiError(409, 'conflict', msg);

/** Consistent JSON error shape: { error: { code, message, fields? } } */
export function errorResponse(e: unknown) {
  if (e instanceof ApiError) {
    return NextResponse.json(
      { error: { code: e.code, message: e.message, fields: e.fields } },
      { status: e.status }
    );
  }
  if (e instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of e.issues) {
      const key = issue.path.join('.') || '_';
      if (!fields[key]) fields[key] = issue.message;
    }
    return NextResponse.json(
      { error: { code: 'validation_error', message: 'Please correct the highlighted fields.', fields } },
      { status: 400 }
    );
  }
  console.error('[api] unexpected error', e);
  // A short error class/code (e.g. SQLITE_BUSY) helps diagnose production failures; it never contains data.
  const raw = e as { code?: unknown; name?: unknown; rawCode?: unknown };
  const ref = [raw?.name, raw?.code, raw?.rawCode]
    .filter((x) => (typeof x === 'string' && /^[A-Za-z0-9_]{2,40}$/.test(x) && x !== 'Error') || typeof x === 'number')
    .join(':') || undefined;
  // TEMPORARY diagnosis of the live sign-in failure (remove after): message with emails, URLs and long tokens stripped.
  const diag = e instanceof Error ? e.message.replace(/\S+@\S+/g, '[email]').replace(/[a-z]+:\/\/\S+/gi, '[url]').replace(/[A-Za-z0-9_\-.]{32,}/g, '[token]').slice(0, 200) : typeof e;
  return NextResponse.json(
    { error: { code: 'server_error', message: 'Something went wrong. Please try again.', ref, diag, rl: lastRateLimitError } },
    { status: 500 }
  );
}

export function apiUser(roles?: Role[]): SessionUser {
  const user = getCurrentUser();
  if (!user) throw new ApiError(401, 'unauthenticated', 'Please sign in.');
  if (user.account_status === 'suspended') throw new ApiError(403, 'suspended', 'Your account is suspended.');
  if (roles && !roles.includes(user.role)) throw forbidden();
  return user;
}

/** JSON request bodies larger than this are refused (413) before they are parsed or validated. */
export const MAX_JSON_BYTES = 1_000_000;
const tooLarge = () => new ApiError(413, 'too_large', 'The request is too large.');

export async function parseBody<T>(req: Request, schema: ZodSchema<T>, maxBytes = MAX_JSON_BYTES): Promise<T> {
  if (Number(req.headers.get('content-length') ?? 0) > maxBytes) throw tooLarge();
  let text: string;
  try {
    text = await req.text();
  } catch {
    throw badRequest('Request body must be valid JSON.');
  }
  if (Buffer.byteLength(text, 'utf8') > maxBytes) throw tooLarge();
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw badRequest('Request body must be valid JSON.');
  }
  return schema.parse(json);
}

export function handle<C = unknown>(fn: (req: Request, ctx: C) => Promise<unknown> | unknown) {
  return async (req: Request, ctx: C) => {
    try {
      const out = await fn(req, ctx);
      if (out instanceof Response) return out;
      return NextResponse.json(out ?? { ok: true });
    } catch (e) {
      return errorResponse(e);
    }
  };
}

/**
 * Fixed-window rate limiter stored in the database, so every serverless instance shares the same counters
 * (an in-memory counter would reset per instance on Vercel). The IP is stored only as a short hash.
 * If the database cannot be reached the request is allowed (fail open) and the error is logged.
 */
let lastRateLimitError = ''; // TEMPORARY diagnosis
export function rateLimit(req: Request, key: string, limit: number, windowMs: number) {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'local';
  const k = `${key}:${sha256(ip).slice(0, 16)}`;
  const now = Date.now();
  let count = 0;
  try {
    const db = getDb();
    count = Number(
      db.prepare(
        `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN rate_limits.reset_at <= ? THEN 1 ELSE rate_limits.count + 1 END,
           reset_at = CASE WHEN rate_limits.reset_at <= ? THEN ? ELSE rate_limits.reset_at END
         RETURNING count`
      ).get(k, now + windowMs, now, now, now + windowMs)?.count ?? 0
    );
    if (Math.random() < 0.02) db.prepare('DELETE FROM rate_limits WHERE reset_at < ?').run(now - 3_600_000);
  } catch (e) {
    console.error('[rate-limit] could not record attempt; allowing request', e instanceof Error ? e.message : e);
    lastRateLimitError = e instanceof Error ? e.message.slice(0, 200) : String(e); // TEMPORARY diagnosis
    return;
  }
  if (count > limit) {
    throw new ApiError(429, 'rate_limited', 'Too many attempts. Please wait a moment and try again.');
  }
}

export function idParam(v: string | undefined): number {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) throw badRequest('Invalid id.');
  return n;
}
