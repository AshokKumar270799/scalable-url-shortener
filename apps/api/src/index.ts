import { createServer } from "node:http";

import { buildApp } from "./app.js";
import { env } from "./config/env.js";
import { connectRedis, disconnectRedis } from "./lib/redis.js";

let shuttingDown = false;

const shutdown = async (signal: string): Promise<void> => {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;
  console.info(`[server] received ${signal}. starting graceful shutdown.`);

  await disconnectRedis();
  process.exit(0);
};

export const bootstrap = async (): Promise<void> => {
  await connectRedis();

  const app = buildApp();
  const server = createServer(app);

  server.listen(env.port, () => {
    console.info(`[server] listening on http://localhost:${env.port}`);
  });

  process.on("SIGINT", () => {
    void shutdown("SIGINT");
  });

  process.on("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
};

if (process.env.NODE_ENV !== "test") {
  void bootstrap();
}
