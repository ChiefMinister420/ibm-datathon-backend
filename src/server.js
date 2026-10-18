import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { reports } from "./store/reports.js";
import { seedDemo } from "./services/reports.js";

if (env.seedDemo && reports.size === 0) seedDemo();

createApp().listen(env.port, () => {
  console.log(`API reference       http://localhost:${env.port}/docs`);
  console.log(`${reports.size} reports loaded`);
});
