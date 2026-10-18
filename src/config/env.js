import "dotenv/config";

export const env = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  apiKey: process.env.API_KEY || "",
  seedDemo: process.env.SEED_DEMO === "true",
  mapbox: {
    accessToken: process.env.MAPBOX_ACCESS_TOKEN || "", // must be a public (pk.*) token
    style: process.env.MAPBOX_STYLE || "mapbox://styles/mapbox/dark-v11",
  },
};
