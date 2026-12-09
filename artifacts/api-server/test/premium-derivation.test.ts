import { describe, it, expect, afterAll } from 'vitest';
import { eq } from 'drizzle-orm';
import { db, profilesTable } from '@workspace/db';
import { api, Cleanup, createParentWithFamily, addChildAndLogin } from './helpers.js';

const cleanup = new Cleanup();
afterAll(() => cleanup.run());

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });
const me = async (token: string) => (await api.get('/api/auth/me').set(auth(token))).body.user;

describe('isPremium follows the family subscription', () => {
  it('a child whose own stored tier is free still sees premium when the family is premium', async () => {
    const parent = await createParentWithFamily(cleanup, 'prem-p');
    const child = await addChildAndLogin(cleanup, parent, 'prem-c');

    expect((await me(child.token)).isPremium).toBe(false);

    // Family upgrades, but this child's own row is left on 'free' (the drift case).
    await db.update(profilesTable).set({ subscription_tier: 'premium' }).where(eq(profilesTable.id, parent.userId));
    expect((await me(parent.token)).isPremium).toBe(true);
    expect((await me(child.token)).isPremium).toBe(true);

    // And back when the family downgrades.
    await db.update(profilesTable).set({ subscription_tier: 'free' }).where(eq(profilesTable.id, parent.userId));
    expect((await me(child.token)).isPremium).toBe(false);
  });
});
