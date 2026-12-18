// site.config.json の内容（サイト名・説明文など）を、各ページの <head> と About の紹介文に書き込む。
// 使い方：  node tools/sync-meta.mjs          書き込む
//           node tools/sync-meta.mjs --check  ずれていたら知らせて終了コード1
// リンク展開（Discord・X など）はJavaScriptを動かさないので、説明文はHTMLに直接書いておく必要がある。
// simulator/index.html は開発用リポジトリで作られるので、ここでは触らない（同じ文面を site.mjs 側に入れる）。
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const check = process.argv.includes("--check");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function headFor(page) {
  const title = page.title ? `${page.title} | ${cfg.siteName}` : cfg.siteName;
  const lines = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(cfg.description)}">`,
  ];
  if (page.noindex) {
    lines.push(`<meta name="robots" content="noindex">`);
  } else {
    const url = cfg.url + page.path;
    lines.push(
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:type" content="${page.path === "" ? "website" : "article"}">`,
      `<meta property="og:site_name" content="${esc(cfg.siteName)}">`,
      `<meta property="og:title" content="${esc(page.title || cfg.siteName)}">`,
      `<meta property="og:description" content="${esc(cfg.description)}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${/^https?:/.test(cfg.ogImage) ? cfg.ogImage : cfg.url + cfg.ogImage}">`,
      `<meta property="og:image:alt" content="${esc(cfg.ogImageAlt)}">`,
      `<meta property="og:locale" content="${cfg.locale || "ja_JP"}">`,
      `<meta name="twitter:card" content="${cfg.twitterCard || "summary"}">`,
      `<meta name="twitter:site" content="${cfg.twitterSite}">`,
    );
  }
  return lines;
}

const replaceBlock = (html, name, body, indent) => {
  const re = new RegExp(`(<!-- sync:${name} -->)[\\s\\S]*?(<!-- /sync:${name} -->)`);
  if (!re.test(html)) throw new Error(`sync:${name} の目印が見つかりません`);
  return html.replace(re, `$1\n${body.map((l) => indent + l).join("\n")}\n${indent}$2`);
};

let stale = [];
for (const [file, page] of Object.entries(cfg.pages)) {
  const p = join(root, file);
  const before = readFileSync(p, "utf8");
  let html = replaceBlock(before, "head", headFor(page), "  ");
  if (html.includes("<!-- sync:description -->")) html = replaceBlock(html, "description", [esc(cfg.description)], "    ");
  if (html !== before) {
    stale.push(file);
    if (!check) writeFileSync(p, html);
  }
}
if (check && stale.length) {
  console.error("site.config.json と食い違うページ：" + stale.join(", ") + "\n node tools/sync-meta.mjs で直せます。");
  process.exit(1);
}
console.log(stale.length ? `書き込み：${stale.join(", ")}` : "すべて最新です");
