// モーションデータベースの表（検索・分類の絞り込み・並べ替え・条件の切り替え）。
// データは ../data/moves.json。条件で変わる項目は 10 個の配列（index = 旋律×2 + 蝕攻の装衣）。
(function () {
  const CATS = ["すべて", "打撃", "演奏", "音撃", "響周波", "響玉"];

  // 列の定義。get(row, v) は表示する値（数値）を返す。group は2段目の見出し。
  const COLS = [
    { key: "move", label: "技", cls: "move", text: true },
    { key: "strike", label: "打撃", group: "モーション値", gl: true },
    { key: "sound", label: "音撃", group: "モーション値" },
    { key: "wave", label: "響周波", group: "モーション値", get: (r, v) => v(r.waveBlunt) + v(r.waveSlash),
      sub: (r, v) => (v(r.waveSlash) > 0 ? "斬" : "") },
    { key: "other", label: "固定", group: "モーション値" },
    { key: "strikeElem", label: "打撃", group: "属性補正", gl: true },
    { key: "soundElem", label: "音撃", group: "属性補正" },
    { key: "waveElem", label: "響周波", group: "属性補正" },
    { key: "ko", label: "気絶値", group: "その他", gl: true },
    { key: "exhaust", label: "減気値", group: "その他" },
    { key: "frames", label: "全体F", group: "その他", cls: "faint" },
    { key: "note", label: "備考", text: true, gl: true },
  ];

  const state = { q: "", cat: "すべて", melody: 0, mantle: false, sort: null, dir: 1 };
  let rows = [];

  const idx = () => state.melody * 2 + (state.mantle ? 1 : 0);
  const val = (x) => (Array.isArray(x) ? x[idx()] : x);
  const isDyn = (r, c) => c.get ? Array.isArray(r.waveBlunt) || Array.isArray(r.waveSlash) : Array.isArray(r[c.key]);
  const num = (r, c) => (c.get ? c.get(r, val) : val(r[c.key]));
  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const fmt = (n) => (n == null ? "–" : Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));

  function cell(r, c) {
    if (c.key === "move") {
      return `<td class="move">${esc(r.move)} <span class="cat">${esc(r.cat)}</span></td>`;
    }
    if (c.key === "note") return `<td class="note gl">${esc(r.note || "")}</td>`;
    const n = num(r, c);
    const cls = ["num"];
    if (c.gl) cls.push("gl");
    if (c.cls) cls.push(c.cls);
    if (n === 0) cls.push("zero");
    let title = "";
    if (isDyn(r, c) && differs(r, c)) { cls.push("dyn"); title = ` title="標準（響周波以外・装衣なし）では ${fmt(baseOf(r, c))}"`; }
    if ((r.check || []).includes(c.key)) cls.push("chk");
    const sub = c.sub ? c.sub(r, val) : "";
    return `<td class="${cls.join(" ")}"${title}>${fmt(n)}${sub ? `<span class="sub">${sub}</span>` : ""}</td>`;
  }

  // いまの条件の値が「旋律＝響周波以外・装衣なし」と違うときだけ色を付ける
  const baseOf = (r, c) => (c.get ? c.get(r, (x) => (Array.isArray(x) ? x[0] : x)) : Array.isArray(r[c.key]) ? r[c.key][0] : r[c.key]);
  function differs(r, c) {
    return num(r, c) !== baseOf(r, c);
  }

  function render() {
    const q = state.q.trim();
    let list = rows.filter((r) => (state.cat === "すべて" || r.cat === state.cat) && (!q || r.move.includes(q) || r.sheet.includes(q) || (r.note || "").includes(q)));
    if (state.sort) {
      const c = COLS.find((x) => x.key === state.sort);
      list = list.slice().sort((a, b) => {
        if (c.text) return String(a[c.key] ?? "").localeCompare(String(b[c.key] ?? ""), "ja") * state.dir;
        const x = num(a, c), y = num(b, c);
        if (x == null) return 1;
        if (y == null) return -1;
        return (x - y) * state.dir;
      });
    }

    const groups = [];
    COLS.forEach((c) => {
      const g = c.group || "";
      if (groups.length && groups[groups.length - 1].g === g) groups[groups.length - 1].n++;
      else groups.push({ g, n: 1 });
    });
    const grp = groups.map((x, i) => `<th colspan="${x.n}"${i === 0 ? ' class="move"' : x.g ? ' class="g"' : ""}>${esc(x.g)}</th>`).join("");
    const head = COLS.map((c) => {
      const arw = state.sort === c.key ? (state.dir > 0 ? "▲" : "▼") : "";
      const cls = ["sort", c.key === "move" ? "move" : "", c.cls && c.key !== "move" ? c.cls : "", c.gl ? "gl" : "", c.text ? "" : "num"].filter(Boolean).join(" ");
      return `<th scope="col" class="${cls}" data-key="${c.key}">${c.label}<span class="arw">${arw}</span></th>`;
    }).join("");
    const body = list.map((r) => `<tr>${COLS.map((c) => cell(r, c)).join("")}</tr>`).join("");

    document.querySelector("#mv-table").innerHTML =
      `<div class="table-scroll"><table><thead><tr class="grp">${grp}</tr><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
    document.querySelector("#mv-count").textContent = `${list.length} / ${rows.length} 件`;
    document.querySelectorAll("#mv-table th.sort").forEach((th) =>
      th.addEventListener("click", () => {
        const k = th.dataset.key;
        if (state.sort === k) state.dir = -state.dir;
        else { state.sort = k; state.dir = COLS.find((c) => c.key === k).text ? 1 : -1; }
        render();
      })
    );
  }

  function setup() {
    const chips = document.querySelector("#mv-chips");
    chips.innerHTML = CATS.map((c) => `<button type="button" class="mv-chip" aria-pressed="${c === state.cat}">${c}</button>`).join("");
    chips.addEventListener("click", (e) => {
      const b = e.target.closest(".mv-chip");
      if (!b) return;
      state.cat = b.textContent;
      chips.querySelectorAll(".mv-chip").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    });
    document.querySelector("#mv-q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
    document.querySelector("#mv-melody").addEventListener("change", (e) => { state.melody = Number(e.target.value); render(); });
    document.querySelector("#mv-mantle").addEventListener("change", (e) => { state.mantle = e.target.checked; render(); });
  }

  fetch("../data/moves.json", { cache: "no-cache" })
    .then((res) => { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then((data) => {
      rows = data.rows || [];
      if (data.updated) document.querySelector("#mv-updated").textContent = `最終更新：${data.updated}`;
      if (!rows.length) {
        document.querySelector("#mv-table").innerHTML = `<p class="empty">ただいま準備中です。</p>`;
        return;
      }
      setup();
      render();
    })
    .catch(() => { document.querySelector("#mv-table").innerHTML = `<p class="empty">表を読み込めませんでした。</p>`; });
})();
