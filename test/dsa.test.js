const { assert, nums, up, film, firstBad, turnsOf, moves, run } = require("./common.js");
const cells = items => items.filter(s => /^c\d+$/.test(s.id)).sort((a, b) => a.x - b.x).map(s => +s.id.slice(1));
function treeOf(items) { // dựng lại cây từ vị trí các nút trên hình
  const n = items.filter(s => /^n\d+$/.test(s.id)), by = {}; for (const s of n) { const d = Math.round(s.y / 84), i = Math.round((s.x / W(items) + .5) * 2 ** d - .5) + 2 ** d; by[i] = +s.id.slice(1); } return by;
}
const W = items => items.some(s => s.id === "room") ? 520 : items.some(s => s.c === "hole") ? 580 : items.some(s => /^p\d/.test(s.k ?? "")) ? 480 : 540;
const height = (t, i) => t[i] === undefined ? 0 : 1 + Math.max(height(t, 2 * i), height(t, 2 * i + 1));
const graphOf = items => { const name = {}, e = []; for (const s of items) { if (/^v\d$/.test(s.id)) name[s.id[1]] = s.t; if (/^r\d\d$/.test(s.id)) e.push([+s.id[1], +s.id[2], s.t]); } return { name, e }; };

const passes = { // ba cách sắp xếp viết theo kiểu khác với dsa.js: chỉ nhìn kết quả sau mỗi lượt
  selection: a => [1, 2, 3].map(n => { const b = [...a]; for (let i = 0; i < n; i++) { const m = b.indexOf(Math.min(...b.slice(i)), i); b.splice(m, 1, b[i]); b[i] = [...a].sort(up)[i]; } return b; }),
  insertion: a => [2, 3, 4].map(n => [...a.slice(0, n).sort(up), ...a.slice(n)]),
  bubble: a => [1, 2, 3].map(n => { const b = [...a]; for (let r = 0; r < n; r++) for (let j = 1; j < b.length; j++) if (b[j - 1] > b[j]) b.splice(j - 1, 2, b[j], b[j - 1]); return b; }),
};

const check = {
  kin(t, [k], items) { // đọc lại cây từ tọa độ của nút và cạnh
    const v = items.filter(s => s.id[0] === "v"), name = t.ask[0].match(/của ([A-J]) sẽ/)[1], x = v.find(s => s.t === name), dad = s => v.filter(p => p.y < s.y && items.some(e => e.id[0] === "e" && Math.abs(e.x * 2 - p.x - s.x) < 1e-6 && Math.abs(e.y * 2 - p.y - s.y) < 1e-6 && Math.abs(e.w - Math.abs(p.x - s.x)) < 1e-6))[0], byX = (a, b) => a.x - b.x;
    const good = t.ask[0].includes("Con trái") ? v.filter(s => dad(s) === x).sort(byX)[0] : v.filter(s => s.x > x.x && dad(s) === dad(x) && s.y === x.y).sort(byX)[0]; assert.equal(k, good.k);
  },
  sweep(t) { const p = nums(t.ask[0])[0]; for (const [x, side] of turnsOf(t)) assert.equal(side, x < p ? "L" : "R"); },
  line(t) { for (const [x, side] of turnsOf(t)) assert.equal(side, /Quay lại|hoàn tác|đệ quy|DFS|hậu tố|ngoặc|Đảo ngược/.test(x) ? "L" : "R", x); },
  cost(t) { for (const [x, side] of turnsOf(t)) assert.equal(side, /a\[i\]|đỉnh|AVL|nhị phân|đầu danh sách liên kết|max-heap/.test(x) ? "L" : "R", x); },
  roll(t, ks, items) { const keys = nums(t.ask[0]), tree = treeOf(items.filter(s => s.id !== "n" + keys[0])), out = []; for (const v of keys) { let i = 1; while (tree[i] !== undefined) { out.push(v < tree[i] ? "L" : "R"); i = v < tree[i] ? 2 * i : 2 * i + 1; } tree[i] = v; } assert.deepEqual(ks, out); },
  eyeBubble(t, _, items) { t.step = 0; t.still = false; const a = cells(t.draw([], 0)), rows = [[...a]]; for (let i = 0; i < 5; i++) for (let j = 0; j < 5 - i; j++) { if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]]; rows.push([...a]); } firstBad(t, (f, n) => String(cells(f.items)) === String(rows[n])); },
  eyeWave(t) {
    const went = film(t).map(f => f.on), { name, e } = graphOf(film(t)[0].items), seen = [], todo = [went[0]], deep = t.about[0] === "dfs", near = i => e.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []).sort((a, b) => name[a].localeCompare(name[b]));
    while (todo.length) { const i = deep ? todo.pop() : todo.shift(); if (seen.includes(i)) continue; seen.push(i); todo.push(...(deep ? near(i).reverse() : near(i))); } firstBad(t, (f, n) => f.on === seen[n]);
  },
  eyeHalve(t) { const v = nums(t.ask[0])[0]; let l = 0, r = 8; firstBad(t, f => { const a = cells(f.items), x = nums(f.say)[0], m = (l + r) >> 1; assert.equal(x, a[m]); if (f.say.includes("tìm thấy")) return x === v; const right = f.say.includes("trái"); if (right) l = m + 1; else r = m - 1; return right === x < v; }); },
  eyeTray(t) { const box = []; let off = false; firstBad(t, f => { const v = nums(f.say)[0]; if (off) return false; if (f.say.startsWith("push")) { box.push(v); return true; } const good = t.about[0] === "pop" ? box.pop() : box.shift(); off = good !== v; return !off; }); },
  eyeMerge(t) { const f = film(t), all = f[0].items.filter(s => /^c\d/.test(s.id)).map(s => s.t).sort(up); assert.equal(all.length, 7); firstBad(t, (f, n) => nums(f.say)[0] === all[n - 1]); },
  eyeNear(t) {
    const f0 = film(t), { e } = graphOf(f0[0].items), d = Array(6).fill(1e9), left = new Set([0, 1, 2, 3, 4, 5]); d[f0[0].on] = 0; left.delete(f0[0].on); for (let r = 0; r < 6; r++) for (const [a, b, w] of e) { d[b] = Math.min(d[b], d[a] + w); d[a] = Math.min(d[a], d[b] + w); }
    firstBad(t, f => { const good = [...left].every(i => d[f.on] <= d[i]); left.delete(f.on); return good; }); for (const f of f0.slice(0, t.bug)) assert.equal(+f.items.find(s => s.id === "d" + f.on).s.replace(/<[^>]*>/g, ""), d[f.on]); // lúc chốt, số xanh phải là đường ngắn nhất thật
  },
  tieIn(t, ks) { const [v, a, b] = nums(t.ask[0]), to = { [a]: b }; for (const [x, y] of moves(ks)) { to[x] = +y; assert(Object.values(to).includes(b)); } assert(to[a] === v && to[v] === b); assert(!t.want(`${a}>${v}`, [])); },
  cutOut(t, ks, items) { const a = items.filter(s => /^n\d/.test(s.id)).sort((x, y) => x.x - y.x).map(s => s.t), to = Object.fromEntries(a.map((v, i) => [v, a[i + 1]])), out = []; for (const [x, y] of moves(ks)) to[x] = +y; for (let v = a[0]; v !== undefined; v = to[v]) out.push(v); assert.deepEqual(out, a.filter(v => v !== nums(t.ask[0])[0])); },
  flip(t, ks, items) { const a = items.filter(s => /^n\d/.test(s.id)).sort((x, y) => x.x - y.x).map(s => s.t), to = {}, out = []; for (const [x, y] of moves(ks)) to[x] = +y; for (let v = a[3]; v !== undefined; v = to[v]) out.push(v); assert.deepEqual(out, a.reverse()); },
  spin(t, ks, items) { // trước và sau khi xoay: vẫn là cây, và đọc từ trái sang phải vẫn tăng dần
    for (const pic of [items, t.draw(ks, 0)]) { const n = pic.filter(s => /^n\d/.test(s.id)).sort((a, b) => a.x - b.x).map(s => s.t), kids = pic.filter(s => /^e\d/.test(s.id)).map(s => s.id.split("-")[1]); assert.deepEqual(n, [...n].sort(up)); assert(kids.length === 5 && new Set(kids).size === 5); }
    const y = +ks[1].split(">")[0], end = t.draw(ks, 0); assert(end.filter(s => /^n\d/.test(s.id)).every(s => s.y >= end.find(s => s.id === "n" + y).y)); assert(!t.want(ks[1], []));
  },
  chain(t, ks, items) { const keys = items.filter(s => s.id[0] === "k").map(s => s.t); assert.deepEqual([...ks].sort(), keys.map(v => `${v}>s${v % 5}`).sort()); },
  sketch(t, ks, items) { const want = [...items[0].s.matchAll(/([A-E]): ([A-E, ]+)/g)].flatMap(m => m[2].split(", ").map(b => m[1] + ">" + b)); assert.equal(want.length, 10); assert.deepEqual(ks.flatMap(k => [k, k[2] + ">" + k[0]]).sort(), want.sort()); },
  insert(t, [k], items) { const v = nums(t.ask[0])[0], tree = treeOf(items); let i = 1; while (tree[i] !== undefined) i = v < tree[i] ? 2 * i : 2 * i + 1; assert.equal(k, "h" + i); },
  search(t, ks, items) { const v = nums(t.ask[0])[0], tree = treeOf(items), path = []; let i = 1; for (; tree[i] !== v; i = v < tree[i] ? 2 * i : 2 * i + 1) path.push("n" + tree[i]); assert.deepEqual(ks, [...path, "n" + v]); },
  walk(t, ks, items) { const tree = treeOf(items), out = [], go = i => { if (tree[i] === undefined) return; if (t.about[0] === "pre") out.push(tree[i]); go(2 * i); if (t.about[0] === "in") out.push(tree[i]); go(2 * i + 1); if (t.about[0] === "post") out.push(tree[i]); }; if (t.about[0] === "level") out.push(...Object.keys(tree).map(Number).sort(up).map(i => tree[i])); else go(1); assert.deepEqual(ks, out.map(v => "n" + v)); },
  liar(t, [k], items) { // bỏ nút nào ra thì cây hết lỗi, chỉ được có đúng một nút như vậy
    const tree = treeOf(items), flat = i => tree[i] === undefined ? [] : [...flat(2 * i), i, ...flat(2 * i + 1)], all = flat(1), ok = skip => { const a = all.filter(i => i !== skip).map(i => tree[i]); return a.every((v, i) => !i || a[i - 1] < v); }; // duyệt giữa phải ra dãy tăng dần
    assert(!ok(0)); assert.deepEqual(all.filter(ok).map(i => "n" + tree[i]), [k]);
  },
  balance(t, [z, top], items) {
    const tree = treeOf(items), off = Object.keys(tree).map(Number).filter(i => Math.abs(height(tree, 2 * i) - height(tree, 2 * i + 1)) > 1); assert.equal("n" + tree[Math.max(...off)], z);
    const after = treeOf(t.draw([z, top], 0)), flat = i => after[i] === undefined ? [] : [...flat(2 * i), after[i], ...flat(2 * i + 1)], all = flat(1); assert.deepEqual(all, Object.values(tree).sort(up)); // xoay xong vẫn là cây tìm kiếm, đủ khóa
    assert(Object.keys(after).every(i => Math.abs(height(after, 2 * i) - height(after, 2 * i + 1)) < 2)); // và đã cân bằng
  },
  heir(t, [k], items) { const v = nums(t.ask[0])[0]; const below = i => tree[i] === undefined ? [] : [tree[i], ...below(2 * i), ...below(2 * i + 1)], tree = treeOf(items); assert.equal(k, "n" + Math.min(...below(2 * Object.keys(tree).find(i => tree[i] === v) + 1))); },
  sift(t, ks) { const h = treeOf(t.draw(ks, 0)); for (const i in h) if (i > 1) assert(h[i >> 1] > h[i]); },
  kids(t, ks, items) { const i = nums(t.ask[0])[0], a = cells(items); assert.deepEqual([...ks].sort(), ["c" + a[2 * i + 1], "c" + a[2 * i + 2]].sort()); },
  tray(t, [k], items) { const box = []; for (const o of items.filter(s => /^p\d/.test(s.id))) o.t === "pop" ? (t.about[0] === "stack" ? box.pop() : box.shift()) : box.push(nums(o.t)[0]); assert.equal(+k, t.about[0] === "stack" ? box.at(-1) : box[0]); },
  wires(t, ks) { assert(ks[0].startsWith("oNode* x") && /->next = (p->next|head|x->next)/.test(ks[1])); },
  postfix(t, [k], items) { const s = []; for (const x of items.filter(i => /^t\d/.test(i.id)).map(i => i.t)) if (typeof x === "number") s.push(x); else { const b = s.pop(), a = s.pop(); s.push(x === "+" ? a + b : x === "−" ? a - b : a * b); } assert.equal(+k, s[0]); },
  slot(t, [k], items) { const v = items.find(s => s.id === "key").t, box = items.filter(s => /^s\d/.test(s.id)); let i = 0; while (box[(v + (t.about[0] === "quad" ? i * i : i)) % 7].t !== "") i++; assert.equal(k, "s" + (v + (t.about[0] === "quad" ? i * i : i)) % 7); },
  wave(t, ks, items) {
    const { name, e } = graphOf(items), s = +items.find(x => x.c === "key").id[1], seen = [], todo = [s], near = i => e.flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []).sort((a, b) => name[a].localeCompare(name[b]));
    while (todo.length) { const i = t.about[0] === "dfs" ? todo.pop() : todo.shift(); if (seen.includes(i)) continue; seen.push(i); todo.push(...(t.about[0] === "dfs" ? near(i).reverse() : near(i))); } assert.deepEqual(ks, seen.slice(1).map(i => "v" + i));
  },
  nearest(t, ks, items) { const { e } = graphOf(items), s = +items.find(x => x.c === "key").id[1], d = Array(6).fill(1e9); d[s] = 0; for (let r = 0; r < 6; r++) for (const [a, b, w] of e) { d[b] = Math.min(d[b], d[a] + w); d[a] = Math.min(d[a], d[b] + w); } assert.deepEqual(ks, [0, 1, 2, 3, 4, 5].sort((a, b) => d[a] - d[b]).slice(1, 4).map(i => "v" + i)); },
  cheap(t, ks, items) { const { e } = graphOf(items), got = [], joined = (a, b) => { const seen = new Set([a]); for (let r = 0; r < 6; r++) for (const [x, y] of got) { if (seen.has(x)) seen.add(y); if (seen.has(y)) seen.add(x); } return seen.has(b); }; for (const x of e.sort((a, b) => a[2] - b[2])) if (!joined(x[0], x[1])) got.push(x); assert.equal(got.length, 5); assert.deepEqual(ks, got.slice(0, 4).map(([a, b]) => `r${a}${b}`)); },
  plan(t, ks, items) { for (const [a, b] of graphOf(items).e) assert(ks.indexOf("v" + a) < ks.indexOf("v" + b)); },
  least(t, ks, items) { assert.deepEqual(ks, cells(items).sort(up).slice(0, 3).map(v => "c" + v)); },
  gap(t, ks) { const a = cells(t.draw(ks, 0)); assert.deepEqual(a, [...a].sort(up)); assert.equal(a.length, 5); },
  split(t, ks) { const p = nums(t.ask[0])[0], a = cells(t.draw(ks, 0)), i = a.indexOf(p); assert(a.slice(0, i).every(v => v < p) && a.slice(i).every(v => v >= p)); },
  blend(t, ks) { const a = cells(t.draw(ks, 0)); assert.deepEqual(a, [...a].sort(up)); assert.equal(a.length, 7); },
  guess(t, [k], items) { const rows = [0, 1, 2, 3].map(j => items.filter(s => s.id.startsWith(`c${j}-`)).map(s => s.t)); assert.deepEqual(passes[k](rows[0]), rows.slice(1)); assert.equal(Object.values(passes).filter(f => String(f(rows[0])) === String(rows.slice(1))).length, 1); },
  halve(t, ks, items) { const v = nums(t.ask[0])[0], a = cells(items); let l = 0, r = 8; for (const k of ks) { const m = Math.floor((l + r) / 2); assert.equal(k, "c" + a[m]); if (a[m] < v) l = m + 1; else r = m - 1; } assert.equal(ks.at(-1), "c" + v); },
  speed(t, [k], items) { // chạy thử đoạn code với n nhỏ và n lớn rồi so tốc độ tăng
    const src = [...items[0].s.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m => m[1].replace(/&lt;/g, "<")).join("\n").replace(/int /g, "let "), turns = n => { let c = 0; const js = src.replace(/s \+= [^;]+;|s\+\+;|s--;/g, "c++;").replace("n /= 2;", "n = (c++, Math.floor(n / 2));"); return /for|while/.test(js) ? Function("n", `let c = 0; ${js}; return c;`)(n) : 1; };
    const f = { "O(1)": () => 1, "O(log n)": n => Math.log2(n), "O(n)": n => n, "O(n log n)": n => n * Math.log2(n), "O(n²)": n => n * n }, grew = turns(2048) / turns(128), fit = Object.keys(f).sort((a, b) => Math.abs(Math.log(grew / (f[a](2048) / f[a](128)))) - Math.abs(Math.log(grew / (f[b](2048) / f[b](128)))))[0]; assert.equal(k, fit, src);
  },
  race(t, ks) { const f = { "O(1)": 1, "O(log n)": 6, "O(n)": 64, "O(n log n)": 384, "O(n²)": 4096, "O(2ⁿ)": 2 ** 64 }; assert(ks.every((k, i) => !i || f[ks[i - 1]] < f[k])); },
  echo(t, [k], items) { const n = nums(t.ask[0])[0], first = items[0].s.indexOf("cout") < items[0].s.lastIndexOf("f("), out = [], f = n => { if (!n) return; if (first) out.push(n); f(n - 1); if (!first) out.push(n); }; f(n); assert.equal(k, out.join(" ")); },
  grow(t, ks, items) { // dò mọi cạnh nối trong với ngoài, lấy cạnh nhẹ nhất
    const { name, e } = graphOf(items), s = +Object.keys(name).find(i => name[i] === t.ask[0].match(/từ (\w)/)[1]), inside = new Set([s]); for (const k of ks) { const out = e.filter(([a, b]) => inside.has(a) !== inside.has(b)), best = out.reduce((x, y) => y[2] < x[2] ? y : x); assert.equal(k, `r${best[0]}${best[1]}`); inside.add(best[0]).add(best[1]); } assert.equal(ks.length, 4); assert(e.some(x => x[2] === e[0][2]) && new Set(e.map(x => x[2])).size === e.length);
  },
  oneRound(t, [k], items) { const d = { A: 0 }; for (const [, a, b, w] of items.find(s => s.id === "code").s.matchAll(/(\w) → (\w): (−?\d+)/g)) if (a in d) { const v = d[a] + +w.replace("−", "-"); if (!(b in d) || v < d[b]) d[b] = v; } assert.equal(items.find(s => s.k === k).t, d.D); },
  sameSet(t, ks, items) { const dad = [0, 1, 2, 3, 4, 5, 6].map(i => +items.find(s => s.id === "d" + i).s.replace(/<[^>]*>/g, "") - 1), x = nums(t.ask[0])[0] - 1; let set = new Set([x]); for (let r = 0; r < 7; r++) dad.forEach((p, i) => { if (set.has(i) || set.has(p)) set.add(i).add(p); }); set.delete(x); assert.deepEqual(ks.map(k => +k[1]).sort(up), [...set].sort(up)); },
  letters(t, [k], items) { const root = {}; let n = 0; for (const w of t.ask[0].match(/Thêm (.*) vào/)[1].split(", ")) { let at = root; for (const c of w) at = at[c] ??= (n++, {}); } assert.equal(items.find(s => s.k === k).t, n); },
  ways(t, [k], items) { const [n, ...steps] = nums(t.ask[0]), go = left => left ? steps.reduce((s, x) => s + (x <= left ? go(left - x) : 0), 0) : 1; assert.equal(items.find(s => s.k === k).t, go(n)); },
  fewest(t, [k], items) { const [a, b, c, n] = nums(t.ask[0]); let best = 99; for (let x = 0; x * c <= n; x++) for (let y = 0; x * c + y * b <= n; y++) best = Math.min(best, x + y + (n - x * c - y * b) / a); assert.equal(items.find(s => s.k === k).t, best); },
  aim(t, [k], items) { const a = cells(items), x = nums(t.ask[0])[0]; let i = 0; while (i < 7 && a[0] + (a[7] - a[0]) * (i + 1) / 7 <= x + 1e-9) i++; assert.equal(+k.slice(1), a[i]); assert(a.includes(x)); },
  biggest(t, [k], items) { const f = { "1": () => 1, "log n": Math.log2, n: n => n, "n log n": n => n * Math.log2(n), "n²": n => n * n, "n³": n => n ** 3 }, s = t.ask[0].match(/chạy (.*) bước/)[1].split(" + ").map(x => { const [, c, r] = x.match(/^(\d+) ?(.*)$/); return n => c * f[r || "1"](n); }), q = (g, n) => s.reduce((a, h) => a + h(n), 0) / g(n), off = x => { const g = f[x.t.slice(2, -1)]; return Math.abs(Math.log(q(g, 1e30) / q(g, 1e15))); }; assert.equal(items.filter(x => x.k).sort((x, y) => off(x) - off(y))[0].k, k); },
  steady(t) { for (const [x, side] of turnsOf(t)) assert.equal(side, /chèn|nổi bọt|trộn|đếm|cơ số/.test(x) ? "L" : "R", x); },
};
run("dsa", check);
