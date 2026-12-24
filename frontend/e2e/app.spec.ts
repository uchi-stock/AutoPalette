import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./coverageFixture.js"; // symlink（dev-standards/shared/e2e）
import { captureScreenshot } from "./screenshot.js"; // symlink
import { runAxeCheck } from "./axeCheck.js"; // symlink

const cards = (page: Page) => page.locator("li.card");
const tab = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

// ボタンの色の切り替わり（アニメーション）の途中をaxeが測って、誤検知するのを防ぐ
test.use({ reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("初期表示: 見出し・4つのタブ・バージョンが出て、全グレードが並ぶ", async ({ page }, testInfo) => {
  await expect(page.getByRole("heading", { name: "AutoPalette" })).toBeVisible();
  for (const name of ["探す", "登録", "比較", "CSV取込"]) await expect(tab(page, name)).toBeVisible();
  await expect(page.getByText(/更新日時/)).toBeVisible();
  expect(await cards(page).count()).toBeGreaterThan(50);
  await captureScreenshot(page, testInfo, `search-${testInfo.project.name}`, "探す（初期表示）", { fullPage: false });
  await runAxeCheck(page, testInfo, `search-${testInfo.project.name}`, { AxeBuilder, knownViolationIds: [] });
});

test("探す: 用途ボタンで絞り込まれ、クリアで元に戻る", async ({ page }) => {
  const all = await cards(page).count();
  await page.getByRole("button", { name: "家族でキャンプ" }).click();
  const narrowed = await cards(page).count();
  expect(narrowed).toBeGreaterThan(0);
  expect(narrowed).toBeLessThan(all);
  await expect(page.getByText(/合致:/).first()).toBeVisible();
  await page.getByRole("button", { name: "条件をクリア" }).click();
  await expect(cards(page)).toHaveCount(all);
});

test("探す: ひとこと入力が条件に変わる", async ({ page }) => {
  await page.getByLabel("ひとことで探す").fill("家族4人でキャンプ道具が積める、3〜5年落ちで予算300万");
  await page.getByRole("button", { name: "条件にする" }).click();
  await expect(page.getByText(/読み取った条件:/)).toBeVisible();
});

test("登録→比較: 2台を登録して選ぶと比較表が出て、再読み込み後も残る", async ({ page }, testInfo) => {
  await tab(page, "登録").click();
  await page.getByLabel("掲載の表記").fill("トヨタ シエンタ");
  await page.getByLabel("支払総額").fill("250");
  await page.getByLabel("走行距離").fill("30000");
  await page.getByLabel("初度登録年").fill("2023");
  await page.getByRole("button", { name: "登録する" }).click();
  await page.getByLabel("掲載の表記").fill("トヨタ ハリアー");
  await page.getByRole("button", { name: "登録する" }).click();
  await expect(page.getByText("登録済み（2台）")).toBeVisible();
  await page.reload();
  await tab(page, "登録").click();
  await expect(page.getByText("登録済み（2台）")).toBeVisible();
  await tab(page, "比較").click();
  for (const box of await page.getByRole("checkbox").all()) await box.check();
  await expect(page.getByRole("table")).toBeVisible();
  await captureScreenshot(page, testInfo, `compare-${testInfo.project.name}`, "比較（2台）", { fullPage: false });
});

test("CSV取込: サンプルを取り込むと件数が出る", async ({ page }, testInfo) => {
  await tab(page, "CSV取込").click();
  await page.getByRole("button", { name: "サンプルを入れる" }).click();
  await page.getByRole("button", { name: "取り込む" }).click();
  await expect(page.getByText(/件を取り込みました/)).toBeVisible();
  // 縦に短いこの画面で、画面の下部（バージョン・他のアプリへのリンク）まで写す
  await captureScreenshot(page, testInfo, `import-${testInfo.project.name}`, "CSV取込（画面の下部まで）", { fullPage: true });
});

test("アクセシビリティ: 4つの画面すべてで、axeの違反が無い", async ({ page }, testInfo) => {
  const screens = [["search", "探す"], ["register", "登録"], ["compare", "比較"], ["import", "CSV取込"]];
  for (const [id, name] of screens) {
    await tab(page, name).click();
    await runAxeCheck(page, testInfo, `${id}-${testInfo.project.name}`, { AxeBuilder, knownViolationIds: [] });
  }
  expect(screens).toHaveLength(4);
});

test("スマホ表示: どの画面でも横スクロールが出ない", async ({ page }) => {
  for (const name of ["探す", "登録", "比較", "CSV取込"]) {
    await tab(page, name).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${name}の画面で横にはみ出している`).toBeLessThanOrEqual(0);
  }
});
