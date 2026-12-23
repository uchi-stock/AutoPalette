import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// vitestのglobalsを使わないため、テストごとの後始末を明示する
afterEach(() => {
  cleanup();
  localStorage.clear();
});
