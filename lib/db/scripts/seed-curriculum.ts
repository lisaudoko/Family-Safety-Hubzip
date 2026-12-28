/**
 * Manual curriculum seed (idempotent; existing ids are never overwritten).
 * The API server now seeds this automatically on first boot, so this is only
 * needed to top up missing rows by hand.
 *
 * Run with: pnpm --filter @workspace/db seed:curriculum
 */
import { db, pool, seedCurriculum } from "@workspace/db";

seedCurriculum(db, true)
  .then((n) => console.log(`Seeded ${n} courses (plus lessons, quizzes, badges).`))
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
