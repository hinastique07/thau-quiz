// Phần kiểm tra chung cho cả ba môn. Chạy tất cả: node --test
// Mỗi kiểu sinh 400 câu. Đáp án được tính lại bằng cách khác, đọc từ chính hình vẽ và câu hỏi, rồi so với luật của câu.
const assert = require("assert"), fs = require("fs"), Lab = require("../js/lab.js"), page = fs.readFileSync(__dirname + "/../index.html", "utf8");
const nums = s => (s.match(/\d+/g) ?? []).map(Number), up = (a, b) => a - b;
const film = t => Array.from({ length: t.last + 1 }, (_, n) => { t.step = n; t.still = false; const items = t.draw([], 0), on = items.find(s => /^v\d$/.test(s.id) && s.c.includes("key")); return { items, say: items.find(s => s.id === "say").s.replace(/<[^>]*>/g, ""), on: on && +on.id[1] }; }); // xem lại từng khung máy chạy
const firstBad = (t, ok) => assert.equal(film(t).findIndex((f, n) => n && !ok(f, n)), t.bug); // chỗ sai đầu tiên phải đúng là chỗ câu hỏi nói
const turnsOf = t => { const done = [], fell = []; while (done.length < t.need) { fell.push(t.draw(done, 0).find(s => s.fall).t); done.push(t.want("L", done) ? "L" : "R"); assert(t.want(done.at(-1), done.slice(0, -1)) && !t.want(done.at(-1) === "L" ? "R" : "L", done.slice(0, -1))); } return fell.map((x, i) => [x, done[i]]); };
const moves = ks => ks.map(k => k.split(">"));

function stamp(file) { // trình duyệt giữ bản cũ của tệp .js rất lâu, nên trang phải gọi kèm một mã đổi theo nội dung tệp
  const v = require("crypto").createHash("md5").update(fs.readFileSync(__dirname + "/../js/" + file, "utf8").replace(/\r/g, "")).digest("hex").slice(0, 8);
  assert(page.includes(`src="js/${file}?v=${v}"`), `Đã sửa ${file} thì đổi trong index.html thành: <script src="js/${file}?v=${v}">`);
}
function run(subject, check) {
  require(`../js/${subject}.js`); stamp("lab.js"); stamp(subject + ".js");
  const all = Lab.SUBJECTS[subject]; assert.deepEqual(Object.keys(check).sort(), [...all].sort(), "mỗi kiểu câu phải có đúng một bài kiểm tra");
  for (const kind of all) {
    for (let i = 0; i < 400; i++) {
      const t = Lab.make(kind), items = t.draw([], 0), done = Lab.solve(t); check[kind](t, done, items);
      for (const lang of [0, 1]) { assert(t.ask[lang] && t.why[lang] && !/undefined|NaN|Infinity/.test((t.ask[lang] + t.why[lang] + JSON.stringify(t.draw(done, lang))).replace(/"NaN"|>NaN<|(là|is) NaN\b/g, "")), kind); }
      const ids = items.map(s => s.id); assert.equal(new Set(ids).size, ids.length, kind + ": trùng id"); const w = Math.max(...items.map(s => s.x + s.w / 2)) - Math.min(...items.map(s => s.x - s.w / 2)); assert(w <= 600, `${kind}: rộng ${w}`);
      if (t.mode) { // hình không được chạy ra ngoài khung đã tính lúc đầu
        if (t.mode === "watch") { t.step = 0; t.still = false; assert(!t.want("stop")); t.step = t.bug; assert(t.want("stop") && t.last >= t.bug); }
        const edge = s => [s.x - s.w / 2, s.x + s.w / 2, s.y - s.h / 2, s.y + s.h / 2], box = items.map(edge), lim = [0, 1, 2, 3].map(i => Math[i % 2 ? "max" : "min"](...box.map(b => b[i]))), pics = t.mode === "watch" ? film(t).map(f => f.items) : done.flatMap((_, n) => [0, 1].map(lang => t.draw(done.slice(0, n + 1), lang)));
        for (const s of pics.flat()) if (s.c !== "gone") { const b = edge(s); assert(b[0] >= lim[0] - 24 && b[1] <= lim[1] + 24 && b[2] >= lim[2] - 24 && b[3] <= lim[3] + 24, `${kind}: ${s.id} ra ngoài khung ${b} / ${lim}`); }
      }
      assert(Lab.keysOf(t, []).filter(k => t.want(k, [])).length < Lab.keysOf(t, []).length || t.mode === "watch", kind + ": bấm đâu cũng đúng"); assert(page.includes(`["${t.about[0]}", "${t.about[1]}", `), kind + ": không có trong thư viện");
    }
  }
  for (let i = 0; i < 600; i++) { // cả môn, rồi những phần còn lại bất kỳ của môn
    const kinds = i < 200 ? all : Lab.shuffle(all).slice(0, i % (all.length + 1)), d = Lab.deal(kinds), m = d.map(t => t.mode ? "x" : "-").join(""); assert.deepEqual(d.map(t => t.kind).sort(), [...kinds].sort());
    const n = m.split("x").length - 1, few = Math.min(n, m.length - n), run = Math.max(0, ...m.match(/x+|-+/g)?.map(r => r.length) ?? []); assert(run <= Math.max(2, Math.ceil((m.length - few) / (few + 1))), "một nhóm thao tác lặp quá nhiều câu liền: " + m);
  }
  console.log(`Đúng hết: ${all.length} kiểu, mỗi kiểu 400 câu.`);
}
module.exports = { page, stamp, assert, nums, up, film, firstBad, turnsOf, moves, run };
