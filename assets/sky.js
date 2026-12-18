// TOPの背景：小さな音符を向きバラバラに散らし、星空のようにゆっくり瞬かせる。
// 位置は毎回同じになるよう、決まった種から乱数を作る。
(function () {
  const sky = document.querySelector(".sky");
  if (!sky) return;

  let seed = 20261218;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

  // 自作の音符の形（八分音符・連桁の音符）
  const shapes = [
    '<svg viewBox="0 0 24 24"><path d="M10 3v11.2A3.5 3.5 0 1 0 12 17V8.5c2.2.4 4.2 1.6 5.5 3.5-.2-4.2-3.3-7.4-7.5-9z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M8 4l12-2v13.2A3.2 3.2 0 1 1 18 18V7.3L10 8.6v8.6A3.2 3.2 0 1 1 8 20z"/></svg>',
  ];

  const count = window.innerWidth < 600 ? 16 : 34;
  // 真ん中のアイコンとSNSのまわりは空け、音符どうしが重ならないように置く
  const W = window.innerWidth, H = window.innerHeight;
  const placed = [];
  const pick = () => {
    for (let t = 0; t < 40; t++) {
      const x = rand() * 100, y = rand() * 100;
      const px = (x / 100) * W, py = (y / 100) * H;
      if (!sky.classList.contains("soft") && Math.abs(px - W / 2) < 150 && Math.abs(py - H / 2) < 190) continue;
      if (placed.some(([qx, qy]) => Math.hypot(px - qx, py - qy) < 80)) continue;
      placed.push([px, py]);
      return [x, y];
    }
    return null;
  };
  let html = "";
  for (let i = 0; i < count; i++) {
    const size = 20 + rand() * 14;
    const pos = pick();
    if (!pos) continue;
    const [x, y] = pos;
    const rot = Math.round(rand() * 360);
    const op = 0.12 + rand() * 0.22;
    const dur = 4 + rand() * 5;
    const delay = -rand() * dur;
    const shape = shapes[Math.floor(rand() * shapes.length)];
    html += `<span class="star" style="left:${x}%;top:${y}%;width:${size}px;height:${size}px;--rot:${rot}deg;--op:${op.toFixed(2)};animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s">${shape}</span>`;
  }
  sky.innerHTML = html;
})();
