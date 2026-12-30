// Phần nào trong thư viện cũng phải có ý cần nhớ, và bản tiếng Việt với tiếng Anh phải đi cặp.
const { assert, page, stamp } = require("./common.js"), NOTES = require("../js/notes.js");
stamp("notes.js");
const bank = page.slice(page.indexOf("const BANK"), page.indexOf("const TOPICS")), keys = [...bank.matchAll(/\["(\w+)", "(\w+)", "/g)].map(m => m[1] + ":" + m[2]);
assert.deepEqual(Object.keys(NOTES).sort(), keys.sort());
for (const [k, n] of Object.entries(NOTES)) {
  assert(n.vi.length && n.vi.length === n.en.length, k + ": số ý hai thứ tiếng lệch nhau"); assert(!n.trap || n.trap.length === 2, k);
  for (const s of [...n.vi, ...n.en, ...n.trap ?? []]) assert(s.length > 15 && s.length < 260 && s.split("(").length === s.split(")").length, `${k}: ${s}`);
}
console.log(`Đúng hết: ${keys.length} phần có ý cần nhớ.`);
