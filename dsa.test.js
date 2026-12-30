// Kiểm tra bộ sinh câu DSA. Chạy: node dsa.test.js
// Mỗi kiểu sinh 400 câu. Đáp án được tính lại bằng cách khác, đọc từ chính hình vẽ, rồi so với luật của câu.
const assert = require("assert"), fs = require("fs"), Dsa = require("./dsa.js");
const nums = s => (s.match(/\d+/g) ?? []).map(Number), up = (a, b) => a - b;
const cells = items => items.filter(s => /^c\d+$/.test(s.id)).sort((a, b) => a.x - b.x).map(s => +s.id.slice(1));
function treeOf(items) { // dựng lại cây từ vị trí các nút trên hình
  const n = items.filter(s => /^n\d+$/.test(s.id)), by = {}; for (const s of n) { const d = Math.round(s.y / 84), i = Math.round((s.x / W(items) + .5) * 2 ** d - .5) + 2 ** d; by[i] = +s.id.slice(1); } return by;
}
const W = items => items.some(s => s.c === "hole") ? 580 : items.some(s => /^p\d/.test(s.k ?? "")) ? 480 : 540;
const height = (t, i) => t[i] === undefined ? 0 : 1 + Math.max(height(t, 2 * i), height(t, 2 * i + 1));
const graphOf = items => { const name = {}, e = []; for (const s of items) { if (/^v\d$/.test(s.id)) name[s.id[1]] = s.t; if (/^r\d\d$/.test(s.id)) e.push([+s.id[1], +s.id[2], s.t]); } return { name, e }; };

const check = {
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
  guess(t, [k], items) { const rows = [0, 1, 2, 3].map(j => items.filter(s => s.id.startsWith(`c${j}-`)).map(s => s.t)); assert.deepEqual(Dsa.passes[k](rows[0]), rows.slice(1)); assert.equal(Object.values(Dsa.passes).filter(f => String(f(rows[0])) === String(rows.slice(1))).length, 1); },
  halve(t, ks, items) { const v = nums(t.ask[0])[0], a = cells(items); let l = 0, r = 8; for (const k of ks) { const m = Math.floor((l + r) / 2); assert.equal(k, "c" + a[m]); if (a[m] < v) l = m + 1; else r = m - 1; } assert.equal(ks.at(-1), "c" + v); },
  speed(t, [k], items) { // chạy thử đoạn code với n nhỏ và n lớn rồi so tốc độ tăng
    const src = [...items[0].s.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m => m[1].replace(/&lt;/g, "<")).join("\n").replace(/int /g, "let "), turns = n => { let c = 0; const js = src.replace(/s \+= [^;]+;|s\+\+;|s--;/g, "c++;").replace("n /= 2;", "n = (c++, Math.floor(n / 2));"); return /for|while/.test(js) ? Function("n", `let c = 0; ${js}; return c;`)(n) : 1; };
    const f = { "O(1)": () => 1, "O(log n)": n => Math.log2(n), "O(n)": n => n, "O(n log n)": n => n * Math.log2(n), "O(n²)": n => n * n }, grew = turns(2048) / turns(128), fit = Object.keys(f).sort((a, b) => Math.abs(Math.log(grew / (f[a](2048) / f[a](128)))) - Math.abs(Math.log(grew / (f[b](2048) / f[b](128)))))[0]; assert.equal(k, fit, src);
  },
  race(t, ks) { const f = { "O(1)": 1, "O(log n)": 6, "O(n)": 64, "O(n log n)": 384, "O(n²)": 4096, "O(2ⁿ)": 2 ** 64 }; assert(ks.every((k, i) => !i || f[ks[i - 1]] < f[k])); },
  echo(t, [k], items) { const n = nums(t.ask[0])[0], first = items[0].s.indexOf("cout") < items[0].s.lastIndexOf("f("), out = [], f = n => { if (!n) return; if (first) out.push(n); f(n - 1); if (!first) out.push(n); }; f(n); assert.equal(k, out.join(" ")); },
};

const page = fs.readFileSync(__dirname + "/index.html", "utf8"); assert.deepEqual(Object.keys(check).sort(), Object.keys(Dsa.KINDS).sort());
for (const kind in Dsa.KINDS) {
  for (let i = 0; i < 400; i++) {
    const t = Dsa.make(kind), items = t.draw([], 0), done = Dsa.solve(t); check[kind](t, done, items);
    for (const lang of [0, 1]) { assert(t.ask[lang] && t.why[lang] && !/undefined|NaN|Infinity/.test(t.ask[lang] + t.why[lang] + JSON.stringify(t.draw(done, lang))), kind); }
    const ids = items.map(s => s.id); assert.equal(new Set(ids).size, ids.length, kind + ": trùng id"); const w = Math.max(...items.map(s => s.x + s.w / 2)) - Math.min(...items.map(s => s.x - s.w / 2)); assert(w <= 600, `${kind}: rộng ${w}`);
    assert(items.filter(s => s.k !== undefined && t.want(s.k, [])).length < items.filter(s => s.k !== undefined).length, kind + ": bấm đâu cũng đúng"); assert(page.includes(`["${t.about[0]}", "${t.about[1]}", `), kind + ": không có trong thư viện");
  }
}
console.log(`Đúng hết: ${Object.keys(Dsa.KINDS).length} kiểu, mỗi kiểu 400 câu.`);
