// サイト共通の設定と、ヘッダー（メニュー）の差し込み。
// ページを足すときは MENU に1行足すだけで、全ページのメニューに出ます。
// children を持つ項目は、カーソルを合わせる（スマホはタップする）と下に開きます。
const SITE = {
  name: "uzura Game Lab",
};

const MENU = [
  { href: "", label: "TOP" },
  {
    label: "MHWilds",
    children: [
      { href: "simulator/", label: "Build Simulator" },
      { href: "moves/", label: "Motion Database" },
    ],
  },
  { href: "about/", label: "About" },
];

(function () {
  // 各ページの <body data-root="../" data-page="moves/"> で、トップまでの相対パスと自分の場所を受け取る
  const root = document.body.dataset.root || "";
  const here = document.body.dataset.page || "";

  const link = (p) =>
    `<a href="${root}${p.href}"${p.href === here ? ' aria-current="page"' : ""}>${p.label}</a>`;

  const nav = MENU.map((item, i) => {
    if (!item.children) return link(item);
    const active = item.children.some((c) => c.href === here) ? " is-active" : "";
    return `
      <div class="nav-group${active}">
        <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav-sub-${i}">${item.label}<span class="caret" aria-hidden="true"></span></button>
        <div class="nav-sub" id="nav-sub-${i}">${item.children.map(link).join("")}</div>
      </div>`;
  }).join("");

  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="site-name" href="${root}">${SITE.name}</a>
      <nav class="site-nav" aria-label="サイト内メニュー">${nav}</nav>
    </div>`;
  document.body.prepend(header);

  // タップ・クリック・キーボードで開閉（マウスはCSSのホバーでも開く）
  const groups = header.querySelectorAll(".nav-group");
  const closeAll = (except) =>
    groups.forEach((g) => {
      if (g !== except) {
        g.classList.remove("is-open");
        g.querySelector(".nav-toggle").setAttribute("aria-expanded", "false");
      }
    });
  groups.forEach((g) => {
    const btn = g.querySelector(".nav-toggle");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !g.classList.contains("is-open");
      closeAll(g);
      g.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", () => closeAll());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  // タイトルは各ページのHTMLに書いてある（tools/sync-meta.mjs）。サイト名が入っていないページだけ補う
  if (!document.title.includes(SITE.name)) {
    document.title = document.title ? `${document.title} | ${SITE.name}` : SITE.name;
  }
})();

// 表ページ用：data/*.json を読み込んで表にする。
// columns: [{ key, label, num? }]
async function renderTable(target, jsonPath, columns) {
  const el = document.querySelector(target);
  try {
    const res = await fetch(jsonPath, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    const rows = data.rows || [];
    if (data.updated) {
      const meta = document.createElement("p");
      meta.className = "table-meta";
      meta.textContent = `最終更新：${data.updated}`;
      el.before(meta);
    }
    if (rows.length === 0) {
      el.innerHTML = `<p class="empty">ただいま準備中です。</p>`;
      return;
    }
    const head = columns.map((c) => `<th scope="col">${c.label}</th>`).join("");
    const body = rows
      .map(
        (r) =>
          "<tr>" +
          columns
            .map((c) => {
              const v = r[c.key] ?? "";
              return `<td${c.num ? ' class="num"' : ""}>${escapeHtml(String(v))}</td>`;
            })
            .join("") +
          "</tr>"
      )
      .join("");
    el.innerHTML = `<div class="table-scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
  } catch (e) {
    el.innerHTML = `<p class="empty">表を読み込めませんでした。</p>`;
  }
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
