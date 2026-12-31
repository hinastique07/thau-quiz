const { assert, nums, up, film, firstBad, turnsOf, moves, run } = require("./common.js");
const by = (items, id) => items.find(s => s.id === id), bits = items => [..."01234567890"].map((_, i) => by(items, "b" + i)).filter(Boolean).map(s => s.t).join(""), signed = s => parseInt(s, 2) - (s[0] === "1" ? 2 ** s.length : 0);
const pick = (items, k) => items.find(s => s.k === k).t, spots = ks => ks.map(k => +k.slice(1)).sort(up), num = s => +String(s).replace("−", "-");
const placed = (t, ks) => { const it = t.draw([], 0); return Object.fromEntries(moves(ks).map(([c, z]) => [by(it, z).t, by(it, "k" + c.slice(1)).t])); }; // tên ô -> chữ trên thẻ được kéo vào
const lines = item => [...item.s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1].replace(/&lt;/g, "<"));
const runs = code => { const X = { XZR: 0 }; return code.map(l => { const [op, d, a, b] = l.split(/,? /), v = b[0] === "#" ? +b.slice(1) : X[b]; X[d] = op.startsWith("ADD") ? X[a] + v : X[a] - v; return { ...X }; }); }; // chạy lại chương trình nhỏ
const logic = { AND: (a, b) => a + b === 2, OR: (a, b) => a + b > 0, XOR: (a, b) => a !== b, NAND: (a, b) => a + b < 2, NOR: (a, b) => a + b === 0, XNOR: (a, b) => a === b };
const story = list => (t, ks, items) => assert.deepEqual(ks.map(k => list.findIndex(x => pick(items, k).includes(x))), list.map((_, i) => i)), told = rule => t => { for (const [x, side] of turnsOf(t)) assert.equal(side, rule.test(x) ? "L" : "R", x); };

const check = {
  beqGo(t, [k], items) { const [pc, n] = nums(t.ask[0]); let at = pc + 4; for (let i = 0; i < n; i++) at += 4; assert.equal(+pick(items, k), at); },
  bits(t, ks) { assert.equal(ks.reduce((s, k) => s + 2 ** (7 - k[1]), 0), nums(t.ask[0])[0]); },
  negate(t, ks, items) { const n = nums(t.ask[0])[0], s = [...bits(items)]; assert.equal(signed(s.join("")), n); for (const i of spots(ks)) s[i] = 1 - s[i]; assert.equal(signed(s.join("")), -n); },
  stretch(t, [k], items) { const s = t.ask[0].match(/^[01]{4}/)[0]; assert.equal(signed(pick(items, k)), signed(s)); assert.equal(items.filter(x => signed(x.t) === signed(s)).length, 1); },
  slide8(t, [k], items) { const [, s, n] = t.ask[0].match(/^([01]{8}).* (\d) bit/), v = pick(items, k), z = "0".repeat(n); assert.equal(v, t.ask[0].includes("trái") ? s.slice(n) + z : (t.ask[0].includes("số học") ? s[0].repeat(n) : z) + s.slice(0, -n)); assert.equal(items.length, 4); },
  letter(t, [k], items) { assert.equal(pick(items, k), t.ask[0].match(/chữ (.) là số mấy/)[1].charCodeAt(0)); assert.equal(t.ask[0].match(/chữ (.) là/)[1].charCodeAt(0), nums(t.ask[0])[0]); },
  liarRow(t, [k], items) { const [, a, g, b, h] = t.ask[0].match(/\((\w) (\w+) (\w)\) (\w+) \w/), rows = items.filter(s => /^r\d/.test(s.id)); assert(a === "A" && b === "B" && rows.length === 8); const bad = rows.filter(s => { const [x, y, z, f] = nums(s.t); return +logic[h](+logic[g](x, y), z) !== f; }); assert.deepEqual(bad.map(s => s.k), [k]); },
  group(t, ks, items) { // tìm lại mọi hình chữ nhật 4 ô toàn số 1, có nối mép
    const on = i => by(items, "b" + i).t === 1, all = new Set(); for (const [h, w] of [[1, 4], [4, 1], [2, 2]]) for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const q = []; for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) q.push((r + i) % 4 * 4 + (c + j) % 4); if (q.every(on)) all.add(String(q.sort(up))); } assert.deepEqual([...all], [String(spots(ks))]);
  },
  carry(t, ks, items) { const row = id => [0, 1, 2, 3, 4, 5, 6].map(i => +by(items, id + i).s.replace(/<[^>]*>/g, "")), a = row("x"), b = row("y"), out = []; let c = 0; for (let i = 6; i >= 0; i--) { if (c) out.push(i); c = +(a[i] + b[i] + c > 1); } assert.deepEqual(spots(ks), out.sort(up)); },
  pickOut(t, [k], items) { assert.equal(pick(items, k).slice(1), String(parseInt(t.ask[0].match(/= ([01]{3})/)[1], 2))); },
  latch(t, ks, items) { let q = 0; const out = []; for (let i = 0; i < 7; i++) { const d = +by(items, "v" + i).s.replace(/<[^>]*>/g, ""); if (d !== q) out.push(i); q = d; } assert.deepEqual(spots(ks), out); },
  reach8(t, [k], items) { const [, , , off] = nums(t.ask[0]), base = nums(t.ask[0])[1]; assert.equal(nums(t.ask[0]).length, 5); assert.equal(+by(items, "a" + k[1]).s.replace(/<[^>]*>/g, ""), base + nums(t.ask[0])[4]); },
  outcome(t, [k], items) { assert.equal(pick(items, k), runs(lines(by(items, "code"))).at(-1).X3); },
  slice(t, ks, items) { const full = bits8(items), n = { AL: [7, 8], AH: [6, 7], AX: [6, 8], EAX: [4, 8] }[t.ask[0].match(/thuộc về (\w+)/)[1]]; assert.equal(spots(ks).map(i => by(items, "b" + i).t).join(""), full.slice(...n).join("")); },
  build: story(["nguồn", "biên dịch", "Hợp ngữ", "hợp dịch", "Mã máy", "liên kết", "File chạy", "nạp"]),
  back(t, [k], items) { const l = lines(by(items, "code")), i = l.findIndex(x => x.includes("BL ")); assert.equal(pick(items, k), nums(l[i])[0] + 4); if (l[i + 1]) assert.equal(pick(items, k), nums(l[i + 1])[0]); },
  dip(t, [k], items) { const [top, n, w] = nums(t.ask[0]); assert.equal(w, 64); let sp = top; for (let i = 0; i < n; i++) sp -= w / 8; if (t.ask[0].includes("lấy ra 1")) sp += w / 8; assert.equal(pick(items, k), sp); },
  five: story(["(IF)", "(ID)", "(EX)", "(MEM)", "(WB)"]),
  cling(t, ks, items) { const l = items.map(s => s.t.split(/,? /).slice(1)), out = l.flatMap(([, a, b], i) => i && [a, b].includes(l[i - 1][0]) ? [i] : []); assert.deepEqual(spots(ks), out); },
  tower: story(["Thanh ghi", "L1", "L2", "RAM", "SSD", "quay"]),
  cutUp(t, ks) { const [lines, bytes] = nums(t.ask[0]), o = Math.log2(bytes), i = Math.log2(lines), all = [0, 1, 2, 3, 4, 5, 6, 7, 8]; assert.deepEqual(spots(ks), t.ask[0].includes("offset") ? all.slice(-o) : t.ask[0].includes("index") ? all.slice(-o - i, -o) : all.slice(0, -o - i)); },
  seat(t, ks, items) { const b = nums(t.ask[0]).at(-1), ways = t.ask[0].includes("trực tiếp") ? 1 : nums(t.ask[0])[1], sets = 8 / ways; assert.deepEqual(spots(ks), [0, 1, 2, 3, 4, 5, 6, 7].filter(i => Math.floor(i / ways) === b % sets)); assert.equal(items.filter(s => /^s\d/.test(s.id)).length, sets); },
  evict(t, [k], items) {
    const seq = [0, 1, 2, 3, 4, 5, 6, 7].map(i => by(items, "q" + i).t), kind = t.ask[0].match(/Theo (\w+)/)[1], box = [], uses = {}; for (const b of seq) { if (kind === "LRU" && box.includes(b)) box.splice(box.indexOf(b), 1); if (!box.includes(b)) box.push(b); uses[b] = (uses[b] ?? 0) + 1; }
    assert.equal(box.length, 4); assert(!box.includes(nums(t.ask[0])[0])); const out = kind === "LFU" ? box.sort((a, b) => uses[a] - uses[b])[0] : box[0]; if (kind === "LFU") assert(uses[box[0]] < uses[box[1]]); assert.equal(pick(items, k), out);
  },
  ring: story(["Bàn phím", "làm nốt", "Cất địa chỉ", "hàm xử lý", "Quay lại"]),
  moore(t, [k], items) { const [y, v, z] = nums(t.ask[0]); let n = v; for (let i = y; i < z; i += 2) n *= 2; assert.equal(pick(items, k), n); },
  spill(t) { for (const [x, side] of turnsOf(t)) { const [a, b] = x.replace(/[()]/g, "").split(" + ").map(num), low = (a + b) & 15, back = low > 7 ? low - 16 : low; assert.equal(side, back === a + b ? "L" : "R", x); } },
  gate(t) { for (const [x, side] of turnsOf(t)) { const w = x.split(" "), v = w[0] === "NOT" ? w[1] === "0" : logic[w[1]](+w[0], +w[2]); assert.equal(side, v ? "R" : "L", x); } },
  school: told(/bằng nhau|nạp, lưu|ARM|đơn giản/),
  hits(t, ks) { const c = {}; turnsOf(t).forEach(([b, side], i) => { const now = t.draw(ks.slice(0, i), 0); for (let j = 0; j < 4; j++) assert.equal(by(now, "m" + j).t, c[j] ?? ""); assert.equal(side, c[b % 4] === b ? "R" : "L"); c[b % 4] = b; }); },
  eyeRun(t) { const f = film(t), X = runs(f.slice(1).map(x => x.say)); firstBad(t, (x, n) => [1, 2, 3].every(i => by(x.items, "x" + i).t === (X[n - 1]["X" + i] ?? 0))); },
  eyePipe(t) { firstBad(t, (f, n) => [0, 1, 2, 3].every(i => { const at = n - 1 - i, d = by(f.items, "i" + i); return at < 0 || at > 4 ? !d : d.x === by(f.items, "s" + at).x; })); },
  eyeLru(t) { let box = []; firstBad(t, f => { const [b, out] = nums(f.say), was = box.includes(b); if (was) { box = box.filter(x => x !== b); assert(f.say.includes("trúng")); } else if (box.length === 3) { const good = box.shift(); if (good !== out) return false; } else assert(f.say.includes("nạp")); box.push(b); assert.deepEqual(f.items.filter(s => /^c\d/.test(s.id)).map(s => s.t).sort(up), [...box].sort(up)); return true; }); },
  hexes(t, ks) { const p = placed(t, ks); assert.equal(Object.keys(p).length, 3); for (const z in p) assert.equal(p[z], parseInt(z, 2).toString(16).toUpperCase()); },
  float3(t, ks) { // ghép lại thành 32 bit rồi để máy tự đọc ra số thực
    const p = placed(t, ks), word = p["bit dấu"] + p["phần mũ"] + p["định trị"].replace("…", "").padEnd(23, "0"), [, s, f, e] = t.ask[0].match(/Số (−?)1,(\d+) × 2(.)/); assert.equal(word.length, 32); assert.equal(new DataView(new Uint32Array([parseInt(word, 2)]).buffer).getFloat32(0, true), (s ? -1 : 1) * parseInt("1" + f, 2) / 2 ** f.length * 2 ** "⁰¹²³⁴⁵⁶".indexOf(e));
  },
  odd4(t, ks) { for (const [z, v] of Object.entries(placed(t, ks))) { const w = new DataView(new Uint32Array([(z.includes("toàn 1") ? 0x7f800000 : 0) + (z.includes("≠") ? 1 : 0)]).buffer).getFloat32(0, true); assert.equal(v, Number.isNaN(w) ? "NaN" : w === Infinity ? "∞" : w === 0 ? "0" : "số rất nhỏ"); } },
  endian(t, ks) { const p = placed(t, ks), a = Object.keys(p).map(Number).sort(up), v = new DataView(new Uint8Array(a.map(x => parseInt(p[x], 16))).buffer).getUint32(0, t.ask[0].includes("little")); assert.equal(v, parseInt(t.ask[0].match(/0x(\w{8})/)[1], 16)); assert.equal(a[0], +t.ask[0].match(/địa chỉ (\d+)/)[1]); },
  fourWays(t, ks) { const p = placed(t, ks), s = t.ask[0].match(/[01]{8}/)[0], flip = [...s].map(b => 1 - b).join(""); assert.equal(num(p["Không dấu"]), parseInt(s, 2)); assert.equal(num(p["Dấu lượng"]), -parseInt(s.slice(1), 2)); assert.equal(num(p["Bù một"]), -parseInt(flip, 2)); assert.equal(num(p["Bù hai"]), signed(s)); },
  badge(t, ks, items) { for (const [z, v] of Object.entries(placed(t, ks))) { const g = by(items, "g" + (z.slice(-1) - 1)).s, tri = g.includes("M-24 -22L"), curved = g.includes("Q8"), extra = g.includes("M-39"), dot = g.includes("<circle"); assert.equal(v, tri ? "NOT" : curved ? extra ? dot ? "XNOR" : "XOR" : dot ? "NOR" : "OR" : dot ? "NAND" : "AND"); } },
  shapes(t, ks) { for (const [z, v] of Object.entries(placed(t, ks))) assert.equal(z, "Dạng " + (v.includes("[") ? "D" : v.includes("#") ? "I" : v.startsWith("CB") ? "CB" : v.startsWith("B") ? "B" : "R")); },
  rooms(t, ks) { for (const [z, v] of Object.entries(placed(t, ks))) assert.equal(v, /cục bộ|gọi hàm/.test(z) ? "stack" : /malloc|new/.test(z) ? "heap" : /toàn cục|static/.test(z) ? "dữ liệu" : "mã lệnh"); },
  chores(t, ks) { for (const [z, v] of Object.entries(placed(t, ks))) assert.equal(v, /hỏi đi|đứng chờ/.test(z) ? "Thăm dò" : /RAM|giao việc/.test(z) ? "DMA" : "Ngắt"); },
  cycles(t, [k], items) { const [a, one, b, c] = nums(t.ask[0]), run = [...Array(a).fill(one), ...Array(b).fill(c)]; assert.equal(pick(items, k), run.reduce((x, y) => x + y) / run.length); },
  faster(t, [k], items) { const [all, p, n] = nums(t.ask[0]); assert(Math.abs(all / (1 / (1 - p / all + p / all / n)) - pick(items, k)) < 1e-9); },
  average(t, [k], items) { const [h, m, p] = nums(t.ask[0]); assert.equal(pick(items, k) * 100, (100 - m) * h + m * (h + p)); },
  physical(t, [k], items) { const va = parseInt(t.ask[0].match(/0x\w+/)[0]), f = [0, 1, 2, 3].map(i => by(items, "f" + i).t); assert.equal(parseInt(pick(items, k)), f[Math.floor(va / 4096)] * 4096 + va % 4096); assert.equal(items.filter(s => s.k).length, 4); },
  lamps(t, ks, items) { const [, a, , b] = nums(t.ask[0]), sum = a + (2 ** 32 - b), r = sum % 2 ** 32; assert.deepEqual(ks.map(k => pick(items, k)).sort(), [r >= 2 ** 31 && "N", r === 0 && "Z", sum >= 2 ** 32 && "C"].filter(Boolean).sort()); },
  translate: story(["địa chỉ ảo", "không thấy", "bảng trang", "vào TLB", "địa chỉ vật lý"]),
  guess2(t) { const next = { 11: ["11", "10"], 10: ["11", "01"], "01": ["10", "00"], "00": ["01", "00"] }; let s = "11"; for (const [x, side] of turnsOf(t)) { const jump = x === "Nhảy"; assert.equal(side, (s[0] === "1") === jump ? "L" : "R"); s = next[s][jump ? 0 : 1]; } },
  writes: told(/^(RAM lúc nào|Lần ghi nào|Bỏ khối|Không cần)/),
  whereFrom(t, ks) { const p = Object.entries(placed(t, ks)); assert.equal(p.length, 4); for (const [z, v] of p) assert.equal(v, z.startsWith("CBZ") ? "Theo PC" : z.includes("[") ? "Gốc + độ lệch" : z.includes("#") ? "Hằng số" : "Thanh ghi"); },
};
const bits8 = items => [0, 1, 2, 3, 4, 5, 6, 7].map(i => by(items, "b" + i).t);
run("sys", check);
