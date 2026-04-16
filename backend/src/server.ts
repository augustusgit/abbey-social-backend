import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./db/prisma";
import { logger } from "./utils/logger";

const server = app.listen(env.PORT, () => {
  logger.info(`Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
});

const shutdown = (): void => {
  logger.info("Graceful shutdown initiated");
  server.close(() => {
    prisma
      .$disconnect()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
