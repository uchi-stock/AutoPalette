import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// GitHub Pagesのプロジェクトページ（/AutoPalette/）で配信するためbaseを指定する
export default defineConfig({
  base: "/AutoPalette/",
  plugins: [react()],
});
