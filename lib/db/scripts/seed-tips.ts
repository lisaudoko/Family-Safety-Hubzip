/**
 * Manual weekly-tips seed (idempotent; existing ids are never overwritten).
 * The API server now seeds this automatically on first boot.
 *
 * Run with: pnpm --filter @workspace/db seed:tips
 */
import { db, pool, seedWeeklyTips } from "@workspace/db";

seedWeeklyTips(db, true)
  .then((n) => console.log(`Seeded ${n} weekly tips.`))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
