// Môn Hệ thống máy tính: những phần không nhìn thấy được bằng mắt thì người chơi tự tay làm. Cách viết một kiểu câu: xem đầu tệp lab.js.
if (typeof module !== "undefined") global.Lab = require("./lab.js");
Lab.add("sys", ({ int, one, range, shuffle, some, until, inOrder, within, list, sup, card, label, code, tiles, order, choice, fill, flick, mixTwo, only, watch, READY, disc, rope }) => {
  const bin = (n, w = 8) => n.toString(2).padStart(w, "0").slice(-w), ones = s => [...s].flatMap((b, i) => b === "1" ? [i] : []), neg = n => String(n).replace("-", "−");
  const BIT = { w: 46, gap: 6 }, at = (i, n, step = 52) => (i - (n - 1) / 2) * step; // ô thứ i của một hàng n ô
  const hexByte = () => int(17, 254).toString(16).toUpperCase();

  /* ---------- Mạch logic ---------- */
  const GATES = { AND: (a, b) => a & b, OR: (a, b) => a | b, XOR: (a, b) => a ^ b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XNOR: (a, b) => 1 - (a ^ b) };
  const SHAPE = { AND: "M-28 -24H0A24 24 0 0 1 0 24H-28Z", OR: "M-30 -24Q-16 0 -30 24Q8 24 26 0Q8 -24 -30 -24Z" }; SHAPE.XOR = SHAPE.OR + "M-39 -24Q-25 0 -39 24";
  function sign(id, x, y, gate) { // ký hiệu cổng logic; cổng có chữ N thì thêm chấm tròn ở ngõ ra
    const not = gate === "NOT", flip = not || gate[0] === "N" || gate === "XNOR", base = { NAND: "AND", NOR: "OR", XNOR: "XOR" }[gate] ?? gate, end = base === "AND" ? 24 : not ? 20 : 26, out = end + (flip ? 11 : 0);
    return { id, x, y, w: 104, h: 52, c: "sign", s: `<path d="${not ? "M-24 -22L20 0L-24 22Z" : SHAPE[base]}M${out} 0H50${not ? "M-50 0H-24" : "M-50 -12H-27M-50 12H-27"}"/>` + (flip ? `<circle cx="${end + 6}" r="5.500"/>` : "") };
  }

  /* ---------- Chương trình nhỏ: mỗi dòng ghi vào một thanh ghi ---------- */
  function program(n) {
    const X = [0, 0, 0, 0], lines = [];
    range(n).forEach(i => { // dòng đầu luôn nạp số từ XZR, các dòng sau chỉ đọc thanh ghi đã có số
      const top = lines.some(l => l.d === 3) ? 3 : Math.min(i, 2);
      const l = until(() => {
        const d = i < 2 ? i + 1 : int(1, 3), a = i ? int(1, top) : 0, b = int(1, top || 1), k = int(2, 9), [op, v, slip, text] = one([["ADDI", X[a] + k, X[a] - k, `X${a || "ZR"}, #${k}`], ...(i > 1 ? [["SUBI", X[a] - k, X[a] + k, `X${a}, #${k}`], ["ADD", X[a] + X[b], X[a] - X[b], `X${a}, X${b}`], ["SUB", X[a] - X[b], X[a] + X[b], `X${a}, X${b}`]] : [])]);
        return v >= 0 && v < 60 && v !== X[d] && (i < n - 1 || d === 3) && { d, v, slip: Math.abs(slip), text: `${op} X${d}, ${text}` };
      });
      X[l.d] = l.v; lines.push({ ...l, X: [...X] });
    });
    return lines;
  }

  const TAP = {
    beqGo() {
      const pc = 4 * int(100, 900), n = int(2, 9);
      return { about: ["mips", "all"], ask: [`Lệnh MIPS beq nằm ở địa chỉ ${pc}, số ghi trong lệnh là ${n}. Điều kiện đúng thì chạy tiếp ở địa chỉ nào?`, `A MIPS beq sits at address ${pc} and holds the number ${n}. If the condition is true, which address runs next?`], why: [`MIPS đếm từ lệnh kế tiếp, mỗi lệnh 4 byte: ${pc} + 4 + 4 × ${n} = ${pc + 4 + 4 * n}. LEGv8 thì đếm từ chính lệnh nhảy.`, `MIPS counts from the next instruction, 4 bytes each: ${pc} + 4 + 4 × ${n} = ${pc + 4 + 4 * n}. LEGv8 counts from the branch itself.`], ...choice(pc + 4 + 4 * n, [pc + 4 * n, pc + 4 + n, pc + n]) };
    },
    bits() {
      const n = until(() => { const n = int(20, 250), c = ones(bin(n)).length; return c > 2 && c < 6 && n; }), on = ones(bin(n)), parts = on.map(i => 128 >> i);
      return { about: ["binary", "all"], need: on.length, ask: [`Bật những bit cần thiết để được số ${n}`, `Turn on the bits you need to make ${n}`], why: [`${n} = ${parts.join(" + ")}. Mỗi lần lấy số lớn nhất còn vừa, trừ đi rồi làm tiếp với phần còn lại.`, `${n} = ${parts.join(" + ")}. Each time, take the largest value that fits, subtract it and carry on with the rest.`],
        want: within(on.map(i => "b" + i)), draw: done => [...range(8).map(i => label("w" + i, at(i, 8), -46, 128 >> i, "", 18)), ...tiles(range(8).map(i => +done.includes("b" + i)), 0, BIT), label("sum", 0, 62, "= " + done.reduce((s, k) => s + (128 >> k[1]), 0), "sum", 28)] };
    },
    negate() {
      const p = int(1, 3), n = (2 * int(1, (127 >> p + 1)) + 1) << p, s = bin(n);
      return { about: ["twos", "all"], need: 7 - p, ask: [`Đây là ${n} trong 8 bit bù hai. Bấm những bit phải đảo để nó thành −${n}.`, `This is ${n} in 8-bit two's complement. Tap the bits that must flip to make it −${n}.`], why: ["Đi từ phải sang trái: giữ nguyên tới hết số 1 đầu tiên, rồi đảo mọi bit còn lại. Kết quả giống hệt cách đảo hết rồi cộng 1.", "Go from right to left: keep everything up to and including the first 1, then flip the rest. This matches inverting all the bits and adding 1."],
        want: within(range(7 - p).map(i => "b" + i)), draw: done => tiles([...s].map((b, i) => done.includes("b" + i) ? 1 - b : b), 0, BIT) };
    },
    stretch() {
      const x = bin(int(1, 15), 4), v = parseInt(x, 2) - (x[0] === "1" ? 16 : 0), right = x[0].repeat(4) + x;
      return { about: ["signx", "all"], ask: [`${x} là số bù hai 4 bit. Viết nó bằng 8 bit thì được dãy nào?`, `${x} is a 4-bit two's complement number. Which 8-bit pattern has the same value?`], why: [`Chép bit dấu ${x[0]} vào bốn ô mới bên trái: ${right}. Cả hai đều là ${neg(v)}.`, `Copy the sign bit ${x[0]} into the four new places on the left: ${right}. Both are ${neg(v)}.`],
        ...choice(right, [(1 - x[0] + "").repeat(4) + x, x + "0000", x[0] + "0000" + x.slice(1), x + x], { y: 0, cols: 2, w: 190, mono: true, size: 24 }) };
    },
    slide8() {
      const n = int(1, 2), x = until(() => { const x = int(129, 254); return new Set([x >> n, x - 256 >> n & 255, x << n & 255, (x << n | x >> 8 - n) & 255]).size === 4 && x; }), all = { shiftL: x << n & 255, shiftR: x >> n, sar: x - 256 >> n & 255 }, kind = one(Object.keys(all));
      const name = { shiftL: ["dịch trái", "left"], shiftR: ["dịch phải luận lý", "logical right"], sar: ["dịch phải số học", "arithmetic right"] }[kind], how = { shiftL: ["các ô trống bên phải điền số 0", "the empty places on the right are filled with 0"], shiftR: ["các ô trống bên trái luôn điền số 0", "the empty places on the left are always filled with 0"], sar: ["các ô trống bên trái chép lại bit dấu, để số âm vẫn là số âm", "the empty places on the left copy the sign bit, so a negative number stays negative"] }[kind];
      return { about: [kind, "all"], ask: [`${bin(x)}, ${name[0]} ${n} bit thì ra gì?`, `Apply ${n === 1 ? "a 1-bit" : "a 2-bit"} ${name[1]} shift to ${bin(x)}. What comes out?`], why: [`Mọi bit dời ${n} chỗ, ${how[0]}: ${bin(all[kind])}.`, `Every bit moves ${n === 1 ? "one place" : "two places"}, and ${how[1]}: ${bin(all[kind])}.`],
        ...choice(bin(all[kind]), [...Object.values(all), (x << n | x >> 8 - n) & 255].map(v => bin(v)), { y: 0, cols: 2, w: 190, mono: true, size: 24 }) };
    },
    letter() {
      const low = one([0, 32]), i = int(2, 22), c = String.fromCharCode(65 + low + i), a = low ? "a" : "A", v = 65 + low;
      return { about: ["ascii", "all"], ask: [`Trong bảng ASCII, chữ ${a} là số ${v}. Vậy chữ ${c} là số mấy?`, `In ASCII, the letter ${a} is number ${v}. Which number is ${c}?`], why: [`Các chữ cái đứng liền nhau. ${c} cách ${a} đúng ${i} chữ, nên là ${v} + ${i} = ${v + i}.`, `Letters sit next to each other. ${c} is ${i} after ${a}, so it is ${v} + ${i} = ${v + i}.`], ...choice(v + i, shuffle([v + i - 1, v + i + 1, v + i + (low ? -32 : 32)]), { y: 0 }) };
    },
    liarRow() {
      const [name, f] = one([["(A AND B) OR C", (a, b, c) => a & b | c], ["(A OR B) AND C", (a, b, c) => (a | b) & c], ["(A XOR B) AND C", (a, b, c) => (a ^ b) & c], ["(A NAND B) AND C", (a, b, c) => 1 - (a & b) & c], ["(A NOR B) OR C", (a, b, c) => 1 - (a | b) | c]]), bad = int(0, 7), abc = i => [i >> 2, i >> 1 & 1, i & 1];
      return { about: ["truth", "all"], need: 1, ask: [`Bảng chân trị của ${name} có đúng một dòng sai. Bấm dòng đó.`, `This truth table for ${name} has exactly one wrong row. Tap it.`], why: [`Với A = ${abc(bad)[0]}, B = ${abc(bad)[1]}, C = ${abc(bad)[2]} thì kết quả phải là ${f(...abc(bad))}.`, `With A = ${abc(bad)[0]}, B = ${abc(bad)[1]}, C = ${abc(bad)[2]}, the output must be ${f(...abc(bad))}.`], want: k => k === "r" + bad,
        draw: () => [...[-1, 1].map(s => label("h" + s, s * 112, -44, "A B C → F", "mono", 23)), ...range(8).map(i => card("r" + i, i < 4 ? -112 : 112, i % 4 * 60, 204, 50, `${abc(i).join(" ")} → ${i === bad ? 1 - f(...abc(i)) : f(...abc(i))}`, "mono", "r" + i, 23))] };
    },
    group() {
      const GRAY = ["00", "01", "11", "10"], quads = [...range(4).map(r => range(4).map(c => [r, c])), ...range(4).map(c => range(4).map(r => [r, c])), ...range(16).map(i => [0, 1, 2, 3].map(j => [((i >> 2) + (j >> 1)) % 4, (i + (j & 1)) % 4]))].map(q => q.map(([r, c]) => r * 4 + c));
      const { quad, on } = until(() => { const quad = one(quads), on = new Set([...quad, ...shuffle(range(16).filter(i => !quad.includes(i))).slice(0, 3)]); return quads.filter(q => q.every(i => on.has(i))).length === 1 && { quad, on }; });
      const fixed = [0, 1, 2, 3].map(b => { const v = new Set(quad.map(i => (b < 2 ? GRAY[i >> 2] : GRAY[i & 3])[b % 2])); return v.size === 1 && "ABCD"[b] + " = " + [...v][0]; }).filter(Boolean);
      return { about: ["karnaugh", "all"], need: 4, ask: ["Chỉ có một nhóm 4 ô số 1 gộp được với nhau. Bấm cả 4 ô đó.", "Only one group of four 1s can be combined. Tap all four cells."], why: [`Nhóm này có chung ${fixed.join(", ")}, hai biến còn lại bỏ được. Nhớ rằng mép trái liền với mép phải, mép trên liền với mép dưới.`, `The group shares ${fixed.join(", ")}, so the other two variables drop out. The left edge touches the right edge, and the top touches the bottom.`],
        want: within(quad.map(i => "b" + i)), draw: () => [label("ax", -178, -48, "AB \\ CD", "", 16), ...GRAY.flatMap((g, i) => [label("t" + i, at(i, 4, 66), -48, g, "", 19), label("l" + i, -160, i * 60, g, "", 19)]), ...range(16).map(i => card("b" + i, at(i & 3, 4, 66), (i >> 2) * 60, 58, 52, +on.has(i), "", "b" + i))] };
    },
    carry() {
      const { a, b, c } = until(() => { const a = int(20, 62), b = int(20, 62), c = range(6).filter(i => (a % 2 ** (i + 1)) + (b % 2 ** (i + 1)) >= 2 ** (i + 1)).map(i => 5 - i); return c.length > 1 && c.length < 6 && { a, b, c }; }), row = (n, y, id) => [...bin(n, 7)].map((d, i) => label(id + i, at(i, 7), y, i ? d : " ", "say mono", 27));
      return { about: ["adder", "all"], need: c.length, ask: ["Cộng hai số nhị phân này. Bấm những ô có nhớ 1.", "Add these two binary numbers. Tap the places that receive a carry."], why: [`Cộng từ phải sang trái, cột nào được 2 trở lên thì nhớ 1 sang cột bên trái. Kết quả là ${bin(a + b, 7)}, tức ${a} + ${b} = ${a + b}.`, `Add from right to left. A column that reaches 2 or more carries 1 to its left. The result is ${bin(a + b, 7)}, which is ${a} + ${b} = ${a + b}.`], want: within(c.map(i => "b" + i)),
        draw: done => [...tiles(range(7).map(i => done.includes("b" + i) ? 1 : ""), 0, { ...BIT, live: i => i < 6, paint: (_, i) => i === 6 ? "gone" : "hole" }), ...row(a, 58, "x"), ...row(b, 100, "y"), label("plus", at(-1, 7), 100, "+", "say", 27), { id: "bar", x: 0, y: 128, w: 380, h: 2, c: "edge", s: '<path d="M-190 0H190"/>' }] };
    },
    pickOut() {
      const mux = one([true, false]), v = int(0, 7), s = bin(v, 3), side = mux ? -1 : 1, x = side * 178;
      return { about: mux ? ["datapath", "mux"] : ["decoder", "all"], need: 1, ask: mux ? [`Bộ chọn này đang nhận S = ${s}. Ngõ vào nào được nối ra ngoài?`, `This multiplexer has S = ${s}. Which input is connected to the output?`] : [`Bộ giải mã nhận A = ${s}. Ngõ ra nào bật lên 1?`, `The decoder receives A = ${s}. Which output turns to 1?`],
        why: [`${s} đổi ra thập phân là ${v}, nên ${mux ? "ngõ vào số" : "chỉ ngõ ra số"} ${v} được chọn.`, `${s} is ${v} in decimal, so ${mux ? "input" : "only output"} ${v} is selected.`], want: k => k === "d" + v,
        draw: (_, lang) => [...range(8).map(i => rope("w" + i, mux ? -146 : 60, i * 42 - 147, mux ? -60 : 146, i * 42 - 147)), card("box", 0, 0, 120, 346, mux ? "MUX" : ["Giải mã", "Decoder"][lang], "set", undefined, 24), ...range(8).map(i => card("d" + i, x, i * 42 - 147, 64, 36, (mux ? "I" : "D") + i, "", "d" + i, 19)), label("s", 0, 200, `${mux ? "S" : "A"} = ${[...s].join(" ")}`, "say", 24), ...(mux ? [rope("out", 60, 0, 146, 0), label("f", 172, 0, "F", "say", 24)] : [])] };
    },
    latch() {
      const { d, flips } = until(() => { const d = range(7).map(() => int(0, 1)), flips = d.flatMap((v, i) => v !== (d[i - 1] ?? 0) ? [i] : []); return flips.length > 1 && flips.length < 6 && { d, flips }; });
      return { about: ["flipflop", "all"], need: flips.length, ask: ["Flip-flop D đang giữ Q = 0. Bấm những nhịp xung mà Q đổi giá trị.", "A D flip-flop starts with Q = 0. Tap the clock ticks where Q changes."], why: ["Tới mỗi nhịp, Q chép lấy giá trị của D rồi giữ tới nhịp sau. Q chỉ đổi khi D khác với giá trị đang giữ.", "On each tick Q copies D and holds it until the next tick. Q only changes when D differs from the value being held."], want: within(flips.map(i => "b" + i)),
        draw: (done, lang) => [label("d", at(-1, 7, 58), 0, "D", "", 21), label("q", at(-1, 7, 58), 66, "Q", "", 21), ...d.map((v, i) => label("v" + i, at(i, 7, 58), 0, v, "say", 26)), ...tiles(d.map((v, i) => done.includes("b" + i) ? v : "↑"), 66, { w: 50 }), ...range(7).map(i => label("n" + i, at(i, 7, 58), 112, ["nhịp ", "tick "][lang] + (i + 1), "", 15))] };
    },
    reach8() {
      const put = one([true, false]), base = int(0, 2), step = int(1, 3), hit = base + step, addr = i => 1000 + 8 * i, v = some(6, 10, 99);
      return { about: [put ? "stur" : "ldur", "all"], need: 1, ask: [`X2 = ${addr(base)}. Lệnh ${put ? "STUR" : "LDUR"} X1, [X2, #${step * 8}] ${put ? "ghi vào" : "đọc"} ô nhớ nào?`, `X2 = ${addr(base)}. Which memory cell does ${put ? "STUR" : "LDUR"} X1, [X2, #${step * 8}] ${put ? "write" : "read"}?`], why: [`Địa chỉ là ${addr(base)} + ${step * 8} = ${addr(hit)}. Số sau dấu # tính bằng byte, mà mỗi ô 64 bit dài 8 byte.`, `The address is ${addr(base)} + ${step * 8} = ${addr(hit)}. The number after # counts bytes, and each 64-bit cell is 8 bytes long.`],
        want: k => k === "b" + hit, draw: () => [...tiles(v, 0, { w: 74, h: 58, gap: 8 }), ...range(6).map(i => label("a" + i, at(i, 6, 82), 50, addr(i), "", 19))] };
    },
    outcome() {
      const p = program(4), v = p[3].v;
      return { about: [one(["rtype", "itype"]), "all"], ask: ["Chạy xong bốn lệnh này thì X3 bằng mấy?", "What is X3 after these four instructions run?"], why: ["Đi từng dòng: " + p.map(l => `X${l.d} = ${l.v}`).join(", rồi ") + ". XZR luôn bằng 0.", "Line by line: " + p.map(l => `X${l.d} = ${l.v}`).join(", then ") + ". XZR is always 0."], ...choice(v, [p[3].slip, p[2].v, p[1].v, v + 1, v + 2], { y: 160, pic: () => code(p.map(l => l.text), 0) }) };
    },
    slice() {
      const [name, from, to] = one([["AL", 7, 7], ["AH", 6, 6], ["AX", 6, 7], ["EAX", 4, 7]]), n = to - from + 1;
      const b = range(8).map(hexByte);
      return { about: ["x86", name.toLowerCase()], need: n, ask: [`Mỗi ô là một byte của RAX. Bấm phần thuộc về ${name}.`, `Each box is one byte of RAX. Tap the part that belongs to ${name}.`], why: ["EAX là 4 byte bên phải của RAX, AX là 2 byte bên phải của EAX. Trong AX, AH là byte bên trái, AL là byte bên phải.", "EAX is the right-hand 4 bytes of RAX, and AX is the right-hand 2 bytes of EAX. Inside AX, AH is the left byte and AL is the right byte."], want: within(range(n).map(i => "b" + (from + i))), draw: () => tiles(b, 0, { w: 56, h: 60, gap: 6 }) };
    },
    build() {
      const steps = [["Mã nguồn bai1.c", "Source file app.c"], ["Trình biên dịch", "Compiler"], ["Hợp ngữ bai1.s", "Assembly file app.s"], ["Trình hợp dịch", "Assembler"], ["Mã máy bai1.o", "Object file app.o"], ["Trình liên kết", "Linker"], ["File chạy bai1.exe", "Executable app.exe"], ["Trình nạp", "Loader"]];
      return { about: ["chain", one(["comp", "assem", "link", "load"])], ask: ["Từ mã nguồn tới lúc chạy: bấm theo đúng thứ tự", "From source code to a running program: tap in order"], why: ["Biên dịch ra hợp ngữ, hợp dịch ra mã máy, liên kết với thư viện thành file chạy, rồi trình nạp chép file đó vào bộ nhớ.", "The compiler makes assembly, the assembler makes machine code, the linker joins it with libraries, and the loader copies the result into memory."], ...order(steps, { cols: 2, w: 234 }) };
    },
    back() {
      const from = 1000 + 4 * int(0, 9), i = int(1, 2), name = one(["TINH", "IN_RA", "SAP_XEP"]), en = { TINH: "SUM", IN_RA: "PRINT", SAP_XEP: "SORT" }[name], call = from + 4 * i, lines = n => ["ADDI X0, XZR, #5", "SUBI X1, X1, #1", "ADD X2, X0, X1", "STUR X2, [X3, #0]"].map((t, j) => `${from + 4 * j}: ${j === i ? "BL " + n : t}`);
      return { about: ["ra", "all"], ask: [`Lệnh BL vừa nhảy tới hàm ${name}. Thanh ghi LR đang giữ số nào?`, `BL has just jumped to ${en}. What does the LR register hold?`], why: [`BL cất địa chỉ của lệnh ngay sau nó, ${call} + 4 = ${call + 4}. Hàm chạy xong thì quay về đó làm tiếp.`, `BL saves the address of the instruction right after it, ${call} + 4 = ${call + 4}. When the function ends, execution continues there.`], ...choice(call + 4, [call, call - 4, call + 8], { y: 160, pic: (_, lang) => code(lines([name, en][lang]), 0) }) };
    },
    dip() {
      const top = 1000 * int(2, 9), n = int(2, 4), out = int(0, 1), v = top - 8 * (n - out);
      return { about: ["sp", "all"], ask: [`SP = ${top}. Cất ${n} thanh ghi 64 bit vào ngăn xếp${out ? ", rồi lấy ra 1 cái" : ""}. SP bằng mấy?`, `SP = ${top}. Push ${n} 64-bit registers${out ? ", then pop one" : ""}. What is SP now?`], why: [`Mỗi thanh ghi 64 bit chiếm 8 byte, ngăn xếp mọc xuống: ${top} − ${n} × 8${out ? " + 8" : ""} = ${v}.`, `Each 64-bit register takes 8 bytes and the stack grows down: ${top} − ${n} × 8${out ? " + 8" : ""} = ${v}.`], ...choice(v, [2 * top - v, top - (n - out), out ? top - 8 * n : v - 8], { y: 0 }) };
    },
    five() {
      const s = [["Lấy lệnh từ bộ nhớ (IF)", "Fetch the instruction (IF)"], ["Giải mã, đọc thanh ghi (ID)", "Decode, read registers (ID)"], ["ALU tính toán (EX)", "ALU does the maths (EX)"], ["Đọc hoặc ghi bộ nhớ (MEM)", "Read or write memory (MEM)"], ["Ghi kết quả vào thanh ghi (WB)", "Write back to a register (WB)"]];
      return { about: ["steps", one(["fetch", "decode", "exec", "mem", "wb"])], ask: ["CPU chạy lệnh LDUR qua năm bước. Bấm theo đúng thứ tự.", "The CPU runs LDUR in five steps. Tap them in order."], why: ["Lấy lệnh về, hiểu nó, tính địa chỉ, đọc bộ nhớ ở địa chỉ đó, cuối cùng mới có dữ liệu để ghi vào thanh ghi.", "Fetch it, understand it, compute the address, read memory there, and only then is there data to write into the register."], ...order(s, { w: 380 }) };
    },
    cling() {
      const { l, hot } = until(() => {
        const l = []; for (let i = 0; i < 5; i++) { const d = one(range(9).map(x => x + 1).filter(x => x !== l[i - 1]?.d)), rest = range(9).map(x => x + 1).filter(x => x !== l[i - 1]?.d && x !== d), use = i && int(0, 1), src = [use ? l[i - 1].d : one(rest), one(rest)]; l.push({ d, src: shuffle(src), use }); }
        const hot = l.flatMap((x, i) => x.use ? ["b" + i] : []); return hot.length > 1 && hot.length < 4 && { l, hot };
      }), op = l.map(() => one(["ADD", "SUB", "AND", "ORR"]));
      return { about: [one(["pipeline", "hzData", "forward"]), "all"], need: hot.length, ask: ["Bấm những lệnh phải dùng kết quả của lệnh ngay trước nó", "Tap the instructions that need the result of the one just before"], why: ["Thanh ghi đứng đầu là nơi ghi kết quả, hai cái sau là nơi đọc. Lệnh sau đọc đúng thanh ghi lệnh trước vừa ghi thì pipeline phải chuyển tiếp hoặc chờ.", "The first register is written, the other two are read. If an instruction reads what the previous one has just written, the pipeline must forward the value or wait."],
        want: within(hot), draw: () => l.map((x, i) => card("b" + i, 0, i * 60, 300, 50, `${op[i]} X${x.d}, X${x.src[0]}, X${x.src[1]}`, "mono", "b" + i, 23)) };
    },
    tower() { return { about: ["pyramid", "all"], ask: ["Bấm từ nhanh nhất tới chậm nhất", "Tap from fastest to slowest"], why: ["Càng gần CPU càng nhanh, nhưng càng đắt và càng nhỏ. Thanh ghi nằm ngay trong CPU, ổ đĩa quay phải chờ đầu đọc di chuyển.", "Closer to the CPU means faster, but also smaller and more expensive. Registers sit inside the CPU, while a hard disk waits for its head to move."], ...order([["Thanh ghi", "Registers"], "Cache L1", "Cache L2", "RAM", ["Ổ SSD", "SSD"], ["Ổ đĩa quay", "Hard disk"]], { cols: 2, w: 200 }) }; },
    cutUp() {
      const o = int(1, 3), i = int(2, 3), n = 9, part = one(["tag", "index", "offset"]), [from, to] = { tag: [0, n - i - o], index: [n - i - o, n - o], offset: [n - o, n] }[part], s = bin(int(0, 511), n), bytes = 2 ** o;
      return { about: ["address", part], need: to - from, ask: [`Cache ánh xạ trực tiếp có ${2 ** i} dòng, mỗi khối ${bytes} byte. Trong địa chỉ này, bấm các bit ${part}.`, `A direct-mapped cache has ${2 ** i} lines of ${bytes} bytes each. Tap the ${part} bits of this address.`], why: [`Khối ${bytes} byte cần ${o} bit offset, ${2 ** i} dòng cần ${i} bit index, còn lại ${n - i - o} bit là tag. Thứ tự từ trái sang phải: tag, index, offset.`, `${bytes}-byte blocks need ${o} offset ${o === 1 ? "bit" : "bits"}, ${2 ** i} lines need ${i} index bits, and the remaining ${n - i - o} are the tag. From left to right: tag, index, offset.`],
        want: within(range(to - from).map(j => "b" + (from + j))), draw: () => tiles([...s], 0, BIT) };
    },
    seat() {
      const ways = one([1, 2, 2, 4]), sets = 8 / ways, b = int(9, 63), set = b % sets, x = i => at(i, 8, 58) + (Math.floor(i / ways) - (sets - 1) / 2) * 12;
      return { about: [ways === 1 ? "direct" : "setAssoc", "all"], need: ways, ask: ways === 1 ? [`Cache ánh xạ trực tiếp có 8 dòng. Khối ${b} phải nằm ở dòng nào?`, `A direct-mapped cache has 8 lines. Which line must block ${b} use?`] : [`Cache 8 dòng, cứ ${ways} dòng là một tập. Bấm mọi chỗ khối ${b} được phép nằm.`, `This cache has 8 lines, ${ways} per set. Tap every place block ${b} may use.`],
        why: [`${b} chia ${sets} dư ${set}, nên khối ${b} thuộc ${ways === 1 ? "dòng" : "tập"} ${set}${ways === 1 ? "." : " và được nằm ở dòng nào trong tập cũng được."}`, `${b} divided by ${sets} leaves ${set}, so block ${b} belongs to ${ways === 1 ? "line" : "set"} ${set}${ways === 1 ? "." : " and may use any line in it."}`], want: within(range(ways).map(j => "b" + (set * ways + j))),
        draw: (_, lang) => [...range(8).map(i => card("b" + i, x(i), 0, 52, 62, "", "", "b" + i)), ...range(sets).map(s => label("s" + s, (x(s * ways) + x(s * ways + ways - 1)) / 2, 54, ways === 1 ? s : ["tập ", "set "][lang] + s, "", 18))] };
    },
    evict() {
      const kind = one(["fifo", "lru", "lfu"]), first = some(4, 1, 9), seq = until(() => { const s = [...first, ...range(4).map(() => one(first))], n = first.map(b => s.filter(x => x === b).length), low = Math.min(...n), last = first.map(b => s.lastIndexOf(b)); return n.filter(x => x === low).length === 1 && last.indexOf(Math.min(...last)) && s.every((b, i) => b !== s[i - 1]) && n.indexOf(low) && s; });
      const uses = first.map(b => seq.filter(x => x === b).length), last = first.map(b => seq.lastIndexOf(b)), out = first[{ fifo: 0, lru: last.indexOf(Math.min(...last)), lfu: uses.indexOf(Math.min(...uses)) }[kind]], next = until(() => { const v = int(1, 9); return !first.includes(v) && v; });
      const why = { fifo: [`FIFO bỏ khối vào trước nhất, dù nó vừa được dùng lại hay chưa. Khối ${out} vào đầu tiên.`, `FIFO removes the block that arrived first, even if it was used again. Block ${out} came first.`], lru: [`LRU bỏ khối lâu nhất chưa được dùng tới. Lần cuối dùng khối ${out} là xa nhất.`, `LRU removes the block that has gone unused the longest. The last use of block ${out} is the furthest back.`], lfu: [`LFU bỏ khối ít được dùng nhất. Khối ${out} mới dùng ${Math.min(...uses)} lần.`, `LFU removes the block used the fewest times. Block ${out} was used ${Math.min(...uses) === 1 ? "once" : Math.min(...uses) + " times"}.`] }[kind];
      return { about: [kind, "all"], need: 1, ask: [`Cache đã đầy và cần chỗ cho khối ${next}. Theo ${kind.toUpperCase()} thì bỏ khối nào?`, `The cache is full and needs room for block ${next}. Which block does ${kind.toUpperCase()} remove?`], why, want: k => k === "c" + out,
        draw: (_, lang) => [label("t1", 0, -58, ["Các khối đã gọi, từ trái sang phải", "Blocks requested, left to right"][lang], "", 18), ...tiles(seq, -12, { name: "q", w: 44, h: 44, live: () => false, paint: () => "set", size: 21 }), label("t2", 0, 52, ["Đang nằm trong cache", "In the cache now"][lang], "", 18), ...first.map((b, i) => card("c" + b, at(i, 4, 82), 108, 74, 66, b, "", "c" + b, 27))] };
    },
    ring() { return { about: ["irq", "all"], ask: ["Bạn gõ một phím khi CPU đang bận. Bấm theo đúng thứ tự xảy ra.", "You press a key while the CPU is busy. Tap the events in order."], why: ["CPU chỉ nhận ngắt giữa hai lệnh, và phải cất chỗ đang làm dở trước thì sau đó mới biết đường quay lại.", "The CPU takes interrupts between two instructions, and it must save its place first so that it can find its way back."], ...order([["Bàn phím gửi tín hiệu ngắt", "The keyboard raises an interrupt"], ["CPU làm nốt lệnh đang chạy", "The CPU finishes its instruction"], ["Cất địa chỉ đang làm dở", "It saves where it was"], ["Chạy hàm xử lý ngắt", "It runs the interrupt handler"], ["Quay lại việc cũ", "It returns to the old work"]], { w: 380 }) }; },
    moore() {
      const y = 2000 + int(0, 8), n = int(2, 4), v = 10 * int(2, 9), r = v * 2 ** n;
      return { about: ["moore", "all"], ask: [`Năm ${y}, một con chip có ${v} triệu transistor. Theo định luật Moore, năm ${y + 2 * n} sẽ có khoảng bao nhiêu triệu?`, `A chip had ${v} million transistors in ${y}. By Moore's law, about how many million in ${y + 2 * n}?`], why: [`${2 * n} năm là ${n} lần gấp đôi: ${[...range(n + 1).map(i => v * 2 ** i)].join(", ")}.`, `${2 * n} years is ${n} doublings: ${range(n + 1).map(i => v * 2 ** i).join(", ")}.`], ...choice(r, [v * n, r * 2, v * 2 * n, v * 3], { y: 0 }) };
    },
    cycles() {
      const [a, b, c] = until(() => { const a = int(2, 6), b = int(1, 4), c = int(3, 6); return (a + b * c) % (a + b) === 0 && [a, b, c]; }), all = a + b * c, cpi = all / (a + b);
      return { about: ["cpi", "all"], ask: [`Chương trình chạy ${a} lệnh ADD, mỗi lệnh 1 chu kỳ, và ${b} lệnh LDUR, mỗi lệnh ${c} chu kỳ. CPI là mấy?`, `A program runs ${a} ADD at 1 cycle each and ${b} LDUR at ${c} cycles each. What is its CPI?`], why: [`Tổng chu kỳ: ${a} × 1 + ${b} × ${c} = ${all}. Chia cho ${a + b} lệnh được ${cpi}.`, `Total cycles: ${a} × 1 + ${b} × ${c} = ${all}. Divided by ${a + b} instructions, that is ${cpi}.`], ...choice(cpi, [all, cpi + 1, c, cpi + 2, 1], { y: 0 }) };
    },
    faster() {
      const [p, k] = until(() => { const p = 10 * int(4, 9), k = one([2, 3, 4, 5, 10]); return p % k === 0 && [p, k]; }), t = 100 - p + p / k;
      return { about: ["amdahl", "all"], ask: [`Chương trình chạy 100 giây, trong đó ${p} giây là phép nhân. Phép nhân nhanh gấp ${k} thì cả chương trình còn mấy giây?`, `A program takes 100 seconds, ${p} of them multiplying. If multiplication gets ${k} times faster, how many seconds does it take?`], why: [`Phần nhân còn ${p} / ${k} = ${p / k} giây. Phần khác vẫn ${100 - p} giây. Tổng là ${t} giây.`, `Multiplying drops to ${p} / ${k} = ${p / k} seconds. The rest still takes ${100 - p}. The total is ${t} seconds.`], ...choice(t, [p / k, 100 / k, 100 - p, t + 5, t - 5].filter(x => x % 1 === 0), { y: 0 }) };
    },
    average() {
      const [h, m, p] = until(() => { const h = int(1, 4), m = one([2, 4, 5, 10, 20]), p = one([50, 100, 150, 200]); return m * p % 100 === 0 && [h, m, p]; }), t = h + m * p / 100;
      return { about: ["amat", "all"], ask: [`Cache trúng mất ${h} chu kỳ. ${m}% số lần bị trượt, mỗi lần trượt mất thêm ${p} chu kỳ. Trung bình một lần truy cập mất mấy chu kỳ?`, `A cache hit takes ${h} ${h > 1 ? "cycles" : "cycle"}. ${m}% of accesses miss, and each miss costs ${p} more cycles. What is the average access time?`], why: [`Lần nào cũng mất ${h}, cộng thêm phần trượt ${m}% × ${p} = ${t - h}. Tổng là ${t} chu kỳ.`, `Every access pays ${h}, plus the miss share ${m}% × ${p} = ${t - h}. The total is ${t} cycles.`], ...choice(t, [t - h, h + p, t + h, t + 1], { y: 0 }) };
    },
    physical() {
      const frame = shuffle([4, 5, 6, 7, 8, 9]).slice(0, 4), page = int(0, 3), off = range(3).map(() => one([..."ABCDEF"])).join(""), other = one(range(4).filter(i => i !== page));
      return { about: ["ptable", "all"], ask: [`Mỗi trang 4 KB, nên 3 chữ số hex cuối là offset. Địa chỉ ảo 0x${page}${off} nằm ở địa chỉ vật lý nào?`, `Pages are 4 KB, so the last 3 hex digits are the offset. Where is virtual address 0x${page}${off} in physical memory?`], why: [`Trang ${page} nằm ở khung ${frame[page]}. Thay ${page} bằng ${frame[page]}, giữ nguyên offset ${off}: 0x${frame[page]}${off}.`, `Page ${page} sits in frame ${frame[page]}. Replace ${page} with ${frame[page]} and keep the offset ${off}: 0x${frame[page]}${off}.`],
        ...choice(`0x${frame[page]}${off}`, [`0x${page}${off}`, `0x${frame[other]}${off}`, `0x${off}${frame[page]}`], { cols: 2, w: 170, mono: true, pic: (done, lang) => [label("tp", -186, -74, ["trang", "page"][lang], "", 18), label("tf", -186, -10, ["khung", "frame"][lang], "", 18), ...range(4).map(i => label("p" + i + "n", (i - 1) * 92, -74, i, "", 22)), ...frame.map((f, i) => card("f" + i, (i - 1) * 92, -10, 78, 58, f))] }) };
    },
    lamps() {
      const a = int(1, 20), b = Math.random() < .3 ? a : int(1, 20), on = [a < b, a === b, a >= b, false], names = [..."NZCV"], lit = names.filter((_, i) => on[i]);
      return { about: ["flags", "all"], need: lit.length, ask: [`X1 = ${a}, X2 = ${b}. Sau lệnh SUBS X0, X1, X2 thì những cờ nào bằng 1?`, `X1 = ${a}, X2 = ${b}. Which flags are 1 after SUBS X0, X1, X2?`], why: [`${a} − ${b} = ${neg(a - b)}. N bật khi kết quả âm, Z bật khi bằng 0, C bật khi trừ mà không phải mượn, V bật khi tràn số có dấu. Ở đây: ${lit.join(", ")}.`, `${a} − ${b} = ${neg(a - b)}. N means negative, Z means zero, C means no borrow was needed, V means signed overflow. Here: ${lit.join(", ")}.`], want: within(on.flatMap((x, i) => x ? ["b" + i] : [])), draw: () => tiles(names, 0, { w: 84, h: 74, gap: 14, size: 30 }) };
    },
    translate() {
      return { about: [one(["tlb", "vmem"]), "all"], ask: ["Chương trình đọc một ô nhớ, TLB chưa có trang đó. Bấm theo đúng thứ tự.", "A program reads memory and the page is not in the TLB. Tap the steps in order."], why: ["Hỏi TLB trước vì nhanh. Không có mới phải đọc bảng trang trong RAM, rồi nhớ vào TLB để lần sau khỏi đọc lại.", "The TLB is asked first because it is fast. Only on a miss is the page table in RAM read, and the answer is kept in the TLB for next time."], ...order([["CPU đưa ra địa chỉ ảo", "The CPU gives a virtual address"], ["Tìm trong TLB, không thấy", "The TLB has no entry"], ["Đọc bảng trang trong RAM", "Read the page table in RAM"], ["Cất số khung vào TLB", "Store the frame number in the TLB"], ["Đọc RAM bằng địa chỉ vật lý", "Read RAM at the physical address"]], { w: 370 }) };
    },
  };

  const FLICK = {
    guess2() {
      const { runs, sides, states } = until(() => { const runs = range(6).map(() => Math.random() < .55), states = [3], sides = runs.map(t => { const s = states.at(-1), ok = s > 1 === t; states.push(t ? Math.min(3, s + 1) : Math.max(0, s - 1)); return ok ? "L" : "R"; }), n = sides.filter(x => x === "L").length; return n > 1 && n < 5 && { runs, sides, states }; }), path = states.map(s => bin(s, 2)).join(", ");
      return { about: ["predict", "all"], ask: ["Bộ đoán nhánh 2 bit đang ở 11. Mỗi thẻ là chuyện xảy ra thật. Lần đó máy đoán đúng hay sai?", "A 2-bit predictor starts at 11. Each card is what really happened. Was the guess right or wrong?"], why: [`Ở 11 và 10 thì đoán nhảy, ở 01 và 00 thì đoán không. Nhảy thật thì cộng 1, không thì trừ 1. Các trạng thái lần lượt: ${path}.`, `States 11 and 10 guess taken, 01 and 00 guess not taken. A taken branch adds 1, otherwise subtract 1. The states in turn: ${path}.`], ...flick(runs.map((t, i) => [t ? ["Nhảy", "Taken"] : ["Không nhảy", "Not taken"], sides[i]]), [["Đoán đúng", "Đoán sai"], ["Right guess", "Wrong guess"]], true) };
    },
    writes() {
      const a = [["RAM lúc nào cũng đúng", "RAM is always up to date"], ["Lần ghi nào cũng tới RAM", "Every write goes to RAM"], ["Bỏ khối cũ, khỏi chép lại", "Eviction needs no copy back"], ["Không cần bit dirty", "Needs no dirty bit"]], b = [["Có bit dirty", "Keeps a dirty bit"], ["RAM có lúc còn số cũ", "RAM may hold an old value"], ["Ghi nhiều lần, tới RAM một lần", "Many writes, one trip to RAM"], ["Chép về RAM khi bị thay chỗ", "Copied to RAM on eviction"]], l = mixTwo(a, b, 5);
      return { about: [one(["wthrough", "wback"]), "all"], ask: ["Ghi thẳng hay ghi sau?", "Write-through or write-back?"], why: [`Ghi thẳng: ${only(l, "L", 0)}. Ghi sau chỉ sửa trong cache, đánh dấu bit dirty, tới lúc khối bị thay mới chép về RAM.`, `Write-through: ${only(l, "L", 1)}. Write-back only changes the cache, sets the dirty bit, and copies to RAM when the block is evicted.`], ...flick(l, [["Ghi thẳng", "Ghi sau"], ["Write-through", "Write-back"]], true) };
    },
    spill() {
      const pool = shuffle(range(256)).map(i => [(i >> 4) - 8, (i & 15) - 8]).filter(([a, b]) => a && b), show = ([a, b]) => { const t = `${neg(a)} + ${b < 0 ? `(${neg(b)})` : b}`; return [t, t]; }, out = ([a, b]) => a + b > 7 || a + b < -8, l = mixTwo(pool.filter(p => !out(p)).map(show), pool.filter(out).map(show), 6);
      return { about: ["overflow", "all"], ask: ["4 bit bù hai chứa được từ −8 tới 7. Phép cộng nào bị tràn?", "Four bits in two's complement hold −8 to 7. Which sums overflow?"], why: ["Cộng ra ngoài khoảng −8 tới 7 là tràn. Dấu hiệu dễ thấy: hai số cùng dấu mà kết quả lại đổi dấu.", "Any sum outside −8 to 7 overflows. The giveaway: two numbers with the same sign give a result with the other sign."], ...flick(l, [["Vừa", "Tràn"], ["Fits", "Overflows"]], true) };
    },
    gate() {
      const all = shuffle([...Object.keys(GATES).flatMap(g => range(4).map(i => [`${i >> 1} ${g} ${i & 1}`, GATES[g](i >> 1, i & 1)])), ["NOT 0", 1], ["NOT 1", 0]]), of = v => all.filter(x => x[1] === v).map(x => [x[0], x[0]]);
      return { about: ["gates", one(["nand", "nor", "xnor", "not"])], ask: ["Ngõ ra là 0 hay 1? Gạt sang bên đó.", "Is the output 0 or 1? Flick it to that side."], why: ["AND cần cả hai là 1. OR cần ít nhất một số 1. XOR cần hai bên khác nhau. Thêm chữ N ở đầu, như NAND, NOR, thì đảo lại; XNOR là đảo của XOR.", "AND needs both to be 1. OR needs at least one 1. XOR needs them to differ. An added N, as in NAND, NOR and XNOR, inverts the result."], ...flick(mixTwo(of(0), of(1), 7), [["Ra 0", "Ra 1"], ["Gives 0", "Gives 1"]], true) };
    },
    school() {
      const a = [["Mọi lệnh dài bằng nhau", "Instructions all have one length"], ["Chỉ lệnh nạp, lưu đụng bộ nhớ", "Only loads and stores touch memory"], ["Chip ARM trong điện thoại", "ARM chips in phones"], ["Lệnh ít và đơn giản", "Few, simple instructions"]], b = [["Lệnh dài ngắn khác nhau", "Instructions vary in length"], ["Cộng thẳng vào ô nhớ được", "Can add straight to memory"], ["Chip x86 của Intel và AMD", "x86 chips from Intel and AMD"], ["Một lệnh có thể làm nhiều việc", "One instruction, several jobs"]], l = mixTwo(a, b, 6);
      return { about: [one(["risc", "cisc"]), "all"], ask: ["RISC hay CISC?", "RISC or CISC?"], why: [`RISC: ${only(l, "L", 0)}. CISC là phần còn lại.`, `RISC: ${only(l, "L", 1)}. The rest is CISC.`], ...flick(l, [["RISC", "CISC"], ["RISC", "CISC"]], true) };
    },
    hits() {
      const { seq, hit, states } = until(() => { const pool = some(5, 0, 11), seq = range(8).map(() => one(pool)), c = [], states = [], hit = seq.map(b => { states.push([...range(4).map(i => c[i])]); const h = c[b % 4] === b; c[b % 4] = b; return h; }); states.push([...range(4).map(i => c[i])]); const n = hit.filter(Boolean).length; return n > 1 && n < 6 && seq.some((b, i) => !hit[i] && states[i][b % 4] !== undefined && seq.indexOf(b) < i) && { seq, hit, states }; }), f = flick(seq.map((b, i) => [b, hit[i] ? "R" : "L"]), [["Trượt", "Trúng"], ["Miss", "Hit"]]);
      return { about: [one(["hit", "miss"]), "all"], ask: ["CPU lần lượt gọi các khối. Khối b nằm ở dòng b chia 4 lấy dư. Trúng hay trượt cache?", "The CPU asks for blocks one by one. Block b lives in line b mod 4. Hit or miss?"], why: ["Nhìn đúng dòng của khối đó: thấy chính nó là trúng, còn trống hoặc đang chứa khối khác là trượt, và khối mới sẽ đè lên.", "Look at that block's line. Seeing the block itself is a hit. An empty line or another block is a miss, and the new block takes its place."], ...f,
        draw: (done, lang) => [...f.draw(done, lang), ...range(4).flatMap(i => [card("m" + i, at(i, 4, 82), 214, 74, 56, states[done.length][i] ?? "", "set"), label("k" + i + "n", at(i, 4, 82), 258, ["dòng ", "line "][lang] + i, "", 17)])] };
    },
  };

  const WATCH = {
    eyeRun() {
      const { p, bug } = until(() => { const p = program(6), bug = int(3, 5); return p[bug - 1].slip !== p[bug - 1].v && { p, bug }; }), X = [0, 0, 0, 0], pic = (on, odd) => [1, 2, 3].flatMap(i => [{ ...card("x" + i, at(i - 1, 3, 130), 0, 112, 78, X[i], i === on ? "key" : "", undefined, 32), ...(odd && i === on ? { odd } : {}) }, label("n" + i, at(i - 1, 3, 130), 60, "X" + i, "", 20)]);
      const frames = [{ say: READY, pic: pic() }, ...p.map((l, i) => { const [a, b] = l.text.split(", ").slice(1), get = t => t === "XZR" ? 0 : t[0] === "#" ? +t.slice(1) : X[t[1]], s = l.text.startsWith("SUB") ? -1 : 1, v = get(a) + s * get(b), bad = i + 1 === bug; X[l.d] = bad ? Math.abs(get(a) - s * get(b)) : v; return { say: [l.text, l.text], pic: pic(l.d, bad) }; })], l = p[bug - 1];
      return { about: ["xzr", "all"], ask: ["Máy đang chạy từng lệnh. Thấy thanh ghi nào nhận sai số thì bấm Dừng.", "The machine runs one instruction at a time. Press Stop when a register gets the wrong value."], why: [`Lệnh ${l.text} phải cho X${l.d} = ${l.v}. Máy đã nhầm cộng với trừ.`, `${l.text} should give X${l.d} = ${l.v}. The machine mixed up adding and subtracting.`], ...watch(frames, bug, 140, -90) };
    },
    eyePipe() {
      const S = ["IF", "ID", "EX", "MEM", "WB"], bug = int(3, 6), a = int(Math.max(0, bug - 5), Math.min(3, bug - 1) - 1), spot = (t, i) => t - 1 - i, seat = (t, i) => spot(t, t >= bug && i === a ? a + 1 : t >= bug && i === a + 1 ? a : i);
      const frames = range(9).map(t => ({ say: t ? [`Nhịp ${t}`, `Tick ${t}`] : READY, pic: [...S.flatMap((s, j) => [card("s" + j, at(j, 5, 104), 0, 94, 82, "", "hole still"), label("h" + j, at(j, 5, 104), 62, s, "", 20)]), ...(t ? range(4).filter(i => seat(t, i) >= 0 && seat(t, i) < 5).map(i => ({ ...disc("i" + i, at(seat(t, i), 5, 104), 0, i + 1, "key"), ...(t === bug && (i === a || i === a + 1) ? { odd: true } : {}) })) : [])] }));
      return { about: ["pipeline", "all"], ask: ["Bốn lệnh nối đuôi nhau đi qua pipeline. Thấy sai thứ tự thì bấm Dừng.", "Four instructions follow each other through the pipeline. Press Stop when the order breaks."], why: [`Mỗi nhịp, mọi lệnh cùng tiến đúng một bước, nên không lệnh nào vượt lệnh nào. Ở nhịp ${bug}, lệnh ${a + 1} và lệnh ${a + 2} đã đổi chỗ.`, `On each tick every instruction moves exactly one stage, so none can overtake another. At tick ${bug}, instructions ${a + 1} and ${a + 2} swapped places.`], ...watch(frames, bug, 140, -90) };
    },
    eyeLru() {
      const { frames, bug, good } = until(() => {
        const seq = until(() => { const s = range(8).map(() => int(1, 5)); return new Set(s.slice(0, 3)).size === 3 && s.every((b, i) => b !== s[i - 1]) && s; }), slots = [], used = {}, frames = [{ say: READY, pic: [] }]; let bug = 0, good; const target = int(1, 2); let n = 0;
        const pic = (i, odd) => [...range(3).map(j => card("s" + j, at(j, 3, 100), 0, 88, 80, "", "hole still")), ...slots.map((b, j) => ({ ...card("c" + b, at(j, 3, 100), 0, 76, 68, b, b === seq[i] ? "key" : "", undefined, 28), ...(odd && b === seq[i] ? { odd } : {}) })), ...seq.slice(0, i + 1).map((b, j) => label("h" + j, at(j, 8, 44), 74, b, j === i ? "sum" : "", 22))]; frames[0].pic = pic(-1);
        seq.forEach((b, i) => { let odd = false, say = [`Gọi khối ${b}: trúng`, `Block ${b}: hit`]; if (!slots.includes(b)) { if (slots.length < 3) { slots.push(b); say = [`Gọi khối ${b}: nạp vào`, `Block ${b}: loaded`]; } else { const rank = [...slots].sort((x, y) => used[x] - used[y]); n++; odd = n === target; if (odd) { bug = i + 1; good = rank[0]; } const out = rank[odd ? int(1, 2) : 0]; slots[slots.indexOf(out)] = b; say = [`Gọi khối ${b}: bỏ khối ${out}`, `Block ${b}: remove ${out}`]; } } used[b] = i; frames.push({ say, pic: pic(i, odd) }); }); return bug && { frames, bug, good };
      });
      return { about: ["lru", "all"], ask: ["Cache 3 chỗ, thay theo LRU. Thấy máy bỏ nhầm khối thì bấm Dừng.", "A 3-slot cache uses LRU. Press Stop when the machine removes the wrong block."], why: [`Lúc đó khối ${good} mới là khối lâu nhất chưa được gọi, nên phải bỏ nó. Hàng số dưới là thứ tự đã gọi.`, `Block ${good} had gone the longest without being requested, so it should have been removed. The row of numbers shows the order of requests.`], ...watch(frames, bug, 150, -90) };
    },
  };

  const WIRE = {
    whereFrom() {
      const n = () => int(1, 9), z = [`ADDI X${n()}, X2, #${n()}`, `ADD X${n()}, X2, X3`, `LDUR X${n()}, [X2, #${8 * n()}]`, `CBZ X${n()}, #${n()}`];
      return { about: ["modes", "all"], ask: ["Mỗi lệnh lấy số hoặc địa chỉ cuối cùng từ đâu? Kéo tên kiểu định địa chỉ vào.", "Where does each instruction get its last value or address? Drag the addressing mode in."], why: ["Dấu # là hằng số nằm ngay trong lệnh. Toàn thanh ghi thì lấy từ thanh ghi. Có ngoặc vuông là cộng thanh ghi với độ lệch rồi vào bộ nhớ. Lệnh nhảy thì tính từ PC.", "A # is a constant inside the instruction. All registers means a register operand. Square brackets add a register and an offset to reach memory. Branches count from the PC."], ...fill({ tall: true, zones: z, cards: [["Hằng số", "Immediate"], ["Thanh ghi", "Register"], ["Gốc + độ lệch", "Base + offset"], ["Theo PC", "PC-relative"]], goal: [0, 1, 2, 3], w: 190, h: 50, side: 240, cols: 2, size: 21 }) };
    },
    hexes() {
      const v = until(() => { const v = some(4, 1, 15); return v.slice(0, 3).some(x => x > 9) && v; }), hex = v.map(x => x.toString(16).toUpperCase());
      return { about: ["hexa", "all"], ask: ["Mỗi cụm 4 bit là một chữ số thập lục phân. Kéo số vào đúng chỗ.", "Every 4 bits make one hexadecimal digit. Drag the digits into place."], why: [v.slice(0, 3).map((x, i) => `${bin(x, 4)} = ${x}${x > 9 ? `, viết là ${hex[i]}` : ""}`).join("; ") + ".", v.slice(0, 3).map((x, i) => `${bin(x, 4)} = ${x}${x > 9 ? `, written ${hex[i]}` : ""}`).join("; ") + "."], ...fill({ zones: v.slice(0, 3).map(x => bin(x, 4)), cards: hex, goal: [0, 1, 2], size: 27 }) };
    },
    float3() {
      const s = int(0, 1), e = int(1, 6), f = bin(int(1, 7), 3), m = `1,${f}`, E = 127 + e;
      return { about: ["float", "all"], ask: [`Số ${s ? "−" : ""}${m} × 2${sup(e)} (hệ nhị phân) được cất trong kiểu float thế nào?`, `How is ${s ? "−" : ""}${m.replace(",", ".")} × 2${sup(e)} (in binary) stored as a float?`], why: [`Bit dấu là ${s}. Phần mũ cất ${e} + 127 = ${E}, tức ${bin(E)}. Phần định trị chỉ cất các số sau dấu phẩy, vì số 1 đứng trước luôn có.`, `The sign bit is ${s}. The exponent stores ${e} + 127 = ${E}, which is ${bin(E)}. The fraction keeps only the digits after the point, because the leading 1 is always there.`],
        ...fill({ zones: [["bit dấu", "sign"], ["phần mũ", "exponent"], ["định trị", "fraction"]], cards: ["0", "1", bin(E), bin(e), f + "000…", "1" + f + "00…"], goal: [s ? undefined : 0, s ? 0 : undefined, 1, undefined, 2, undefined], w: 150, cols: 3, size: 21 }) };
    },
    odd4() {
      return { about: [one(["inf", "nan", "denorm"]), "all"], ask: ["Kiểu float có vài mẫu bit đặc biệt. Kéo từng cái về đúng chỗ.", "Floats have a few special bit patterns. Drag each one into place."], why: ["Phần mũ toàn 1: định trị bằng 0 là vô cực, khác 0 là NaN. Phần mũ toàn 0: định trị bằng 0 là số 0, khác 0 là số rất nhỏ, gọi là số không chuẩn hóa.", "Exponent all 1s: a zero fraction means infinity, anything else is NaN. Exponent all 0s: a zero fraction means 0, anything else is a tiny number called denormal."],
        ...fill({ tall: true, zones: [["Mũ toàn 1, định trị = 0", "Exponent all 1s, fraction = 0"], ["Mũ toàn 1, định trị ≠ 0", "Exponent all 1s, fraction ≠ 0"], ["Mũ toàn 0, định trị = 0", "Exponent all 0s, fraction = 0"], ["Mũ toàn 0, định trị ≠ 0", "Exponent all 0s, fraction ≠ 0"]], cards: ["∞", "NaN", "0", ["số rất nhỏ", "tiny number"]], goal: [0, 1, 2, 3], w: 138, h: 50, side: 340, cols: 4, size: 21 }) };
    },
    endian() {
      const little = one([true, false]), b = until(() => { const b = range(4).map(hexByte); return new Set(b).size === 4 && b; }), a = 100 * int(1, 9), name = little ? "little-endian" : "big-endian";
      return { about: [little ? "little" : "big", "all"], ask: [`Máy ${name} cất số 0x${b.join("")} từ địa chỉ ${a}. Kéo từng byte vào đúng ô.`, `A ${name} machine stores 0x${b.join("")} starting at address ${a}. Drag each byte into its cell.`], why: little ? [`Little-endian đặt đầu nhỏ trước: byte thấp nhất ${b[3]} nằm ở địa chỉ nhỏ nhất ${a}.`, `Little-endian puts the little end first: the lowest byte ${b[3]} goes to the lowest address ${a}.`] : [`Big-endian đặt đầu lớn trước: byte cao nhất ${b[0]} nằm ở địa chỉ nhỏ nhất ${a}, giống cách mình viết số.`, `Big-endian puts the big end first: the highest byte ${b[0]} goes to the lowest address ${a}, just as we write numbers.`], ...fill({ zones: range(4).map(i => String(a + i)), cards: b, goal: range(4).map(i => little ? 3 - i : i), size: 26 }) };
    },
    fourWays() {
      const m = until(() => { const m = int(3, 124); return m !== 64 && m; }), u = 128 + m;
      return { about: [one(["signMag", "ones"]), "all"], ask: [`Cùng dãy bit ${bin(u)}, mỗi cách đọc ra một số khác. Kéo số vào đúng cách đọc.`, `The bits ${bin(u)} mean a different number in each system. Drag each number to its system.`], why: [`Không dấu: ${u}. Dấu lượng: bỏ bit dấu, còn ${m}. Bù một: đảo hết được ${127 - m}. Bù hai: đảo hết rồi cộng 1 được ${128 - m}.`, `Unsigned: ${u}. Sign-magnitude: drop the sign bit, leaving ${m}. One's complement: invert to get ${127 - m}. Two's complement: invert and add 1 to get ${128 - m}.`],
        ...fill({ tall: true, zones: [["Không dấu", "Unsigned"], ["Dấu lượng", "Sign-magnitude"], ["Bù một", "One's complement"], ["Bù hai", "Two's complement"]], cards: [u, -m, m - 127, m - 128].map(neg), goal: [0, 1, 2, 3], w: 116, h: 50, side: 220, cols: 4 }) };
    },
    badge() {
      const g = shuffle([...Object.keys(GATES), "NOT"]).slice(0, 4), x = i => (i - 1.5) * 122;
      return { about: ["gates", one(["and", "or", "xor"])], ask: ["Kéo tên vào đúng ký hiệu cổng logic", "Drag each name to its logic gate symbol"], why: ["AND lưng thẳng, OR lưng cong, XOR là OR thêm một nét phía sau, NOT là tam giác. Có chấm tròn ở ngõ ra là bản đảo: NAND, NOR, XNOR.", "AND has a flat back, OR a curved one, XOR is OR with an extra stroke behind, and NOT is a triangle. A small circle at the output means inverted: NAND, NOR, XNOR."], ...fill({ zones: range(4).map(i => [`cổng ${i + 1}`, `gate ${i + 1}`]), cards: g, goal: range(4), extra: () => g.map((n, i) => sign("g" + i, x(i), -96, n)) }) };
    },
    shapes() {
      const r = () => "X" + int(1, 9), all = { R: () => `${one(["ADD", "SUB", "AND", "ORR"])} ${r()}, ${r()}, ${r()}`, I: () => `${one(["ADDI", "SUBI"])} ${r()}, ${r()}, #${int(1, 20)}`, D: () => `${one(["LDUR", "STUR"])} ${r()}, [${r()}, #${8 * int(0, 5)}]`, B: () => one(["B LOOP", "BL SUM"]), CB: () => `${one(["CBZ", "CBNZ"])} ${r()}, LOOP` }, z = Object.keys(all), f = shuffle(z).slice(0, 4).sort((a, b) => z.indexOf(a) - z.indexOf(b)), cards = f.map(k => all[k]());
      return { about: [one(["rtype", "itype", "dtype", "btype", "cbtype"]), "all"], ask: ["Kéo từng lệnh LEGv8 về đúng dạng của nó", "Drag each LEGv8 instruction to its format"], why: ["R tính trên ba thanh ghi. I có một số viết sẵn sau dấu #. D đọc ghi bộ nhớ, có ngoặc vuông. B nhảy luôn. CB xét một thanh ghi rồi mới nhảy.", "R works on three registers. I carries a constant after #. D reads or writes memory, with square brackets. B always branches. CB checks a register before it branches."], ...fill({ tall: true, zones: f.map(k => [`Dạng ${k}`, `${k}-format`]), cards, goal: range(4), w: 240, h: 48, side: 110, cols: 2, size: 20 }) };
    },
    rooms() {
      const z = [one([["Biến cục bộ trong hàm", "A function's local variable"], ["Địa chỉ cất khi gọi hàm", "A saved return address"]]), one([["Vùng xin bằng malloc", "Memory from malloc"], ["Đối tượng tạo bằng new", "An object made with new"]]), one([["Biến toàn cục", "A global variable"], ["Biến khai báo static", "A static variable"]]), one([["Các lệnh của hàm main", "The instructions of main"], ["Mã máy của chương trình", "The program's machine code"]])];
      return { about: ["segments", one(["stack", "heap", "data", "text"])], ask: ["Mỗi thứ nằm ở vùng nhớ nào? Kéo tên vùng vào.", "Which memory region holds each item? Drag the names in."], why: ["Stack lo việc gọi hàm, tự thêm tự bỏ. Heap là phần bạn tự xin và tự trả. Vùng dữ liệu giữ biến sống suốt chương trình. Vùng mã lệnh giữ các lệnh.", "The stack handles function calls and cleans up by itself. The heap is what you ask for and give back. Data holds variables that live as long as the program. Text holds the instructions."], ...fill({ tall: true, zones: z, cards: ["stack", "heap", ["dữ liệu", "data"], ["mã lệnh", "text"]], goal: [0, 1, 2, 3], w: 126, h: 50, side: 310, cols: 4, size: 21 }) };
    },
    chores() {
      const z = [one([["CPU cứ hỏi đi hỏi lại thiết bị", "The CPU keeps asking the device"], ["CPU đứng chờ, không làm gì khác", "The CPU waits and does nothing else"]]), one([["Xong việc, thiết bị tự gọi CPU", "The device calls the CPU when ready"], ["CPU làm việc khác, được gọi mới tới", "The CPU works on until it is called"]]), one([["Dữ liệu vào thẳng RAM, khỏi qua CPU", "Data goes to RAM, not via the CPU"], ["CPU chỉ giao việc rồi nhận báo xong", "The CPU delegates the whole copy"]])];
      return { about: [one(["poll", "dma"]), "all"], ask: ["Ba cách làm việc với thiết bị. Kéo tên vào đúng mô tả.", "Three ways to work with a device. Drag each name to its description."], why: ["Thăm dò là hỏi liên tục, dễ làm nhưng tốn CPU. Ngắt là chờ được gọi. DMA có bộ phận riêng chép cả khối dữ liệu giúp CPU.", "Polling asks over and over: simple, but it wastes the CPU. An interrupt waits to be called. DMA uses separate hardware to copy whole blocks for the CPU."], ...fill({ tall: true, zones: z, cards: [["Thăm dò", "Polling"], ["Ngắt", "Interrupt"], "DMA"], goal: [0, 1, 2], w: 120, h: 52, side: 400, size: 21 }) };
    },
  };
  return { tap: TAP, flick: FLICK, watch: WATCH, wire: WIRE };
});
