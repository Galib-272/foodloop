import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'crypto';

// scrypt with a per-password random salt. Format: scrypt$N$r$p$salt$hash
const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, KEYLEN, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, 'base64');
  const actual = scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function randomToken(): string {
  return randomBytes(32).toString('base64url');
}

export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

let dummyHash: string | null = null;
/** Runs the same slow scrypt check against a throwaway hash, so a login for an unknown email takes as long as one
 *  for a real account (otherwise response time would reveal which emails are registered). Always returns false. */
export function burnPasswordCheck(password: string): false {
  dummyHash ??= hashPassword('not-a-real-account-password-0');
  verifyPassword(password, dummyHash);
  return false;
}
