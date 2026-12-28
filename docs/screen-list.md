# BẢNG KIỂM KÊ 31 MÀN HÌNH DỰ ÁN VĂNFLOW

- **Nguyên tắc phạm vi:** Xây dựng trọn vẹn luồng nghiệp vụ khép kín từ đầu đến cuối cho 4 vai trò (Khách, Quản trị viên, Giáo viên, Học sinh).
- **Tổng số màn hình thực tế trong repo:** **31 file HTML** (`index.html` + 30 file trong `pages/`).
- **Phân công hiện tại:** 2 thành viên (`SV1` — Nguyễn Đăng Thành Nam: 19 màn hình; `SV2` — Bùi Thành Đạt: 12 màn hình). Hoàng Gia Lương đã hủy học phần trước Mốc 3; toàn bộ màn hình Giáo viên đã được `SV1` và `SV2` tiếp nhận.
- **Bao phủ trạng thái giao diện:** Đang tải, Rỗng, Thành công, Lỗi, Vô hiệu hóa, Đang chờ, Hoàn thành, Lưu trữ.

---

## I. VAI TRÒ KHÁCH, XÁC THỰC & TRANG LỖI — Phụ trách: `SV1` (8 màn hình)

1. **Trang chủ Khách** — `index.html` | Quyền: Đọc (R) | Giới thiệu hệ thống VănFlow, danh mục thể loại và các tác phẩm nổi bật.
2. **Preview tác phẩm mẫu** — `pages/visitor-preview.html` | Quyền: Đọc (R) | Đọc thử tác phẩm mẫu và tương tác với sơ đồ SVG công khai (`VanFlowSvgMap`).
3. **Danh mục tác phẩm theo thể loại** — `pages/genre-works.html` | Quyền: Đọc (R) | Duyệt, lọc và tìm kiếm tác phẩm theo thể loại văn học.
4. **Đăng ký tài khoản** — `pages/register.html` | Quyền: Tạo (C) | Tạo tài khoản mới với kiểm tra hợp lệ biểu mẫu.
5. **Đăng nhập** — `pages/login.html` | Quyền: Đọc/Xác thực | Xác thực tài khoản và điều hướng theo vai trò.
6. **Quên mật khẩu** — `pages/forgot-password.html` | Quyền: Đọc/Khôi phục | Luồng yêu cầu đặt lại mật khẩu (mô phỏng client-side).
7. **Báo lỗi phân quyền** — `pages/403.html` | Quyền: Đọc (R) | Hiển thị cảnh báo khi truy cập trái vai trò.
8. **Không tìm thấy trang** — `pages/404.html` | Quyền: Đọc (R) | Hiển thị thông báo khi đường dẫn không tồn tại.

---

## II. VAI TRÒ QUẢN TRỊ VIÊN — Phụ trách: `SV1` (6 màn hình)

9. **Dashboard Admin** — `pages/admin-dashboard.html` | Quyền: Đọc (R) | Thống kê tài khoản, tác phẩm, lớp học, bài viết và nhật ký hoạt động.
10. **Kiểm duyệt đề xuất cảnh** — `pages/admin-moderation.html` | Quyền: Đọc, Sửa (R/U) | Duyệt hoặc từ chối đề xuất chỉnh sửa/thêm mới cảnh tương tác do Giáo viên gửi.
11. **Quản lý tài khoản** — `pages/admin-user-management.html` | Quyền: C/R/U/D | Tạo tài khoản, gán vai trò, phân lớp và khóa/mở khóa người dùng.
12. **Quản lý danh sách lớp học** — `pages/admin-classes.html` | Quyền: C/R/U/D | Tạo, xem, chỉnh sửa và quản lý các lớp học trong hệ thống.
13. **Chi tiết lớp học** — `pages/admin-class-detail.html` | Quyền: Đọc, Sửa (R/U) | Xem sĩ số, giáo viên phụ trách và thành viên chi tiết của từng lớp.
14. **Cấu hình thể loại, chủ đề & hệ thống** — `pages/admin-config.html` | Quyền: C/R/U | Quản lý danh mục thể loại văn học, chủ đề và cấu hình tính năng hệ thống.

---

## III. VAI TRÒ GIÁO VIÊN — Tiếp nhận từ Hoàng Gia Lương (6 màn hình)

### Phụ trách: `SV1` — Quản lý Giáo viên (5 màn hình)
15. **Dashboard Giáo viên** — `pages/teacher-dashboard.html` | Quyền: Đọc (R) | Tổng quan lớp phụ trách, bài nộp chờ chấm và thống kê điểm.
16. **Quản lý lớp học Giáo viên** — `pages/teacher-classes.html` | Quyền: C/R/U | Xem lớp phụ trách, mã lớp mời và danh sách Học sinh.
17. **Quản lý tác phẩm và Cảnh tương tác** — `pages/teacher-work-manage.html` | Quyền: C/R/U/D | Thêm, sửa, lưu trữ tác phẩm và quản lý sơ đồ nhân vật/sự kiện SVG.
18. **Quản lý khung dàn ý gợi ý** — `pages/teacher-outline-build.html` | Quyền: C/R/U/D | Thiết kế cấu trúc khung dàn ý mẫu hỗ trợ Học sinh.
19. **Giao bài viết & Kiểm tra** — `pages/teacher-assignment.html` | Quyền: C/R/U | Giao đề bài cho từng lớp, đặt hạn nộp và theo dõi trạng thái nộp bài.

### Phụ trách: `SV2` — Chấm bài (1 màn hình)
20. **Chấm và phản hồi bài viết** — `pages/teacher-grading.html` | Quyền: Đọc, Sửa (R/U) | Đọc bài làm Học sinh, dùng gợi ý chấm sơ bộ AI-2 (7 bước), chấm Rubric 3 tiêu chí và ghi nhận xét.

---

## IV. VAI TRÒ HỌC SINH & HỒ SƠ — Phụ trách: `SV2` (9 màn hình)

21. **Dashboard Học sinh** — `pages/student-dashboard.html` | Quyền: Đọc (R) | Thống kê tác phẩm đã đọc, bài nộp, điểm số và tiến độ ôn tập.
22. **Lớp học của Học sinh** — `pages/student-classes.html` | Quyền: Đọc, Tham gia (R/U) | Xem lớp đang theo học và nhập mã lớp để tham gia.
23. **Khám phá tác phẩm và Phòng thí nghiệm tâm lý** — `pages/student-work-view.html` | Quyền: Đọc (R) | Đọc ngữ liệu, tương tác Sơ đồ SVG (`VanFlowSvgMap`), kính lúp X-ray và luồng tóm tắt AI-3.
24. **Lập dàn ý tương tác** — `pages/student-outline.html` | Quyền: C/R/U/D | Lập dàn ý 3 phần kèm gợi ý luận điểm AI-1 (7 bước) và lưu cá nhân.
25. **Làm bài viết và Nộp bài** — `pages/student-writing.html` | Quyền: C/R/U | Soạn bài theo đề được giao, nộp bài (xử lý trạng thái `late`) và xem phản hồi.
26. **Quiz ôn tập tác phẩm** — `pages/student-quiz.html` | Quyền: C/R | Trả lời trắc nghiệm theo tác phẩm, chấm điểm tự động và xem giải thích.
27. **Kiểm tra định kỳ** — `pages/student-exam.html` | Quyền: C/R | Làm bài kiểm tra định kỳ có bộ đếm thời gian và lưu vào `essaySubmissions`.
28. **Tiến độ học tập** — `pages/student-progress.html` | Quyền: Đọc (R) | Theo dõi tiến độ đọc tác phẩm, kết quả bài viết và bài kiểm tra.
29. **Hồ sơ cá nhân** — `pages/profile.html` | Quyền: Đọc, Sửa (R/U) | Xem và cập nhật thông tin tài khoản, lớp học cá nhân.

---

## V. MÀN HÌNH DÙNG CHUNG — Phụ trách: `SV2` (2 màn hình)

30. **Cài đặt cá nhân** — `pages/settings.html` | Quyền: Đọc, Sửa (R/U) | Tùy chọn giao diện và thiết lập thông báo cá nhân.
31. **Thông báo & Nhật ký cập nhật** — `pages/notifications.html` | Quyền: Đọc, Sửa (R/U) | Xem thông báo hệ thống, đánh dấu đã đọc tách biệt theo `userId`.
