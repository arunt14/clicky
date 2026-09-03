import path from "node:path";
import { defineConfig } from "@playwright/test";
import baseConfig from "./playwright.config";

const sessionDirectory = process.env.TESTING_AGENT_SESSION_DIR;

if (!sessionDirectory) {
  throw new Error("TESTING_AGENT_SESSION_DIR is required");
}

export default defineConfig({
  ...baseConfig,
  outputDir: path.join(sessionDirectory, "test-results"),
  reporter: [
    ["list"],
    ["json", { outputFile: path.join(sessionDirectory, "test-results.json") }],
  ],
  webServer: {
    ...baseConfig.webServer,
    reuseExistingServer: true,
  },
  use: {
    ...baseConfig.use,
    video: "on",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
});
