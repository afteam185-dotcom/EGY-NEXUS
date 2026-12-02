import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import {
  decryptCredential,
  encryptCredential,
  newMinistryCredentials,
} from './ministry-security.mjs';

test('ministry reset credentials meet the 20-character format', () => {
  const credentials = newMinistryCredentials();
  assert.match(credentials.loginId, /^[1-9][0-9]{19}$/);
  assert.equal(credentials.password.length, 20);
  assert.match(credentials.password, /^[0-9\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]{20}$/);
  assert.match(credentials.password, /[0-9]/);
  assert.match(credentials.password, /[^A-Za-z0-9]/);
});

test('short-lived ministry passwords are encrypted and authenticated before use', () => {
  const keyName = 'EGY_NEXUS_CREDENTIAL_ENCRYPTION_KEY';
  const previous = process.env[keyName];
  process.env[keyName] = randomBytes(32).toString('base64');
  try {
    const challenge = encryptCredential('1234567890!@#$%^&*()');
    assert.equal(decryptCredential(challenge), '1234567890!@#$%^&*()');
    assert.throws(() => decryptCredential({ ...challenge, passwordTag: Buffer.alloc(16).toString('base64') }), { status: 503 });
  } finally {
    if (previous === undefined) delete process.env[keyName];
    else process.env[keyName] = previous;
  }
});
