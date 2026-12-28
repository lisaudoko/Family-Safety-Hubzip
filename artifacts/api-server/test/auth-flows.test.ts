import { describe, it, expect, afterAll, vi } from 'vitest';
import { randomUUID } from 'crypto';
import { logger } from '../src/lib/logger.js';
import { eq } from 'drizzle-orm';
import { db, profilesTable } from '@workspace/db';

// With SMTP unset, src/lib/email.ts logs the code via pino (outside production);
// that log line is the only place a test can recover the plaintext code.
const spyEmailLog = () => vi.spyOn(logger, 'info').mockImplementation(() => undefined);
const joinLogged = (spy: ReturnType<typeof spyEmailLog>) =>
  spy.mock.calls
    .map((args) => (args as unknown[]).map((a) => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '))
    .join('\n');
import {
  api,
  Cleanup,
  createParentWithFamily,
  addChildAndLogin,
  uniqueEmail,
} from './helpers.js';

const cleanup = new Cleanup();
afterAll(() => cleanup.run());

describe('auth flows', () => {
  it('registers a new parent and returns a usable token', async () => {
    const email = uniqueEmail('reg');
    const res = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'Reg Test', email, password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({ email, role: 'parent', hasCompletedOnboarding: false });
    cleanup.trackUser(res.body.user.id);

    const me = await api.get('/api/auth/me').set('Authorization', `Bearer ${res.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);
  });

  it('rejects registration with a duplicate email (409)', async () => {
    const email = uniqueEmail('dupe');
    const first = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'First', email, password: 'password123' });
    cleanup.trackUser(first.body.user.id);

    const second = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'Second', email, password: 'password123' });
    expect(second.status).toBe(409);
  });

  it('rejects registration with a short password or malformed email (400)', async () => {
    const shortPw = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'X', email: uniqueEmail('short'), password: '123' });
    expect(shortPw.status).toBe(400);

    const badEmail = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'X', email: 'not-an-email', password: 'password123' });
    expect(badEmail.status).toBe(400);
  });

  it('logs in with correct credentials and rejects incorrect ones', async () => {
    const email = uniqueEmail('login');
    const password = 'password123';
    const reg = await api.post('/api/auth/register').send({ acceptedTerms: true, name: 'Login Test', email, password });
    cleanup.trackUser(reg.body.user.id);

    const good = await api.post('/api/auth/login').send({ email, password });
    expect(good.status).toBe(200);
    expect(good.body.token).toBeTruthy();

    const badPassword = await api.post('/api/auth/login').send({ email, password: 'wrongpass' });
    expect(badPassword.status).toBe(401);

    const unknownEmail = await api
      .post('/api/auth/login')
      .send({ email: uniqueEmail('nobody'), password });
    expect(unknownEmail.status).toBe(401);
  });

  it('looks up a family by join code and logs a child in with the right PIN', async () => {
    const parent = await createParentWithFamily(cleanup, 'child-flow');
    const child = await addChildAndLogin(cleanup, parent, 'child-flow-kid');

    const byCode = await api.get(`/api/auth/family-by-code/${parent.familyCode}`);
    expect(byCode.status).toBe(200);
    expect(byCode.body.children.map((c: { id: string }) => c.id)).toContain(child.childId);

    const wrongPin = await api
      .post('/api/auth/child-login')
      .send({ childId: child.childId, pin: '000000' });
    expect(wrongPin.status).toBe(401);

    const rightPin = await api
      .post('/api/auth/child-login')
      .send({ childId: child.childId, pin: child.pin });
    expect(rightPin.status).toBe(200);
    expect(rightPin.body.user.role).toBe('child');
  });

  it('family-by-code shows first names only, adding a last initial only for duplicate first names', async () => {
    const parent = await createParentWithFamily(cleanup, 'fbc-names');
    const mk = async (name: string) => {
      const id = randomUUID();
      cleanup.trackUser(id);
      const r = await api
        .post('/api/family/children')
        .set('Authorization', `Bearer ${parent.token}`)
        .send({ id, familyId: parent.familyId, name, ageBand: '10-13', pin: '246810' });
      expect(r.status).toBe(200);
      return id;
    };
    await mk('Ava Johnson');
    const res1 = await api.get(`/api/auth/family-by-code/${parent.familyCode}`);
    expect(res1.body.children.map((c: { name: string }) => c.name)).toEqual(['Ava']);

    await db.update(profilesTable).set({ subscription_tier: 'premium' }).where(eq(profilesTable.id, parent.userId));
    await mk('Ava Smith');
    const res2 = await api.get(`/api/auth/family-by-code/${parent.familyCode}`);
    expect(res2.body.children.map((c: { name: string }) => c.name).sort()).toEqual(['Ava J.', 'Ava S.']);
  });

  it('rejects family-by-code lookup for an unknown code (404)', async () => {
    const res = await api.get('/api/auth/family-by-code/NOPE99');
    expect(res.status).toBe(404);
  });

  it('completes the forgot-password / reset-password round trip', async () => {
    const email = uniqueEmail('reset');
    const reg = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'Reset Test', email, password: 'oldpassword' });
    cleanup.trackUser(reg.body.user.id);

    // SMTP isn't configured in this test environment, so sendPasswordResetEmail
    // (src/lib/email.ts) falls back to logging the plaintext code instead of
    // emailing it — the only place the code is ever available outside its
    // bcrypt hash, so this is how a test recovers it.
    const logSpy = spyEmailLog();
    const forgot = await api.post('/api/auth/forgot-password').send({ email });
    expect(forgot.status).toBe(200);

    const logged = joinLogged(logSpy);
    logSpy.mockRestore();
    const match = logged.match(/reset code: (\d{6})/);
    expect(match).toBeTruthy();
    const code = match![1];

    const badReset = await api
      .post('/api/auth/reset-password')
      .send({ email, code: '999999', newPassword: 'newpassword123' });
    expect(badReset.status).toBe(400);

    const goodReset = await api
      .post('/api/auth/reset-password')
      .send({ email, code, newPassword: 'newpassword123' });
    expect(goodReset.status).toBe(200);

    const oldLogin = await api.post('/api/auth/login').send({ email, password: 'oldpassword' });
    expect(oldLogin.status).toBe(401);

    const newLogin = await api.post('/api/auth/login').send({ email, password: 'newpassword123' });
    expect(newLogin.status).toBe(200);
  });

  it('completes the email verification / resend round trip', async () => {
    const email = uniqueEmail('verify');

    // Registration itself sends the first verification code; capture it the
    // same way the forgot-password test captures the reset code (SMTP isn't
    // configured in tests, so src/lib/email.ts logs it via the pino logger).
    const logSpy = spyEmailLog();
    const reg = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'Verify Test', email, password: 'password123' });
    cleanup.trackUser(reg.body.user.id);
    expect(reg.body.user.emailVerified).toBe(false);

    let logged = joinLogged(logSpy);
    let match = logged.match(/verification code: (\d{6})/);
    expect(match).toBeTruthy();
    const token = reg.body.token;

    const badCode = await api
      .post('/api/auth/verify-email')
      .set('Authorization', `Bearer ${token}`)
      .send({ code: '000000' });
    expect(badCode.status).toBe(400);

    logSpy.mockClear();
    const resend = await api
      .post('/api/auth/resend-verification')
      .set('Authorization', `Bearer ${token}`);
    expect(resend.status).toBe(200);

    logged = joinLogged(logSpy);
    logSpy.mockRestore();
    match = logged.match(/verification code: (\d{6})/);
    expect(match).toBeTruthy();
    const code = match![1];

    const goodVerify = await api
      .post('/api/auth/verify-email')
      .set('Authorization', `Bearer ${token}`)
      .send({ code });
    expect(goodVerify.status).toBe(200);
    expect(goodVerify.body.user.emailVerified).toBe(true);

    // Already-verified accounts short-circuit both endpoints.
    const reVerify = await api
      .post('/api/auth/verify-email')
      .set('Authorization', `Bearer ${token}`)
      .send({ code });
    expect(reVerify.status).toBe(200);

    const reResend = await api
      .post('/api/auth/resend-verification')
      .set('Authorization', `Bearer ${token}`);
    expect(reResend.status).toBe(200);
  });

  it('reports an error (not "ok") when resending verification with no mail server in production', async () => {
    const email = uniqueEmail('verify-noemail');
    const reg = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'No Email', email, password: 'password123' });
    cleanup.trackUser(reg.body.user.id);
    expect(reg.status).toBe(201);

    // SMTP_HOST is unset in tests; in production that means nothing is emailed.
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => undefined);
    vi.stubEnv('NODE_ENV', 'production');
    try {
      const resend = await api
        .post('/api/auth/resend-verification')
        .set('Authorization', `Bearer ${reg.body.token}`);
      expect(resend.status).toBe(503);
      expect(resend.body.error).toMatch(/email/i);
    } finally {
      vi.unstubAllEnvs();
      errorSpy.mockRestore();
    }
  });
});

describe('terms acceptance at sign-up', () => {
  it('rejects registration without accepting the terms, and records when they were accepted', async () => {
    const email = uniqueEmail('terms');
    const refused = await api.post('/api/auth/register').send({ name: 'Terms', email, password: 'password123' });
    expect(refused.status).toBe(400);

    const before = Date.now();
    const ok = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'Terms', email, password: 'password123' });
    expect(ok.status).toBe(201);
    cleanup.trackUser(ok.body.user.id);

    const [row] = await db.select().from(profilesTable).where(eq(profilesTable.id, ok.body.user.id));
    expect(row!.terms_accepted_at).toBeInstanceOf(Date);
    expect(row!.terms_accepted_at!.getTime()).toBeGreaterThanOrEqual(before - 5_000);
  });
});

describe('failed-login lockout', () => {
  it('429s after repeated failed logins for one account, without affecting other accounts', async () => {
    const victim = uniqueEmail('lockout');
    const other = uniqueEmail('lockout-other');
    const reg = await api
      .post('/api/auth/register')
      .send({ acceptedTerms: true, name: 'Lockout', email: victim, password: 'password123' });
    cleanup.trackUser(reg.body.user.id);

    let last = 0;
    for (let i = 0; i < 9; i++) {
      const res = await api.post('/api/auth/login').send({ email: victim, password: 'wrong-pass' });
      last = res.status;
    }
    expect(last).toBe(429);

    // Even the correct password is blocked while locked out.
    const blocked = await api.post('/api/auth/login').send({ email: victim, password: 'password123' });
    expect(blocked.status).toBe(429);

    // A different account from the same IP is unaffected.
    const unaffected = await api.post('/api/auth/login').send({ email: other, password: 'wrong-pass' });
    expect(unaffected.status).toBe(401);
  });
});
