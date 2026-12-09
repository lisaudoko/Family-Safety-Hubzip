import app from "./app.js";
import { logger } from "./lib/logger.js";
import { runStartupMigrations } from "./lib/startup-migrate.js";
import { seedContentIfEmpty } from "./lib/content-seed.js";
import { scheduleBackgroundJobs } from "./lib/jobs.js";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

runStartupMigrations()
  .then(() => seedContentIfEmpty())
  .then(() => {
    app.listen(port, (err) => {
      if (err) {
        logger.error({ err }, "Error listening on port");
        process.exit(1);
      }
      logger.info({ port }, "Server listening");
      scheduleBackgroundJobs();
    });
  })
  .catch((err) => {
    logger.error({ err }, "Startup migration failed — aborting");
    process.exit(1);
  });
