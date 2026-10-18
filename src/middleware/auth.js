import { env } from "../config/env.js";
import { HttpError } from "../utils/errors.js";

/** Optional API-key guard. Disabled when API_KEY is empty (handy for local dev). */
export function apiKeyAuth(req, _res, next) {
  if (!env.apiKey) return next();
  if (req.get("x-api-key") === env.apiKey) return next();
  next(new HttpError(401, "Missing or invalid x-api-key header"));
}
