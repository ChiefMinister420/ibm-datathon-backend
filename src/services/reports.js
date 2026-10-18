import { randomUUID } from "node:crypto";
import { reports, persist } from "../store/reports.js";
import { CATEGORIES } from "../config/constants.js";

/** Create a text report with its GPS coordinates. Scoring is not implemented yet: scoringStatus stays "unscored". */
export function createReport({ text, lat, lng, category = "other", reporter }) {
  const now = new Date().toISOString();
  const report = {
    id: randomUUID(),
    text,
    location: { lat, lng },
    category,
    reporter: reporter ?? null,
    status: "open",
    scoringStatus: "unscored",
    urgency: null,
    createdAt: now,
    updatedAt: now,
  };
  reports.set(report.id, report);
  persist();
  return report;
}

/** Demo data so the heatmap has something to show. */
export function seedDemo(n = 30) {
  let s = 7;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const center = { lat: 12.9716, lng: 77.5946 };
  for (let i = 0; i < n; i++) {
    const cluster = i % 3; // three loose clusters
    const lat = center.lat + (cluster - 1) * 0.03 + (rnd() - 0.5) * 0.015;
    const lng = center.lng + (cluster === 2 ? 0.04 : -0.02) + (rnd() - 0.5) * 0.015;
    const created = new Date(Date.now() - rnd() * 72 * 3600_000).toISOString();
    const r = createReport({
      text: "(demo report)",
      lat,
      lng,
      category: CATEGORIES[Math.floor(rnd() * (CATEGORIES.length - 1))],
    });
    r.createdAt = r.updatedAt = created;
  }
}
