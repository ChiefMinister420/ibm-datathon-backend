import { Router } from "express";
import { z } from "zod";
import { reports, listReports, persist } from "../store/reports.js";
import { createReport } from "../services/reports.js";
import { validate, HttpError } from "../utils/http.js";
import { CATEGORIES, STATUSES } from "../config/constants.js";

const router = Router();

const createSchema = z.object({
  text: z.string().trim().min(5, "Describe the problem in at least 5 characters").max(2000),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  category: z.enum(CATEGORIES).optional(),
  reporter: z.string().max(120).optional(),
});

const listSchema = z.object({
  category: z.enum(CATEGORIES).optional(),
  status: z.enum(STATUSES).optional(),
  scoringStatus: z.enum(["unscored"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const getOr404 = (id) => {
  const r = reports.get(id);
  if (!r) throw new HttpError(404, `Report ${id} not found`);
  return r;
};

router.post("/", validate(createSchema), (req, res) =>
  res.status(201).json(createReport(req.body)),
);

router.get("/", validate(listSchema, "query"), (req, res) => {
  const { category, status, scoringStatus, limit, offset } = req.query;
  const items = listReports()
    .filter(
      (r) =>
        (!category || r.category === category) &&
        (!status || r.status === status) &&
        (!scoringStatus || r.scoringStatus === scoringStatus),
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ total: items.length, limit, offset, items: items.slice(offset, offset + limit) });
});

router.get("/:id", (req, res) => res.json(getOr404(req.params.id)));

router.patch("/:id/status", validate(z.object({ status: z.enum(STATUSES) })), (req, res) => {
  const r = getOr404(req.params.id);
  r.status = req.body.status;
  r.updatedAt = new Date().toISOString();
  persist();
  res.json(r);
});

router.delete("/:id", (req, res) => {
  getOr404(req.params.id);
  reports.delete(req.params.id);
  persist();
  res.status(204).end();
});

export default router;
