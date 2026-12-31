// Phần nào trong thư viện cũng phải có bài học và ý cần nhớ, chương nào cũng phải có trang mở đầu. Bản tiếng Việt với tiếng Anh phải đi cặp.
const { assert, page, stamp } = require("./common.js"), NOTES = require("../js/notes.js"), { LESSONS, CHAPTERS } = require("../js/lessons.js");
stamp("notes.js"); stamp("lessons.js");
new (async () => {}).constructor(page.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*$/gm, "")); // mã trong trang phải đúng cú pháp, không khai báo trùng tên
const ids = [...page.matchAll(/ id="(\w+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length, "trùng id trong trang");
const BANK = new Function(page.slice(page.indexOf("const BANK"), page.indexOf("const TOPICS")) + ";return BANK")(), keys = Object.values(BANK).flat().flatMap(c => c[2].map(q => q[0] + ":" + q[1]));
assert.equal(new Set(keys).size, keys.length); assert.deepEqual(Object.keys(NOTES).sort(), [...keys].sort()); assert.deepEqual(Object.keys(LESSONS).sort(), [...keys].sort());
const text = (k, list) => { for (const s of list) assert(s.length > 11 && s.length < 420 && s.split("(").length === s.split(")").length, `${k}: ${s}`); };
for (const k of keys) {
  const n = NOTES[k], { how, ex, code } = LESSONS[k];
  assert(n.vi.length && n.vi.length === n.en.length, k + ": số ý hai thứ tiếng lệch nhau"); assert(!n.trap || n.trap.length === 2, k); text(k, [...n.vi, ...n.en, ...n.trap ?? []]);
  assert(how.length === 2 && how[0].length > 1 && how[0].length === how[1].length, k + ": số bước hai thứ tiếng lệch nhau"); assert.equal(ex.length, 2, k); text(k, [...how.flat(), ...ex]); assert(!code || code.split("\n").every(l => l.length <= 52), k + ": dòng mã quá dài");
}
for (const t in BANK) {
  const src = page.slice(page.indexOf("const SOURCES")).match(new RegExp(`\\n  ${t}: (\\[.*\\]),\\n`)); assert(JSON.parse(src[1]).length > 2 && JSON.parse(src[1]).every(s => s.length === 3 && s[2].startsWith("https://")), t + ": thiếu nguồn đối chiếu");
  assert.equal(CHAPTERS[t].length, BANK[t].length, t);
  CHAPTERS[t].forEach(({ intro, rows }, i) => { const k = BANK[t][i][0]; assert(intro.length === 2 && intro[0].length === intro[1].length, k); text(k, intro.flat()); assert(rows.length === 2 && rows[0].length === rows[1].length && new Set(rows.flat().map(r => r.length)).size === 1, k + ": bảng lệch cột"); });
}
console.log(`Đúng hết: ${keys.length} phần có bài học, ${Object.values(BANK).flat().length} chương có trang mở đầu.`);
