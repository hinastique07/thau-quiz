<p align="center">
  <a href="https://hinastique07.github.io/thau-quiz/"><img src="docs/bia.jpg" alt="Thấu. Không còn hộp đen." width="100%"></a>
</p>

<p align="center">
  Một bộ phận 3D sáng lên, bạn gõ tên nó. Trò chơi ôn tập cho sinh viên công nghệ thông tin.
</p>

<h3 align="center"><a href="https://hinastique07.github.io/thau-quiz/">Chơi ngay trên trình duyệt</a></h3>

<br>

<p align="center">
  <img src="docs/choi-thu.webp" alt="Đang chơi: RAM, card đồ họa, ALU và cache lần lượt sáng lên rồi được gõ đúng tên" width="880">
</p>

Mỗi lượt có 14 phần trong 60 giây. Gõ có dấu hay không dấu đều được. Bí thì bỏ qua, cuối lượt xem lại đúng những phần đó kèm lời giải thích.

## Ba môn, 310 phần

<table>
  <tr>
    <td width="33%"><img src="docs/mon-he-thong.jpg" alt="Mô hình 3D dàn máy tính"></td>
    <td width="33%"><img src="docs/mon-dsa.jpg" alt="Mô hình 3D cây đỏ đen"></td>
    <td width="33%"><img src="docs/mon-mang.jpg" alt="Mô hình 3D mạng nội bộ nối ra Internet"></td>
  </tr>
  <tr>
    <td valign="top"><b>Hệ thống máy tính</b><br>118 phần<br><br>Phần cứng, biểu diễn dữ liệu, mạch logic, tập lệnh LEGv8, bên trong CPU, cache, bus và vào ra.</td>
    <td valign="top"><b>Cấu trúc dữ liệu và giải thuật</b><br>87 phần<br><br>Danh sách, cây, bảng băm, đồ thị, sắp xếp, tìm kiếm và độ phức tạp.</td>
    <td valign="top"><b>Mạng máy tính</b><br>105 phần<br><br>Thiết bị, mô hình phân tầng, từ tầng ứng dụng xuống tầng liên kết dữ liệu, an toàn mạng.</td>
  </tr>
</table>

Mỗi phần có hình 3D, tên và lời giải thích ngắn bằng tiếng Việt lẫn tiếng Anh. Các chủ đề được chọn theo nội dung hay gặp khi học và thi ba môn này, câu chữ do dự án tự viết.

## Thư viện để soi kỹ

<img src="docs/thu-vien.jpg" alt="Thư viện đang mở phần cây khung nhỏ nhất">

Không tính giờ. Tìm bằng tên tiếng Việt hoặc tiếng Anh, xoay mô hình, đọc giải thích. Phần nào đã gọi đúng khi chơi sẽ có chấm xanh.

## Bên trong dự án

| | |
| --- | --- |
| **Công nghệ** | HTML, CSS, JavaScript thuần và [Three.js](https://threejs.org). Tất cả nằm trong một tệp `index.html`, không có bước build. |
| **Mô hình 3D** | Vẽ hoàn toàn bằng code, không dùng tệp 3D có sẵn. Mô hình chỉ được dựng khi cần tới để trang mở nhanh. |
| **Hiệu ứng X-quang** | Cả khối trong suốt, chỉ phần cần gọi tên hiện hình thật. |
| **Dữ liệu người chơi** | Lưu trong trình duyệt bằng `localStorage`, không gửi đi đâu. |
| **Dễ tiếp cận** | Trả lời hoàn toàn bằng bàn phím, tự bỏ hiệu ứng chuyển động nếu máy bật chế độ đó. |

### Chạy trên máy

Tải kho này về rồi nhấp đúp vào `index.html`. Không cần cài gì, chỉ cần có mạng để tải Three.js và phông chữ.

### Thêm hoặc sửa câu hỏi

Mở `index.html`, tìm `const BANK`. Mỗi câu ghi theo thứ tự này:

```js
["pc", "ram", "RAM", "Lời giải thích tiếng Việt.",
  "RAM", "The English note."],
// mô hình, bộ phận, tên và giải thích tiếng Việt, tên và giải thích tiếng Anh
```

## Sắp tới

- [ ] Đấu 1v1: hai người cùng thấy một bộ phận, ai gọi tên trước thì được điểm.

## In English

**Thấu** (Vietnamese for "to see through") is a 3D revision game for computer science students. A part of a model lights up and you type its name: 14 parts, 60 seconds. It covers computer systems, data structures and algorithms, and networking, with 310 parts in Vietnamese and English. Every model is drawn in code with Three.js, in a single HTML file with no build step. [Play it in your browser](https://hinastique07.github.io/thau-quiz/) and switch to EN in the top corner.

---

Mỗi giáo trình có thể gọi tên hơi khác nhau, thấy khác với trên lớp thì theo lớp của bạn. Ý tưởng lấy cảm hứng từ trò FA Quiz. Dự án được làm cùng Claude Code.
