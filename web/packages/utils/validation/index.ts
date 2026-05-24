// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Basic email format validation using a regex that checks for:
 * - non-whitespace characters before '@'
 * - non-whitespace characters after '@'
 * - a dot (.) in the domain portion
 */
export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email);
}

// ---------------------------------------------------------------------------
// Phone
// ---------------------------------------------------------------------------

/**
 * Matches international-format phone strings, e.g.:
 *   +1 555-123-4567, +44 20 7946 0958, +971501234567
 */
const PHONE_REGEX = /^\+?[\d\s\-().]{7,20}$/;

/**
 * Validate that a string looks like a plausible phone number.
 */
export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone);
}

// ---------------------------------------------------------------------------
// URL
// ---------------------------------------------------------------------------

/**
 * Validate that a string is a well-formed, absolute URL.
 * Returns `false` for relative paths, empty strings, or malformed input.
 */
export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Not-empty check
// ---------------------------------------------------------------------------

/**
 * Returns `true` when the value is non-null, non-undefined, and for
 * strings / arrays / objects, non-empty.
 */
export function isNotEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return false;

  if (typeof value === 'string') return value.trim().length > 0;

  if (Array.isArray(value)) return value.length > 0;

  if (typeof value === 'object') return Object.keys(value as object).length > 0;

  // Numbers, booleans, etc. — as long as they are not null/undefined
  return true;
}

// ---------------------------------------------------------------------------
// Required field validation
// ---------------------------------------------------------------------------

/**
 * Validate a required field. Returns an error message string when invalid,
 * or `null` when the value passes.
 *
 * @example
 * ```ts
 * requiredField('', 'Email')     // 'Email is required'
 * requiredField('  ', 'Name')    // 'Name is required'
 * requiredField('hello', 'Name') // null
 * ```
 */
export function requiredField(value: unknown, fieldName: string): string | null {
  if (value === null || value === undefined) {
    return `${fieldName} is required`;
  }
  if (typeof value === 'string' && value.trim().length === 0) {
    return `${fieldName} is required`;
  }
  if (Array.isArray(value) && value.length === 0) {
    return `${fieldName} is required`;
  }
  if (typeof value === 'object' && !Array.isArray(value) && Object.keys(value as object).length === 0) {
    return `${fieldName} is required`;
  }
  return null;
}