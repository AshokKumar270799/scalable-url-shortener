import type { Url } from "@prisma/client";

import { env } from "../config/env.js";
import { cacheKeys } from "../lib/cache-keys.js";
import { prisma } from "../lib/prisma.js";
import { redisClient } from "../lib/redis.js";
import { Base62Service } from "./base62.js";
import { normalizeUrl } from "./url-validator.js";

type NextIdRecord = { id: bigint };
const CACHE_TTL_SECONDS = 60 * 60 * 24 * 7;

export type ShortenResult = Omit<Pick<Url, "id" | "shortCode" | "originalUrl">, "id"> & {
  id: string;
  shortUrl: string;
};

export const shortenUrl = async (rawUrl: string): Promise<ShortenResult> => {
  const normalizedUrl = normalizeUrl(rawUrl);

  const [result] = await prisma.$queryRaw<NextIdRecord[]>`
    SELECT nextval(pg_get_serial_sequence('urls', 'id'))::bigint AS id
  `;

  if (!result?.id) {
    throw new Error("Unable to reserve a new URL id.");
  }

  const shortCode = Base62Service.encode(result.id);

  const created = await prisma.url.create({
    data: {
      id: result.id,
      shortCode,
      originalUrl: normalizedUrl,
    },
    select: {
      id: true,
      shortCode: true,
      originalUrl: true,
    },
  });

  await redisClient.set(cacheKeys.shortCode(created.shortCode), created.originalUrl, {
    EX: CACHE_TTL_SECONDS,
  });

  return {
    id: created.id.toString(),
    shortCode: created.shortCode,
    originalUrl: created.originalUrl,
    shortUrl: `${env.webBaseUrl.replace(/\/$/, "")}/${created.shortCode}`,
  };
};

export const resolveShortCode = async (shortCode: string): Promise<string | null> => {
  Base62Service.decode(shortCode);

  const key = cacheKeys.shortCode(shortCode);

  try {
    const cachedUrl = await redisClient.get(key);
    if (cachedUrl) {
      return cachedUrl;
    }
  } catch (error) {
    console.error("[cache] read failed, falling back to database", error);
  }

  const found = await prisma.url.findUnique({
    where: { shortCode },
    select: { originalUrl: true },
  });

  if (!found) {
    return null;
  }

  try {
    await redisClient.set(key, found.originalUrl, { EX: CACHE_TTL_SECONDS });
  } catch (error) {
    console.error("[cache] write failed during read-through hydrate", error);
  }

  return found.originalUrl;
};
