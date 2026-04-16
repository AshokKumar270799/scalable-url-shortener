import type { Url } from "@prisma/client";

import { env } from "../config/env.js";
import { cacheKeys } from "../lib/cache-keys.js";
import { prisma } from "../lib/prisma.js";
import { redisClient } from "../lib/redis.js";
import { Base62Service } from "./base62.js";
import { normalizeUrl } from "./url-validator.js";

type NextIdRecord = { id: bigint };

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

  await redisClient.set(cacheKeys.shortCode(created.shortCode), created.originalUrl);

  return {
    id: created.id.toString(),
    shortCode: created.shortCode,
    originalUrl: created.originalUrl,
    shortUrl: `${env.webBaseUrl.replace(/\/$/, "")}/${created.shortCode}`,
  };
};
