const { assert, nums, up, film, firstBad, turnsOf, moves, run } = require("./common.js");
const by = (items, id) => items.find(s => s.id === id), pick = (items, k) => items.find(s => s.k === k).t, spots = ks => ks.map(k => +k.slice(1)).sort(up), plainText = s => s.s.replace(/<[^>]*>/g, "");
const placed = (t, ks) => { const it = t.draw([], 0); return Object.fromEntries(moves(ks).map(([c, z]) => [by(it, z).t, by(it, "k" + c.slice(1)).t])); };
const story = list => (t, ks, items) => assert.deepEqual(ks.map(k => list.findIndex(x => pick(items, k).includes(x))), list.map((_, i) => i)), told = rule => t => { for (const [x, side] of turnsOf(t)) assert.equal(side, rule.test(x) ? "L" : "R", x); };
const ip = s => s.match(/\d+\.\d+\.\d+\.\d+/)[0].split(".").reduce((n, x) => n + (+x).toString(2).padStart(8, "0"), ""), pre = s => +s.match(/\/(\d+)/)[1]; // địa chỉ IP viết thành 32 bit
const allPlaced = rule => (t, ks) => { const p = Object.entries(placed(t, ks)); assert(p.length > 2); for (const [z, v] of p) assert(rule(z, v), z + ": " + v); };

const check = {
  chips(t, [k], items) { const row = c => [0, 1, 2, 3].map(j => +by(items, c + j).t.replace("−", "-")), a = row("a"), s = row("s"), near = [-1, 0, 1].map(b => s.reduce((sum, v, j) => sum + (v - b * a[j]) * a[j], 0)); assert.equal(pick(items, k), ["Bit 0", "Không gửi gì", "Bit 1"][near.indexOf(0)]); },
  goodbye: story(["A gửi FIN", "B báo nhận", "B gửi nốt", "ACK cuối", "đóng hẳn"]),
  climb: story(["Vật lý", "Liên kết", "Mạng", "Vận chuyển", "Phiên", "Trình diễn", "Ứng dụng"]),
  pack: story(["tin nhắn", "số cổng", "IP", "MAC", "tín hiệu"]),
  lookup: story(["phân giải", "gốc", ".com", "example.com", "về tới"].map(x => x === ".com" ? "của .com" : x)),
  visit: story(["DNS", "Bắt tay", "TLS", "GET", "200"]),
  lease: story(["có máy chủ", "mời", "xin nhận", "xác nhận"]),
  whois: story(["hỏi cả mạng", "trả lời", "ghi MAC", "gửi khung"]),
  polite: story(["Nghe", "Bắt đầu", "bị đụng", "Ngừng", "ngẫu nhiên"]),
  address(t, [k], items) { const u = new URL([0, 1, 2].map(i => by(items, "b" + i).t).join("")), v = pick(items, k); assert.equal(v, t.ask[0].includes("tên miền") ? u.host : t.ask[0].includes("đường dẫn") ? u.pathname : u.protocol + "//"); },
  ackNo(t, [k], items) { const [s, n] = nums(plainText(by(items, "mt0"))); let next = s; for (let i = 0; i < n; i++) next++; assert.equal(pick(items, k), next); },
  threeSame(t, [k], items) { // giả làm bên nhận: mất đoạn nào thì ra đúng dãy ACK này
    const seg = [0, 1, 2, 3, 4, 5].map(i => by(items, "b" + i).t), seen = [0, 1, 2, 3, 4].map(i => by(items, "a" + i).t), of = lost => { const got = new Set(), out = []; for (const s of seg) if (s !== lost) { got.add(s); let n = 100; while (got.has(n)) n += 100; out.push(n); } return String(out); }; assert.deepEqual(seg.filter(s => of(s) === String(seen)), [pick(items, k)]); assert(seen.filter(a => a === seen.at(-1)).length >= 4); // một ACK gốc và đủ ba ACK lặp
  },
  slideOn(t, ks, items) { const w = nums(t.ask[0])[0], c = [...Array(10).keys()].map(i => by(items, "b" + i).c.trim()), acked = c.filter(x => x === "set").length, sent = c.filter(x => x === "key").length; assert(sent > 0 && sent < w && acked + w <= 10); assert.deepEqual(spots(ks), [...Array(w - sent).keys()].map(i => i + acked + sent)); },
  maskFor(t, [k], items) { assert.equal(ip(pick(items, k)), "1".repeat(pre(t.ask[0])).padEnd(32, "0")); assert.equal(items.length, 4); },
  seats(t, [k], items) { let n = 0; for (let i = 0; i < 2 ** (32 - pre(t.ask[0])); i++) if (i && i !== 2 ** (32 - pre(t.ask[0])) - 1) n++; assert.equal(pick(items, k), n); },
  signpost(t, [k], items) { const to = ip(t.ask[0]), ok = items.filter(s => ip(s.t).slice(0, pre(s.t)) === to.slice(0, pre(s.t))).sort((a, b) => pre(b.t) - pre(a.t)); assert.equal(ok[0].k, k); assert(nums(t.ask[0]).every(x => x < 256)); },
  hops(t, ks, items) {
    const name = {}, e = []; for (const s of items) { if (/^v\d$/.test(s.id)) name[s.t] = +s.id[1]; if (/^r\d\d$/.test(s.id)) e.push([+s.id[1], +s.id[2]]); } const [, a, b] = t.ask[0].match(/từ (\w) tới (\w)/).map((x, i) => i ? name[x] : x), near = i => e.flatMap(([x, y]) => x === i ? [y] : y === i ? [x] : []);
    let wave = [[a]]; while (!wave.some(p => p.at(-1) === b)) wave = wave.flatMap(p => near(p.at(-1)).map(n => [...p, n])); assert.deepEqual(wave.filter(p => p.at(-1) === b), [[a, ...ks.map(k => +k[1])]]);
  },
  lastBreath(t, [k], items) { let ttl = nums(t.ask[0])[0], at = 0; do at++; while (--ttl); assert.equal(pick(items, k), "R" + at); },
  chop(t, [k], items) { let [data, , m] = nums(t.ask[0]), n = 0; assert.equal((m - 20) % 8, 0); while (data > 0) { data -= m - 20; n++; } assert.equal(pick(items, k), n); },
  shorten(t, ks) { // viết gọn như trình duyệt viết
    const g = t.draw([], 0).map(s => s.t), i = spots(ks); assert.deepEqual(i, i.map((_, j) => i[0] + j)); assert.equal(`[${g.slice(0, i[0]).join(":")}::${g.slice(i.at(-1) + 1).join(":")}]`, new URL(`http://[${g.join(":")}]/`).host);
  },
  whoHears(t, ks, items) { const from = "ABCDEF".indexOf(t.ask[0][0]), side = i => +(i > 2), dev = by(items, "s0").t, to = t.ask[0].match(/khung cho (\w)/)?.[1], all = [0, 1, 2, 3, 4, 5].filter(i => i !== from && side(i) === side(from)); if (to) assert.equal(side("ABCDEF".indexOf(to)), side(from)); assert.deepEqual(spots(ks), dev === "Hub" || !to ? all : ["ABCDEF".indexOf(to)]); assert.equal(by(items, "h" + from).k, undefined); },
  zones(t, [k], items) { const straight = items.filter(s => /^w\d/.test(s.id)).length, behind = items.filter(s => /^v\d/.test(s.id)).length; assert(behind > 1 && items.filter(s => /^pc/.test(s.id)).length === straight + behind); assert.equal(pick(items, k), straight + 1); },
  oddOne(t, [k], items) { const odd = i => { let ok = true; for (let l = 0; l < 4; l++) { let r = by(items, "r" + l).t, c = by(items, "c" + l).t; for (let m = 0; m < 4; m++) { const v = j => by(items, "b" + j).t ^ +(j === i); r += v(l * 4 + m); c += v(m * 4 + l); } if (r % 2 || c % 2) ok = false; } return ok; }; assert.deepEqual([...Array(16).keys()].filter(odd), [+k.slice(1)]); }, // lật lại đúng một bit thì mọi hàng, cột mới chẵn
  tally(t, [k], items) { const [a, b] = t.ask[0].match(/[01]{4}/g).map(x => parseInt(x, 2)), v = parseInt(pick(items, k), 2); assert.equal((a + b + v) % 15, 0); assert.equal(items.filter(s => (a + b + parseInt(s.t, 2)) % 15 === 0).length, 1); }, // bên nhận cộng cả ba, quấn vòng, phải ra toàn bit 1
  turns(t, ks) { const n = nums(t.ask[0])[0], who = t.ask[0].match(/lượt của (\w)/)[1]; let c = 0; const out = []; for (let i = 0; i < 12; i++) { if ("ABCD"[c] === who) out.push(i); c = c + 1 === n ? 0 : c + 1; } assert.deepEqual(spots(ks), out); },
  neck(t, [k], items) { const v = items.filter(s => /^b\d/.test(s.id)).map(s => nums(s.t)[0]); assert.equal(nums(pick(items, k))[0], v.sort(up)[0]); assert(v[0] < v[1]); },
  wait8(t, [k], items) { const [r, mb] = nums(t.ask[0]); assert.equal(pick(items, k) * r, mb * 8); },
  guard(t, [k], items) { const [, from, port] = t.ask[0].match(/từ ([\d.]+) tới cổng (\d+)/), hit = [0, 1, 2, 3].map(i => by(items, "b" + i).t.slice(3)).findIndex(x => x.includes("còn lại") || x.endsWith("cổng " + port) || x.endsWith("từ " + from)); assert.equal(k, "b" + hit); },
  parcel: told(/tệp|email|ba bước|thứ tự|gửi lại/),
  host: told(/trang web|Ngân hàng|luôn bật|Máy chính/),
  neighbour(t) { const p = pre(t.ask[0]), me = ip(t.ask[0]).slice(0, p); for (const [x, side] of turnsOf(t)) { assert.equal(side, ip(x).slice(0, p) === me ? "L" : "R", x); assert(!t.ask[0].includes(x + "/")); } },
  inHouse(t) { for (const [x, side] of turnsOf(t)) { const b = ip(x), home = b.startsWith("00001010") || b.startsWith("101011000001") || b.startsWith("1100000010101000"); assert.equal(side, home ? "L" : "R", x); } },
  lanes: told(/Giữ riêng|Điện thoại|nối đường|Im lặng/),
  frontYard: told(/web|email|DNS|đối tác/),
  eyeShake(t) {
    const f = film(t), msg = n => plainText(by(f[n].items, "mt" + (n - 1))), get = (s, w) => +s.match(new RegExp(w + " = (\\d+)"))?.[1], x = get(msg(1), "SEQ"), y = () => get(msg(2), "SEQ");
    const ok = [, () => true, s => get(s, "ACK") === x + 1, s => get(s, "ACK") === y() + 1, s => get(s, "SEQ") === x + 1, s => get(s, "ACK") === x + 101]; firstBad(t, (_, n) => ok[n](msg(n)));
  },
  eyeGrow(t) { const top = nums(t.ask[0])[0]; let w = 1; firstBad(t, (f, n) => { const v = nums(f.say)[1]; assert.equal(+plainText(by(f.items, "t" + n)), v); const good = w < top ? Math.min(w * 2, top) : w + 1; w = v; return v === good; }); },
  eyeLearn(t) {
    const know = new Set(); firstBad(t, f => { const [, a, b] = f.say.match(/(\w) gửi cho (\w)/), got = [0, 1, 2, 3].filter(i => by(f.items, "w" + i).s.includes("tip")).map(i => "ABCD"[i]), good = know.has(b) ? [b] : [..."ABCD"].filter(x => x !== a); know.add(a); assert.equal(plainText(by(f.items, "tb")), "MAC: " + [...know].sort().join(", ")); return String(got) === String(good); });
  },
  floors: allPlaced((z, v) => ({ HTTP: "Ứng dụng", DNS: "Ứng dụng", SMTP: "Ứng dụng", FTP: "Ứng dụng", TCP: "Vận chuyển", UDP: "Vận chuyển", IP: "Internet", ICMP: "Internet", Ethernet: "Truy cập mạng", "Wi-Fi": "Truy cập mạng" })[v] === z),
  doors: allPlaced((z, v) => ({ 21: "FTP", 22: "SSH", 25: "SMTP", 53: "DNS", 80: "HTTP", 443: "HTTPS" })[v] === z),
  replies: allPlaced((z, v) => ["Thành công", "Chuyển hướng", "Lỗi phía người gửi", "Lỗi ở máy chủ"][v[0] - 2] === z),
  postmen: allPlaced((z, v) => ({ SMTP: /Gửi thư/, POP3: /một máy/, IMAP: /nhiều máy/, FTP: /tệp/ })[v].test(z)),
  helpers: allPlaced((z, v) => ({ Cookie: /đăng nhập/, Proxy: /hộ bạn/, MX: /nhận thư/, Socket: /số cổng/ })[v].test(z)),
  ends(t, ks) { const p = placed(t, ks), me = ip(t.ask[0]), n = pre(t.ask[0]), end = bits => parseInt((me.slice(0, n) + bits).slice(24), 2), h = 32 - n; assert.deepEqual([p["mạng"], p["máy đầu"], p["máy cuối"], p["quảng bá"]], ["0".repeat(h), "1".padStart(h, "0"), "0".padStart(h, "1"), "1".repeat(h)].map(b => "." + end(b))); },
  disguise(t, ks) { const [a, s, r] = t.ask[0].match(/\d+\.\d+\.\d+\.\d+/g), p = Object.entries(placed(t, ks)); for (const [z, v] of p) assert.equal(v, z === "Đích" ? s : z.includes("trong nhà") ? a : r); assert.equal(p.length, 3); },
  relabel: allPlaced((z, v) => v === { "MAC nguồn": "MAC router", "MAC đích": "MAC của B", "IP nguồn": "IP của A", "IP đích": "IP của B" }[z]),
  keys2: allPlaced((z, v) => v === { "An khóa thư bằng": "Khóa công khai của Bình", "Bình mở thư bằng": "Khóa bí mật của Bình", "An ký tên bằng": "Khóa bí mật của An", "Bình kiểm chữ ký bằng": "Khóa công khai của An" }[z]),
  ramp(t, [k], items) { const [, top, rounds] = nums(t.ask[0]); let w = 1; for (let i = 0; i < rounds; i++) { for (let ack = w; ack && w < top; ack--) w++; if (i >= Math.log2(top)) w++; } assert.equal(pick(items, k), w); },
  again(t, ks) { const lost = +t.ask[0].match(/gói (\d) bị mất/)[1], got = []; let want = 0; for (let i = 0; i < 7; i++) if (i !== lost && (!t.ask[0].includes("Go-Back-N") || i === want)) { got.push(i); want++; } assert.deepEqual(spots(ks), [0, 1, 2, 3, 4, 5, 6].filter(i => !got.includes(i))); },
  cheapest(t, [k], items) { const size = s => t.ask[0].includes("RIP") ? s.split("+").length : nums(s).reduce((a, b) => a + b); for (const s of items) if (s.k !== k) assert(size(s.t) > size(pick(items, k))); assert.equal(items.length, 3); },
  remainder(t, [k], items) { const [d, g] = t.ask[0].match(/[01]{3,}/g); let v = parseInt(d + pick(items, k), 2); const p = parseInt(g, 2); while (v >= 1 && v.toString(2).length >= g.length) v ^= p << v.toString(2).length - g.length; assert.equal(v, 0); assert.equal(pick(items, k).length, g.length - 1); assert.equal(by(items, "dd").t, d + "0".repeat(g.length - 1)); },
  heal(t, [k], items) { const b = [0, 1, 2, 3, 4, 5, 6].map(i => by(items, "b" + i).t); b[k[1]] ^= 1; assert.equal(b.reduce((s, x, i) => x ? s ^ i + 1 : s, 0), 0); },
  trip(t, [k], items) { const [bytes, mbps, km] = nums(t.ask[0]); assert(Math.abs(pick(items, k) / 1000 - (bytes * 8 / (mbps * 1e6) + km / 2e5)) < 1e-9); },
  sameLan(t, ks, items) { const v = i => plainText(by(items, "v" + i)), x = "ABCDEFGH".indexOf(t.ask[0].match(/([A-H]) gửi/)[1]); assert.deepEqual(spots(ks), [0, 1, 2, 3, 4, 5, 6, 7].filter(i => i !== x && v(i) === v(x))); },
  secure: story(["chào", "gửi chứng chỉ", "kiểm", "khóa chung", "Dữ liệu"]),
  carve(t, ks) { for (const [z, v] of Object.entries(placed(t, ks))) { const n = nums(z)[0], room = p => 2 ** (32 - p) - 2, p = pre(v); assert(room(p) >= n && room(p + 1) < n, z + v); } },
};
run("net", check);
