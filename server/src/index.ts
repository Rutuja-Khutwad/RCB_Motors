import { app } from "./app.js";
import { env } from "./env.js";
import { startReservationSweeper, stopReservationSweeper } from "./jobs/reservation-sweeper.js";
import { logger } from "./lib/logger.js";
import { prisma } from "./lib/prisma.js";
import { validateCriticalEnv } from "./lib/env-validation.js";

async function start() {
  // Validate critical environment variables before binding the port.
  validateCriticalEnv();

  const port = env.SERVER_PORT;

  // Bind the port FIRST: if it is already in use, fail here with one clear
  // line - before any database work or timers are started.
  const server = app.listen(port);

  server.on("error", (error) => {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "EADDRINUSE") {
      logger.error(
        `Port ${port} is already in use - another dev server is still running. Close it, or run: npm run free-ports`
      );
      process.exit(1);
    }
    logger.error({ err: error }, "Server failed to start");
    process.exit(1);
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, "Shutting down API");
    stopReservationSweeper();
    server.close(async () => {
      await prisma.$disconnect();
      logger.info("Shutdown complete");
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  // Only once the port is actually bound: connect the database, then start
  // the reservation sweeper, then announce startup.
  await new Promise<void>((resolve) => {
    server.once("listening", () => resolve());
  });

  try {
    await prisma.$connect();
  } catch (error) {
    logger.fatal({ err: error }, "Could not connect to PostgreSQL. Is the database running?");
    process.exit(1);
  }
  logger.info("Database connected");

  startReservationSweeper();
  logger.info(`RCB Motors API running on http://localhost:${port}`);
}

process.on("unhandledRejection", (reason) => {
  logger.error({ err: reason }, "Unhandled promise rejection");
});

start();
