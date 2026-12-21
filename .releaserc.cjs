// 共通のリリース設定（release-config.cjs）は、CDの実行時にdev-standardsからコピーされる
const { buildReleaseConfig } = require("./release-config.cjs");

module.exports = buildReleaseConfig({
  repositoryUrl: "https://github.com/uchi-stock/AutoPalette.git",
  gitAssets: ["CHANGELOG.md", "package.json", "package-lock.json"],
  // 画面にバージョンを出さないため、CHANGELOGのJSON変換は不要
  changelogPrepareCmd: "true",
});
