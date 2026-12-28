VĂNFLOW - HỆ THỐNG HỖ TRỢ GIẢNG DẠY VÀ HỌC TẬP MÔN Ngữ văn THPT



Học phần: Phát triển Ứng dụng Web cơ bản (CSE122)

Nhóm thực hiện: Thelast3 (3 thành viên)

Kho mã nguồn: https://github.com/NguyenDangThanhNam/cse122-vanflow-thelast3



1\. GIỚI THIỆU DỰ ÁN

VănFlow là ứng dụng Web Frontend đa vai trò hỗ trợ giảng dạy và học tập chuyên ngành Ngữ văn THPT. Hệ thống giải quyết trực tiếp các khó khăn trong việc tiếp cận tác phẩm văn học dài và rèn luyện kỹ năng viết văn nghị luận:

\- Trực quan hóa tác phẩm: Chuyển đổi nội dung văn bản thành bản đồ nhân vật và chuỗi sự kiện tương tác bằng DOM và SVG.

\- Hỗ trợ lập dàn ý và viết bài: Cung cấp khung gợi ý luận điểm, luận cứ theo từng bước để Học sinh triển khai bài nghị luận mạch lạc.

\- Số hóa quy trình giao và chấm bài: Giáo viên đăng tải học liệu, giao đề có hạn nộp, chấm điểm và phản hồi trực tiếp trên hệ thống.

\- Ôn tập nhanh: Hệ thống câu hỏi trắc nghiệm (Quiz) kèm giải thích chi tiết giúp Học sinh tự đánh giá mức độ hiểu bài.



2\. CÔNG NGHỆ VÀ KIẾN TRÚC

\- Giao diện (Frontend): HTML5 ngữ nghĩa, CSS3 (hệ thống biến Design Tokens, Responsive đa thiết bị).

\- Xử lý logic và Tương tác: JavaScript thuần (ES6+), thao tác DOM động, vẽ sơ đồ quan hệ nhân vật bằng SVG, kiểm tra hợp lệ biểu mẫu (Form Validation), tìm kiếm và lọc dữ liệu theo thời gian thực.

\- Lưu trữ và Giả lập dữ liệu: Tệp dữ liệu gốc db.json kết hợp Mock API và LocalStorage để duy trì đầy đủ các thao tác CRUD (Tạo, Đọc, Sửa, Xóa/Lưu trữ) cho 10 thực thể dữ liệu.



3\. CẤU TRÚC THƯ MỤC DỰ ÁN

vanflow-cse122/

&#x20; index.html (Trang chủ dành cho Khách)

&#x20; db.json (Dữ liệu mẫu khởi tạo cho toàn bộ hệ thống)

&#x20; css/ (Hệ thống định dạng giao diện: tokens.css, style.css, responsive.css)

&#x20; js/ (Xử lý nghiệp vụ: api.js, auth.js, main.js và thư mục modules/)

&#x20; pages/ (Các màn hình nghiệp vụ theo vai trò)

&#x20; docs/ (Tài liệu phân tích đề tài, bảng kiểm kê màn hình, phân công)

&#x20; design/ (Liên kết thiết kế giao diện Canva/Figma)



4\. DANH SÁCH 16 MÀN HÌNH VÀ PHÂN CÔNG NHÓM



Vai trò Khách (Phụ trách: SV1 - Nguyễn Đăng Thành Nam)

1\. Trang chủ Khách: index.html (Quyền: Đọc)

2\. Preview tác phẩm mẫu: pages/visitor-preview.html (Quyền: Đọc)

3\. Đăng ký tài khoản: pages/register.html (Quyền: Tạo)



Vai trò Quản trị viên (Phụ trách: SV1 - Nguyễn Đăng Thành Nam)

4\. Dashboard Admin: pages/admin-dashboard.html (Quyền: Đọc)

5\. Quản lý tài khoản và Lớp: pages/admin-user-management.html (Quyền: Tạo, Đọc, Sửa, Xóa)

6\. Cấu hình thể loại và Chủ đề: pages/admin-config.html (Quyền: Tạo, Đọc, Sửa)



Vai trò Giáo viên (Phụ trách: SV2 - Hoàng Gia Lương)

7\. Dashboard Giáo viên: pages/teacher-dashboard.html (Quyền: Đọc)

8\. Quản lý tác phẩm và Cảnh tương tác: pages/teacher-work-manage.html (Quyền: Tạo, Đọc, Sửa, Xóa)

9\. Quản lý khung dàn ý: pages/teacher-outline-build.html (Quyền: Tạo, Đọc, Sửa, Xóa)

10\. Giao bài viết: pages/teacher-assignment.html (Quyền: Tạo, Đọc, Sửa)

11\. Chấm và phản hồi bài viết: pages/teacher-grading.html (Quyền: Đọc, Sửa)



Vai trò Học sinh (Phụ trách: SV3 - Bùi Thành Đạt)

12\. Dashboard Học sinh: pages/student-dashboard.html (Quyền: Đọc)

13\. Khám phá tác phẩm và Phòng thí nghiệm tâm lý: pages/student-work-view.html (Quyền: Đọc)

14\. Lập dàn ý tương tác: pages/student-outline.html (Quyền: Tạo, Đọc, Sửa, Xóa)

15\. Làm bài viết và Nộp bài: pages/student-writing.html (Quyền: Tạo, Đọc, Sửa)

16\. Quiz ôn tập tác phẩm: pages/student-quiz.html (Quyền: Tạo, Đọc)



5\. HƯỚNG DẪN CHẠY DỰ ÁN TRÊN MÁY CÁ NHÂN

Do ứng dụng đọc dữ liệu khởi tạo từ tệp db.json qua Fetch API, cần chạy dự án thông qua máy chủ cục bộ (Local Server) để tránh lỗi chặn bảo mật của trình duyệt:

1\. Tải kho mã nguồn về máy: git clone https://github.com/NguyenDangThanhNam/cse122-vanflow-thelast3.git

2\. Mở thư mục dự án bằng Visual Studio Code.

3\. Cài đặt tiện ích mở rộng Live Server (tác giả Ritwick Dey).

4\. Chuột phải vào tệp index.html ở thư mục gốc và chọn Open with Live Server (hoặc nhấn nút Go Live ở góc dưới bên phải VS Code).



6\. QUY TRÌNH QUẢN LÝ MÃ NGUỒN (GIT WORKFLOW)

\- main: Nhánh ổn định chứa phiên bản hoàn thiện theo từng mốc nộp bài.

\- dev: Nhánh tích hợp chính dùng để gộp các tính năng từ thành viên trước khi kiểm thử và đưa lên main.

