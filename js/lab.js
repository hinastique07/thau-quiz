// Bộ máy cho các câu tự tay làm, dùng chung cho cả ba môn. Bài của từng môn nằm ở dsa.js, sys.js và net.js.
// Mỗi kiểu câu là một hàm sinh ra đề mới với số ngẫu nhiên. Một câu gồm:
//   about: khái niệm trong thư viện mà câu này luyện
//   ask, why: câu hỏi và lời giải, [tiếng Việt, tiếng Anh]
//   need: phải bấm đúng mấy lần
//   want(k, done): đã bấm đúng "done" rồi thì bấm tiếp k có đúng không
//   draw(done, lang): các hình cần vẽ lúc này. Hình nào có k thì bấm được, hình cùng id thì trượt sang chỗ mới
//   mode: để trống là bấm; "flick" gạt trái phải, "watch" bắt lỗi khi máy chạy, "wire" kéo dây
//   count: có đánh số thứ tự lên các hình đã bấm không
const Lab = (() => {
  const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), one = a => a[int(0, a.length - 1)], range = n => [...Array(n).keys()];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const some = (n, a, b) => shuffle(range(b - a + 1)).slice(0, n).map(x => x + a), up = (a, b) => a - b; // some: n số khác nhau trong khoảng a..b
  const until = make => { for (;;) { const x = make(); if (x) return x; } }; // sinh lại tới khi được một đề hợp lệ
  const inOrder = list => (k, done) => k === list[done.length], within = list => (k, done) => list.includes(k) && !done.includes(k);
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  /* ---------- Hình vẽ ---------- */
  const R = 27, text = (t, size = 23, y = 0) => `<text y="${y}" font-size="${size}">${esc(t)}</text>`;
  const disc = (id, x, y, t, c = "", k) => ({ id, x, y, w: R * 2, h: R * 2, c, k, t, s: `<circle r="${R}"/>${text(t)}` });
  const hole = (id, x, y, k, t = "") => ({ id, x, y, w: 46, h: 46, c: "hole", k, t, s: `<circle r="22"/>${text(t)}` });
  const card = (id, x, y, w, h, t, c = "", k, size = 23) => ({ id, x, y, w, h, c, k, t, s: `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="7"/>${text(t, size)}` });
  const label = (id, x, y, t, c = "", size = 19) => ({ id, x, y, w: String(t).length * size * .58, h: size * 1.3, c: "note " + c, s: text(t, size) });
  function line(id, x1, y1, x2, y2, { arrow, t, k, c = "", cut = [R, R] } = {}) { // cut: chừa lại bán kính nút ở hai đầu
    const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, x = (x1 + x2) / 2, y = (y1 + y2) / 2;
    const a = [x1 + ux * cut[0] - x, y1 + uy * cut[0] - y], b = [x2 - ux * cut[1] - x, y2 - uy * cut[1] - y], n = v => v.toFixed(1), path = `M${n(a[0])} ${n(a[1])}L${n(b[0] - (arrow ? ux * 9 : 0))} ${n(b[1] - (arrow ? uy * 9 : 0))}`;
    return { id, x, y, w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), c: "edge " + c, k, t, s: (k ? `<path class="touch" d="${path}"/>` : "") + `<path d="${path}"/>` +
      (arrow ? `<path class="tip" d="M${n(b[0])} ${n(b[1])}L${n(b[0] - ux * 13 - uy * 7)} ${n(b[1] - uy * 13 + ux * 7)}L${n(b[0] - ux * 13 + uy * 7)} ${n(b[1] - uy * 13 - ux * 7)}z"/>` : "") + (t === undefined ? "" : `<circle r="16"/>${text(t, 19)}`) };
  }
  const options = (list, y, w = 118, mono) => list.map((t, i) => card("o" + t, (i - (list.length - 1) / 2) * (w + 14), y, w, 56, t, mono ? "mono" : "", String(t), mono ? 21 : 22));
  const code = (lines, y) => { const w = Math.max(...lines.map(l => l.length)) * 11.5; return [{ id: "code", x: 0, y: y + (lines.length - 1) * 14, w: w + 44, h: lines.length * 28 + 30, c: "code", s: `<rect x="${-w / 2 - 22}" y="${-lines.length * 14 - 15}" width="${w + 44}" height="${lines.length * 28 + 30}" rx="7"/>` + lines.map((l, i) => `<text x="${-w / 2}" y="${(i - (lines.length - 1) / 2) * 28}" font-size="19">${esc(l).replace(/^ +/, m => "\u00a0".repeat(m.length))}</text>`).join("") }]; };

  const sup = n => "⁰¹²³⁴⁵⁶⁷⁸⁹"[n]; // số mũ một chữ số
  const list = a => a.join(", ");

  /* ---------- Đồ thị ---------- */
  const PLACE = [[-215, 0], [-85, -112], [-85, 112], [85, -112], [85, 112], [215, 0]], ROAD = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 5]];
  function town(extra) { // 6 đỉnh, tên xáo trộn, luôn liên thông
    const names = shuffle([..."ABCDEF"]); let roads = [...ROAD, one([[1, 4], [2, 3]])];
    for (const r of shuffle(roads)) if (roads.length > 5 + extra) { const rest = roads.filter(x => x !== r); if (reachAll(rest)) roads = rest; }
    return { names, roads, near: i => roads.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []).sort((a, b) => names[a] < names[b] ? -1 : 1) };
  }
  const reachAll = roads => { const seen = new Set([0]); for (let k = 0; k < 6; k++) for (const [a, b] of roads) { if (seen.has(a)) seen.add(b); if (seen.has(b)) seen.add(a); } return seen.size === 6; };
  const people = (names, paint = () => "", click = true) => PLACE.map(([x, y], i) => disc("v" + i, x, y, names[i], paint(i), click ? "v" + i : undefined));

  /* ---------- Dãy số ---------- */
  const row = (a, y, { w = 58, k = true, paint = () => "", gap = 6, name = "c" } = {}) => a.map((v, i) => card(name + v, (i - (a.length - 1) / 2) * (w + gap), y, w, 58, v, paint(v, i), k ? name + v : undefined));
  const numbers = (n, y, w = 58, gap = 6) => range(n).map(i => label("i" + i, (i - (n - 1) / 2) * (w + gap), y, i, "", 16));

  /* ---------- Gạt: từng thứ rơi xuống, gạt sang trái ("L") hoặc phải ("R") ---------- */
  const sides = (names, y) => names.map((n, i) => card("LR"[i], i ? 150 : -150, y, 270, 62, i ? n + "  →" : "←  " + n, "side", "LR"[i], 22));
  // list: [chữ, bên đúng]; wide: thẻ chữ thay cho ô số
  const flick = (list, names, wide) => {
    const turns = list.map(x => x[1]);
    return { mode: "flick", need: list.length, want: (k, done) => k === turns[done.length],
      draw: (done, lang) => [...sides(names[lang], 130), ...list.slice(0, done.length + 1).map(([t, side], i) => {
        const s = side === "L" ? -1 : 1, text = wide ? t[lang] : t; if (i === done.length) return { ...(wide ? card("f" + i, 0, -170, 440, 62, text, "key", undefined, 23) : card("f" + i, 0, -170, 58, 58, text, "key")), fall: { dy: 210, ms: 2600, wait: i ? 0 : 1200 } };
        const j = list.slice(0, i).filter(x => x[1] === side).length; return wide && done.length === list.length ? label("f" + i, s * 150, 72 - j * 34, text, "", 16) : wide ? card("f" + i, s * 150, 130, 440, 62, text, "gone", undefined, 23) : card("f" + i, s * (92 + j % 4 * 52), 62 - Math.floor(j / 4) * 52, 46, 46, text, "set", undefined, 20);
      })] };
  };
  const mixTwo = (a, b, n) => { const k = int(2, n - 2); return shuffle([...shuffle(a).slice(0, k).map(t => [t, "L"]), ...shuffle(b).slice(0, n - k).map(t => [t, "R"])]); };
  const only = (list, side, lang) => list.filter(x => x[1] === side).map(x => x[0][lang]).join(", ");

  /* ---------- Bắt lỗi: máy tự chạy, sai đúng một bước ---------- */
  // frames[0] là lúc chưa chạy; mỗi khung { say, pic }, pic trả về các hình, hình nào có odd là chỗ sai
  const watch = (frames, bug, y, say = -150) => ({ mode: "watch", keys: ["stop"], step: 0, bug, pace: 1900, need: 1, last: frames.length - 1,
    want(k) { return k === "stop" && (this.step === bug || this.step === bug + 1); }, // chậm một nhịp vẫn tính
    draw(done, lang) { const f = frames[Math.min(this.step, frames.length - 1)], over = done.length || this.still; return [...f.pic.map(s => over && s.odd ? { ...s, c: s.c + " no" } : s), label("say", 0, say, f.say[lang], "say", 25), { id: "room", x: 0, y: (say + y) / 2, w: 540, h: y - say, c: "", s: "" }, ...(over ? [] : [card("stop", 0, y, 270, 62, ["Dừng, sai rồi!", "Stop, that's wrong!"][lang], "alarm", "stop", 24)])]; } });
  const READY = ["Máy chuẩn bị chạy", "The machine is about to start"];

  /* ---------- Nối dây: kéo từ một chỗ (grip) sang một nút (drop). Khóa có dạng "từ>tới" ---------- */
  const rope = (id, x1, y1, x2, y2, bend = 0, c = "") => { // dây cong có mũi tên
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1), cx = -(y2 - y1) / d * bend, cy = (x2 - x1) / d * bend, tx = x2 - mx - cx, ty = y2 - my - cy, t = Math.hypot(tx, ty), ux = tx / t, uy = ty / t, ex = x2 - mx, ey = y2 - my, n = v => v.toFixed(1);
    return { id, x: mx, y: my, w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), c: "edge " + c, s: `<path d="M${n(x1 - mx)} ${n(y1 - my)}Q${n(cx)} ${n(cy)} ${n(ex - ux * 9)} ${n(ey - uy * 9)}"/><path class="tip" d="M${n(ex)} ${n(ey)}L${n(ex - ux * 13 - uy * 7)} ${n(ey - uy * 13 + ux * 7)}L${n(ex - ux * 13 + uy * 7)} ${n(ey - uy * 13 - ux * 7)}z"/>` };
  };
  const plug = (from, x, y, t) => ({ id: "g" + from, x, y, w: 24, h: 24, c: "plug", grip: String(from), t, s: '<circle class="touch" r="25"/><circle r="10"/>' });
  const box = (v, x, y, c = "") => ({ ...card("n" + v, x, y, 68, 54, v, c), drop: String(v) }), pairs = (from, to) => from.flatMap(a => to.filter(b => String(b) !== String(a)).map(b => `${a}>${b}`));

  /* ---------- Khuôn có sẵn cho những kiểu câu hay gặp ---------- */
  const say = (t, lang) => Array.isArray(t) ? t[lang] : t; // chữ giống nhau ở hai thứ tiếng thì chỉ cần viết một lần
  const tiles = (list, y, { x = 0, w = 52, h = 54, gap = 8, name = "b", live = () => true, paint = () => "", size = 23 } = {}) => list.map((v, i) => card(name + i, x + (i - (list.length - 1) / 2) * (w + gap), y, w, h, v, paint(v, i), live(i) ? name + i : undefined, size)); // một hàng ô, ô thứ i có id là name + i
  const grid = (n, i, cols, w, h, y) => { const r = Math.floor(i / cols), m = Math.min(cols, n - r * cols); return [(i % cols - (m - 1) / 2) * (w + 14), y + r * (h + 10)]; }; // chỗ của thẻ thứ i khi xếp thành nhiều hàng, hàng lẻ thì canh giữa
  function order(steps, { cols = 1, w = 420, h = 52, y = 0, size = 20, extra = () => [] } = {}) { // bấm các thẻ theo đúng thứ tự đã viết trong steps
    const mixed = until(() => { const m = shuffle(range(steps.length)); return m.some((x, i) => x !== i) && m; });
    return { need: steps.length, count: true, want: inOrder(steps.map((_, i) => "o" + i)), draw: (done, lang) => [...extra(done, lang), ...mixed.map((s, i) => card("o" + s, ...grid(steps.length, i, cols, w, h, y), w, h, say(steps[s], lang), "", "o" + s, size))] };
  }
  // Chọn một đáp án. Đáp án là số thì xếp tăng dần, còn lại thì xáo; đáp án sai bị trùng tự bỏ bớt
  function choice(right, wrong, { y = 90, w = 118, h = 56, cols = 4, mono, size = 22, pic = () => [] } = {}) {
    const all = [right, ...wrong.filter((x, i) => x !== right && wrong.indexOf(x) === i)].slice(0, 4), list = typeof right === "number" ? all.sort(up) : shuffle(all);
    return { need: 1, want: k => k === "p" + list.indexOf(right), draw: (done, lang) => [...pic(done, lang), ...list.map((t, i) => card("p" + i, ...grid(list.length, i, cols, w, h, y), w, h, say(t, lang), mono ? "mono" : "", "p" + i, size))] };
  }
  // Kéo thẻ vào ô. goal[i]: thẻ i vào ô số mấy, undefined là thẻ gây nhiễu. tall: các ô xếp dọc, tên ô nằm bên trái
  function fill({ zones, cards, goal, w = 104, h = 58, at, tall, side = 230, cols = cards.length, size = 23, extra = () => [] }) {
    const mixed = shuffle(range(cards.length)), n = zones.length, need = goal.flatMap((z, c) => z === undefined ? [] : [`c${c}>z${z}`]), spot = z => tall ? [(side + 16) / 2, z * (h + 12)] : [at ? at[z] : (z - (n - 1) / 2) * (w + 18), 0];
    return { mode: "wire", need: need.length, keys: pairs(cards.map((_, c) => "c" + c), zones.map((_, z) => "z" + z)), want: within(need),
      draw: (done, lang) => [...extra(done, lang), ...zones.flatMap((t, z) => { const [x, y] = spot(z); return [{ ...card("z" + z, x, y, w, h, "", "hole"), t: say(t, lang), drop: "z" + z }, tall ? { id: "t" + z, x: -(w + 16) / 2, y, w: side, h: 26, c: "note end", s: `<text x="${side / 2}" font-size="20">${esc(say(t, lang))}</text>` } : label("t" + z, x, -h / 2 - 20, say(t, lang), "", 18)]; }),
        ...mixed.map((c, j) => { const to = done.find(k => k.startsWith(`c${c}>`)); return to ? card("k" + c, ...spot(+to.split("z")[1]), w, h, say(cards[c], lang), "ok", undefined, size) : { ...card("k" + c, ...grid(cards.length, j, cols, w, h, tall ? n * (h + 12) + 14 : h + 62), w, h, say(cards[c], lang), "key", undefined, size), grip: "c" + c }; })] };
  }
  // Hai máy nhắn qua lại. list: [chữ, "R" sang phải hoặc "L" sang trái, có bị mất dọc đường không]; rows: chừa chỗ cho mấy tin
  const talk = (names, list, rows = list.length, w = 330) => [label("la", -w / 2, 0, names[0], "", 20), label("lb", w / 2, 0, names[1], "", 20), ...[-1, 1].map(s => line("life" + s, s * w / 2, 20, s * w / 2, 46 + rows * 46, { cut: [0, 0], c: "thin" })),
    ...list.flatMap(([t, d, lost], i) => { const s = d === "R" ? 1 : -1, y = 66 + i * 46; return [line("m" + i, -s * w / 2, y, lost ? s * w * .12 : s * w / 2, y, { arrow: true, cut: [3, 4], c: lost ? "no" : "" }), label("mt" + i, 0, y - 16, t, "say", 17)]; })];
  const weave = (a, b) => [a, b].flatMap(l => l.map((x, i) => [(i + Math.random()) / l.length, x])).sort((p, q) => p[0] - q[0]).map(p => p[1]); // trộn đều hai dãy vào nhau

  const KIT = { int, one, range, shuffle, some, up, until, inOrder, within, list, sup, say, R, text, disc, hole, card, label, line, options, code, row, numbers, tiles, grid, order, choice, fill, talk, PLACE, town, people, sides, flick, mixTwo, only, watch, READY, rope, plug, box, pairs };

  /* ---------- Các môn ---------- */
  const KINDS = {}, GROUPS = { tap: [], flick: [], watch: [], wire: [] }, SUBJECTS = {}; // SUBJECTS: tên các kiểu câu của từng môn
  function add(subject, write) { // write nhận bộ đồ nghề ở trên, trả về { tap, flick, watch, wire }
    const groups = write(KIT); SUBJECTS[subject] = [];
    for (const g in GROUPS) for (const k in groups[g]) { if (KINDS[k]) throw new Error("Trùng tên kiểu câu: " + k); KINDS[k] = groups[g][k]; GROUPS[g].push(k); SUBJECTS[subject].push(k); }
  }
  const make = kind => ({ kind, ...KINDS[kind]() });
  const deal = (kinds = Object.keys(KINDS)) => { // mỗi kiểu một câu, thứ tự ngẫu nhiên, câu bấm và câu gạt / bắt lỗi / nối dây xen kẽ nhau: nhóm ít chen đều vào giữa nhóm nhiều
    const tap = k => GROUPS.tap.includes(k), [few, many] = [kinds.filter(tap), kinds.filter(k => !tap(k))].map(shuffle).sort((a, b) => a.length - b.length), gaps = few.length + 1, each = Math.floor(many.length / gaps), extra = shuffle(range(gaps)).slice(0, many.length % gaps);
    return range(gaps).flatMap(i => [...many.splice(0, each + extra.includes(i)), ...few.slice(i, i + 1)]).map(make);
  };
  const keysOf = (task, done) => task.keys ?? task.draw(done, 0).map(s => s.k).filter(k => k !== undefined);
  function solve(task) { // tự giải bằng chính luật của câu, dùng để hiện lời giải và để kiểm tra
    if (task.mode === "watch") { task.step = task.bug; task.still = true; }
    const done = []; while (done.length < task.need) { const k = keysOf(task, done).find(k => task.want(k, done)); if (k === undefined) throw new Error("Không giải được: " + task.kind); done.push(k); } return done;
  }
  function marks(task, done, wrong) { // tô chỗ đúng và chỗ bấm sai khi hiện lời giải, theo id của hình
    if (task.mode === "watch") { task.step = task.bug; task.still = true; return {}; }
    const items = task.draw(done, 0), mark = {}; if (task.mode !== "wire") { for (const s of items) if (s.k !== undefined && task.want(s.k, done)) mark[s.id] = "want"; else if (s.k !== undefined && s.k === wrong) mark[s.id] = "no"; return mark; }
    const [a, b] = keysOf(task, done).find(k => task.want(k, done)).split(">"), from = items.find(s => s.grip === a), to = items.find(s => s.drop === b), bad = wrong && items.find(s => s.drop === wrong.split(">")[1]); if (bad) mark[bad.id] = "no"; mark[from.id] = mark[to.id] = "want"; mark.hint = [from.x, from.y, to.x, to.y]; return mark;
  }

  /* ---------- Vẽ lên trang ---------- */
  const NS = "http://www.w3.org/2000/svg";
  // mark: { id: "ok" | "no" | "want" }; press(k): gọi khi người chơi bấm, bỏ trống thì chỉ để xem
  function paint(svg, task, done, lang, mark = {}, press) {
    const items = task.draw(done, lang), old = new Map([...svg.children].map(g => [g.dataset.id, g])); svg.armed = null; svg.onpointerdown = svg.onpointerup = svg.onpointermove = svg.onpointercancel = null;
    if (!old.size) {
      const x0 = Math.min(...items.map(s => s.x - s.w / 2)) - 24, x1 = Math.max(...items.map(s => s.x + s.w / 2)) + 24, y0 = Math.min(...items.map(s => s.y - s.h / 2)) - 24, y1 = Math.max(...items.map(s => s.y + s.h / 2)) + 24;
      svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`); svg.style.maxWidth = (x1 - x0) * 1.3 + "px"; svg.style.maxHeight = (y1 - y0) * 1.3 + "px";
    }
    for (const s of items) {
      const g = old.get(s.id) ?? document.createElementNS(NS, "g"), n = task.mode === "flick" || s.k === undefined ? -1 : done.indexOf(s.k), live = press && s.k !== undefined && n < 0, hand = press && (s.grip ?? s.drop) !== undefined, fresh = !g.parentNode; old.delete(s.id);
      g.dataset.id = s.id; if (s.k !== undefined) g.dataset.k = s.k; if (s.drop !== undefined) g.dataset.drop = s.drop; if (s.grip !== undefined) g.dataset.grip = s.grip; else delete g.dataset.grip;
      if (s.fall && !press && !fresh) { const now = getComputedStyle(g).transform; g.style.transition = "none"; g.style.transform = now; } // đang rơi thì đứng lại đúng chỗ đó
      else { g.style.transition = ""; g.style.transform = `translate(${s.x}px, ${s.y}px)`; }
      g.setAttribute("class", [s.c, mark[s.id] ?? (n >= 0 && !task.free ? "ok" : ""), live ? "live" : "", hand ? s.grip !== undefined ? "live grip" : "drop" : ""].join(" "));
      const html = s.s + (task.count && n >= 0 ? `<g class="badge" transform="translate(${s.w > 90 ? s.w / 2 - 6 : 21} ${s.w > 90 ? 0 : -24})"><circle r="13"/><text font-size="16">${n + 1}</text></g>` : ""); if (g.src !== html) { g.innerHTML = html; g.src = html; }
      const act = live ? () => press(s.k) : hand ? () => choose(svg, s, press) : null; g.onclick = live ? act : null; g.onkeydown = act && (e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); act(); } });
      if (act) { g.setAttribute("role", "button"); g.setAttribute("tabindex", 0); g.setAttribute("aria-label", (hand && s.c === "plug" ? ["Con trỏ của ", "Pointer of "][lang] : "") + (s.t === undefined || s.t === "" ? s.k : s.t)); } else for (const a of ["role", "tabindex", "aria-label"]) g.removeAttribute(a);
      if (fresh) svg.append(g);
      if (s.fall && press && !matchMedia("(prefers-reduced-motion: reduce)").matches) { g.getBoundingClientRect(); g.style.transition = `transform ${s.fall.ms}ms linear ${s.fall.wait}ms`; g.style.transform = `translate(${s.x}px, ${s.y + s.fall.dy}px)`; }
    }
    old.forEach(g => g.remove());
    if (mark.hint) { const [x1, y1, x2, y2] = mark.hint, g = document.createElementNS(NS, "g"); g.dataset.id = "hint"; g.setAttribute("class", "hint"); g.innerHTML = `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 + (y2 - y1) * .18} ${(y1 + y2) / 2 - Math.abs(x2 - x1) * .28} ${x2} ${y2}"/>`; svg.prepend(g); }
    if (press && task.mode === "flick") { let x; svg.onpointerdown = e => { x = e.clientX; }; svg.onpointerup = e => { if (Math.abs(e.clientX - x) > 30) press(e.clientX < x ? "L" : "R"); x = undefined; }; }
    if (press && task.mode === "wire") svg.onpointerdown = e => drag(svg, items, e, press);
  }
  function choose(svg, s, press) { // chọn chỗ bắt đầu rồi chọn chỗ tới, dùng cho bàn phím và cho ai thích bấm hơn kéo
    if (svg.armed !== null && s.drop !== undefined && s.drop !== svg.armed) return press(`${svg.armed}>${s.drop}`);
    if (s.grip === undefined) return; svg.armed = svg.armed === s.grip ? null : s.grip; for (const g of svg.children) g.classList.toggle("armed", svg.armed !== null && g.dataset.grip === svg.armed);
  }
  function drag(svg, items, e, press) {
    const el = e.target.closest?.("[data-id]"), s = items.find(i => i.id === el?.dataset.id); if (!s || (s.grip ?? s.drop) === undefined) return; if (svg.armed !== null || s.grip === undefined) return choose(svg, s, press);
    const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; }, card = s.id[0] === "k", start = at(e), rope = document.createElementNS(NS, "path"); rope.dataset.id = "pull"; rope.setAttribute("class", "pull"); let far = 0, near;
    e.preventDefault(); el.focus({ preventScroll: true }); svg.setPointerCapture(e.pointerId); if (card) el.style.transition = "none"; else svg.append(rope);
    const aim = p => items.filter(i => i.drop !== undefined && i.drop !== s.grip).map(i => [Math.max(Math.abs(p[0] - i.x) - i.w / 2, Math.abs(p[1] - i.y) - i.h / 2), i]).filter(d => d[0] < 22).sort((a, b) => a[0] - b[0])[0]?.[1];
    const tidy = () => { rope.remove(); svg.onpointermove = svg.onpointerup = svg.onpointercancel = null; for (const g of svg.children) g.classList.remove("near"); if (card) { el.style.transition = ""; el.style.transform = `translate(${s.x}px, ${s.y}px)`; } };
    svg.onpointermove = e => { const p = at(e); far = Math.max(far, Math.hypot(p[0] - start[0], p[1] - start[1])); if (card) el.style.transform = `translate(${s.x + p[0] - start[0]}px, ${s.y + p[1] - start[1]}px)`; else rope.setAttribute("d", `M${s.x} ${s.y}L${p[0]} ${p[1]}`); const t = aim(p); if (t !== near) { near = t; for (const g of svg.children) g.classList.toggle("near", !!t && g.dataset.id === t.id); } };
    svg.onpointerup = e => { const t = aim(at(e)); tidy(); if (far < 8) choose(svg, s, press); else if (t) press(`${s.grip}>${t.drop}`); }; svg.onpointercancel = tidy;
  }
  return { KINDS, GROUPS, SUBJECTS, add, make, deal, weave, solve, marks, paint, keysOf, shuffle };
})();
if (typeof module !== "undefined") module.exports = Lab;
