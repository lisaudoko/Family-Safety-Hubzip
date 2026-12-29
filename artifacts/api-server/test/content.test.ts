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

describe('kid-specific content', () => {
  type Course = { id: string; audience: string; ageBand: string | null; lessons: { id: string; hasQuiz: boolean }[]; quizzes: unknown[] };

  it('gives parents only the parent catalogue, with no kid courses, challenges or assessments', async () => {
    await seedContentIfEmpty();
    const parent = await createParentWithFamily(cleanup, 'kid-vis-p');
    const cur = await api.get('/api/curriculum').set(auth(parent.token));
    const courses = cur.body.courses as Course[];
    expect(courses.some((c) => c.id.startsWith('kb'))).toBe(false);
    expect(courses.every((c) => c.audience !== 'child')).toBe(true);
    const content = await api.get('/api/content').set(auth(parent.token));
    expect(content.body.challenges.some((c: { id: string }) => c.id.startsWith('kb'))).toBe(false);
    expect(content.body.assessments.some((a: { id: string }) => a.id.startsWith('kb'))).toBe(false);
  });

  it.each([
    ['6-9', 'kb1'],
    ['10-13', 'kb2'],
    ['14-17', 'kb3'],
  ] as const)('gives a %s child only kid content for their own age band', async (band, prefix) => {
    await seedContentIfEmpty();
    const parent = await createParentWithFamily(cleanup, `kid-vis-${prefix}`);
    const child = await addChildAndLogin(cleanup, parent, `kid-${prefix}`, band);

    const cur = await api.get('/api/curriculum').set(auth(child.token));
    expect(cur.status).toBe(200);
    const courses = cur.body.courses as Course[];
    expect(courses).toHaveLength(3);
    for (const c of courses) {
      expect(c.id.startsWith(prefix)).toBe(true);
      expect(c.audience).toBe('child');
      expect(c.ageBand).toBe(band);
      expect(c.lessons).toHaveLength(3);
      expect(c.lessons.every((l) => l.hasQuiz)).toBe(true);
      expect(c.quizzes).toHaveLength(3);
    }

    const content = await api.get('/api/content').set(auth(child.token));
    expect(content.body.challenges).toHaveLength(3);
    expect(content.body.challenges.every((c: { id: string }) => c.id.startsWith(`${prefix}ch`))).toBe(true);
    expect(content.body.assessments).toHaveLength(1);
    expect(content.body.assessments[0].id.startsWith(`${prefix}as`)).toBe(true);
    expect(content.body.assessments[0].questions.length).toBeGreaterThanOrEqual(6);
  });

  it("won't serve parent lessons, courses or quizzes to a child, or another band's content", async () => {
    await seedContentIfEmpty();
    const parent = await createParentWithFamily(cleanup, 'kid-guard-p');
    const child = await addChildAndLogin(cleanup, parent, 'kid-guard-c', '6-9');

    expect((await api.get('/api/lessons/c1l0').set(auth(child.token))).status).toBe(404);
    expect((await api.get('/api/courses/c1').set(auth(child.token))).status).toBe(404);
    expect((await api.get('/api/lessons/c1l0/quiz').set(auth(child.token))).status).toBe(404);
    // A 14-17 lesson is not for a 6-9 child; their own band's lesson is.
    expect((await api.get('/api/lessons/kb3c1l1').set(auth(child.token))).status).toBe(404);
    expect((await api.get('/api/lessons/kb1c1l1').set(auth(child.token))).status).toBe(200);
    expect((await api.get('/api/lessons/kb1c1l1/quiz').set(auth(child.token))).status).toBe(200);

    const list = await api.get('/api/courses').set(auth(child.token));
    expect((list.body.courses as { id: string }[]).every((c) => c.id.startsWith('kb1'))).toBe(true);

    // ...and a parent can't open kid lessons either.
    expect((await api.get('/api/lessons/kb1c1l1').set(auth(parent.token))).status).toBe(404);
  });

  it('seeds kid content into a database that already has the parent catalogue (additive, idempotent)', async () => {
    await seedContentIfEmpty();
    await seedContentIfEmpty();
    const parent = await createParentWithFamily(cleanup, 'kid-seed-p');
    const child = await addChildAndLogin(cleanup, parent, 'kid-seed-c', '10-13');
    const cur = await api.get('/api/curriculum').set(auth(child.token));
    expect(cur.body.courses).toHaveLength(3);
  });
});
