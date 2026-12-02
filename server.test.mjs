import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
let serverProcess;
let baseUrl;

before(async () => {
  const probe = createServer();
  await new Promise(resolve => probe.listen(0, '127.0.0.1', resolve));
  const { port } = probe.address();
  await new Promise(resolve => probe.close(resolve));
  baseUrl = `http://127.0.0.1:${port}`;
  serverProcess = spawn(process.execPath, ['server.mjs'], {
    cwd: projectRoot,
    env: {
      ...process.env,
      PORT: String(port),
      EGY_NEXUS_FIREBASE_PROJECT_ID: '',
      EGY_NEXUS_FIREBASE_DATABASE_URL: '',
      EGY_NEXUS_FIREBASE_WEB_API_KEY: '',
      GOOGLE_APPLICATION_CREDENTIALS: '',
    },
    stdio: 'ignore',
  });

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (serverProcess.exitCode !== null) throw new Error('Test server exited before becoming ready.');
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch { /* Wait for the local server socket to become available. */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('Test server did not become ready.');
});

after(async () => {
  if (!serverProcess || serverProcess.exitCode !== null) return;
  serverProcess.kill();
  await Promise.race([
    once(serverProcess, 'exit'),
    new Promise(resolve => setTimeout(resolve, 2000)),
  ]);
});

test('root is the standalone login page, not the legacy combined app', async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /id="loginForm"/);
  assert.match(html, /portal-assets\/login\.js/);
  assert.doesNotMatch(html, /src="\/app\.js"/);
});

test('role pages and direct portal HTML fail closed without an authenticated session', async () => {
  const [route, encodedRoute] = await Promise.all([
    fetch(`${baseUrl}/school`, { redirect: 'manual' }),
    fetch(`${baseUrl}/%73chool/`, { redirect: 'manual' }),
  ]);
  assert.equal(route.status, 302);
  assert.equal(route.headers.get('location'), '/');
  assert.equal(route.headers.get('cache-control'), 'no-store');
  assert.equal(encodedRoute.status, 302);

  const [directPage, encodedDirectPage] = await Promise.all([
    fetch(`${baseUrl}/portals/school/index.html`),
    fetch(`${baseUrl}/portals/school/%69ndex.html`),
  ]);
  assert.equal(directPage.status, 404);
  assert.equal(encodedDirectPage.status, 404);
});

test('school and student data endpoints do not expose data before authentication is configured', async () => {
  const [session, students, code] = await Promise.all([
    fetch(`${baseUrl}/api/auth/session`),
    fetch(`${baseUrl}/api/school/students`),
    fetch(`${baseUrl}/api/student/code/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ language: 'javascript', code: 'console.log(1)' }),
    }),
  ]);
  assert.equal(session.status, 401);
  assert.equal(students.status, 401);
  assert.equal(code.status, 401);
  assert.match((await students.json()).error, /تسجيل الدخول/);
});

test('Firebase login fails explicitly until server-side project configuration is present', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ loginId: '12345678', password: 'ExamplePass1!' }),
  });
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /Firebase/);
});

test('ministry credential recovery endpoints require the trusted-device cookie', async () => {
  const challengeId = 'c0ffee00-0000-4000-8000-000000000001';
  const [status, cancel, confirm] = await Promise.all([
    fetch(`${baseUrl}/api/ministry/credentials/change/status`),
    fetch(`${baseUrl}/api/ministry/credentials/change/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId }),
    }),
    fetch(`${baseUrl}/api/ministry/credentials/change/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ challengeId, loginCopied: true, passwordCopied: true }),
    }),
  ]);
  assert.deepEqual([status.status, cancel.status, confirm.status], [403, 403, 403]);
});
