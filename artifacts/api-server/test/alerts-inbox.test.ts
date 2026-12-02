import { describe, it, expect, afterAll, beforeEach, vi } from 'vitest';
import { notifyParents } from '../src/lib/push.js';
import { api, Cleanup, createParentWithFamily, addChildAndLogin } from './helpers.js';

const cleanup = new Cleanup();
afterAll(() => {
  vi.unstubAllGlobals();
  return cleanup.run();
});

// notifyParents also calls Expo's push API for parents with tokens; none here,
// but stub fetch anyway so nothing can reach the network.
beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ data: [] }) })));
});

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('parent alert inbox', () => {
  it('records alerts even when no parent has push on, tracks unread, and marks them read', async () => {
    const parent = await createParentWithFamily(cleanup, 'inbox');

    const empty = await api.get('/api/alerts').set(auth(parent.token));
    expect(empty.status).toBe(200);
    expect(empty.body.alerts).toEqual([]);
    expect(empty.body.unreadCount).toBe(0);

    await notifyParents(parent.familyId, { title: 'First', body: 'one', url: '/(tabs)/family' });
    await notifyParents(parent.familyId, { title: 'Second', body: 'two' });

    const list = await api.get('/api/alerts').set(auth(parent.token));
    expect(list.body.alerts.map((a: { title: string }) => a.title)).toEqual(['Second', 'First']); // newest first
    expect(list.body.alerts[1].url).toBe('/(tabs)/family');
    expect(list.body.unreadCount).toBe(2);

    expect((await api.post('/api/alerts/read').set(auth(parent.token))).status).toBe(200);
    const after = await api.get('/api/alerts').set(auth(parent.token));
    expect(after.body.unreadCount).toBe(0);
    expect(after.body.alerts).toHaveLength(2); // still listed, just read

    await new Promise((r) => setTimeout(r, 15)); // ensure a later timestamp
    await notifyParents(parent.familyId, { title: 'Third', body: 'three' });
    expect((await api.get('/api/alerts').set(auth(parent.token))).body.unreadCount).toBe(1);
  });

  it("is parent-only and never shows another family's alerts", async () => {
    const a = await createParentWithFamily(cleanup, 'inbox-a');
    const b = await createParentWithFamily(cleanup, 'inbox-b');
    const kid = await addChildAndLogin(cleanup, a, 'inbox-a-kid');

    await notifyParents(a.familyId, { title: 'Only A', body: 'private' });

    expect((await api.get('/api/alerts').set(auth(kid.token))).status).toBe(403);
    expect((await api.post('/api/alerts/read').set(auth(kid.token))).status).toBe(403);
    expect((await api.get('/api/alerts')).status).toBe(401);

    const other = await api.get('/api/alerts').set(auth(b.token));
    expect(other.body.alerts).toEqual([]);
  });
});
