// 配信先の移行前後を見比べる。旧URLと新URLで同じ操作をして撮影し、画像の差とロゴの読み込みを確かめる
// 使い方: node migration-check.mjs <旧URL> <新URL> <出力先ディレクトリ>
import fs from "node:fs";
import { chromium } from "playwright";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const [oldUrl, newUrl, outDir] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });

const tab = (name) => (p) => p.getByRole("button", { name, exact: true }).click();
const shots = [
  ["search", async () => {}],
  ["search-camp", (p) => p.getByRole("button", { name: "家族でキャンプ" }).click()],
  ["register", tab("登録")],
  ["compare", tab("比較")],
  ["csv", tab("CSV取込")],
];

const browser = await chromium.launch();
const result = {};
for (const [site, url] of [["old", oldUrl], ["new", newUrl]]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  for (const [name, act] of shots) {
    const page = await ctx.newPage();
    page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
    await page.goto(url, { waitUntil: "networkidle" });
    await act(page);
    await page.waitForTimeout(300);
    if (name === "search") {
      result[`${site}-brokenLogos`] = await page.$$eval("img.micon", (imgs) => imgs.filter((i) => i.naturalWidth === 0).length);
      result[`${site}-logos`] = await page.$$eval("img.micon", (imgs) => imgs.length);
    }
    await page.screenshot({ path: `${outDir}/${site}-${name}.png`, fullPage: true });
    await page.close();
  }
  result[`${site}-httpErrors`] = [...new Set(errors)];
  await ctx.close();
}
await browser.close();

result.diff = {};
for (const [name] of shots) {
  const a = PNG.sync.read(fs.readFileSync(`${outDir}/old-${name}.png`));
  const b = PNG.sync.read(fs.readFileSync(`${outDir}/new-${name}.png`));
  result.diff[name] = a.width !== b.width || a.height !== b.height
    ? `寸法が違う（旧${a.width}x${a.height} / 新${b.width}x${b.height}）`
    : pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.1 });
}
fs.writeFileSync(`${outDir}/result.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
