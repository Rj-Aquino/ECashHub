import crypto from 'crypto';

/**
 * Hashes a plain-text password using PBKDF2 with SHA-512.
 * Returns the hash formatted as `salt:hash`.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verifies a plain-text password against a stored `salt:hash` combined string.
 */
export function verifyPassword(password: string, combined: string): boolean {
  if (!combined || !combined.includes(':')) {
    return false;
  }
  const [salt, storedHash] = combined.split(':');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === storedHash;
}
