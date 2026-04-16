import { config } from "dotenv";

config();

const getEnv = (name: string, fallback?: string): string => {
  const value = process.env[name] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number.parseInt(process.env.PORT ?? "4000", 10),
  redisUrl: getEnv("REDIS_URL", "redis://127.0.0.1:6379"),
  databaseUrl: getEnv("DATABASE_URL", "postgresql://postgres:postgres@127.0.0.1:5432/url_shortener"),
  webBaseUrl: getEnv("WEB_BASE_URL", "http://localhost:3000"),
};

if (Number.isNaN(env.port) || env.port <= 0) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}
