/**
 * Validation for the Private Viewing demonstration form.
 * Pure functions so the rules are unit-tested independently of the UI.
 * There is no server: nothing is transmitted or stored (see /privacy).
 */

export const VISIT_WINDOWS = ['weekday-morning', 'weekday-afternoon', 'weekend'] as const;
export const VISIT_TYPES = ['in-person', 'guided-virtual'] as const;

export type VisitWindow = (typeof VISIT_WINDOWS)[number];
export type VisitType = (typeof VISIT_TYPES)[number];

export interface ViewingRequest {
  name: string;
  email: string;
  phone: string;
  window: string;
  visitType: string;
  message: string;
  consent: boolean;
}

export type FieldName = keyof ViewingRequest;
export type FieldErrors = Partial<Record<FieldName, string>>;

export const LIMITS = { nameMin: 2, nameMax: 80, emailMax: 254, phoneMax: 24, messageMax: 500 } as const;

export const emptyRequest: ViewingRequest = {
  name: '', email: '', phone: '', window: '', visitType: '', message: '', consent: false,
};

// Pragmatic address check: one @, a dot in the domain, no spaces.
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
// Digits with common separators and an optional leading +.
const PHONE_RE = /^\+?[0-9 ()-]{6,}$/;
// Reject control characters (except newline/tab in the message).
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export function normalize(input: ViewingRequest): ViewingRequest {
  return {
    ...input,
    name: input.name.trim().replace(/\s+/g, ' '),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    message: input.message.trim(),
  };
}

export function validateField(field: FieldName, raw: ViewingRequest): string | undefined {
  const v = normalize(raw);
  switch (field) {
    case 'name':
      if (!v.name) return 'Enter your name.';
      if (CONTROL_RE.test(v.name)) return 'Remove unsupported characters from your name.';
      if (v.name.length < LIMITS.nameMin) return `Your name needs at least ${LIMITS.nameMin} characters.`;
      if (v.name.length > LIMITS.nameMax) return `Keep your name under ${LIMITS.nameMax} characters.`;
      return undefined;
    case 'email':
      if (!v.email) return 'Enter an email address.';
      if (v.email.length > LIMITS.emailMax || !EMAIL_RE.test(v.email)) return 'Enter an email address like name@example.com.';
      return undefined;
    case 'phone':
      if (!v.phone) return undefined; // optional
      if (v.phone.length > LIMITS.phoneMax || !PHONE_RE.test(v.phone)) return 'Use digits, spaces, brackets or dashes, e.g. +54 11 5555 0000.';
      return undefined;
    case 'window':
      return (VISIT_WINDOWS as readonly string[]).includes(v.window) ? undefined : 'Choose a preferred window.';
    case 'visitType':
      return (VISIT_TYPES as readonly string[]).includes(v.visitType) ? undefined : 'Choose how you would like to visit.';
    case 'message':
      if (CONTROL_RE.test(v.message)) return 'Remove unsupported characters from your message.';
      if (v.message.length > LIMITS.messageMax) return `Keep your message under ${LIMITS.messageMax} characters.`;
      return undefined;
    case 'consent':
      return v.consent ? undefined : 'Confirm that you understand this is a demonstration.';
  }
}

export const FIELD_ORDER: FieldName[] = ['name', 'email', 'phone', 'window', 'visitType', 'message', 'consent'];

export function validateRequest(raw: ViewingRequest): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of FIELD_ORDER) {
    const message = validateField(field, raw);
    if (message) errors[field] = message;
  }
  return errors;
}

export const windowLabels: Record<VisitWindow, string> = {
  'weekday-morning': 'Weekday morning',
  'weekday-afternoon': 'Weekday afternoon',
  weekend: 'Weekend',
};

export const visitTypeLabels: Record<VisitType, string> = {
  'in-person': 'In person at the residence',
  'guided-virtual': 'Guided virtual walkthrough',
};
