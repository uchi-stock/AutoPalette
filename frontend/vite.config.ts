import { readFileSync } from "node:fs";
import { loadEnv } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// 既定はGitHub Pagesのプロジェクトページ（/AutoPalette/）。
// S3 + CloudFront（ルート配信）では、ビルド時にVITE_BASE=/ を渡す
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, ".", "VITE_").VITE_BASE ?? "/AutoPalette/",
  plugins: [react()],
  // E2Eのカバレッジ計測用。ふだんの配信用ビルドには、ソースマップを付けない
  build: { sourcemap: loadEnv(mode, ".", "VITE_").VITE_SOURCEMAP === "1" },
  // トップページのバージョン・更新日時表示用（リポジトリ直下のpackage.jsonのversionを埋め込む）
  define: {
    __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf-8")).version),
    __APP_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  test: {
    environment: "jsdom",
    // E2E（Playwright）のスペックは、vitestでは実行しない
    exclude: [...configDefaults.exclude, "e2e/**"],
    setupFiles: ["./src/setupTests.ts"],
    coverage: {
      provider: "v8",
      // テストの無いファイルも0%として数える（既定では、テストから読み込まれたファイルしか集計されない）
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.test.*", "src/setupTests.ts", "src/vite-env.d.ts", "src/main.tsx"],
    },
  },
}));
