import { describe, expect, it } from 'vitest';
import { emptyRequest, normalize, validateField, validateRequest, LIMITS, type ViewingRequest } from '@/lib/validation';

const valid: ViewingRequest = {
  name: 'Alex Rivera', email: 'alex@example.com', phone: '', window: 'weekend', visitType: 'in-person', message: '', consent: true,
};

describe('viewing request validation', () => {
  it('accepts a complete valid request', () => {
    expect(validateRequest(valid)).toEqual({});
  });

  it('reports every required field on an empty form', () => {
    expect(Object.keys(validateRequest(emptyRequest)).sort()).toEqual(['consent', 'email', 'name', 'visitType', 'window']);
  });

  it.each([
    ['a', 'at least'],
    ['x'.repeat(LIMITS.nameMax + 1), 'under'],
    ['   ', 'Enter your name'],
    ['Al\u0007ex', 'unsupported'],
  ])('rejects name %j', (name, msg) => {
    expect(validateField('name', { ...valid, name })).toMatch(msg);
  });

  it.each(['alex', 'alex@', 'alex@example', 'a b@example.com', '@example.com'])('rejects email %j', (email) => {
    expect(validateField('email', { ...valid, email })).toBeDefined();
  });

  it('trims and lower-cases emails before validating', () => {
    expect(validateField('email', { ...valid, email: '  Alex@Example.COM ' })).toBeUndefined();
    expect(normalize({ ...valid, email: '  Alex@Example.COM ' }).email).toBe('alex@example.com');
  });

  it('treats phone as optional but validates its format when present', () => {
    expect(validateField('phone', { ...valid, phone: '' })).toBeUndefined();
    expect(validateField('phone', { ...valid, phone: '+54 11 5555-0000' })).toBeUndefined();
    expect(validateField('phone', { ...valid, phone: 'call me' })).toBeDefined();
  });

  it('only accepts listed windows and visit types (no parameter tampering)', () => {
    expect(validateField('window', { ...valid, window: 'midnight' })).toBeDefined();
    expect(validateField('visitType', { ...valid, visitType: 'helicopter' })).toBeDefined();
  });

  it('limits message length', () => {
    expect(validateField('message', { ...valid, message: 'x'.repeat(LIMITS.messageMax) })).toBeUndefined();
    expect(validateField('message', { ...valid, message: 'x'.repeat(LIMITS.messageMax + 1) })).toBeDefined();
  });

  it('requires the demonstration consent', () => {
    expect(validateField('consent', { ...valid, consent: false })).toMatch(/demonstration/);
  });
});
