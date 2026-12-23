import { defineConfig, devices } from "@playwright/test";
import { buildPlaywrightConfig } from "./playwright.config.base.js"; // symlink（dev-standards/shared/e2e）

// ローカルのpreviewに対して実行する。ビルドはルート配信（base=/）で、カバレッジ用にソースマップを付ける
export default buildPlaywrightConfig({
  defineConfig,
  devices,
  reportName: "AutoPalette E2E Report",
  basePath: "/",
  mobile: true,
  webServer: {
    command: "export VITE_BASE=/ VITE_SOURCEMAP=1 && npm run build && npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173/",
    timeout: 120000,
  },
});
