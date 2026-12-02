import { applicationDefault, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';

export const SESSION_COOKIE_NAME = 'egyNexusSession';
export const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000;

const roles = new Set([
  'ministry',
  'governorate_supervisor',
  'directorate_admin',
  'school_supervisor',
  'student',
]);
const invalidSessionErrorCodes = new Set([
  'auth/argument-error',
  'auth/invalid-session-cookie',
  'auth/session-cookie-expired',
  'auth/session-cookie-revoked',
  'auth/user-disabled',
  'auth/user-not-found',
]);

let firebaseServices;

export function serviceError(message, status = 503) {
  return Object.assign(new Error(message), { status });
}

export function loginEmail(loginId) {
  return `login-${loginId}@accounts.egy-nexus.firebaseapp.com`;
}

export function isMinistryPassword(value) {
  return typeof value === 'string' && /^[0-9\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]{20}$/.test(value);
}

export function getFirebaseServices() {
  const projectId = process.env.EGY_NEXUS_FIREBASE_PROJECT_ID;
  const databaseURL = process.env.EGY_NEXUS_FIREBASE_DATABASE_URL;
  if (!projectId || !databaseURL) {
    throw serviceError('إعداد مشروع Firebase غير مكتمل على الخادم.');
  }
  if (!firebaseServices) {
    try {
      const app = getApps().find(item => item.name === '[DEFAULT]')
        || initializeApp({ credential: applicationDefault(), projectId, databaseURL });
      if (app.options.projectId !== projectId) {
        throw new Error('Configured Firebase project does not match the initialized Admin app.');
      }
      firebaseServices = { auth: getAuth(app), database: getDatabase(app) };
    } catch (error) {
      console.error('Firebase Admin initialization failed:', error.code || error.name);
      throw serviceError('تعذّر تهيئة Firebase Admin. تحقّق من بيانات اعتماد الخادم.');
    }
  }
  return firebaseServices;
}

export function getFirebaseWebApiKey() {
  const apiKey = process.env.EGY_NEXUS_FIREBASE_WEB_API_KEY;
  if (!apiKey) throw serviceError('إعداد Firebase Authentication غير مكتمل على الخادم.');
  return apiKey;
}

export function sessionCookieValue(request) {
  const cookies = request.headers.cookie || '';
  for (const entry of cookies.split(';')) {
    const separator = entry.indexOf('=');
    if (separator < 0) continue;
    if (entry.slice(0, separator).trim() === SESSION_COOKIE_NAME) {
      return entry.slice(separator + 1).trim() || null;
    }
  }
  return null;
}

function isInvalidSessionError(error) {
  return invalidSessionErrorCodes.has(error.code);
}

export async function getAuthenticatedSession(request) {
  const cookie = sessionCookieValue(request);
  if (!cookie) return null;

  const { auth, database } = getFirebaseServices();
  let claims;
  try { claims = await auth.verifySessionCookie(cookie, true); }
  catch (error) {
    if (isInvalidSessionError(error)) return null;
    console.error('Firebase session verification failed:', error.code || error.name);
    throw serviceError('تعذّر التحقق من جلسة Firebase حالياً.');
  }

  if (!claims.uid || !roles.has(claims.role)) return null;
  let snapshot;
  try { snapshot = await database.ref(`users/${claims.uid}`).get(); }
  catch (error) {
    console.error('Firebase user profile read failed:', error.code || error.name);
    throw serviceError('تعذّر قراءة صلاحيات الحساب من قاعدة البيانات.');
  }
  if (!snapshot.exists()) return null;

  const profile = snapshot.val();
  if (profile.status !== 'active'
    || profile.role !== claims.role
    || !roles.has(profile.role)
    || !Number.isSafeInteger(profile.sessionVersion)
    || claims.sessionVersion !== profile.sessionVersion) return null;

  return {
    uid: claims.uid,
    role: profile.role,
    displayName: typeof profile.displayName === 'string' ? profile.displayName : '',
    loginId: typeof profile.loginId === 'string' ? profile.loginId : '',
    sessionVersion: profile.sessionVersion,
    scope: profile.scope && typeof profile.scope === 'object' ? profile.scope : {},
  };
}
