# CivicPulse AI - Backend (v3, minimal)

Text complaint + GPS in -> heatmap out. No AI scoring and no weather integration (removed).

```bash
npm install
cp .env.example .env   # optional
npm run dev
```

- Scalar API reference: http://localhost:3000/docs
- Demo map (heatmap + report form): http://localhost:3000/map
- `SEED_DEMO=true` preloads ~30 demo points.

## Endpoints

|                                                         |                                                                                                                |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `POST /api/reports`                                     | `{ text, lat, lng, category?, reporter? }` -> stored with `scoringStatus: "unscored"`                          |
| `GET /api/reports`                                      | list, newest first (filters: category, status, scoringStatus)                                                  |
| `GET /api/reports/:id`, `PATCH /api/reports/:id/status` |                                                                                                                |
| `GET /api/heatmap`                                      | GeoJSON, or `?format=leaflet` for `[lat,lng,weight]`; unscored reports weigh 0.5 each so the map shows density |

Data persists to `data/reports.json` (swap `src/store/reports.js` for PostgreSQL/PostGIS later).
