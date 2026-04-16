import { createClient, type RedisClientType } from "redis";

import { env } from "../config/env.js";

export type CacheClient = RedisClientType;

export const redisClient: CacheClient = createClient({
  url: env.redisUrl,
  socket: {
    reconnectStrategy: (retries) => Math.min(retries * 100, 3000),
  },
});

redisClient.on("error", (error) => {
  console.error("[redis] connection error", error);
});

export const connectRedis = async (): Promise<void> => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.info("[redis] connected");
  }
};

export const disconnectRedis = async (): Promise<void> => {
  if (redisClient.isOpen) {
    await redisClient.quit();
    console.info("[redis] disconnected");
  }
};
