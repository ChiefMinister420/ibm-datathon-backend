import { Router } from "express";
import { z } from "zod";
import { listReports } from "../store/reports.js";
import { CATEGORIES } from "../config/constants.js";
import { validate } from "../utils/http.js";

const router = Router();
const DEFAULT_WEIGHT = 0.5; // unscored reports all count equally, so the map shows report density

const querySchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  sinceHours: z.coerce
    .number()
    .min(1)
    .max(24 * 90)
    .optional(),
  includeResolved: z.enum(["true", "false"]).default("false"),
});

const weightOf = (r) => (r.urgency?.score != null ? r.urgency.score / 100 : DEFAULT_WEIGHT);

/** Heatmap of reports at their GPS coordinates. Clusters of reports stack up and glow hotter. */
router.get("/", validate(querySchema, "query"), (req, res) => {
  const { category, sinceHours, includeResolved } = req.query;
  const since = sinceHours ? Date.now() - sinceHours * 3600_000 : 0;
  const items = listReports().filter(
    (r) =>
      (!category || r.category === category) &&
      (includeResolved === "true" || r.status !== "resolved") &&
      new Date(r.createdAt).getTime() >= since,
  );

  res.json({
    type: "FeatureCollection",
    metadata: { count: items.length, generatedAt: new Date().toISOString() },
    features: items.map((r) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [r.location.lng, r.location.lat] }, // GeoJSON order: lng, lat
      properties: {
        id: r.id,
        weight: weightOf(r),
        category: r.category,
        status: r.status,
        scoringStatus: r.scoringStatus,
        createdAt: r.createdAt,
      },
    })),
  });
});

export default router;
