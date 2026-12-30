<p align="center">
  <a href="https://hinastique07.github.io/thau-quiz/"><img src="docs/bia.jpg" alt="Thấu. Không còn hộp đen." width="100%"></a>
</p>

<p align="center">
  Gọi tên bộ phận 3D, tự tay làm việc của CPU, router và thuật toán. Trò chơi ôn tập cho sinh viên công nghệ thông tin.
</p>

<h3 align="center"><a href="https://hinastique07.github.io/thau-quiz/">Chơi ngay trên trình duyệt</a></h3>

<br>

<p align="center">
  <img src="docs/choi-thu.webp" alt="Đang chơi: RAM, card đồ họa, ALU và cache lần lượt sáng lên rồi được gõ đúng tên" width="880">
</p>

Tự ôn không tính giờ, chơi cả môn hoặc chọn riêng một chương, nghỉ lúc nào cũng được. Cách chơi tùy theo thứ đang học:

- **Thứ nhìn thấy ngoài đời**, như RAM hay router, hiện thành mô hình 3D. Phần nào sáng lên, bạn gõ tên phần đó, có dấu hay không dấu đều được. Muốn trả lời bộ phận khác trước thì bấm thẳng vào nó trên mô hình.
- **Khái niệm trừu tượng** thì tự tay làm, theo bốn cách xen kẽ nhau. Làm sai thì có ngay lời giải để bạn đọc vì sao.
  - *Bấm:* bật bit để ra một số, chọn đường cho gói tin, chèn nút vào cây.
  - *Gạt:* từng thẻ rơi xuống, gạt sang trái hoặc phải. Cache trúng hay trượt, TCP hay UDP, nhỏ hay lớn hơn chốt.
  - *Bắt lỗi:* máy tự chạy và sai đúng một bước, bấm Dừng khi thấy.
  - *Nối dây:* kéo thẻ vào đúng chỗ, như xếp byte vào bộ nhớ, ghi địa chỉ cho gói tin hay nối lại danh sách liên kết.

Có 125 kiểu thử thách: 40 của hệ thống máy tính, 41 của cấu trúc dữ liệu, 44 của mạng. Phần lớn có số liệu sinh ngẫu nhiên nên chơi lại vẫn thấy mới.

<img src="docs/tu-lam.jpg" alt="Bốn câu tự tay làm: gọi tên cổng logic, xếp byte vào bộ nhớ, chọn đường cho gói tin và bắt lỗi switch">

Câu làm đúng được lưu lại và không hỏi nữa. Câu sai hoặc chưa làm sẽ quay lại ở lượt sau, theo thứ tự ngẫu nhiên. Trang kết quả có lời giải cho từng câu sai và số câu đã đúng ở mỗi chương, để biết mình còn yếu chỗ nào.

## Ba môn, 327 phần

<table>
  <tr>
    <td width="33%"><img src="docs/mon-he-thong.jpg" alt="Mô hình 3D dàn máy tính"></td>
    <td width="33%"><img src="docs/mon-dsa.jpg" alt="Đang chơi môn cấu trúc dữ liệu: máy chạy BFS, thấy bước sai thì bấm Dừng"></td>
    <td width="33%"><img src="docs/mon-mang.jpg" alt="Mô hình 3D mạng nội bộ nối ra Internet"></td>
  </tr>
  <tr>
    <td valign="top"><b>Hệ thống máy tính</b><br>133 phần<br><br>Phần cứng, biểu diễn dữ liệu, mạch logic, tập lệnh LEGv8, bên trong CPU, cache, bus và vào ra.</td>
    <td valign="top"><b>Cấu trúc dữ liệu và giải thuật</b><br>87 phần<br><br>Danh sách, cây, bảng băm, đồ thị, sắp xếp, tìm kiếm và độ phức tạp.</td>
    <td valign="top"><b>Mạng máy tính</b><br>107 phần<br><br>Thiết bị, mô hình phân tầng, từ tầng ứng dụng xuống tầng liên kết dữ liệu, an toàn mạng.</td>
  </tr>
</table>

Mỗi phần có hình vẽ, tên và lời giải thích ngắn bằng tiếng Việt lẫn tiếng Anh. Các chủ đề được chọn theo nội dung hay gặp khi học và thi ba môn này, câu chữ do dự án tự viết.

## Thư viện để soi kỹ

<img src="docs/thu-vien.jpg" alt="Thư viện đang mở phần cây khung nhỏ nhất">

Không tính giờ. Tìm bằng tên tiếng Việt hoặc tiếng Anh, xem hình, đọc giải thích. Bấm vào bộ phận nào trên mô hình 3D là chuyển sang bộ phận đó. Phần nào đã làm đúng khi chơi sẽ có chấm xanh.

## Bên trong dự án

| | |
| --- | --- |
| **Công nghệ** | HTML, CSS, JavaScript thuần và [Three.js](https://threejs.org). Trang nằm trong `index.html`. Trong thư mục `js`, `lab.js` là bộ máy chung của các câu tự tay làm, còn `sys.js`, `dsa.js`, `net.js` là bài của từng môn. Không có bước build. |
| **Mô hình 3D** | Vẽ hoàn toàn bằng code, không dùng tệp 3D có sẵn. Mô hình chỉ được dựng khi cần tới để trang mở nhanh. Khái niệm trừu tượng thì vẽ phẳng bằng SVG cho rõ. |
| **Kiểm tra đáp án** | `node --test` sinh 50.000 câu, mỗi kiểu 400 câu, rồi tính lại từng đáp án bằng một cách khác để so. |
| **Hiệu ứng X-quang** | Cả khối trong suốt, chỉ phần cần gọi tên hiện hình thật. |
| **Dữ liệu người chơi** | Lưu trong trình duyệt bằng `localStorage`, không gửi đi đâu. |
| **Dễ tiếp cận** | Trả lời hoàn toàn bằng bàn phím, tự bỏ hiệu ứng chuyển động nếu máy bật chế độ đó. Máy không có 3D vẫn chơi được mọi câu tự tay làm của cả ba môn. |
| **Âm thanh** | Tổng hợp ngay trong trình duyệt bằng Web Audio, không cần tệp âm thanh. Có nút tắt. |

### Chạy trên máy

Tải kho này về rồi nhấp đúp vào `index.html`. Không cần cài gì, chỉ cần có mạng để tải Three.js và phông chữ.

### Thêm hoặc sửa câu hỏi

Muốn thêm một kiểu thử thách, mở tệp của môn đó trong `js` và viết thêm một hàm trong `TAP`, `FLICK`, `WATCH` hoặc `WIRE`, rồi viết cách tính lại đáp án trong `test`. Muốn sửa tên gọi hay lời giải thích, mở `index.html`, tìm `const BANK`. Mỗi câu ghi theo thứ tự này:

```js
["pc", "ram", "RAM", "Lời giải thích tiếng Việt.",
  "RAM", "The English note."],
// mô hình, bộ phận, tên và giải thích tiếng Việt, tên và giải thích tiếng Anh
```

## Sắp tới

- [ ] Đấu 1v1 có tính giờ: hai người cùng thấy một bộ phận, ai gọi tên trước thì được điểm.

## In English

**Thấu** (Vietnamese for "to see through") is a revision game for computer science students, in Vietnamese and English. Things you can see in real life appear as 3D models: a part lights up and you type its name, or click another part to switch to it. Everything abstract is done by hand: switch on bits, route a packet, flick cache hits and misses apart, rewire a linked list, or stop the machine at the step it gets wrong. There are 125 kinds of challenge, most with random data, and `node --test` checks 50,000 generated answers. Correct answers are saved; missed ones come back next round, and results are broken down by chapter. A library explains all 327 parts. Everything is drawn in code with Three.js and SVG, with no build step. [Play it in your browser](https://hinastique07.github.io/thau-quiz/) and switch to EN in the top corner.

---

Mỗi giáo trình có thể gọi tên hơi khác nhau, thấy khác với trên lớp thì theo lớp của bạn.
