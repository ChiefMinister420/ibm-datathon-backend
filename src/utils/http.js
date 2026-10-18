import { ZodError } from "zod";
export { HttpError } from "./errors.js";

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/** Validate req[source] with a zod schema and replace it with the parsed value. */
export const validate =
  (schema, source = "body") =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) return next(result.error);
    req[source] = result.data;
    next();
  };

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "ValidationError",
      message: "Request validation failed",
      details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }
  if (err?.type === "entity.parse.failed")
    return res.status(400).json({ error: "BadRequest", message: "Invalid JSON body" });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status >= 500 && status !== 503 ? "InternalServerError" : err.name || "Error",
    message: status >= 500 && status !== 503 ? "Something went wrong" : err.message,
    details: err.details,
  });
}
