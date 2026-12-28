# VĂNFLOW - HỆ THỐNG HỖ TRỢ GIẢNG DẠY VÀ HỌC TẬP MÔN NGỮ VĂN THPT

- **Học phần:** Phát triển Ứng dụng Web cơ bản (CSE122)
- **Nhóm thực hiện:** TheLast3 (hiện còn 2 thành viên: Nguyễn Đăng Thành Nam — SV1, Bùi Thành Đạt — SV2)
- **Kho mã nguồn:** https://github.com/NguyenDangThanhNam/cse122-vanflow-thelast3
- **Trang Demo (GitHub Pages):** https://nguyendangthanhnam.github.io/cse122-vanflow-thelast3/ *(đã deploy; xác nhận lại nếu dùng domain khác)*

> **Ghi chú nhân sự:** Thành viên Hoàng Gia Lương đã hủy học phần trước Mốc 3. Toàn bộ chức năng và màn hình vai trò Giáo viên vẫn được giữ nguyên và đã được 2 thành viên còn lại (SV1 & SV2) tiếp nhận đầy đủ.

---

## 1. GIỚI THIỆU DỰ ÁN

VănFlow là ứng dụng Web Frontend đa vai trò hỗ trợ giảng dạy và học tập chuyên ngành Ngữ văn THPT. Hệ thống giải quyết trực tiếp các khó khăn trong việc tiếp cận tác phẩm văn học dài và rèn luyện kỹ năng viết văn nghị luận:

- **Trực quan hóa tác phẩm:** Chuyển đổi nội dung văn bản thành bản đồ nhân vật và chuỗi sự kiện tương tác bằng DOM và SVG (`VanFlowSvgMap`), kèm Phòng thí nghiệm cảnh và kính lúp X-ray.
- **Hỗ trợ lập dàn ý và viết bài:** Cung cấp khung gợi ý luận điểm, luận cứ theo từng bước để Học sinh triển khai bài nghị luận mạch lạc.
- **Số hóa quy trình giao và chấm bài:** Giáo viên đăng tải học liệu, giao đề có hạn nộp, chấm điểm theo Rubric và phản hồi trực tiếp trên hệ thống.
- **Ôn tập nhanh:** Hệ thống câu hỏi trắc nghiệm (Quiz) kèm giải thích chi tiết giúp Học sinh tự đánh giá mức độ hiểu bài.

---

## 2. CÔNG NGHỆ VÀ KIẾN TRÚC

- **Giao diện (Frontend):** HTML5 ngữ nghĩa, CSS3 (hệ thống biến Design Tokens, Responsive đa thiết bị).
- **Xử lý logic và Tương tác:** JavaScript thuần (ES6+), thao tác DOM động, vẽ sơ đồ quan hệ nhân vật bằng SVG (`js/modules/svg-map-engine.js`, `js/modules/work-map.js`), kiểm tra hợp lệ biểu mẫu (Form Validation), tìm kiếm và lọc dữ liệu theo thời gian thực.
- **Lưu trữ và Giả lập dữ liệu:** Tệp dữ liệu gốc `db.json` (14 collection, 14 tác phẩm, 19 nhân vật, 57 `workNodes`) kết hợp Mock API (`js/api.js`) và `localStorage['vanflow_db_v1']` để duy trì đầy đủ thao tác CRUD khi chạy nội bộ lẫn triển khai tĩnh.

---

## 3. CẤU TRÚC THƯ MỤC DỰ ÁN

```text
cse122-vanflow-thelast3/
  index.html          # Trang chủ dành cho Khách
  db.json             # Dữ liệu mẫu khởi tạo cho toàn bộ hệ thống
  assets/             # Tài nguyên hình ảnh / SVG rời (logo.svg)
  css/                # Hệ thống định dạng giao diện: tokens.css, style.css, responsive.css
  js/                 # Xử lý nghiệp vụ: api.js, auth.js, icons.js, main.js và modules/
  pages/              # 30 màn hình nghiệp vụ và dùng chung theo vai trò
  docs/               # Tài liệu phân tích đề tài, kiểm kê màn hình, phân công, báo cáo AI
  design/             # Liên kết thiết kế giao diện Canva/Figma
```

---

## 4. DANH SÁCH 31 MÀN HÌNH HTML VÀ PHÂN CÔNG NHÓM

*(Gồm `index.html` + 30 file trong `pages/`. Chi tiết đầy đủ xem tại [docs/screen-list.md](docs/screen-list.md) và [docs/team-assignment.md](docs/team-assignment.md).)*

### SV1 — Nguyễn Đăng Thành Nam (`NguyenDangThanhNam`, MSV `2551261058`, Nhóm trưởng) — 19 màn hình
- **Core & dùng chung:** `js/api.js`, `js/auth.js`, `js/main.js`, `js/icons.js`, `js/modules/svg-map-engine.js`, `css/*`, `db.json`
- **Khách, xác thực & trang lỗi (8):**
  1. `index.html` — Trang chủ Khách (Đọc)
  2. `pages/visitor-preview.html` — Preview tác phẩm mẫu (Đọc)
  3. `pages/genre-works.html` — Danh mục tác phẩm theo thể loại (Đọc)
  4. `pages/register.html` — Đăng ký tài khoản (Tạo)
  5. `pages/login.html` — Đăng nhập (Xác thực)
  6. `pages/forgot-password.html` — Quên mật khẩu (Đọc/Khôi phục)
  7. `pages/403.html` — Trang báo lỗi phân quyền (Đọc)
  8. `pages/404.html` — Trang không tìm thấy (Đọc)
- **Quản trị viên (6):**
  9. `pages/admin-dashboard.html` — Dashboard Admin (Đọc)
  10. `pages/admin-moderation.html` — Kiểm duyệt đề xuất cảnh (Đọc, Sửa)
  11. `pages/admin-user-management.html` — Quản lý tài khoản (Tạo, Đọc, Sửa, Xóa)
  12. `pages/admin-classes.html` — Quản lý danh sách lớp học (Tạo, Đọc, Sửa, Xóa)
  13. `pages/admin-class-detail.html` — Chi tiết lớp học (Đọc, Sửa)
  14. `pages/admin-config.html` — Cấu hình thể loại, chủ đề & hệ thống (Tạo, Đọc, Sửa)
- **Quản lý Giáo viên *(tiếp nhận từ Hoàng Gia Lương)* (5):**
  15. `pages/teacher-dashboard.html` — Dashboard Giáo viên (Đọc)
  16. `pages/teacher-classes.html` — Quản lý lớp học Giáo viên (Tạo, Đọc, Sửa)
  17. `pages/teacher-work-manage.html` — Quản lý tác phẩm và Cảnh tương tác (Tạo, Đọc, Sửa, Xóa)
  18. `pages/teacher-outline-build.html` — Quản lý khung dàn ý gợi ý (Tạo, Đọc, Sửa, Xóa)
  19. `pages/teacher-assignment.html` — Giao bài viết & Kiểm tra (Tạo, Đọc, Sửa)

### SV2 — Bùi Thành Đạt (`santopalo313`) — 12 màn hình
- **Học sinh & hồ sơ (9):**
  1. `pages/student-dashboard.html` — Dashboard Học sinh (Đọc)
  2. `pages/student-classes.html` — Lớp học của Học sinh (Đọc, Tham gia)
  3. `pages/student-work-view.html` — Khám phá tác phẩm và Phòng thí nghiệm tâm lý (Đọc)
  4. `pages/student-outline.html` — Lập dàn ý tương tác (Tạo, Đọc, Sửa, Xóa)
  5. `pages/student-writing.html` — Làm bài viết và Nộp bài (Tạo, Đọc, Sửa)
  6. `pages/student-quiz.html` — Quiz ôn tập tác phẩm (Tạo, Đọc)
  7. `pages/student-exam.html` — Kiểm tra định kỳ (Tạo, Đọc)
  8. `pages/student-progress.html` — Tiến độ học tập (Đọc)
  9. `pages/profile.html` — Hồ sơ cá nhân (Đọc, Sửa)
- **Chấm bài & cài đặt/thông báo *(tiếp nhận từ Hoàng Gia Lương)* (3):**
  10. `pages/teacher-grading.html` — Chấm và phản hồi bài viết (Đọc, Sửa)
  11. `pages/settings.html` — Cài đặt cá nhân (Đọc, Sửa)
  12. `pages/notifications.html` — Thông báo & Nhật ký hệ thống (Đọc, Sửa)

---

## 5. HƯỚNG DẪN CHẠY DỰ ÁN TRÊN MÁY CÁ NHÂN

Do ứng dụng đọc dữ liệu khởi tạo từ tệp `db.json` qua Fetch API, cần chạy dự án thông qua máy chủ cục bộ (Local Server) để tránh lỗi chặn bảo mật của trình duyệt:

1. Tải kho mã nguồn về máy: `git clone https://github.com/NguyenDangThanhNam/cse122-vanflow-thelast3.git`
2. Mở thư mục dự án bằng Visual Studio Code.
3. Cài đặt tiện ích mở rộng **Live Server** (tác giả Ritwick Dey).
4. Chuột phải vào tệp `index.html` ở thư mục gốc và chọn **Open with Live Server** (hoặc nhấn nút **Go Live** ở góc dưới bên phải VS Code).

---

## 6. QUY TRÌNH QUẢN LÝ MÃ NGUỒN (GIT WORKFLOW)

- `main`: Nhánh ổn định chứa phiên bản hoàn thiện theo từng mốc nộp bài.
- `dev`: Nhánh tích hợp chính dùng để gộp các tính năng từ thành viên trước khi kiểm thử và đưa lên `main`.
