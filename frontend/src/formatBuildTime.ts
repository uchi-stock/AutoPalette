// ビルド時刻（ISO文字列）を、トップページ表示用の日本語表記にする
// （dev-standards/docs/frontend-ui-conventions.md「トップページの必須構成」）
export function formatBuildTime(iso: string): string {
  return new Date(iso).toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
