import { describe, it, expect } from 'vitest';
import { api } from './helpers.js';

// Own file: the limiter's in-memory counters are per test file, and once the
// limit is hit every further lookup from this IP is refused.
describe('family-by-code rate limit', () => {
  it('stops guessing after 10 misses from one IP', async () => {
    for (let i = 0; i < 10; i++) {
      const miss = await api.get(`/api/auth/family-by-code/ZZZZZ${i}`);
      expect(miss.status).toBe(404);
    }
    const blocked = await api.get('/api/auth/family-by-code/ZZZZZ9');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toMatch(/too many/i);
  });
});
