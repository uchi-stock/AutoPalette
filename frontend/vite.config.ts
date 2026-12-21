import { readFileSync } from "node:fs";
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// 既定はGitHub Pagesのプロジェクトページ（/AutoPalette/）。
// S3 + CloudFront（ルート配信）では、ビルド時にVITE_BASE=/ を渡す
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, ".", "VITE_").VITE_BASE ?? "/AutoPalette/",
  plugins: [react()],
  // トップページのバージョン・更新日時表示用（リポジトリ直下のpackage.jsonのversionを埋め込む）
  define: {
    __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf-8")).version),
    __APP_BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
}));
