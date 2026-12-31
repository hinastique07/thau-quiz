<p align="center"><a href="https://hinastique07.github.io/thau-quiz/"><img src="docs/vi/bia.webp" alt="Thấu. Không còn hộp đen." width="100%"></a></p>

<p align="center"><b>Trò chơi ôn tập cho sinh viên công&nbsp;nghệ&nbsp;thông&nbsp;tin.</b><br>Gọi tên bộ phận 3D, rồi tự tay làm việc của CPU, router và thuật toán.</p>

<p align="center"><a href="https://hinastique07.github.io/thau-quiz/"><img src="docs/vi/nut.webp" alt="Chơi ngay" width="190"></a></p>

<p align="center">Tiếng Việt, <a href="README.en.md">English</a></p>

<br>

<p align="center"><img src="docs/vi/choi-thu.webp" alt="Đoạn phim chơi thử: gõ tên thanh RAM đang sáng, chọn đường cho gói tin, gạt số quanh chốt, kéo tên vào ký hiệu cổng logic, bấm Dừng khi switch chuyển sai" width="100%"></p>

## Làm mới hiểu

Thứ nhìn thấy ngoài đời, như RAM hay router, hiện thành mô hình 3D: phần nào sáng lên thì bạn gõ tên phần đó. Còn khái niệm trừu tượng thì bạn làm thay cho máy, theo bốn cách.

<p align="center">
  <img src="docs/vi/bam.webp" alt="Bấm từng bước: chọn các router mà gói tin đi qua" width="49%">
  <img src="docs/vi/gat.webp" alt="Gạt về đúng bên: số nhỏ hơn chốt sang trái, lớn hơn sang phải" width="49%">
  <img src="docs/vi/keo.webp" alt="Kéo vào đúng chỗ: đặt tên AND, NOR, NAND, XOR vào ký hiệu cổng logic" width="49%">
  <img src="docs/vi/bat-loi.webp" alt="Bắt bước sai: switch gửi nhầm cho mọi máy" width="49%">
</p>

Có **156 kiểu thử thách**, phần lớn dùng số liệu sinh ngẫu nhiên nên chơi lại vẫn mới. Làm sai thì có ngay lời giải.

## Ba môn đầu tiên

<p align="center">
  <img src="docs/vi/he-thong.webp" alt="Hệ thống máy tính" width="32%">
  <img src="docs/vi/dsa.webp" alt="Cấu trúc dữ liệu và giải thuật" width="32%">
  <img src="docs/vi/mang.webp" alt="Mạng máy tính" width="32%">
</p>

Từ một bit tới CPU chạy lệnh LEGv8 và cache. Từ danh sách liên kết tới cây đỏ đen và Dijkstra. Từ sợi cáp tới DNS, TCP và chia mạng con. Nội dung chọn theo phần hay gặp khi học và thi, câu chữ do dự án tự viết.

## Ôn theo nhịp của bạn

Không tính giờ. Chơi cả môn hoặc chọn một chương, dừng lúc nào cũng được. Câu đúng được lưu lại, câu sai thì làm lại ngay hoặc gặp lại ở lượt sau, và trang kết quả cho biết bạn còn yếu chương nào.

Muốn học trước thì mở [thư viện](https://hinastique07.github.io/thau-quiz/#library): 376 phần chia thành 23 chương. Chương nào cũng có trang tổng quan kèm bảng tra nhanh. Mỗi phần có hình, cách hoạt động từng bước, một ví dụ tính sẵn, ý cần nhớ và chỗ dễ nhầm, bằng tiếng Việt lẫn tiếng Anh. Đọc xong bấm Luyện phần này để làm thử ngay.

Nội dung được đối chiếu với tài liệu công khai của các trường và tổ chức: [EECS 370](https://eecs370.github.io/) (Michigan), [CS 61C](https://notes.cs61c.org/) (Berkeley), [Algorithms](https://algs4.cs.princeton.edu/home/) (Princeton), [6.006](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) (MIT), [từ điển thuật toán của NIST](https://xlinux.nist.gov/dads/), [Computer Networks: A Systems Approach](https://book.systemsapproach.org/) và [các chuẩn RFC](https://www.rfc-editor.org/).

## Bên trong dự án

**Mọi hình đều vẽ bằng code.** Mô hình 3D dựng bằng [Three.js](https://threejs.org), không dùng tệp 3D có sẵn. Hiệu ứng X-quang là shader tự viết. Khái niệm trừu tượng vẽ bằng SVG.

**Đáp án được tính lại bằng cách khác.** `node --test` sinh hơn 60.000 câu, rồi giải lại từng câu bằng một thuật toán khác để so.

**Ai cũng chơi được.** Chơi trọn bằng bàn phím, tự giảm chuyển động khi máy yêu cầu, không có 3D vẫn chơi được cả ba môn. Tiến độ chỉ nằm trong trình duyệt của bạn.

HTML, CSS và JavaScript thuần, không framework, không bước build:

```text
index.html      giao diện, mô hình 3D, thư viện câu hỏi
js/lab.js       bộ máy chung của các câu tự tay làm
js/sys.js       50 kiểu bài môn Hệ thống máy tính
js/dsa.js       51 kiểu bài môn Cấu trúc dữ liệu và giải thuật
js/net.js       55 kiểu bài môn Mạng máy tính
js/notes.js     ý cần nhớ và chỗ dễ nhầm của 376 phần trong thư viện
js/lessons.js   bài học: cách hoạt động, ví dụ, trang tổng quan của 23 chương
test/           tính lại đáp án của cả ba môn
```

**Chạy trên máy:** tải kho về rồi nhấp đúp vào `index.html`. Chỉ cần có mạng để tải Three.js và phông chữ.

<details>
<summary>Thêm hoặc sửa câu hỏi</summary>

<br>

Thêm một kiểu bài: viết một hàm trong `TAP`, `FLICK`, `WATCH` hoặc `WIRE` ở tệp của môn đó trong `js`, rồi viết cách tính lại đáp án trong `test`.

Sửa tên gọi hay lời giải thích: tìm `const BANK` trong `index.html`. Mỗi phần ghi theo thứ tự này:

```js
["pc", "ram", "RAM", "Lời giải thích tiếng Việt.",
  "RAM", "The English note."],
// mô hình, bộ phận, tên và giải thích tiếng Việt, tên và giải thích tiếng Anh
```

Ý cần nhớ và chỗ dễ nhầm của phần đó nằm trong `js/notes.js`, dòng `"pc:ram"`. Cách hoạt động và ví dụ nằm trong `js/lessons.js`, cũng dòng đó. Sửa xong thì chạy `node --test`, nó sẽ báo nếu thiếu gì.

</details>

## Sắp tới

Đấu 1v1 có tính giờ: hai người cùng thấy một câu, ai làm đúng trước thì được điểm.

<br>

<p align="center"><sub>Giáo trình có thể gọi tên hơi khác nhau. Thấy khác với trên lớp thì theo lớp của bạn.</sub></p>
