import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { apiReference } from "@scalar/express-api-reference";
import { env } from "./config/env.js";
import { openapiSpec } from "./config/openapi.js";
import { apiKeyAuth } from "./middleware/auth.js";
import { errorHandler, HttpError } from "./utils/http.js";
import reports from "./routes/reports.js";
import heatmap from "./routes/heatmap.js";
import map from "./routes/map.js";
export function createApp() {
  const app = express();
  // CSP off so Scalar can load scripts from CDNs; tighten for production.
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors());
  app.use(express.json({ limit: "100kb" }));
  app.use("/api/map", map);
  if (env.nodeEnv !== "test") app.use(morgan("dev"));

  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/openapi.json", (_req, res) => res.json(openapiSpec));
  app.use("/docs", apiReference({ url: "/openapi.json", theme: "purple" }));
  app.get("/", (_req, res) => res.redirect("/docs"));

  app.use("/api", apiKeyAuth);
  app.use("/api/reports", reports);
  app.use("/api/heatmap", heatmap);

  app.use((req, _res, next) =>
    next(new HttpError(404, `Route ${req.method} ${req.path} not found`)),
  );
  app.use(errorHandler);
  return app;
}
