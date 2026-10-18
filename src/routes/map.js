import { Router } from "express";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http.js";

const router = Router();

/** Public Mapbox client config. Only ever expose a pk.* token here, never an sk.* secret token. */
router.get("/config", (_req, res) => {
  const { accessToken, style } = env.mapbox;
  if (!accessToken)
    throw new HttpError(503, "Mapbox is not configured (MAPBOX_ACCESS_TOKEN missing)");
  res.json({ accessToken, style });
});

export default router;
