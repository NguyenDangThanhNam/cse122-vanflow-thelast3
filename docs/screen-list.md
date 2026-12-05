BẢNG KIỂM KÊ MÀN HÌNH DỰ ÁN VĂNFLOW



Nguyên tắc phạm vi: Xây dựng trọn vẹn luồng nghiệp vụ khép kín từ đầu đến cuối cho 4 vai trò.

Bao phủ trạng thái giao diện: Đang tải, Rỗng, Thành công, Lỗi, Vô hiệu hóa, Đang chờ, Hoàn thành, Lưu trữ.



I. DANH SÁCH 16 MÀN HÌNH NGHIỆP VỤ CHÍNH



Vai trò Khách (Phụ trách: SV1 - Nguyễn Đăng Thành Nam)

1\. Trang chủ Khách

&#x20;  - Tệp: index.html

&#x20;  - Quyền CRUD: Đọc (R)

&#x20;  - Chức năng: Giới thiệu hệ thống VănFlow, danh mục thể loại và các tác phẩm Ngữ văn nổi bật.

2\. Preview tác phẩm mẫu

&#x20;  - Tệp: pages/visitor-preview.html

&#x20;  - Quyền CRUD: Đọc (R)

&#x20;  - Chức năng: Cho phép khách đọc thử một tác phẩm mẫu và tương tác với sơ đồ nhân vật công khai.

3\. Đăng ký tài khoản

&#x20;  - Tệp: pages/register.html

&#x20;  - Quyền CRUD: Tạo (C)

&#x20;  - Chức năng: Tạo tài khoản mới với vai trò Học sinh hoặc Giáo viên, có kiểm tra hợp lệ dữ liệu nhập.



Vai trò Quản trị viên (Phụ trách: SV1 - Nguyễn Đăng Thành Nam)

4\. Dashboard Admin

&#x20;  - Tệp: pages/admin-dashboard.html

&#x20;  - Quyền CRUD: Đọc (R)

&#x20;  - Chức năng: Thống kê tổng số tài khoản, tác phẩm, bài viết và nhật ký hoạt động toàn hệ thống.

5\. Quản lý tài khoản và Lớp học

&#x20;  - Tệp: pages/admin-user-management.html

&#x20;  - Quyền CRUD: Tạo, Đọc, Sửa, Vô hiệu hóa (C/R/U/D)

&#x20;  - Chức năng: Tạo tài khoản, gán vai trò, phân lớp và khóa hoặc mở khóa tài khoản người dùng.

6\. Cấu hình thể loại và Chủ đề

&#x20;  - Tệp: pages/admin-config.html

&#x20;  - Quyền CRUD: Tạo, Đọc, Sửa (C/R/U)

&#x20;  - Chức năng: Quản lý danh mục thể loại văn học (thơ, truyện ngắn, ký, kịch) và chủ đề chương trình.



Vai trò Học sinh (Phụ trách: SV2 - \[Hoàng Gia Lương])

7\. Dashboard Học sinh

&#x20;  - Tệp: pages/student-dashboard.html

&#x20;  - Quyền CRUD: Đọc (R)

&#x20;  - Chức năng: Thống kê tác phẩm đã đọc, danh sách bài viết đã nộp, điểm số và tiến độ ôn tập.

8\. Khám phá tác phẩm và Bản đồ nhân vật

&#x20;  - Tệp: pages/student-work-view.html

&#x20;  - Quyền CRUD: Đọc (R)

&#x20;  - Chức năng: Đọc nội dung văn bản tác phẩm, tìm kiếm, lọc và tương tác trực tiếp trên bản đồ nhân vật/sự kiện.

9\. Lập dàn ý bài văn

&#x20;  - Tệp: pages/student-outline.html

&#x20;  - Quyền CRUD: Tạo, Đọc, Sửa (C/R/U)

&#x20;  - Chức năng: Xây dựng dàn ý văn nghị luận theo từng bước dựa trên khung luận điểm/luận cứ gợi ý.

10\. Làm bài viết và Nộp bài

&#x20;   - Tệp: pages/student-writing.html

&#x20;   - Quyền CRUD: Tạo, Đọc (C/R)

&#x20;   - Chức năng: Soạn thảo bài viết theo đề giáo viên giao, nộp bài trước hạn và xem điểm kèm nhận xét.

11\. Quiz ôn tập tác phẩm

&#x20;   - Tệp: pages/student-quiz.html

&#x20;   - Quyền CRUD: Tạo, Đọc (C/R)

&#x20;   - Chức năng: Trả lời câu hỏi trắc nghiệm đố nhanh theo tác phẩm, chấm điểm tự động và xem giải thích.



Vai trò Giáo viên (Phụ trách: SV3 - \[Bùi Thành Đạt])

12\. Dashboard Giáo viên

&#x20;   - Tệp: pages/teacher-dashboard.html

&#x20;   - Quyền CRUD: Đọc (R)

&#x20;   - Chức năng: Tổng quan sĩ số lớp phụ trách, danh sách bài nộp chờ chấm và phổ điểm viết của học sinh.

13\. Quản lý tác phẩm và Bản đồ

&#x20;   - Tệp: pages/teacher-work-manage.html

&#x20;   - Quyền CRUD: Tạo, Đọc, Sửa, Xóa/Lưu trữ (C/R/U/D)

&#x20;   - Chức năng: Thêm mới, chỉnh sửa văn bản tác phẩm và thiết lập các mắt xích nhân vật, sự kiện trên bản đồ.

14\. Quản lý khung dàn ý gợi ý

&#x20;   - Tệp: pages/teacher-outline-build.html

&#x20;   - Quyền CRUD: Tạo, Đọc, Sửa, Xóa/Lưu trữ (C/R/U/D)

&#x20;   - Chức năng: Tạo đề bài và thiết kế cấu trúc khung dàn ý mẫu hỗ trợ học sinh làm bài.

15\. Giao bài viết

&#x20;   - Tệp: pages/teacher-assignment.html

&#x20;   - Quyền CRUD: Tạo, Đọc, Sửa (C/R/U)

&#x20;   - Chức năng: Giao đề bài viết cho từng lớp, thiết lập hạn nộp và theo dõi trạng thái nộp bài.

16\. Chấm và phản hồi bài viết

&#x20;   - Tệp: pages/teacher-grading.html

&#x20;   - Quyền CRUD: Đọc, Sửa (R/U)

&#x20;   - Chức năng: Đọc bài làm của học sinh, chấm điểm theo thang điểm và ghi nhận xét chi tiết.



II. MÀN HÌNH DÙNG CHUNG VÀ ĐIỀU HƯỚNG HỆ THỐNG

\- Đăng nhập (pages/login.html), Quên mật khẩu (pages/forgot-password.html), Hồ sơ cá nhân (pages/profile.html), Cài đặt (pages/settings.html), Thông báo (pages/notifications.html), Trang báo lỗi phân quyền và không tìm thấy trang (pages/403.html, pages/404.html).

