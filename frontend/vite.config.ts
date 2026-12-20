import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// 既定はGitHub Pagesのプロジェクトページ（/AutoPalette/）。
// S3 + CloudFront（ルート配信）では、ビルド時にVITE_BASE=/ を渡す
export default defineConfig({
  base: process.env.VITE_BASE ?? "/AutoPalette/",
  plugins: [react()],
});
