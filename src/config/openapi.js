import { CATEGORIES, STATUSES } from "./constants.js";

const ref = (n) => ({ $ref: `#/components/schemas/${n}` });
const json = (schema, description = "OK") => ({
  description,
  content: { "application/json": { schema } },
});
const err = { description: "Error", content: { "application/json": { schema: ref("Error") } } };
const q = (name, schema, description) => ({
  name,
  in: "query",
  required: false,
  description,
  schema,
});
const id = { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } };

export const openapiSpec = {
  openapi: "3.1.0",
  info: {
    title: "CivicPulse AI API",
    version: "1.0.0",
    description:
      'Submit a text complaint with GPS coordinates and view all reports on a heatmap. Reports are created with `scoringStatus: "unscored"`; scoring is not implemented yet.',
  },
  servers: [{ url: "/" }],
  tags: [{ name: "Reports" }, { name: "Heatmap" }, { name: "System" }],
  security: [{ ApiKeyAuth: [] }],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health check",
        security: [],
        responses: { 200: json({ type: "object", properties: { status: { type: "string" } } }) },
      },
    },
    "/api/reports": {
      post: {
        tags: ["Reports"],
        summary: "Create a report",
        description:
          "Stores the complaint text with its GPS coordinates. `scoringStatus` is `unscored` by default.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: ref("CreateReport"),
              example: {
                text: "Water logging near the school gate, knee deep and rising",
                lat: 12.9784,
                lng: 77.6408,
                category: "flood",
              },
            },
          },
        },
        responses: { 201: json(ref("Report"), "Created"), 400: err },
      },
      get: {
        tags: ["Reports"],
        summary: "List reports (newest first)",
        parameters: [
          q("category", { type: "string", enum: CATEGORIES }),
          q("status", { type: "string", enum: STATUSES }),
          q("scoringStatus", { type: "string", enum: ["unscored"] }),
          q("limit", { type: "integer", default: 50 }),
          q("offset", { type: "integer", default: 0 }),
        ],
        responses: {
          200: json({
            type: "object",
            properties: {
              total: { type: "integer" },
              items: { type: "array", items: ref("Report") },
            },
          }),
        },
      },
    },
    "/api/reports/{id}": {
      get: {
        tags: ["Reports"],
        summary: "Get a report",
        parameters: [id],
        responses: { 200: json(ref("Report")), 404: err },
      },
      delete: {
        tags: ["Reports"],
        summary: "Delete a report",
        description: "Admins delete reports; enforced by the frontend proxy.",
        parameters: [id],
        responses: { 204: { description: "Deleted" }, 404: err },
      },
    },
    "/api/reports/{id}/status": {
      patch: {
        tags: ["Reports"],
        summary: "Update status",
        parameters: [id],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["status"],
                properties: { status: { type: "string", enum: STATUSES } },
              },
            },
          },
        },
        responses: { 200: json(ref("Report")), 404: err },
      },
    },
    "/api/heatmap": {
      get: {
        tags: ["Heatmap"],
        summary: "Report heatmap",
        description:
          "Weighted points at each report's GPS location. Unscored reports have equal weight, so the map shows report density. `format=leaflet` returns `[lat, lng, intensity]` triples for leaflet.heat.",
        parameters: [
          q("category", { type: "string", enum: CATEGORIES }),
          q("sinceHours", { type: "number" }),
          q("includeResolved", { type: "string", enum: ["true", "false"], default: "false" }),
          q("format", { type: "string", enum: ["geojson", "leaflet"], default: "geojson" }),
        ],
        responses: {
          200: json({
            type: "object",
            description: "GeoJSON FeatureCollection (or an array of triples for format=leaflet)",
          }),
        },
      },
    },
  },
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "x-api-key",
        description: "Only enforced when API_KEY is set",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: { error: { type: "string" }, message: { type: "string" }, details: {} },
      },
      CreateReport: {
        type: "object",
        required: ["text", "lat", "lng"],
        properties: {
          text: { type: "string", minLength: 5, maxLength: 2000 },
          lat: { type: "number", minimum: -90, maximum: 90 },
          lng: { type: "number", minimum: -180, maximum: 180 },
          category: { type: "string", enum: CATEGORIES, default: "other" },
          reporter: { type: "string" },
        },
      },
      Report: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          text: { type: "string" },
          location: {
            type: "object",
            properties: { lat: { type: "number" }, lng: { type: "number" } },
          },
          category: { type: "string", enum: CATEGORIES },
          status: { type: "string", enum: STATUSES },
          scoringStatus: {
            type: "string",
            enum: ["unscored"],
            description: 'Always "unscored" for now',
          },
          urgency: { type: "null", description: "Reserved for a future scoring implementation" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
};
