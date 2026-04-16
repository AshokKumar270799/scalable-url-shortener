import cors from "cors";
import express, { type Request, type Response } from "express";

import { env } from "./config/env.js";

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

  return app;
};
