import { createCipheriv, createDecipheriv, createHash, randomBytes, randomInt, randomUUID } from 'node:crypto';
import { serviceError } from './firebase-service.mjs';

export const TRUSTED_DEVICE_COOKIE_NAME = 'egyNexusTrustedDevice';
export const TRUSTED_DEVICE_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
export const TRUSTED_DEVICE_ENROLLMENT_MS = 10 * 60 * 1000;
export const MINISTRY_CREDENTIAL_CHALLENGE_MS = 5 * 60 * 1000;

const passwordDigits = '0123456789';
const passwordSymbols = '!@#$%^&*()-_=+[]{}:?,.';
const passwordCharacters = passwordDigits + passwordSymbols;

export function hashSecret(value) {
  return createHash('sha256').update(value).digest('hex');
}

export function newChallengeId() {
  return randomUUID();
}

export function newTrustedDeviceToken() {
  return randomBytes(32).toString('base64url');
}

export function newMinistryCredentials() {
  const loginId = String(randomInt(1, 10))
    + Array.from({ length: 19 }, () => String(randomInt(0, 10))).join('');
  const password = [
    passwordDigits[randomInt(0, passwordDigits.length)],
    passwordSymbols[randomInt(0, passwordSymbols.length)],
    ...Array.from({ length: 18 }, () => passwordCharacters[randomInt(0, passwordCharacters.length)]),
  ];
  for (let index = password.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index + 1);
    [password[index], password[swapIndex]] = [password[swapIndex], password[index]];
  }
  return { loginId, password: password.join('') };
}

function credentialEncryptionKey() {
  const encoded = process.env.EGY_NEXUS_CREDENTIAL_ENCRYPTION_KEY || '';
  if (!/^[A-Za-z0-9+/]{43}=$/.test(encoded)) {
    throw serviceError('تشفير تحدي بيانات الوزارة غير مهيأ على الخادم.');
  }
  const key = Buffer.from(encoded, 'base64');
  if (key.length !== 32) throw serviceError('مفتاح تشفير تحدي بيانات الوزارة غير صالح.');
  return key;
}

export function encryptCredential(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', credentialEncryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  return {
    encryptedPassword: encrypted.toString('base64'),
    passwordIv: iv.toString('base64'),
    passwordTag: cipher.getAuthTag().toString('base64'),
  };
}

export function decryptCredential(challenge) {
  try {
    const decipher = createDecipheriv(
      'aes-256-gcm',
      credentialEncryptionKey(),
      Buffer.from(challenge.passwordIv, 'base64'),
    );
    decipher.setAuthTag(Buffer.from(challenge.passwordTag, 'base64'));
    return Buffer.concat([
      decipher.update(Buffer.from(challenge.encryptedPassword, 'base64')),
      decipher.final(),
    ]).toString('utf8');
  } catch (error) {
    if (error.status) throw error;
    throw serviceError('تعذّر فك تشفير تحدي بيانات الوزارة؛ لم يُعتمد التغيير.');
  }
}

export function requestCookie(request, name) {
  for (const entry of (request.headers.cookie || '').split(';')) {
    const separator = entry.indexOf('=');
    if (separator >= 0 && entry.slice(0, separator).trim() === name) {
      return entry.slice(separator + 1).trim() || null;
    }
  }
  return null;
}
