import cors from "cors";
import express, { type Request, type Response } from "express";

import { env } from "./config/env.js";
import { resolveShortCode, shortenUrl } from "./services/url-shortener.service.js";

export const buildApp = () => {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors());
  app.use(express.json({ limit: "32kb" }));

  app.get("/health", (_request: Request, response: Response) => {
    response.status(200).json({
      status: "ok",
      service: "url-shortener-api",
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  app.post("/shorten", async (request: Request, response: Response) => {
    const { url } = request.body as { url?: string };

    if (typeof url !== "string") {
      response.status(400).json({ error: "`url` must be a string." });
      return;
    }

    try {
      const payload = await shortenUrl(url);
      response.status(201).json(payload);
    } catch (error) {
      if (error instanceof TypeError) {
        response.status(400).json({ error: error.message });
        return;
      }

      console.error("[api] failed to shorten url", error);
      response.status(500).json({ error: "Unable to shorten URL at this time." });
    }
  });

  app.get("/:shortCode", async (request: Request, response: Response) => {
    const { shortCode } = request.params;

    try {
      const originalUrl = await resolveShortCode(shortCode);

      if (!originalUrl) {
        response.status(404).json({ error: "Short code not found." });
        return;
      }

      response.redirect(307, originalUrl);
    } catch (error) {
      if (error instanceof TypeError || error instanceof RangeError) {
        response.status(400).json({ error: "Invalid short code." });
        return;
      }

      console.error("[api] redirect lookup failed", error);
      response.status(500).json({ error: "Unable to resolve short code right now." });
    }
  });

  return app;
};
