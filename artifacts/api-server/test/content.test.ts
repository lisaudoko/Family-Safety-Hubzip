import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { seedContentIfEmpty } from '../src/lib/content-seed.js';
import { api, Cleanup, createParentWithFamily, addChildAndLogin } from './helpers.js';

const cleanup = new Cleanup();
afterAll(() => cleanup.run());
beforeAll(() => seedContentIfEmpty());

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('GET /api/content', () => {
  it('requires sign-in', async () => {
    expect((await api.get('/api/content')).status).toBe(401);
  });

  it('serves challenges, assessments with questions, and agreement rules to a parent and a child', async () => {
    const parent = await createParentWithFamily(cleanup, 'content-p');
    const child = await addChildAndLogin(cleanup, parent, 'content-c');

    for (const token of [parent.token, child.token]) {
      const res = await api.get('/api/content').set(auth(token));
      expect(res.status).toBe(200);
      expect(res.body.challenges.length).toBeGreaterThanOrEqual(1);
      const first = res.body.challenges[0];
      expect(first).toEqual(
        expect.objectContaining({ id: expect.any(String), iconName: expect.any(String), isPremium: expect.any(Boolean), steps: expect.any(Array) }),
      );
      expect(res.body.assessments.length).toBeGreaterThanOrEqual(1);
      const a = res.body.assessments[0];
      expect(a.shortTitle).toEqual(expect.any(String));
      expect(a.questions.length).toBeGreaterThan(0);
      expect(a.questions[0].options[0]).toEqual({ label: expect.any(String), score: expect.any(Number) });
      expect(res.body.agreementRules[0]).toEqual(
        expect.objectContaining({ id: expect.any(String), category: expect.any(String), rule: expect.any(String), ageBands: expect.any(Array) }),
      );
    }
  });

  it('seeding is idempotent', async () => {
    await seedContentIfEmpty();
    await seedContentIfEmpty();
    const parent = await createParentWithFamily(cleanup, 'content-p2');
    const res = await api.get('/api/content').set(auth(parent.token));
    const ids = res.body.challenges.map((c: { id: string }) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('curriculum seeding', () => {
  it('seeds courses, lessons, quizzes and badges so a fresh database has a Learn tab', async () => {
    await seedContentIfEmpty();
    const parent = await createParentWithFamily(cleanup, 'curriculum-p');
    const res = await api.get('/api/curriculum').set(auth(parent.token));
    expect(res.status).toBe(200);
    expect(res.body.courses.length).toBeGreaterThanOrEqual(9);
    expect(res.body.courses[0].lessons.length).toBeGreaterThan(0);
    expect(res.body.badges.length).toBeGreaterThan(0);

    // Running the seed again must not duplicate anything.
    await seedContentIfEmpty();
    const again = await api.get('/api/curriculum').set(auth(parent.token));
    expect(again.body.courses.length).toBe(res.body.courses.length);
  });
});
