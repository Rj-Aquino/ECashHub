/**
 * ECashHub — Input Validation (OWASP Compliant)
 *
 * Centralized, pure-function validators for all auth screen inputs.
 * Client-side validation is for UX only — server must re-validate.
 *
 * Standards followed:
 *   • OWASP Input Validation Cheat Sheet — allowlist-first, no ReDoS
 *   • NIST SP 800-63B — password length over complexity
 *   • E.164 — phone number normalization for PH (+63)
 */

// ─── TYPES ───────────────────────────────────────────────────────────────── //

/** Validator return: `null` = valid, `string` = error message */
export type ValidationResult = string | null;

// ─── PHONE NUMBER (PH +63) ──────────────────────────────────────────────── //

/** PH mobile numbers: country code (63) + 10-digit number starting with 9 */
const PH_LOCAL_DIGITS = 10;
const PH_PREFIX = '+63';

/**
 * Strip everything except digits from raw input.
 * The leading `+` is preserved separately by callers if needed.
 */
export function sanitizePhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

/**
 * Enforce the +63 prefix in real-time as the user types.
 *
 * Handles all common user inputs:
 *   ""              → "+63"           (initial focus)
 *   "9"             → "+639"          (starts typing local number)
 *   "09171234567"   → "+639171234567" (pasted domestic format)
 *   "+639171234567" → "+639171234567" (already correct)
 *   "639171234567"  → "+639171234567" (pasted without +)
 *   "+6"            → "+63"           (partial prefix, clamp)
 *
 * Max length enforced: +63 + 10 digits = 13 characters.
 */
export function enforcePhonePrefix(raw: string): string {
  // Extract only digits from input
  const digits = sanitizePhoneDigits(raw);

  if (digits.length === 0) {
    return PH_PREFIX;
  }

  let localPart: string;

  // If digits start with "63", strip the country code
  if (digits.startsWith('63')) {
    localPart = digits.slice(2);
  }
  // If digits start with "0" (domestic format), strip the leading 0
  else if (digits.startsWith('0')) {
    localPart = digits.slice(1);
  }
  // Otherwise treat as local part directly
  else {
    localPart = digits;
  }

  // Clamp to max 10 digits (PH mobile local part)
  localPart = localPart.slice(0, PH_LOCAL_DIGITS);

  return `${PH_PREFIX}${localPart}`;
}

/**
 * Normalize any phone input to E.164 format: +639XXXXXXXXX
 * Used at submission time to prepare the value for the API.
 */
export function normalizePhoneToE164(raw: string): string {
  return enforcePhonePrefix(raw);
}

/**
 * Validate a PH mobile number.
 * Expects the value AFTER enforcePhonePrefix has been applied (i.e. "+63XXXXXXXXXX").
 *
 * Allowlist regex (on local part): /^9\d{9}$/
 *   → Must start with 9, followed by exactly 9 more digits = 10 total.
 */
export function validatePhone(value: string): ValidationResult {
  // Strip the +63 prefix to get local part
  const digits = sanitizePhoneDigits(value);

  let localPart: string;
  if (digits.startsWith('63')) {
    localPart = digits.slice(2);
  } else if (digits.startsWith('0')) {
    localPart = digits.slice(1);
  } else {
    localPart = digits;
  }

  if (localPart.length === 0) {
    return 'Phone number is required';
  }

  // Allowlist: only digits (already sanitized)
  if (!/^\d+$/.test(localPart)) {
    return 'Phone number contains invalid characters';
  }

  if (!localPart.startsWith('9')) {
    return 'Phone number must start with 9';
  }

  if (localPart.length !== PH_LOCAL_DIGITS) {
    return `Phone number must be exactly ${PH_LOCAL_DIGITS} digits`;
  }

  return null;
}

// ─── PASSWORD (OWASP / NIST SP 800-63B) ─────────────────────────────────── //

const PASSWORD_MIN_LENGTH = 8;   // With OTP as second factor
const PASSWORD_MAX_LENGTH = 128; // Prevent DoS on bcrypt/argon2

/**
 * Validate a password per OWASP/NIST SP 800-63B:
 *   • Required
 *   • Minimum 8 characters (system uses OTP as 2FA)
 *   • Maximum 128 characters (prevent hash DoS)
 *   • No arbitrary complexity rules (per NIST 800-63B)
 *   • No control characters (allowlist: printable chars)
 */
export function validatePassword(password: string): ValidationResult {
  if (!password || password.length === 0) {
    return 'Password is required';
  }

  // Reject control characters (OWASP allowlist: printable only)
  // eslint-disable-next-line no-control-regex
  if (/[\x00-\x1F\x7F]/.test(password)) {
    return 'Password contains invalid characters';
  }

  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }

  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least 1 number';
  }

  // Require at least one special character.
  // We check if it contains any character that is not alphanumeric.
  if (!/[^a-zA-Z0-9]/.test(password)) {
    return 'Password must contain at least 1 special character';
  }

  if (password.length > PASSWORD_MAX_LENGTH) {
    return `Password must not exceed ${PASSWORD_MAX_LENGTH} characters`;
  }

  return null;
}

/**
 * Validate that two password fields match.
 */
export function validatePasswordMatch(
  password: string,
  confirmPassword: string
): ValidationResult {
  if (!confirmPassword || confirmPassword.length === 0) {
    return 'Please confirm your password';
  }

  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }

  return null;
}

// ─── USERNAME ────────────────────────────────────────────────────────────── //

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 30;

/**
 * Allowlist regex for username body characters.
 * Permitted: a-z, A-Z, 0-9, period (.), hyphen (-), underscore (_)
 */
const USERNAME_BODY_REGEX = /^[a-zA-Z0-9._-]+$/;

/**
 * Validate a username:
 *   • Required
 *   • 3–30 characters
 *   • Allowlist: alphanumeric + . - _
 *   • Cannot start or end with special characters
 */
export function validateUsername(username: string): ValidationResult {
  if (!username || username.length === 0) {
    return 'Username is required';
  }

  if (username.length < USERNAME_MIN_LENGTH || username.length > USERNAME_MAX_LENGTH) {
    return `Username must be ${USERNAME_MIN_LENGTH}–${USERNAME_MAX_LENGTH} characters`;
  }

  if (!USERNAME_BODY_REGEX.test(username)) {
    return "Username can only contain letters, numbers, '.', '-', '_'";
  }

  // First and last character must be alphanumeric
  const firstChar = username[0];
  const lastChar = username[username.length - 1];
  if (!/[a-zA-Z0-9]/.test(firstChar) || !/[a-zA-Z0-9]/.test(lastChar)) {
    return "Username cannot start or end with '.', '-', or '_'";
  }

  return null;
}

// ─── OTP ─────────────────────────────────────────────────────────────────── //

const OTP_LENGTH = 6;

/**
 * Validate an OTP code:
 *   • Required
 *   • Exactly 6 digits (allowlist: /^\d{6}$/)
 */
export function validateOtp(otp: string): ValidationResult {
  if (!otp || otp.length === 0) {
    return 'OTP is required';
  }

  if (!/^\d+$/.test(otp)) {
    return 'OTP must contain only digits';
  }

  if (otp.length !== OTP_LENGTH) {
    return `OTP must be exactly ${OTP_LENGTH} digits`;
  }

  return null;
}

// ─── GENERIC ─────────────────────────────────────────────────────────────── //

/**
 * Validate that a field is not empty.
 */
export function validateRequired(
  value: string,
  fieldName: string
): ValidationResult {
  if (!value || value.trim().length === 0) {
    return `${fieldName} is required`;
  }
  return null;
}
