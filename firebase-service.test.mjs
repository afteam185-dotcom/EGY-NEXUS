import assert from 'node:assert/strict';
import test from 'node:test';
import { getFirebaseServices, isMinistryPassword, loginEmail, sessionCookieValue } from './firebase-service.mjs';

test('Login ID maps to a Firebase Auth alias without exposing it in the browser', () => {
  assert.equal(loginEmail('12345678901234567890'), 'login-12345678901234567890@accounts.egy-nexus.firebaseapp.com');
});

test('ministry password policy accepts only 20 ASCII digits and symbols', () => {
  assert.equal(isMinistryPassword('12345678901234567890'), true);
  assert.equal(isMinistryPassword('!@#$%^&*()_+-=[]{};:'), true);
  assert.equal(isMinistryPassword('1234567890123456789A'), false);
  assert.equal(isMinistryPassword('1234567890123456789'), false);
});

test('session cookie parser matches the full cookie name', () => {
  const request = { headers: { cookie: 'other=value; egyNexusSession=opaque-session; trailing=x' } };
  assert.equal(sessionCookieValue(request), 'opaque-session');
  assert.equal(sessionCookieValue({ headers: { cookie: 'notegyNexusSession=x' } }), null);
});

test('Firebase Admin fails closed when project configuration is missing', () => {
  const keys = [
    'EGY_NEXUS_FIREBASE_PROJECT_ID',
    'EGY_NEXUS_FIREBASE_DATABASE_URL',
  ];
  const previous = new Map(keys.map(key => [key, process.env[key]]));
  keys.forEach(key => { delete process.env[key]; });
  try {
    assert.throws(getFirebaseServices, error => error.status === 503 && error instanceof Error);
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
