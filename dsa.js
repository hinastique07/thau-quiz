// Môn DSA: người chơi tự tay làm từng bước thay cho máy.
// Mỗi hàm trong KINDS sinh ra một câu mới với số ngẫu nhiên. Một câu gồm:
//   about: khái niệm trong thư viện mà câu này luyện
//   ask, why: câu hỏi và lời giải, [tiếng Việt, tiếng Anh]
//   need: phải bấm đúng mấy lần
//   want(k, done): đã bấm đúng "done" rồi thì bấm tiếp k có đúng không
//   draw(done): các hình cần vẽ lúc này. Hình nào có k thì bấm được, hình cùng id thì trượt sang chỗ mới
//   mode: để trống là bấm; "flick" gạt trái phải, "watch" bắt lỗi khi máy chạy, "wire" kéo dây
//   count: có đánh số thứ tự lên các hình đã bấm không
const Dsa = (() => {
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

  /* ---------- Cây: nút là { v, l, r } ---------- */
  const add = (t, v) => !t ? { v } : v < t.v ? { ...t, l: add(t.l, v) } : { ...t, r: add(t.r, v) };
  const grow = keys => keys.reduce(add, undefined), size = t => t ? 1 + size(t.l) + size(t.r) : 0, high = t => t ? 1 + Math.max(high(t.l), high(t.r)) : 0;
  const lean = t => high(t.l) - high(t.r), low = t => t.l ? low(t.l) : t, find = (t, v) => !t || t.v === v ? t : find(v < t.v ? t.l : t.r, v);
  const route = (t, v) => !t ? [] : t.v === v ? [v] : [t.v, ...route(v < t.v ? t.l : t.r, v)]; // các khóa phải so sánh trên đường đi tới v
  const spots = (t, i = 1, d = 0) => t ? [{ v: t.v, i, d, l: !!t.l, r: !!t.r }, ...spots(t.l, i * 2, d + 1), ...spots(t.r, i * 2 + 1, d + 1)] : [];
  const orders = { pre: t => t ? [t.v, ...orders.pre(t.l), ...orders.pre(t.r)] : [], in: t => t ? [...orders.in(t.l), t.v, ...orders.in(t.r)] : [], post: t => t ? [...orders.post(t.l), ...orders.post(t.r), t.v] : [], level: t => spots(t).sort((a, b) => a.i - b.i).map(s => s.v) };
  const at = (i, W = 540) => { const d = Math.floor(Math.log2(i)), n = 2 ** d; return [((i - n + .5) / n - .5) * W, d * 84]; }; // nút thứ i đánh số như heap, gốc là 1
  const branch = (i, W, c = "") => line("e" + i, ...at(i >> 1, W), ...at(i, W), { c });
  const plant = (t, { paint = () => "", click = true, W } = {}) => { const s = spots(t); return [...s.filter(n => n.i > 1).map(n => branch(n.i, W)), ...s.map(n => disc("n" + n.v, ...at(n.i, W), n.v, paint(n.v), click ? "n" + n.v : undefined))]; };
  const steps = (keys, v) => [keys.map(k => `${v} ${v < k ? "<" : ">"} ${k} nên sang ${v < k ? "trái" : "phải"}`).join(", ") + ".", keys.map(k => `${v} ${v < k ? "<" : ">"} ${k}, go ${v < k ? "left" : "right"}`).join("; ") + "."];
  const randomTree = (n, tall, wide = 1) => until(() => { const t = grow(some(n, 1, 99)); return high(t) <= tall && high(t) >= tall - wide + 1 && t.l && t.r && t; });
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
  const siftSwap = (a, i) => { const b = [...a], p = (i - 1) >> 1;[b[i], b[p]] = [b[p], b[i]]; return b; };
  const passes = { // dãy sau từng lượt
    selection: a => { a = [...a]; return range(3).map(i => { let m = i; for (let j = i; j < a.length; j++) if (a[j] < a[m]) m = j;[a[i], a[m]] = [a[m], a[i]]; return [...a]; }); },
    insertion: a => { a = [...a]; return range(3).map(i => { const v = a.splice(i + 1, 1)[0]; let j = i + 1; while (j && a[j - 1] > v) j--; a.splice(j, 0, v); return [...a]; }); },
    bubble: a => { a = [...a]; return range(3).map(i => { for (let j = 0; j < a.length - 1 - i; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]; return [...a]; }); },
  };

  const KINDS = {
    /* Cây */
    insert() {
      const t = randomTree(6, 3), v = until(() => { const x = int(1, 99); return !find(t, x) && x; }), path = route(t, v), whole = add(t, v), goal = spots(whole).find(s => s.v === v).i;
      const holes = spots(t).flatMap(s => [...(s.l ? [] : [s.i * 2]), ...(s.r ? [] : [s.i * 2 + 1])]);
      return { about: ["bst", "all"], need: 1, ask: [`Chèn ${v} vào cây tìm kiếm. Bấm vào chỗ trống của nó.`, `Insert ${v} into the search tree. Pick its empty place.`], why: steps(path, v), want: k => k === "h" + goal,
        draw: done => [...holes.map(i => branch(i, 580, "thin")), ...plant(t, { click: false, W: 580 }), ...holes.map(i => hole("h" + i, ...at(i, 580), "h" + i, done.length && i === goal ? v : ""))] };
    },
    search() {
      const t = randomTree(8, 4), v = one(spots(t).filter(s => s.d >= 2)).v, path = route(t, v);
      return { about: ["bst", "all"], need: path.length, count: true, ask: [`Tìm ${v}. Bấm lần lượt các nút máy đi qua, bắt đầu từ gốc.`, `Search for ${v}. Pick each node visited, starting at the root.`], why: steps(path.slice(0, -1), v), want: inOrder(path.map(x => "n" + x)), draw: () => plant(t) };
    },
    walk() {
      const kind = one(["pre", "in", "post", "level"]), t = randomTree(int(5, 6), 3), names = shuffle([..."ABCDEFGH"]), all = orders.level(t), name = v => names[all.indexOf(v)], path = orders[kind](t);
      const ask = { pre: ["Duyệt trước (NLR): nút, nhánh trái, nhánh phải. Bấm các nút theo thứ tự.", "Preorder (NLR): node, left, right. Pick the nodes in order."], in: ["Duyệt giữa (LNR): nhánh trái, nút, nhánh phải. Bấm các nút theo thứ tự.", "Inorder (LNR): left, node, right. Pick the nodes in order."],
        post: ["Duyệt sau (LRN): nhánh trái, nhánh phải, nút. Bấm các nút theo thứ tự.", "Postorder (LRN): left, right, node. Pick the nodes in order."], level: ["Duyệt theo mức. Bấm các nút theo thứ tự.", "Level order. Pick the nodes in order."] }[kind];
      return { about: [kind, "all"], need: path.length, count: true, ask, why: [`Thứ tự đúng: ${list(path.map(name))}.`, `Correct order: ${list(path.map(name))}.`], want: inOrder(path.map(v => "n" + v)),
        draw: () => plant(t).map(s => s.k ? { ...s, t: name(+s.id.slice(1)), s: `<circle r="${R}"/>${text(name(+s.id.slice(1)))}` } : s) };
    },
    liar() { // một khóa bị đổi: chỉ được có đúng một nút mà bỏ nó đi thì cây lại đúng
      const { t, bad } = until(() => {
        const t = randomTree(7, 4, 2), s = one(spots(t).filter(n => n.d >= 2 && !n.l && !n.r) || []); if (!s) return;
        const v = int(1, 99); if (find(t, v) || orders.in(t).includes(v)) return; const swap = x => x && { v: x.v === s.v ? v : x.v, l: swap(x.l), r: swap(x.r) }, u = swap(t), flat = orders.in(u), dad = spots(u).find(n => n.i === s.i >> 1).v;
        const sorted = a => a.every((x, i) => !i || a[i - 1] < x), broken = flat.filter((_, i) => sorted(flat.filter((_, j) => j !== i)));
        return !sorted(flat) && broken.length === 1 && broken[0] === v && (v < dad) === (s.i % 2 === 0) && { t: u, bad: v }; // vẫn đúng so với cha, chỉ sai so với tổ tiên
      });
      const path = spots(t).find(n => n.v === bad).i, ups = spots(t).filter(n => { let i = path; while (i > 1) { const left = i % 2 === 0; i >>= 1; if (n.i === i && (bad < n.v) !== left) return true; } return false; })[0].v;
      return { about: ["bst", "all"], need: 1, ask: ["Cây tìm kiếm này có một nút đứng sai chỗ. Bấm vào nó.", "One node breaks this search tree. Pick it."], why: [`${bad} nằm bên ${bad > ups ? "trái" : "phải"} ${ups} mà lại ${bad > ups ? "lớn" : "nhỏ"} hơn ${ups}. Phải so với mọi nút phía trên, không chỉ nút cha.`, `${bad} sits to the ${bad > ups ? "left" : "right"} of ${ups} but is ${bad > ups ? "larger" : "smaller"}. Compare with every ancestor, not just the parent.`], want: k => k === "n" + bad, draw: () => plant(t) };
    },
    balance() { // AVL vừa chèn thêm một khóa và bị lệch đúng một chỗ cần xoay
      const { t, v, z, top } = until(() => {
        let t; for (const v of some(9, 1, 99)) {
          t = add(t, v); const off = spots(t).filter(s => Math.abs(lean(find(t, s.v))) > 1); if (!off.length) continue;
          if (size(t) < 5 || high(t) > 4) return; const z = find(t, off.sort((a, b) => b.d - a.d)[0].v), y = v < z.v ? z.l : z.r, x = v < y.v ? y.l : y.r; return { t, v, z: z.v, top: (v < z.v) === (v < y.v) ? y.v : x.v };
        }
      });
      const lift = (n, v) => n.v === v ? n : v < n.v ? (c => ({ ...c, r: { ...n, l: c.r } }))(lift(n.l, v)) : (c => ({ ...c, l: { ...n, r: c.l } }))(lift(n.r, v)), fix = n => n.v === z ? lift(n, top) : z < n.v ? { ...n, l: fix(n.l) } : { ...n, r: fix(n.r) }, after = fix(t);
      return { about: ["avl", "all"], need: 2, ask: [`Vừa chèn ${v} vào cây AVL. Bấm nút bị lệch gần ${v} nhất, rồi bấm nút sẽ lên thay chỗ nó.`, `${v} was just added to this AVL tree. Pick the unbalanced node closest to ${v}, then the node that takes its place.`],
        why: [`Ở nút ${z}, hai nhánh cao lệch nhau 2 mức. Xoay xong thì ${top} lên thay.`, `At ${z} the two sides differ by 2 levels. After rotating, ${top} takes its place.`], want: inOrder(["n" + z, "n" + top]), draw: done => plant(done.length > 1 ? after : t, { paint: x => x === v ? "key" : "" }) };
    },
    heir() {
      const { t, v } = until(() => { const t = randomTree(8, 4), v = one(spots(t).filter(s => s.l && s.r && s.d < 2)).v; return high(find(t, v).r) > 1 && { t, v }; }), h = low(find(t, v).r).v;
      return { about: ["successor", "all"], need: 1, ask: [`Xóa ${v}: lấy nút nhỏ nhất của nhánh phải lên thế chỗ. Bấm nút đó.`, `Deleting ${v}: the smallest node of its right subtree replaces it. Pick that node.`], why: [`Từ ${v} sang phải một bước, rồi đi trái mãi tới ${h}.`, `From ${v}, go right once, then keep going left until ${h}.`], want: k => k === "n" + h, draw: () => plant(t, { paint: x => x === v ? "key" : "" }) };
    },
    sift() {
      const { a, path } = until(() => {
        const a = some(int(6, 7), 1, 60).sort((x, y) => y - x), h = [a[0], ...shuffle([a[1], a[2]]), ...shuffle(a.slice(3))]; if (h.some((x, i) => i && h[(i - 1) >> 1] < x)) return; h[0] = int(1, 40); if (new Set(h).size < h.length) return;
        const path = []; let i = 0, b = h; for (;;) { const c = [2 * i + 1, 2 * i + 2].filter(j => j < b.length && b[j] > b[i]).sort((x, y) => b[y] - b[x])[0]; if (!c) break; path.push(c); b = siftSwap(b, c); i = c; }
        return path.length > 1 && { a: h, path };
      });
      return { about: ["heapify", "all"], need: path.length, ask: [`${a[0]} đang đứng sai chỗ trong max-heap. Bấm nút phải đổi chỗ với nó, tới khi nó nằm đúng.`, `${a[0]} is misplaced in this max-heap. Pick the node it swaps with, until it settles.`], why: ["Luôn đổi với con lớn hơn trong hai con, để con đó làm cha được cả hai bên.", "Always swap with the larger child, so it can be a parent to both sides."], want: inOrder(path.map(i => "p" + i)),
        draw: done => { const b = done.reduce((x, k) => siftSwap(x, +k.slice(1)), a); return [...range(a.length - 1).map(i => branch(i + 2, 480)), ...b.map((v, i) => disc("n" + v, ...at(i + 1, 480), v, v === a[0] ? "key" : "", "p" + i))]; } };
    },
    kids() {
      const n = 9, i = int(1, 3), a = some(n, 1, 99).sort((x, y) => y - x);
      return { about: ["heap", "all"], need: 2, ask: [`Mảng này cất một heap. Bấm hai ô là con của ô số ${i}.`, `This array stores a heap. Pick the two children of cell ${i}.`], why: [`Con của ô i nằm ở 2i + 1 và 2i + 2, tức là ô ${2 * i + 1} và ô ${2 * i + 2}.`, `The children of i are at 2i + 1 and 2i + 2: cells ${2 * i + 1} and ${2 * i + 2}.`], want: within(["c" + a[2 * i + 1], "c" + a[2 * i + 2]]), draw: () => [...row(a, 0, { w: 54, paint: (v, j) => j === i ? "key" : "" }), ...numbers(n, 50, 54)] };
    },

    /* Danh sách, ngăn xếp, hàng đợi */
    tray() {
      const isStack = Math.random() < .5, { ops, box, all } = until(() => { const box = [], ops = [], all = shuffle(some(4, 1, 9)); let i = 0; while (i < 4 || ops.length < 6) { if (box.length && Math.random() < .4 || i > 3) { if (box.length < 2) return; isStack ? box.pop() : box.shift(); ops.push("pop"); } else { box.push(all[i]); ops.push("push " + all[i++]); } } return ops.length === 6 && box.length > 1 && { ops, box, all }; }), v = isStack ? box.at(-1) : box[0];
      return { about: [isStack ? "stack" : "queue", "all"], need: 1, ask: isStack ? ["Ngăn xếp đang rỗng thì chạy 6 lệnh này. Lần pop tiếp theo lấy ra số nào?", "An empty stack runs these 6 commands. Which number does the next pop take out?"] : ["Hàng đợi đang rỗng thì chạy 6 lệnh này. Lần pop tiếp theo lấy ra số nào?", "An empty queue runs these 6 commands. Which number does the next pop take out?"],
        why: isStack ? [`Vào sau ra trước. Lúc này từ đáy lên đỉnh là ${list(box)}, nên ${v} ra trước.`, `Last in, first out. From bottom to top it now holds ${list(box)}, so ${v} leaves first.`] : [`Vào trước ra trước. Lúc này từ đầu tới cuối là ${list(box)}, nên ${v} ra trước.`, `First in, first out. From front to back it now holds ${list(box)}, so ${v} leaves first.`], want: k => k === String(v),
        draw: () => [...ops.flatMap((o, i) => { const x = (i % 3 - 1) * 172, y = Math.floor(i / 3) * 74; return [card("p" + i, x, y, 128, 50, o, "mono", undefined, 21), ...(i % 3 < 2 ? [line("a" + i, x + 64, y, x + 108, y, { arrow: true, cut: [5, 3] })] : [])]; }), ...options([...all].sort(up), 178, 78)] };
    },
    wires() { // nối con trỏ: câu lệnh nào chạy trước, hình đổi theo từng lệnh
      const kind = one(["mid", "head", "drop"]), [a, b, v] = some(3, 1, 9), lines = { mid: [`Node* x = new Node(${v});`, "x->next = p->next;", "p->next = x;"], head: [`Node* x = new Node(${v});`, "x->next = head;", "head = x;"], drop: ["Node* x = p->next;", "p->next = x->next;", "delete x;"] }[kind], mixed = shuffle(lines);
      const X = { mid: [-130, 130], head: [0, 170], drop: [-170, 170] }[kind], y = 0, link = (id, x1, y1, x2, y2, c) => line(id, x1, y1, x2, y2, { arrow: true, c, cut: [y1 === y2 ? 34 : 30, y1 === y2 ? 36 : 32] });
      const pic = n => kind === "drop" ? [card("a", X[0], y, 62, 54, a), label("p", X[0], y - 44, "p"), ...(n < 3 ? [card("x", 0, y, 62, 54, v, n > 1 ? "dim" : "key"), link("xb", 0, y, X[1], y, n > 1 ? "dim" : "")] : []), card("b", X[1], y, 62, 54, b), ...(n ? [label("xn", 0, y - 44, n < 3 ? "x" : "")] : []), ...(n < 2 ? [link("ax", X[0], y, 0, y)] : [{ id: "ab", x: 0, y: 45, w: 340, h: 60, c: "edge", s: '<path d="M-150 -17C-110 26 110 26 146 -11"/><path class="tip" d="M152 -19L149 -3L138 -13z"/>' }])]
        : [card("a", X[0], y, 62, 54, kind === "head" ? b : a), card("b", X[1], y, 62, 54, kind === "head" ? a : b), label("p", kind === "mid" || n < 3 ? X[0] : -170, kind === "mid" || n < 3 ? y - 44 : y + 48, kind === "mid" ? "p" : "head"), ...(kind === "mid" && n > 2 ? [] : [link("ab", X[0], y, X[1], y)]), ...(kind === "head" ? [] : n > 2 ? [link("ax", X[0], y, 0, 88)] : []),
          ...(n ? [card("x", kind === "mid" ? 0 : -170, kind === "mid" ? 88 : y, 62, 54, v, "key"), ...(kind === "head" && n > 2 ? [] : [label("xn", kind === "mid" ? 48 : -170, kind === "mid" ? 88 : y - 44, "x")])] : []), ...(n > 1 ? [kind === "mid" ? link("xb", 0, 88, X[1], y) : link("xb", -170, y, X[0], y)] : [])];
      return { about: ["list", kind === "drop" ? "ptr" : "all"], need: 3, count: true, ask: { mid: [`Chèn ${v} vào ngay sau nút p. Bấm các lệnh theo thứ tự chạy.`, `Insert ${v} right after node p. Pick the statements in running order.`], head: [`Chèn ${v} vào đầu danh sách. Bấm các lệnh theo thứ tự chạy.`, `Insert ${v} at the head of the list. Pick the statements in running order.`], drop: [`Xóa ${v}, là nút đứng sau p. Bấm các lệnh theo thứ tự chạy.`, `Delete ${v}, the node after p. Pick the statements in running order.`] }[kind],
        why: kind === "drop" ? ["Giữ lại địa chỉ nút cần xóa, nối vòng qua nó, rồi mới xóa.", "Remember the node's address, link around it, and only then delete it."] : ["Nối nút mới vào phần sau trước. Đổi con trỏ cũ trước thì mất dấu phần còn lại của danh sách.", "Link the new node to the rest first. Change the old pointer first and the rest of the list is lost."], want: inOrder(lines.map(s => "o" + s)),
        draw: done => [...pic(done.length), ...mixed.map((s, i) => card("o" + s, 0, 170 + i * 60, 350, 50, s, "mono", "o" + s, 19))] };
    },
    postfix() {
      const F = { "+": (a, b) => a + b, "-": (a, b) => a - b, "×": (a, b) => a * b }, { t, v, o } = until(() => {
        const [a, b, c] = some(3, 2, 9), [p, q] = [one(["+", "-", "×"]), one(["+", "-", "×"])], left = Math.random() < .5, t = left ? [a, b, p, c, q] : [a, b, c, p, q], v = left ? F[q](F[p](a, b), c) : F[q](a, F[p](b, c)), other = left ? F[q](a, F[p](b, c)) : F[q](F[p](a, b), c), back = left ? F[q](c, F[p](b, a)) : F[q](F[p](c, b), a);
        const o = [...new Set([v, other, back, v + int(1, 4), v + 10].filter(x => x >= 0))].slice(0, 4); return v >= 0 && p !== q && o.length === 4 && { t, v, o };
      });
      return { about: ["postfix", "all"], need: 1, ask: ["Đọc từ trái sang: gặp số thì cất, gặp dấu thì lấy hai số gần nhất ra tính. Kết quả là bao nhiêu?", "Read left to right: store numbers, and let each operator use the last two. What is the result?"], why: (() => { const s = [], log = []; for (const x of t) if (F[x]) { const b = s.pop(), a = s.pop(); s.push(F[x](a, b)); log.push(`${a} ${x === "-" ? "−" : x} ${b} = ${String(s.at(-1)).replace("-", "−")}`); } else s.push(x); return [`${log.join(", rồi ")}.`, `${log.join(", then ")}.`]; })(), want: k => k === String(v),
        draw: () => [...t.map((x, i) => card("t" + i, (i - 2) * 82, 0, 70, 70, x === "-" ? "−" : x, F[x] ? "key" : "", undefined, 28)), ...options([...o].sort(up), 130, 96)] };
    },

    /* Bảng băm */
    slot() {
      const quad = Math.random() < .5, tries = k => range(7).map(i => (k + (quad ? i * i : i)) % 7), { box, v, path } = until(() => { const box = Array(7).fill(""), put = k => { const i = tries(k).findIndex(s => box[s] === ""); return i < 0 ? 0 : (box[tries(k)[i]] = k, tries(k).slice(0, i + 1)); }; const keys = some(5, 7, 60); if (!keys.slice(0, 4).every(put)) return; const was = [...box], path = put(keys[4]); return path && path.length > 1 && path.length < 4 && { box: was, v: keys[4], path }; }), s = path.at(-1);
      return { about: [quad ? "quad" : "probe", "all"], need: 1, ask: quad ? [`Bảng băm chia 7 lấy dư, dò bậc hai. ${v} vào ô nào?`, `Hash is key mod 7 with quadratic probing. Where does ${v} go?`] : [`Bảng băm chia 7 lấy dư, dò tuyến tính. ${v} vào ô nào?`, `Hash is key mod 7 with linear probing. Where does ${v} go?`],
        why: [`${v} chia 7 dư ${v % 7}. Ô ${path.slice(0, -1).join(", ")} có chủ rồi, ${quad ? "nhảy cách 1, 4, 9 tính từ ô đầu" : "cứ thử ô kế tiếp"} thì tới ô ${s}.`, `${v} mod 7 is ${v % 7}. Slot ${path.slice(0, -1).join(", ")} ${path.length > 2 ? "are" : "is"} taken; ${quad ? "jumping 1, 4, 9 from the first slot" : "trying the next one"} leads to slot ${s}.`], want: k => k === "s" + s,
        draw: done => [card("key", 0, -110, 74, 58, v, "key"), ...box.map((k, i) => card("s" + i, (i - 3) * 72, 0, 64, 64, done.length && i === s ? v : k, k === "" ? "hole" : "", "s" + i)), ...numbers(7, 52, 64, 8)] };
    },

    /* Đồ thị */
    wave() {
      const deep = Math.random() < .5, g = town(int(1, 2)), s = int(0, 5), path = [s]; if (deep) { const go = i => g.near(i).forEach(j => { if (!path.includes(j)) { path.push(j); go(j); } }); go(s); } else for (const i of path) for (const j of g.near(i)) if (!path.includes(j)) path.push(j);
      return { about: [deep ? "dfs" : "bfs", "all"], need: 5, count: true, ask: [`${deep ? "DFS" : "BFS"} từ ${g.names[s]}, có nhiều lựa chọn thì lấy chữ đứng trước. Bấm các đỉnh theo thứ tự tới.`, `${deep ? "DFS" : "BFS"} from ${g.names[s]}, ties go to the earlier letter. Pick the vertices in visiting order.`],
        why: deep ? [`Đi sâu hết một nhánh rồi mới quay lại: ${list(path.map(i => g.names[i]))}.`, `Follow one branch to its end before backing up: ${list(path.map(i => g.names[i]))}.`] : [`Hết các đỉnh kề ${g.names[s]} rồi mới tới lớp sau: ${list(path.map(i => g.names[i]))}.`, `All neighbors of ${g.names[s]} first, then the next layer: ${list(path.map(i => g.names[i]))}.`], want: inOrder(path.slice(1).map(i => "v" + i)),
        draw: () => [...g.roads.map(([a, b]) => line(`r${a}${b}`, ...PLACE[a], ...PLACE[b])), ...people(g.names, i => i === s ? "key" : "").map(p => p.id === "v" + s ? { ...p, k: undefined } : p)] };
    },
    nearest() {
      const { g, w, s, path, far } = until(() => { const g = town(2), w = g.roads.map(() => int(1, 9)), s = int(0, 5), far = Array(6).fill(Infinity), path = []; far[s] = 0; while (path.length < 6) { const i = range(6).filter(x => !path.includes(x)).sort((a, b) => far[a] - far[b])[0]; path.push(i); g.roads.forEach(([a, b], j) => { if (a === i) far[b] = Math.min(far[b], far[a] + w[j]); if (b === i) far[a] = Math.min(far[a], far[b] + w[j]); }); } return new Set(far).size === 6 && { g, w, s, path, far }; });
      return { about: ["short", "all"], need: 3, ask: [`Dijkstra từ ${g.names[s]}. Bấm 3 đỉnh được chốt tiếp theo.`, `Dijkstra from ${g.names[s]}. Pick the next 3 vertices it settles.`], why: [`Luôn chốt đỉnh chưa chốt có tổng đường đi nhỏ nhất: ${list(path.slice(1, 4).map(i => `${g.names[i]} (${far[i]})`))}.`, `Always settle the open vertex with the smallest total: ${list(path.slice(1, 4).map(i => `${g.names[i]} (${far[i]})`))}.`], want: inOrder(path.slice(1, 4).map(i => "v" + i)),
        draw: done => [...g.roads.map(([a, b], j) => line(`r${a}${b}`, ...PLACE[a], ...PLACE[b], { t: w[j] })), ...people(g.names, i => i === s ? "key" : "").map(p => p.id === "v" + s ? { ...p, k: undefined } : p), ...range(6).filter(i => i === s || done.includes("v" + i)).map(i => label("d" + i, PLACE[i][0], PLACE[i][1] + (PLACE[i][1] < 0 ? -46 : 46), "= " + far[i], "sum", 20))] };
    },
    cheap() {
      const { g, w, picks, skip } = until(() => { const g = town(3), w = some(g.roads.length, 1, 12), team = range(6), picks = []; let skip = -1; for (const j of range(w.length).sort((a, b) => w[a] - w[b])) { if (picks.length > 3) break; const [a, b] = g.roads[j].map(x => team[x]); if (a === b) skip = j; else { picks.push(j); team.forEach((t, x) => { if (t === b) team[x] = a; }); } } return skip >= 0 && { g, w, picks, skip }; }), id = j => "r" + g.roads[j].join("");
      return { about: ["mst", "all"], need: 4, ask: ["Kruskal: bấm 4 cạnh đầu tiên được chọn, từ nhẹ tới nặng, không tạo vòng kín.", "Kruskal: pick the first 4 edges it takes, lightest first, never closing a loop."], why: [`Thứ tự chọn: ${list(picks.map(j => w[j]))}. Bỏ cạnh ${w[skip]} vì nó tạo vòng kín.`, `It takes ${list(picks.map(j => w[j]))} and skips ${w[skip]}, which would close a loop.`], want: inOrder(picks.map(id)),
        draw: () => [...g.roads.map(([a, b], j) => line(id(j), ...PLACE[a], ...PLACE[b], { t: w[j], k: id(j) })), ...people(g.names, undefined, false)] };
    },
    plan() {
      const { names, roads } = town(int(1, 2)), rank = shuffle(range(6)), arrows = roads.map(([a, b]) => rank[a] < rank[b] ? [a, b] : [b, a]), free = (k, done) => !done.includes(k) && arrows.every(([a, b]) => "v" + b !== k || done.includes("v" + a)), path = []; while (path.length < 6) path.push(range(6).map(i => "v" + i).find(k => free(k, path)));
      return { about: ["topo", "all"], need: 6, count: true, ask: ["Mũi tên A → B nghĩa là học A trước B. Bấm các môn theo một thứ tự học được.", "An arrow A → B means A comes before B. Pick the courses in an order that works."], why: [`Chỉ chọn môn không còn mũi tên nào chờ phía trước. Ví dụ: ${list(path.map(k => names[k.slice(1)]))}.`, `Only pick a course with nothing left before it. For example: ${list(path.map(k => names[k.slice(1)]))}.`], want: free,
        draw: () => [...arrows.map(([a, b]) => line(`r${a}${b}`, ...PLACE[a], ...PLACE[b], { arrow: true, cut: [R, R + 3] })), ...people(names)] };
    },

    /* Sắp xếp */
    least() {
      const a = until(() => { const a = some(7, 1, 20), b = passes.selection(a); return b.every((r, i) => (i ? b[i - 1] : a)[i] !== r[i]) && a; }), all = passes.selection(a), h = v => 26 + v * 8;
      return { about: ["selection", "all"], need: 3, ask: ["Sắp xếp chọn: mỗi lượt, bấm số được đổi lên đầu phần còn lại. Làm 3 lượt.", "Selection sort: each pass, pick the number that moves to the front of the rest. Do 3 passes."], why: ["Mỗi lượt tìm số nhỏ nhất trong phần chưa xếp rồi đổi lên đầu phần đó.", "Each pass finds the smallest unsorted number and swaps it to the front."], want: inOrder(all.map((r, i) => "c" + r[i])),
        draw: done => (done.length ? all[done.length - 1] : a).map((v, i) => card("c" + v, (i - 3) * 66, -h(v) / 2, 56, h(v), v, i < done.length ? "set" : "", i < done.length ? undefined : "c" + v, 21)) };
    },
    gap() {
      const a = some(6, 1, 30), n = 4, left = a.slice(0, n).sort(up), v = a[n], g = left.filter(x => x < v).length;
      return { about: ["insertion", "all"], need: 1, ask: [`Sắp xếp chèn: 4 số đầu đã xếp xong, tới lượt ${v}. Bấm vào khe của nó.`, `Insertion sort: the first 4 are sorted and ${v} is next. Pick its gap.`], why: [`Đi từ phải sang trái, dời các số lớn hơn ${v}, tới khi gặp số nhỏ hơn thì đặt vào.`, `Move right to left, shifting numbers larger than ${v}, and stop at a smaller one.`], want: k => k === "g" + g,
        draw: done => { const f = done.length; return [...left.map((x, i) => card("c" + x, (i - 1.5) * 92 + (f && i >= g ? 34 : f ? -34 : 0), 0, 58, 58, x, "set")), card("c" + v, f ? (g - 2) * 92 : 0, f ? 0 : -104, 58, 58, v, "key"), ...(f ? [] : range(n + 1).map(i => ({ ...hole("g" + i, (i - 2) * 92, 0, "g" + i), w: 24, h: 74, s: '<rect class="touch" x="-42" y="-37" width="84" height="74"/><rect x="-7" y="-29" width="14" height="58" rx="7"/>' })))]; } };
    },
    split() {
      const { a, p, small } = until(() => { const a = some(7, 1, 30), p = a[6], small = a.filter(x => x < p); return small.length > 1 && small.length < 5 && { a, p, small }; });
      return { about: ["partition", "all"], need: small.length, ask: [`Sắp xếp nhanh, chốt là ${p}. Bấm mọi số phải sang bên trái chốt.`, `Quick sort with pivot ${p}. Pick every number that goes to its left.`], why: [`Nhỏ hơn ${p} thì sang trái: ${list(small)}. Còn lại sang phải.`, `Smaller than ${p} goes left: ${list(small)}. The rest go right.`], want: within(small.map(x => "c" + x)),
        draw: done => { const over = done.length === small.length, b = over ? [...small, p, ...a.filter(x => x > p)] : a; return b.map((v, i) => card("c" + v, (i - 3) * 68 + (over ? Math.sign(i - small.length) * 14 : 0), !over && done.includes("c" + v) ? -16 : 0, 58, 58, v, v === p ? "key" : "", v === p ? undefined : "c" + v)); } };
    },
    blend() {
      const { l, r, path } = until(() => { const a = some(7, 1, 40), l = a.slice(0, 4).sort(up), r = a.slice(4).sort(up), path = []; let i = 0, j = 0; while (i < 4 && j < 3) path.push(l[i] < r[j] ? l[i++] : r[j++]); return path.length > 3 && { l, r, path }; }), all = [...l, ...r].sort(up);
      return { about: ["merge", "all"], need: path.length, ask: ["Trộn hai dãy đã xếp thành một. Bấm số được lấy tiếp theo, tới khi hết một dãy.", "Merge two sorted lists into one. Pick the next number taken, until one list is empty."], why: ["Chỉ so hai số đứng đầu, số nào nhỏ hơn thì lấy.", "Only compare the two front numbers and take the smaller one."], want: inOrder(path.map(v => "c" + v)),
        draw: done => { const n = done.length, over = n === path.length, out = over ? all : path.slice(0, n), top = (v, i, x) => out.includes(v) ? card("c" + v, (out.indexOf(v) - 3) * 66, 120, 58, 58, v, "set") : card("c" + v, x + i * 64, 0, 58, 58, v, "", "c" + v); return [...range(7).map(i => ({ ...hole("q" + i, (i - 3) * 66, 120), c: "hole still", w: 58, h: 58, s: '<rect x="-29" y="-29" width="58" height="58" rx="7"/>' })), ...l.map((v, i) => top(v, i, -238)), ...r.map((v, i) => top(v, i, 58))]; } };
    },
    guess() {
      const names = { selection: ["sắp xếp chọn", "selection sort"], insertion: ["sắp xếp chèn", "insertion sort"], bubble: ["nổi bọt", "bubble sort"] }, { a, k } = until(() => { const a = some(6, 1, 30), k = one(Object.keys(passes)), same = Object.keys(passes).filter(x => x !== k && String(passes[x](a)[0]) === String(passes[k](a)[0])), moved = [a, ...passes[k](a)].every((r, i, all) => !i || String(r) !== String(all[i - 1])); return !same.length && moved && { a, k }; });
      return { about: [k, "all"], need: 1, ask: ["Đây là một dãy sau từng lượt. Thuật toán nào đang chạy?", "Here is a list after each pass. Which algorithm is running?"], why: { selection: ["Mỗi lượt, số nhỏ nhất của phần còn lại đổi chỗ lên đầu phần đó.", "Each pass swaps the smallest remaining number to the front."], insertion: ["Mỗi lượt, số kế tiếp được chèn vào đúng chỗ trong phần đầu đã xếp. Các số phía sau chưa bị đụng tới.", "Each pass inserts the next number into the sorted front part. Later numbers are untouched."], bubble: ["Mỗi lượt, số lớn nhất nổi dần về cuối dãy.", "Each pass floats the largest number to the end."] }[k], want: x => x === k,
        draw: (_, lang) => [...[a, ...passes[k](a)].flatMap((r, j) => [label("l" + j, -232, j * 52, j, "", 17), ...r.map((v, i) => card(`c${j}-${v}`, -160 + i * 66, j * 52, 58, 42, v, j ? "" : "dim", undefined, 20))]), ...Object.keys(passes).map((x, i) => card("o" + x, (i - 1) * 176, 236, 164, 56, names[x][lang], "", x, 19))] };
    },

    /* Tìm kiếm và độ phức tạp */
    halve() {
      const { a, v, path } = until(() => { const a = some(9, 1, 99).sort(up), v = one(a), path = []; let l = 0, r = 8; for (;;) { const m = (l + r) >> 1; path.push(m); if (a[m] === v) break; if (a[m] < v) l = m + 1; else r = m - 1; } return path.length > 2 && { a, v, path }; });
      const gone = n => { let l = 0, r = 8; for (const m of path.slice(0, n)) if (a[m] < v) l = m + 1; else if (a[m] > v) r = m - 1; return [l, r]; };
      return { about: ["binSearch", "all"], need: path.length, count: true, ask: [`Tìm ${v} bằng tìm kiếm nhị phân. Bấm lần lượt các ô máy sẽ xem.`, `Binary search for ${v}. Pick the cells it looks at, in order.`], why: [`Ô giữa là (trái + phải) / 2, bỏ phần lẻ. Các ô được xem: ${path.join(", ")}.`, `The middle is (left + right) / 2, rounded down. Cells checked: ${path.join(", ")}.`], want: inOrder(path.map(m => "c" + a[m])),
        draw: done => { const [l, r] = gone(done.length); return [...row(a, 0, { w: 54, paint: (_, i) => done.length < path.length && (i < l || i > r) ? "dim" : "" }), ...numbers(9, 50, 54)]; } };
    },
    speed() {
      const [lines, o, why] = one([
        [["for (int i = 0; i < n; i++)", "  s += a[i];"], "O(n)", ["Vòng lặp chạy đúng n lần.", "The loop runs exactly n times."]],
        [["for (int i = 0; i < n; i++)", "  for (int j = 0; j < n; j++)", "    s += a[i] * a[j];"], "O(n²)", ["n lần vòng ngoài, mỗi lần n lần vòng trong.", "n outer turns, each with n inner turns."]],
        [["for (int i = 1; i < n; i *= 2)", "  s += a[i];"], "O(log n)", ["i gấp đôi mỗi lần, nên chỉ mất khoảng log n lần để vượt n.", "i doubles each time, so it passes n after about log n turns."]],
        [["while (n > 0)", "  n /= 2;"], "O(log n)", ["n giảm còn một nửa sau mỗi lần.", "n halves on every turn."]],
        [["for (int i = 0; i < n; i++)", "  for (int j = 1; j < n; j *= 2)", "    s += j;"], "O(n log n)", ["Vòng ngoài n lần, vòng trong chỉ log n lần vì j gấp đôi.", "n outer turns; the inner loop takes log n because j doubles."]],
        [["for (int i = 0; i < n; i++)", "  for (int j = i; j < n; j++)", "    s++;"], "O(n²)", ["Tổng cộng n(n + 1) / 2 lần, vẫn là bậc hai.", "n(n + 1) / 2 turns in total, which is still quadratic."]],
        [["for (int i = 0; i < 100; i++)", "  s += a[i];"], "O(1)", ["Luôn 100 lần, dù n lớn cỡ nào.", "Always 100 turns, however large n is."]],
        [["for (int i = 0; i < n; i++) s++;", "for (int j = 0; j < n; j++) s--;"], "O(n)", ["Hai vòng nối tiếp nhau là 2n lần, bỏ hằng số còn n.", "Two loops one after another take 2n turns; drop the constant."]],
        [["x = a[n - 1];", "a[n - 1] = a[0];", "a[0] = x;"], "O(1)", ["Tới thẳng từng ô, không có vòng lặp nào.", "It jumps straight to each cell, with no loop."]],
      ]), all = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)"], place = { "O(1)": "one", "O(log n)": "log", "O(n)": "lin", "O(n log n)": "nlog", "O(n²)": "sq" };
      return { about: ["growth", place[o]], need: 1, ask: ["Đoạn này chạy mất bao lâu theo n?", "How does the running time grow with n?"], why, want: k => k === o, draw: () => [...code(lines, 0), ...all.map((t, i) => card("o" + t, i < 3 ? (i - 1) * 164 : (i - 3.5) * 164, i < 3 ? lines.length * 28 + 56 : lines.length * 28 + 126, 150, 56, t, "mono", t, 20))] };
    },
    race() {
      const all = ["O(1)", "O(log n)", "O(n)", "O(n log n)", "O(n²)", "O(2ⁿ)"], pick = shuffle(range(6)).slice(0, 5).sort(up).map(i => all[i]), mixed = until(() => { const m = shuffle(pick); return String(m) !== String(pick) && m; });
      return { about: ["growth", "exp"], need: 5, count: true, ask: ["Khi n rất lớn, cái nào chạy nhanh hơn? Bấm từ nhanh nhất tới chậm nhất.", "For very large n, pick them from fastest to slowest."], why: [`Từ nhanh tới chậm: ${list(pick)}.`, `Fastest to slowest: ${list(pick)}.`], want: inOrder(pick), draw: () => mixed.map((t, i) => card("o" + t, i < 3 ? (i - 1) * 170 : (i - 3.5) * 170, i < 3 ? 0 : 92, 154, 72, t, "mono", t, 21)) };
    },
    echo() {
      const n = int(3, 4), first = Math.random() < .5, down = range(n).map(i => n - i).join(" "), rise = range(n).map(i => i + 1).join(" "), v = first ? down : rise, o = shuffle([down, rise, down + " 0", "0 " + rise]);
      return { about: ["recursion", "all"], need: 1, ask: [`Gọi f(${n}) thì in ra gì?`, `What does f(${n}) print?`], why: first ? ["In trước rồi mới gọi, nên số lớn ra trước. Gặp 0 thì dừng, không in.", "It prints before calling itself, so larger numbers come first. At 0 it stops without printing."] : ["Gọi tới tận f(0) rồi mới quay ra in dần, nên số nhỏ ra trước.", "It calls all the way down to f(0), then prints on the way back, so smaller numbers come first."], want: k => k === v,
        draw: () => [...code(["void f(int n) {", "  if (n == 0) return;", ...(first ? ['  cout << n << " ";', "  f(n - 1);"] : ["  f(n - 1);", '  cout << n << " ";']), "}"], 0), ...o.map((t, i) => card("o" + t, (i % 2 - .5) * 214, 190 + Math.floor(i / 2) * 68, 200, 56, t, "mono", t, 21))] };
    },
  };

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
  const FLICK = {
    sweep() {
      const { p, a } = until(() => { const a = some(9, 1, 40), p = a.pop(), n = a.filter(x => x < p).length; return n > 1 && n < 7 && { p, a }; }), small = a.filter(x => x < p);
      return { about: ["partition", "all"], ask: [`Phân hoạch với chốt ${p}: gạt từng số sang bên trái hoặc bên phải chốt.`, `Partition around pivot ${p}: flick each number to the left or right of it.`], why: [`Nhỏ hơn ${p} sang trái: ${list(small)}. Lớn hơn sang phải: ${list(a.filter(x => x > p))}.`, `Smaller than ${p} goes left: ${list(small)}. Larger goes right: ${list(a.filter(x => x > p))}.`],
        ...flick(a.map(x => [x, x < p ? "L" : "R"]), [[`nhỏ hơn ${p}`, `lớn hơn ${p}`], [`less than ${p}`, `more than ${p}`]]) };
    },
    line() {
      const a = mixTwo([["Nút Quay lại của trình duyệt", "The browser's Back button"], ["Bấm Ctrl + Z để hoàn tác", "Undo with Ctrl + Z"], ["Các hàm gọi đệ quy", "Recursive function calls"], ["DFS", "DFS"], ["Tính biểu thức hậu tố", "Evaluating postfix"], ["Kiểm tra cặp dấu ngoặc", "Matching brackets"], ["Đảo ngược một chuỗi", "Reversing a string"]],
        [["Các bản in chờ tới lượt", "Print jobs waiting their turn"], ["BFS", "BFS"], ["Duyệt cây theo mức", "Level order on a tree"], ["Xếp hàng mua vé", "A line at the ticket desk"], ["Tin nhắn đang chờ gửi", "Messages waiting to be sent"], ["Phím vừa gõ chờ xử lý", "Keystrokes waiting to be read"]], 6);
      return { about: [one(["stack", "queue"]), "all"], ask: ["Việc này cần ngăn xếp hay hàng đợi? Gạt sang đúng bên.", "Does this need a stack or a queue? Flick it to the correct side."], why: [`Vào sau ra trước là ngăn xếp: ${only(a, "L", 0)}. Vào trước ra trước là hàng đợi: ${only(a, "R", 0)}.`, `Last in, first out is a stack: ${only(a, "L", 1)}. First in, first out is a queue: ${only(a, "R", 1)}.`], ...flick(a, [["ngăn xếp", "hàng đợi"], ["stack", "queue"]], true) };
    },
    cost() {
      const a = mixTwo([["Đọc a[i] trong mảng", "Reading a[i] in an array"], ["Xem đỉnh ngăn xếp", "Reading the top of a stack"], ["Tìm trong cây AVL", "Searching an AVL tree"], ["Tìm kiếm nhị phân", "Binary search"], ["Chèn vào đầu danh sách liên kết", "Inserting at a linked list's head"], ["Xem số lớn nhất của max-heap", "Reading the max of a max-heap"], ["Lấy số lớn nhất ra khỏi max-heap", "Removing the max of a max-heap"]],
        [["Tìm trong mảng chưa sắp xếp", "Searching an unsorted array"], ["Chèn vào đầu mảng", "Inserting at an array's front"], ["Tìm trong danh sách liên kết", "Searching a linked list"], ["Duyệt hết một cây", "Visiting every node of a tree"], ["Trộn hai dãy đã xếp", "Merging two sorted lists"], ["Sắp xếp chèn", "Insertion sort"], ["Tìm trong cây lệch hẳn một bên", "Searching a one-sided tree"]], 6);
      return { about: ["growth", "log"], ask: ["Trường hợp xấu nhất chạy mất bao lâu? Gạt sang đúng bên.", "How long in the worst case? Flick it to the correct side."], why: [`Không phải đi hết dữ liệu: ${only(a, "L", 0)}. Phải đi qua từng phần tử: ${only(a, "R", 0)}.`, `No need to touch all the data: ${only(a, "L", 1)}. Has to go through the elements: ${only(a, "R", 1)}.`], ...flick(a, [["O(log n) trở xuống", "O(n) trở lên"], ["O(log n) or less", "O(n) or more"]], true) };
    },
    roll() { // khóa lăn xuống cây, tới mỗi nút thì gạt trái hay phải
      const { t, keys, stops } = until(() => { const t = randomTree(6, 3), keys = some(12, 1, 99).filter(v => !find(t, v)).slice(0, 2); if (keys.length < 2) return; let tree = t; const stops = []; for (const v of keys) { const path = route(tree, v); if (path.length > 3) return; for (const at of path) stops.push({ tree, v, at, side: v < at ? "L" : "R" }); tree = add(tree, v); } return stops.length > 4 && { t, keys, stops, tree }; }), whole = keys.reduce(add, t);
      const text = lang => keys.map(v => steps(stops.filter(s => s.v === v).map(s => s.at), v)[lang]).join(" ");
      return { mode: "flick", about: ["bst", "all"], need: stops.length, ask: [`Chèn ${keys[0]} rồi ${keys[1]}. Tới mỗi nút, gạt khóa sang trái hay phải.`, `Insert ${keys[0]}, then ${keys[1]}. At each node, flick the key left or right.`], why: [text(0), text(1)], want: (k, done) => k === stops[done.length].side,
        draw: (done, lang) => { const s = stops[done.length], tree = s?.tree ?? whole, pos = s && at(spots(tree).find(n => n.v === s.at).i, 520); return [{ id: "room", x: 0, y: 100, w: 540, h: 350, c: "", s: "" }, ...plant(tree, { click: false, W: 520, paint: v => keys.includes(v) ? "key" : "" }), ...(s ? [disc("n" + s.v, pos[0], pos[1] - 53, s.v, "key")] : []), ...sides([["sang trái", "sang phải"], ["go left", "go right"]][lang], 345)]; } };
    },
  };

  /* ---------- Bắt lỗi: máy tự chạy, sai đúng một bước ---------- */
  // frames[0] là lúc chưa chạy; mỗi khung { say, pic }, pic trả về các hình, hình nào có odd là chỗ sai
  const watch = (frames, bug, y, say = -150) => ({ mode: "watch", keys: ["stop"], step: 0, bug, pace: 1900, need: 1, last: frames.length - 1,
    want(k) { return k === "stop" && (this.step === bug || this.step === bug + 1); }, // chậm một nhịp vẫn tính
    draw(done, lang) { const f = frames[Math.min(this.step, frames.length - 1)], over = done.length || this.still; return [...f.pic.map(s => over && s.odd ? { ...s, c: s.c + " no" } : s), label("say", 0, say, f.say[lang], "say", 25), { id: "room", x: 0, y: (say + y) / 2, w: 540, h: y - say, c: "", s: "" }, ...(over ? [] : [card("stop", 0, y, 270, 62, ["Dừng, sai rồi!", "Stop, that's wrong!"][lang], "alarm", "stop", 24)])]; } });
  const READY = ["Máy chuẩn bị chạy", "The machine is about to start"];
  const WATCH = {
    eyeBubble() {
      const { a, plan, bug } = until(() => { const a = some(6, 1, 30), bug = int(2, 7), b = [...a], plan = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 5 - i; j++) { const right = b[j] > b[j + 1], n = plan.length + 1, act = n === bug ? !right : right, pair = [b[j], b[j + 1]]; if (act) [b[j], b[j + 1]] = [b[j + 1], b[j]]; plan.push({ pair, act, row: [...b] }); } return plan.slice(0, bug).some(p => p.act) && plan.slice(0, bug).some(p => !p.act) && { a, plan, bug }; }), { pair: [x, y] } = plan[bug - 1];
      return { about: ["bubble", "all"], ask: ["Máy đang sắp xếp nổi bọt, từ nhỏ tới lớn. Thấy bước sai thì bấm Dừng.", "The machine is bubble sorting, smallest first. Press Stop when a step is wrong."], why: x > y ? [`${x} lớn hơn ${y} mà đứng trước, nên phải đổi chỗ. Máy lại giữ nguyên.`, `${x} is larger than ${y} and stands before it, so they must swap. The machine left them.`] : [`${x} nhỏ hơn ${y} và đã đứng trước, nên phải giữ nguyên. Máy lại đổi chỗ.`, `${x} is smaller than ${y} and already comes first, so they must stay. The machine swapped them.`],
        ...watch([{ say: READY, pic: row(a, 0, { k: false }) }, ...plan.map(({ pair: [x, y], act, row: r }, i) => ({ say: [`So ${x} với ${y}: ${act ? "đổi chỗ" : "giữ nguyên"}`, `Compare ${x} and ${y}: ${act ? "swap" : "keep"}`], pic: row(r, 0, { k: false, paint: v => v === x || v === y ? "key" : "" }).map(s => i + 1 === bug && (s.t === x || s.t === y) ? { ...s, odd: true } : s) }))], bug, 130, -90) };
    },
    eyeWave() {
      const deep = Math.random() < .5, { g, path, from, bug, went } = until(() => {
        const g = town(int(1, 2)), s = int(0, 5), path = [s], from = {}; if (deep) { const go = i => g.near(i).forEach(j => { if (!path.includes(j)) { path.push(j); from[j] = i; go(j); } }); go(s); } else for (const i of path) for (const j of g.near(i)) if (!path.includes(j)) { path.push(j); from[j] = i; }
        const bug = int(2, 4), been = path.slice(0, bug), bad = shuffle(range(6)).find(i => !been.includes(i) && i !== path[bug] && g.near(i).some(j => been.includes(j))); return bad !== undefined && { g, path, from, bug, went: [...been, bad, ...path.slice(bug).filter(i => i !== bad)] };
      }), nm = i => g.names[i];
      return { about: [deep ? "dfs" : "bfs", "all"], ask: [`Máy chạy ${deep ? "DFS" : "BFS"} từ ${nm(path[0])}, có nhiều lựa chọn thì lấy chữ đứng trước. Thấy đi sai thì bấm Dừng.`, `The machine runs ${deep ? "DFS" : "BFS"} from ${nm(path[0])}, ties go to the earlier letter. Press Stop when it goes wrong.`],
        why: deep ? [`Lúc đó phải tới ${nm(path[bug])}, vì nó kề ${nm(from[path[bug]])}. DFS đi sâu tiếp từ đỉnh mới nhất, hết đường mới quay lại.`, `It should visit ${nm(path[bug])}, next to ${nm(from[path[bug]])}. DFS keeps going from the newest vertex and backs up only when stuck.`] : [`Lúc đó phải tới ${nm(path[bug])}, vì nó kề ${nm(from[path[bug]])}. BFS đi hết đỉnh kề của đỉnh tới trước, rồi mới sang đỉnh tới sau.`, `It should visit ${nm(path[bug])}, next to ${nm(from[path[bug]])}. BFS finishes the neighbors of earlier vertices first.`],
        ...watch(went.map((v, n) => ({ say: n ? [`Tới ${nm(v)}`, `Visit ${nm(v)}`] : [`Bắt đầu từ ${nm(v)}`, `Start at ${nm(v)}`], pic: [...g.roads.map(([a, b]) => line(`r${a}${b}`, ...PLACE[a], ...PLACE[b])), ...people(g.names, i => i === v ? "key" : went.indexOf(i) < n ? "been" : "", false).map((p, i) => n === bug && i === v ? { ...p, odd: true } : p)] })), bug, 230, -196) };
    },
    eyeHalve() {
      const { a, v, plan, bug } = until(() => {
        const a = some(9, 1, 99).sort(up), v = one(a), real = []; let l = 0, r = 8; for (;;) { const m = (l + r) >> 1; real.push(m); if (a[m] === v) break; if (a[m] < v) l = m + 1; else r = m - 1; } if (real.length < 3) return;
        const bug = int(1, real.length - 1), plan = []; l = 0; r = 8; while (l <= r) { const m = (l + r) >> 1, n = plan.length + 1; if (a[m] === v) { plan.push({ m, l: m, r: m, found: true }); break; } const right = (a[m] < v) !== (n === bug); if (right) l = m + 1; else r = m - 1; plan.push({ m, l, r, right }); } return { a, v, plan, bug };
      }), x = a[plan[bug - 1].m];
      return { about: ["binSearch", "all"], ask: [`Máy tìm ${v} bằng tìm kiếm nhị phân. Thấy nó bỏ nhầm nửa thì bấm Dừng.`, `The machine binary searches for ${v}. Press Stop when it drops the wrong half.`], why: x < v ? [`${x} nhỏ hơn ${v}, nên ${v} nằm bên phải. Phải bỏ nửa trái.`, `${x} is smaller than ${v}, so ${v} is to the right. The left half should go.`] : [`${x} lớn hơn ${v}, nên ${v} nằm bên trái. Phải bỏ nửa phải.`, `${x} is larger than ${v}, so ${v} is to the left. The right half should go.`],
        ...watch([{ say: READY, pic: row(a, 0, { w: 54, k: false }) }, ...plan.map((p, i) => ({ say: p.found ? [`Xem ${a[p.m]}: tìm thấy`, `Look at ${a[p.m]}: found`] : [`Xem ${a[p.m]}: bỏ nửa ${p.right ? "trái" : "phải"}`, `Look at ${a[p.m]}: drop the ${p.right ? "left" : "right"} half`], pic: row(a, 0, { w: 54, k: false, paint: (_, j) => j === p.m ? "key" : j < p.l || j > p.r ? "dim" : "" }).map((s, j) => i + 1 === bug && j === p.m ? { ...s, odd: true } : s) }))], bug, 130, -90) };
    },
    eyeTray() {
      const isStack = Math.random() < .5, { plan, bug } = until(() => {
        const nums = some(5, 1, 9), box = [], plan = []; let i = 0; while (plan.length < 8) { if (box.length > 1 && (i > 4 || Math.random() < .42)) { plan.push({ pop: true, full: [...box] }); isStack ? box.pop() : box.shift(); } else if (i < 5) { box.push(nums[i]); plan.push({ v: nums[i++] }); } else break; }
        const pops = plan.flatMap((p, n) => p.pop && n < 7 ? [n + 1] : []); if (pops.length < 2) return; const bug = one(pops), b = []; plan.forEach((p, n) => { if (p.pop) { p.good = isStack ? b.at(-1) : b[0]; p.v = (n + 1 === bug) !== isStack ? b.pop() : b.shift(); } else b.push(p.v); p.box = [...b]; }); return plan.every(p => p.v !== undefined) && { plan, bug };
      }), spot = i => isStack ? [0, 110 - i * 50] : [-150 + i * 76, 20], cellAt = (v, x, y, c) => card("b" + v, x, y, isStack ? 130 : 66, isStack ? 44 : 60, v, c), p = plan[bug - 1];
      const shelf = isStack ? { id: "shelf", x: 0, y: 12, w: 160, h: 250, c: "edge", s: '<path d="M-78 -120V126H78V-120"/>' } : { id: "shelf", x: 0, y: 20, w: 420, h: 90, c: "edge", s: '<path d="M-205 -42H205M-205 42H205"/>' };
      return { about: [isStack ? "pop" : "queue", "all"], ask: isStack ? ["Máy đang chạy một ngăn xếp. Thấy nó lấy ra sai số thì bấm Dừng.", "The machine is running a stack. Press Stop when it takes out the wrong number."] : ["Máy đang chạy một hàng đợi, đầu hàng ở bên trái. Thấy nó lấy ra sai số thì bấm Dừng.", "The machine is running a queue, front on the left. Press Stop when it takes out the wrong number."],
        why: isStack ? [`Ngăn xếp vào sau ra trước, nên phải lấy ${p.good} ở trên cùng, không phải ${p.v}.`, `A stack is last in, first out, so it should take ${p.good} from the top, not ${p.v}.`] : [`Hàng đợi vào trước ra trước, nên phải lấy ${p.good} ở đầu hàng, không phải ${p.v}.`, `A queue is first in, first out, so it should take ${p.good} from the front, not ${p.v}.`],
        ...watch([{ say: READY, pic: [shelf] }, ...plan.map((p, n) => ({ say: p.pop ? [`pop: lấy ra ${p.v}`, `pop: takes out ${p.v}`] : [`push ${p.v}`, `push ${p.v}`], pic: [shelf, ...p.box.map((v, i) => cellAt(v, ...spot(i), v === p.v ? "key" : "")), ...(p.pop ? [{ ...cellAt(p.v, isStack ? 180 : -245, isStack ? -60 : -50, "key"), odd: n + 1 === bug }] : [])] }))], bug, isStack ? 200 : 150, -150) };
    },
    eyeMerge() {
      const { l, r, plan, bug } = until(() => { const a = some(7, 1, 40), l = a.slice(0, 4).sort(up), r = a.slice(4).sort(up), bug = int(2, 4), plan = []; let i = 0, j = 0; while (i < 4 || j < 3) { const n = plan.length + 1, both = i < 4 && j < 3; if (n === bug && !both) return; const left = !both ? i < 4 : (l[i] < r[j]) !== (n === bug); plan.push({ v: left ? l[i] : r[j], heads: [l[i], r[j]] }); left ? i++ : j++; } return { l, r, plan, bug }; }), out = plan.map(p => p.v), h = plan[bug - 1].heads, small = Math.min(...h), big = Math.max(...h);
      return { about: ["merge", "all"], ask: ["Máy đang trộn hai dãy đã xếp thành một, từ nhỏ tới lớn. Thấy lấy sai số thì bấm Dừng.", "The machine is merging two sorted lists, smallest first. Press Stop when it takes the wrong number."], why: [`Hai số đứng đầu là ${h[0]} và ${h[1]}. Phải lấy ${small} trước, máy lại lấy ${big}.`, `The two front numbers are ${h[0]} and ${h[1]}. It should take ${small} first, but it took ${big}.`],
        ...watch(range(8).map(n => ({ say: n ? [`Lấy ${out[n - 1]}`, `Take ${out[n - 1]}`] : READY, pic: [...range(7).map(i => ({ ...hole("q" + i, (i - 3) * 66, 100), c: "hole still", w: 58, h: 58, s: '<rect x="-29" y="-29" width="58" height="58" rx="7"/>' })), ...[...l.map((v, i) => [v, -238 + i * 64]), ...r.map((v, i) => [v, 58 + i * 64])].map(([v, x]) => { const k = out.indexOf(v); return k < n ? { ...card("c" + v, (k - 3) * 66, 100, 58, 58, v, k === n - 1 ? "key" : "set"), odd: n === bug && k === n - 1 } : card("c" + v, x, 0, 58, 58, v); })] })), bug, 214, -90) };
    },
    eyeNear() { // Dijkstra: số xanh là tổng đường đi ngắn nhất tới lúc này
      const { g, w, plan, bug, good } = until(() => {
        const g = town(2), w = g.roads.map(() => int(1, 9)), s = int(0, 5), bug = int(1, 3), far = Array(6).fill(Infinity), shut = [s], plan = []; let good; far[s] = 0;
        const spread = i => g.roads.forEach(([a, b], j) => { if (a === i && !shut.includes(b)) far[b] = Math.min(far[b], far[a] + w[j]); if (b === i && !shut.includes(a)) far[a] = Math.min(far[a], far[b] + w[j]); }); spread(s); plan.push({ v: s, far: [...far], shut: [...shut] });
        while (shut.length < 6) { const open = range(6).filter(i => !shut.includes(i) && far[i] < Infinity).sort((a, b) => far[a] - far[b]), n = plan.length; if (open.length > 1 && far[open[0]] === far[open[1]] && n <= bug + 1) return; if (n === bug) { if (open.length < 2) return; good = open[0]; } const v = open[n === bug ? int(1, open.length - 1) : 0]; shut.push(v); const seen = [...far]; spread(v); plan.push({ v, far: [...far], seen, shut: [...shut] }); } return { g, w, plan, bug, good };
      }), nm = i => g.names[i], bad = plan[bug];
      return { about: ["short", "all"], ask: [`Máy chạy Dijkstra từ ${nm(plan[0].v)}. Số xanh là đường ngắn nhất biết được tới lúc này. Thấy chốt sai đỉnh thì bấm Dừng.`, `Dijkstra from ${nm(plan[0].v)}. Green numbers are the best totals so far. Press Stop when it settles the wrong vertex.`], why: [`Phải chốt ${nm(good)} trước vì ${bad.seen[good]} nhỏ hơn ${bad.seen[bad.v]}. Luôn chốt đỉnh có số nhỏ nhất.`, `${nm(good)} comes first because ${bad.seen[good]} is smaller than ${bad.seen[bad.v]}. Always settle the smallest total.`],
        ...watch(plan.map((p, n) => ({ say: n ? [`Chốt ${nm(p.v)}`, `Settle ${nm(p.v)}`] : [`Bắt đầu từ ${nm(p.v)}`, `Start at ${nm(p.v)}`], pic: [...g.roads.map(([a, b], j) => line(`r${a}${b}`, ...PLACE[a], ...PLACE[b], { t: w[j] })), ...people(g.names, i => i === p.v ? "key" : p.shut.includes(i) ? "been" : "", false).map((s, i) => n === bug && i === p.v ? { ...s, odd: true } : s), ...range(6).filter(i => (n === bug ? p.seen : p.far)[i] < Infinity).map(i => label("d" + i, PLACE[i][0], PLACE[i][1] + (PLACE[i][1] < 0 ? -44 : 44), (n === bug ? p.seen : p.far)[i], "sum", 21))] })), bug, 250, -206) };
    },
  };

  /* ---------- Nối dây: kéo từ một chỗ (grip) sang một nút (drop). Khóa có dạng "từ>tới" ---------- */
  const rope = (id, x1, y1, x2, y2, bend = 0, c = "") => { // dây cong có mũi tên
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1), cx = -(y2 - y1) / d * bend, cy = (x2 - x1) / d * bend, tx = x2 - mx - cx, ty = y2 - my - cy, t = Math.hypot(tx, ty), ux = tx / t, uy = ty / t, ex = x2 - mx, ey = y2 - my, n = v => v.toFixed(1);
    return { id, x: mx, y: my, w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), c: "edge " + c, s: `<path d="M${n(x1 - mx)} ${n(y1 - my)}Q${n(cx)} ${n(cy)} ${n(ex - ux * 9)} ${n(ey - uy * 9)}"/><path class="tip" d="M${n(ex)} ${n(ey)}L${n(ex - ux * 13 - uy * 7)} ${n(ey - uy * 13 + ux * 7)}L${n(ex - ux * 13 + uy * 7)} ${n(ey - uy * 13 - ux * 7)}z"/>` };
  };
  const plug = (from, x, y, t) => ({ id: "g" + from, x, y, w: 24, h: 24, c: "plug", grip: String(from), t, s: '<circle class="touch" r="25"/><circle r="10"/>' });
  const box = (v, x, y, c = "") => ({ ...card("n" + v, x, y, 68, 54, v, c), drop: String(v) }), pairs = (from, to) => from.flatMap(a => to.filter(b => String(b) !== String(a)).map(b => `${a}>${b}`));
  const WIRE = {
    tieIn() {
      const [a, b, v] = some(3, 1, 9), need = [`${v}>${b}`, `${a}>${v}`];
      return { mode: "wire", about: ["list", "ptr"], need: 2, keys: pairs([a, v], [a, b, v]), want: inOrder(need), ask: [`Chèn ${v} vào giữa ${a} và ${b}. Kéo chấm vàng tới nút nó phải trỏ vào.`, `Insert ${v} between ${a} and ${b}. Drag each gold dot to the node it should point to.`], why: [`Cho ${v} trỏ vào ${b} trước, rồi ${a} mới trỏ sang ${v}. Làm ngược lại thì không còn ai giữ ${b}.`, `Point ${v} at ${b} first, and only then point ${a} at ${v}. The other way round, nothing holds ${b}.`],
        draw: done => [{ id: "room", x: 0, y: 60, w: 480, h: 210, c: "", s: "" }, box(a, -180, 0), box(b, 180, 0), box(v, 0, 120, "key"), done.length > 1 ? rope("ab", -134, 0, -38, 106, 0) : rope("ab", -134, 0, 142, 0), ...(done.length ? [rope("vb", 46, 120, 146, 26, 0)] : []), plug(a, -146, 0, a), plug(v, 34, 120, v)] };
    },
    cutOut() {
      const a = some(4, 1, 9), i = int(1, 2), x = j => (j - 1.5) * 142;
      return { mode: "wire", about: ["list", "ptr"], need: 1, keys: pairs(a.slice(0, 3), a), want: inOrder([`${a[i - 1]}>${a[i + 1]}`]), ask: [`Bỏ ${a[i]} ra khỏi danh sách bằng cách nối lại một dây. Kéo chấm vàng tới nút mới.`, `Take ${a[i]} out of the list by moving one pointer. Drag a gold dot to its new node.`], why: [`${a[i - 1]} đứng trước ${a[i]}, nên cho nó trỏ thẳng sang ${a[i + 1]}.`, `${a[i - 1]} comes before ${a[i]}, so point it straight at ${a[i + 1]}.`],
        draw: done => [{ id: "room", x: 0, y: 10, w: 520, h: 190, c: "", s: "" }, ...a.map((v, j) => box(v, x(j), 0, j === i ? done.length ? "dim" : "key" : "")), ...range(3).map(j => done.length && j === i - 1 ? rope("w" + j, x(j) + 40, 10, x(j + 2) - 10, 31, 75) : rope("w" + j, x(j) + 46, 0, x(j + 1) - 38, 0, 0, done.length && j === i ? "dim" : "")), ...range(3).map(j => plug(a[j], x(j) + 34, 0, a[j]))] };
    },
    flip() {
      const a = some(4, 1, 9), x = j => (j - 1.5) * 136, need = range(3).map(j => `${a[j + 1]}>${a[j]}`);
      return { mode: "wire", about: ["list", "all"], need: 3, keys: pairs(a, a), want: within(need), ask: ["Đảo ngược danh sách: kéo chấm vàng để từng nút trỏ về nút đứng trước nó.", "Reverse the list: drag the gold dots so each node points to the one before it."], why: [`Mũi tên phải quay lại hết: ${[...a].reverse().join(" → ")}. Khi viết code, nhớ giữ nút phía sau trước khi đổi dây.`, `Every arrow turns around: ${[...a].reverse().join(" → ")}. In code, remember the next node before you move a pointer.`],
        draw: done => [{ id: "room", x: 0, y: 20, w: 500, h: 190, c: "", s: "" }, ...a.map((v, j) => box(v, x(j), 0)), ...range(3).filter(j => !done.some(k => k.startsWith(a[j] + ">")) && !(j === 0 && done.includes(need[0]))).map(j => rope("f" + j, x(j) + 38, 0, x(j + 1) - 38, 0)), ...range(3).filter(j => done.includes(need[j])).map(j => rope("b" + j, x(j + 1) - 8, 38, x(j) + 14, 31, 34, "ok")), ...a.slice(1).map((v, j) => plug(v, x(j + 1), 28, v))] };
    },
    spin() { // xoay AVL: đổi hai dây
      const n = some(6, 1, 99).sort(up), left = Math.random() < .5, m = left ? 1 : -1, [far, z, t, y, x, w] = left ? n : [...n].reverse(), need = [`${z}>${t}`, `${y}>${z}`];
      const before = { [z]: [0, 0], [far]: [-130, 84], [y]: [130, 84], [t]: [56, 168], [x]: [204, 168], [w]: [250, 252] }, after = { [y]: [0, 0], [z]: [-130, 84], [x]: [130, 84], [far]: [-195, 168], [t]: [-65, 168], [w]: [195, 168] };
      return { mode: "wire", about: [left ? "rotL" : "rotR", "all"], need: 2, keys: pairs([z, y], n), want: inOrder(need), ask: [`Xoay ${left ? "trái" : "phải"} để ${y} lên thay ${z}. Kéo hai chấm vàng tới nút con mới, đừng để mất ${t}.`, `Rotate ${left ? "left" : "right"} so ${y} replaces ${z}. Drag the two gold dots to their new child, without losing ${t}.`], why: [`Cho ${z} nhận ${t} làm con trước, rồi ${y} mới nhận ${z} làm con. Làm ngược lại thì không còn ai giữ ${t}.`, `First ${z} takes ${t} as its child, then ${y} takes ${z}. The other way round, nothing holds ${t}.`],
        draw: done => { const P = done.length > 1 ? after : before, p = v => [P[v][0] * m, P[v][1]], dot = v => ({ ...disc("n" + v, ...p(v), v, v === t ? "key" : ""), drop: String(v) }), e = (a, b, c) => line(`e${a}-${b}`, ...p(a), ...p(b), { c }), s = done.length > 1 ? 1 : 0; return [{ id: "room", x: 0, y: 120, w: 560, h: 310, c: "", s: "" }, e(z, far), e(y, x), e(x, w), ...(done.length ? [e(z, t, "ok")] : [e(z, y)]), ...(s ? [e(y, z, "ok")] : [e(y, t)]), ...n.map(dot), ...(s ? [] : [plug(z, p(z)[0] + m * 23, p(z)[1] + 15, z), plug(y, p(y)[0] - m * 18, p(y)[1] + 20, y)])]; } };
    },
    chain() {
      const keys = until(() => { const a = some(4, 10, 60), s = new Set(a.map(v => v % 5)); return s.size === 3 && a; });
      return { mode: "wire", about: ["hash", "clash"], need: 4, keys: pairs(keys, range(5).map(i => "s" + i)), want: within(keys.map(v => `${v}>s${v % 5}`)), ask: ["Bảng băm lấy khóa chia 5 dư mấy thì vào ô đó. Kéo từng khóa vào ô của nó.", "The slot is the key mod 5. Drag each key into its slot."], why: [`${keys.map(v => `${v} dư ${v % 5}`).join(", ")}. Hai khóa rơi vào cùng một ô gọi là đụng độ, ở đây chúng nối thành chuỗi.`, `${keys.map(v => `${v} mod 5 is ${v % 5}`).join(", ")}. Two keys in one slot is a collision; here they form a chain.`],
        draw: done => { const into = done.map(k => k.split(">")); return [{ id: "room", x: 0, y: 0, w: 520, h: 370, c: "", s: "" }, ...range(5).flatMap(i => [{ ...card("s" + i, (i - 2) * 104, -40, 84, 66, "", "hole"), t: i, drop: "s" + i }, label("i" + i, (i - 2) * 104, 14, i, "", 18)]), ...keys.map((v, j) => { const n = into.findIndex(p => +p[0] === v); if (n < 0) return { ...card("k" + v, (j - 1.5) * 112, 140, 74, 58, v, "key"), grip: String(v) }; const c = into.slice(0, n).filter(p => p[1] === into[n][1]).length; return card("k" + v, (v % 5 - 2) * 104, -40 - c * 62, 68, 50, v, "ok"); })]; } };
    },
    sketch() {
      const N = [..."ABCDE"], P = N.map((_, i) => [95 + Math.sin(i * 1.2566) * 135, -Math.cos(i * 1.2566) * 125 + 10]), all = range(5).flatMap(a => range(5).filter(b => b > a).map(b => [a, b])), roads = until(() => { const r = shuffle(all).slice(0, 5), seen = new Set([0]); for (let k = 0; k < 5; k++) for (const [a, b] of r) { if (seen.has(a)) seen.add(b); if (seen.has(b)) seen.add(a); } return seen.size === 5 && r; });
      const near = i => roads.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []).sort(up).map(j => N[j]), has = (k, [a, b]) => k === `${N[a]}>${N[b]}` || k === `${N[b]}>${N[a]}`, text = code(N.map((c, i) => `${c}: ${near(i).join(", ")}`), 0)[0];
      return { mode: "wire", about: ["adj", "all"], need: 5, keys: pairs(N, N), want: (k, done) => { const r = roads.find(r => has(k, r)); return !!r && !done.some(d => has(d, r)); }, ask: ["Danh sách kề ghi mỗi đỉnh nối với ai. Kéo từ đỉnh này sang đỉnh kia để vẽ lại đồ thị.", "The adjacency list says who is joined to whom. Drag from vertex to vertex to draw the graph."], why: [`Có 5 cạnh: ${roads.map(([a, b]) => N[a] + N[b]).join(", ")}. Đồ thị vô hướng nên mỗi cạnh được ghi hai lần, ở cả hai đỉnh.`, `There are 5 edges: ${roads.map(([a, b]) => N[a] + N[b]).join(", ")}. The graph is undirected, so each edge is listed twice, once at each end.`],
        draw: done => [{ ...text, x: -185, y: 0 }, ...roads.filter(r => done.some(k => has(k, r))).map(([a, b]) => line(`r${a}${b}`, ...P[a], ...P[b], { c: "ok" })), ...N.map((c, i) => ({ ...disc("n" + c, ...P[i], c), grip: c, drop: c }))] };
    },
  };

  const GROUPS = { tap: Object.keys(KINDS), flick: Object.keys(FLICK), watch: Object.keys(WATCH), wire: Object.keys(WIRE) }; Object.assign(KINDS, FLICK, WATCH, WIRE);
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
      const html = s.s + (task.count && n >= 0 ? `<g class="badge" transform="translate(${s.c.includes("mono") ? s.w / 2 - 6 : 21} ${s.c.includes("mono") ? 0 : -24})"><circle r="13"/><text font-size="16">${n + 1}</text></g>` : ""); if (g.src !== html) { g.innerHTML = html; g.src = html; }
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
  return { KINDS, GROUPS, make, deal, solve, marks, paint, keysOf, shuffle, orders, passes };
})();
if (typeof module !== "undefined") module.exports = Dsa;
