# Thấu

**Không còn hộp đen.** Trò chơi ôn tập cho sinh viên công nghệ thông tin: một bộ phận 3D sáng lên, bạn gõ tên nó. Mỗi lượt 60 giây.

*No more black boxes. A 3D revision game for computer science students: a part lights up, you type its name. Available in Vietnamese and English.*

**[Chơi ngay / Play now](https://hinastique07.github.io/thau-quiz/)**

![Trang chủ Thấu](docs/trang-chu.jpg)

## Có gì trong này

- **247 phần cần gọi tên**, mỗi phần có hình 3D, tên và lời giải thích ngắn bằng tiếng Việt và tiếng Anh.

  | Môn | Số phần |
  | --- | --- |
  | Hệ thống máy tính | 93 |
  | Cấu trúc dữ liệu và giải thuật | 69 |
  | Mạng máy tính | 85 |

- **Chơi tính giờ:** 14 phần trong 60 giây. Gõ có dấu hay không dấu đều được, bí thì bấm Tab để bỏ qua. Cuối lượt xem lại những phần chưa gọi được.
- **Thư viện:** xem từng phần không tính giờ, tìm bằng tên tiếng Việt hoặc tiếng Anh, đánh dấu phần đã gọi đúng.
- Dùng được trên máy tính và màn hình nhỏ.

![Thư viện](docs/thu-vien.jpg)

## Chạy thử

Mở https://hinastique07.github.io/thau-quiz/ là chơi được ngay.

Muốn chạy trên máy thì tải kho này về rồi nhấp đúp vào `index.html`. Không cần cài gì, chỉ cần có mạng vì Three.js và phông chữ được tải từ Internet.

## Cách làm

- HTML, CSS và JavaScript thuần trong một tệp `index.html`, không có bước build.
- [Three.js](https://threejs.org) dựng hình 3D. Các mô hình được vẽ bằng code, không dùng tệp 3D có sẵn.
- Phần đã gọi đúng và ngôn ngữ được lưu ngay trong trình duyệt (`localStorage`), không gửi đi đâu.
- Câu hỏi nằm trong biến `BANK`, chia theo môn và chương. Muốn sửa tên hay lời giải thích thì sửa ở đó.

## Sắp tới

- Chế độ đấu 1v1: hai người cùng thấy một bộ phận, ai gọi tên trước thì được điểm.

## Ghi chú

Mỗi giáo trình có thể gọi tên hơi khác nhau. Ý tưởng lấy cảm hứng từ trò FA Quiz. Dự án được làm cùng Claude Code.
