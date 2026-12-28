# BẢNG PHÂN CÔNG ĐỀ TÀI & PHẠM VI — NHÓM THELAST3 (DỰ ÁN VĂNFLOW)

- **Học phần:** Phát triển Ứng dụng Web cơ bản (CSE122)
- **Cơ cấu nhóm:** 2 thành viên (`SV1` — Nguyễn Đăng Thành Nam, `SV2` — Bùi Thành Đạt)
- **Ghi chú nhân sự:** Thành viên Hoàng Gia Lương đã hủy học phần trước Mốc 3. Toàn bộ chức năng và màn hình vai trò Giáo viên vẫn được duy trì đầy đủ và do `SV1` và `SV2` tiếp nhận.
- **Quy tắc lát cắt dọc:** Mỗi thành viên hoàn thiện trọn vẹn luồng nghiệp vụ được giao từ HTML ngữ nghĩa → CSS Responsive → JavaScript → kết nối `db.json` / Mock API → nhánh Git `dev` → Pull Request.

---

## 1. SV1 — NGUYỄN ĐĂNG THÀNH NAM (`NguyenDangThanhNam`, MSV `2551261058`, Nhóm trưởng)

- **Phạm vi phụ trách:** Core hệ thống, Khách, Xác thực, Trang lỗi, Quản trị viên và Quản lý Giáo viên *(tiếp nhận từ Lương)* — **19 màn hình HTML**.
- **File JS / Core & CSS:** `js/api.js`, `js/auth.js`, `js/main.js`, `js/icons.js`, `js/modules/svg-map-engine.js`, `js/modules/visitor-auth.js`, `js/modules/admin.js`, `js/modules/teacher-manage.js`, `css/*`, `db.json`.
- **Danh sách màn hình:**
  - Khách, xác thực & trang lỗi (8): `index.html`, `pages/visitor-preview.html`, `pages/genre-works.html`, `pages/register.html`, `pages/login.html`, `pages/forgot-password.html`, `pages/403.html`, `pages/404.html`.
  - Quản trị viên (6): `pages/admin-dashboard.html`, `pages/admin-moderation.html`, `pages/admin-user-management.html`, `pages/admin-classes.html`, `pages/admin-class-detail.html`, `pages/admin-config.html`.
  - Quản lý Giáo viên *(tiếp nhận)* (5): `pages/teacher-dashboard.html`, `pages/teacher-classes.html`, `pages/teacher-work-manage.html`, `pages/teacher-outline-build.html`, `pages/teacher-assignment.html`.

---

## 2. SV2 — BÙI THÀNH ĐẠT (`santopalo313`)

- **Phạm vi phụ trách:** Học sinh, Hồ sơ cá nhân, Chấm bài Giáo viên và Cài đặt/Thông báo *(tiếp nhận từ Lương)* — **12 màn hình HTML**.
- **File JS:** `js/modules/student-basic.js`, `js/modules/work-map.js`, `js/modules/outline-builder.js`, `js/modules/essay-editor.js`, `js/modules/teacher-grading.js`.
- **Danh sách màn hình:**
  - Học sinh & hồ sơ (9): `pages/student-dashboard.html`, `pages/student-classes.html`, `pages/student-work-view.html`, `pages/student-outline.html`, `pages/student-writing.html`, `pages/student-quiz.html`, `pages/student-exam.html`, `pages/student-progress.html`, `pages/profile.html`.
  - Chấm bài & dùng chung *(tiếp nhận)* (3): `pages/teacher-grading.html`, `pages/settings.html`, `pages/notifications.html`.
