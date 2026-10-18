import fs from "node:fs";
import path from "node:path";

const FILE = path.resolve("data/reports.json");
export const reports = new Map();

try {
  if (fs.existsSync(FILE))
    JSON.parse(fs.readFileSync(FILE, "utf8")).forEach((r) => reports.set(r.id, r));
} catch (err) {
  console.warn("[store] could not load", FILE, err.message);
}

let timer;
/** Debounced JSON persistence. Replace this module with PostgreSQL/PostGIS when you outgrow it. */
export function persist() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify([...reports.values()]));
    } catch (err) {
      console.warn("[store] persist failed:", err.message);
    }
  }, 300);
  timer.unref?.();
}

export const listReports = () => [...reports.values()];
