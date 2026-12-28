# BÁO CÁO SỬ DỤNG AI — DỰ ÁN VĂNFLOW (BTL-08 / CSE122)

- **Tên dự án:** VănFlow — Nền tảng Học tập, Khám phá Tác phẩm & Viết Văn Ngữ văn THPT
- **Nhóm thực hiện:** TheLast3 (Nguyễn Đăng Thành Nam, Hoàng Gia Lương, Bùi Thành Đạt)
- **Học phần:** Phát triển Ứng dụng Web cơ bản (CSE122)
- **Phiên bản áp dụng:** v2.3.0

---

## 1. Công cụ AI đã sử dụng

| STT | Công cụ AI | Phạm vi sử dụng |
| --- | --- | --- |
| 1 | **Antigravity / Gemini** | Hỗ trợ rà soát kiến trúc HTML/CSS/JS thuần, kiểm tra tuân thủ BTL-08, đối chiếu schema `db.json`, refactor code tách CSS inline, tối ưu Sơ đồ SVG và luồng fallback. |
| 2 | **Puter.js v2 SDK** (tích hợp trong sản phẩm) | Cung cấp kênh gọi LLM đa model (`claude-sonnet-4`, `claude-3-7-sonnet`, `gpt-4o`, `gemini-2.5-flash`) cho ngăn kéo Trợ lý AI Văn học và các bước gợi ý mở rộng ở AI-1, AI-3. |

---

## 2. Các prompt tiêu biểu đã dùng

1. **Rà soát cấu trúc & cô lập dữ liệu:**
   - *"Quét dự án, lập bản đồ liên kết giữa các file HTML/JS/CSS và kiểm toán lỗi cô lập dữ liệu theo `userId` và `classCode` trên Dashboard, Lớp học, Chấm bài và Thông báo."*
2. **Nâng cấp Sơ đồ SVG tương tác theo BTL-08 (Mục 11 & 22):**
   - *"Không ẩn chết sơ đồ SVG khi tác phẩm có Phòng thí nghiệm cảnh; dựng thanh chuyển 2 tab với Sơ đồ SVG tương tác làm tab mặc định, bổ sung tooltip nổi bám chuột cho cả node và cạnh quan hệ, đảm bảo 14 tác phẩm đều có đủ `workNodes` và `characters`."*
3. **Chuẩn hóa luồng lỗi & fallback AI (Mục 8 & 12):**
   - *"Bổ sung luồng xử lý lỗi và chế độ dự phòng cho AI-1, AI-2, AI-3: không nuốt lỗi trong `catch`, hiển thị cảnh báo rõ nguyên nhân kèm các nút Thử lại, Chỉnh sửa, Dùng thủ công, Bỏ qua và Báo cáo."*
4. **Chuẩn hóa dữ liệu mẫu & thuật ngữ đề bài:**
   - *"Kiểm tra đủ 9 thực thể trong `db.json`, đảm bảo mọi bản ghi có `id`, `createdAt`, `updatedAt`, đồng bộ thuật ngữ Ngữ văn THPT (Học sinh, Giáo viên, lớp 12A1–11A1) mà không làm vỡ khóa vai trò nội bộ."*

---

## 3. Các phần có sự hỗ trợ của AI

- **Trực quan hóa SVG & Phòng thí nghiệm cảnh:** Hỗ trợ viết hàm tính `viewBox` động, đồng bộ highlight 2 chiều giữa đoạn trích văn bản và node SVG, tooltip nổi bám tọa độ chuột, và giao diện kéo thả kính lúp soi nội tâm / nối cặp motif.
- **Tầng dữ liệu & Mock API (`js/api.js`, `db.json`):** Hỗ trợ bổ sung dữ liệu `characters` còn thiếu cho các tác phẩm `wk-7` đến `wk-14`, chuẩn hóa trường `createdAt`/`updatedAt` cho toàn bộ 9 thực thể và cơ chế tự fallback sang `localStorage` khi triển khai tĩnh.
- **Tối ưu giao diện & Responsive (`css/style.css`, `css/responsive.css`):** Hỗ trợ chuẩn hóa biến màu Light Mode (Navy Slate + Cool Light) song song Dark Sepia, gom CSS inline tĩnh ra stylesheet chung.
- **Kiểm toán kỹ thuật:** Hỗ trợ dò link 404, kiểm tra khớp ID DOM giữa HTML và JS, và kiểm tra cân bằng cú pháp JS/CSS.

---

## 4. Các phần nhóm tự thiết kế & chỉnh sửa thủ công

- **Phân tích nghiệp vụ & lát cắt dọc 4 vai trò:** Nhóm tự xác định luồng Khách, Học sinh, Giáo viên, Quản trị viên và phân công rõ 16 màn hình chính + 7 màn hình dùng chung (theo `docs/team-assignment.md` và `docs/screen-list.md`).
- **Ngữ liệu văn học chuẩn SGK THPT:** Nhóm tự tuyển chọn 14 tác phẩm trọng tâm, kiểm duyệt câu chữ đoạn trích nguyên tác để các cụm trích dẫn (`quoteRef`, `excerptAnchorText`) khớp chính xác từng dấu câu.
- **Quy tắc phân quyền & cô lập tài khoản:** Nhóm tự thiết kế cơ chế kiểm tra mã lớp hợp lệ (`VF-12A1`, `VF-12A2`, `VF-11A1`), khóa truy cập chéo vai trò (`403.html`), cô lập cache `localStorage` theo `user.id` và tách riêng gói bàn giao của từng thành viên.
- **Kiểm thử thủ công trên trình duyệt:** Tự chạy thử luồng đăng ký, tham gia lớp, lập dàn ý, nộp bài đúng hạn/nộp muộn, chấm điểm Rubric và kiểm duyệt cảnh QTV.

---

## 5. Các lỗi AI từng tạo ra & cách nhóm hiệu chỉnh

| STT | Lỗi phát sinh từ AI | Cách phát hiện & khắc phục |
| --- | --- | --- |
| 1 | Ẩn luôn `#vf-legacy-map-panel` (Sơ đồ SVG) khi tác phẩm có `interactiveLab`, làm lệch yêu cầu bắt buộc hiển thị Sơ đồ SVG của BTL-08. | Chuyển sang cơ chế 2 tab, đặt **Sơ đồ SVG tương tác** làm tab mặc định và giữ Phòng thí nghiệm cảnh ở tab thứ hai. |
| 2 | Nuốt lỗi bằng `catch (_) {}` trong AI-1 (`outline-builder.js`) và AI-3 (`work-map.js`), khiến người dùng không biết khi AI mở rộng gián đoạn. | Bắt lỗi tường minh vào `aiErrorMsg`, hiển thị khung cảnh báo `.vf-ai-fallback-box` kèm đủ nút `Thử lại`, `Chỉnh sửa`, `Dùng thủ công`, `Bỏ qua`, `Báo cáo`. |
| 3 | Trỏ nhầm 2 đường dẫn thông báo tới `./student-essay.html` (404) thay vì `./student-writing.html`, và sót nhánh trạng thái `late` trong trình soạn bài. | Đổi lại đúng `./student-writing.html`, bổ sung nhánh xử lý `status === 'late'` và trạng thái lọc rỗng `renderEmptyFilteredTask()`. |
| 4 | Sót 1 dòng thừa khi chèn hàm tooltip nổi trong `work-map.js` gây lệch ngoặc `bracesDiff=1`. | Chạy bộ kiểm tra cân bằng ngoặc (regex-aware) phát hiện ngay, xóa dòng thừa và xác nhận `bracesDiff=0, parensDiff=0`. |
| 5 | Dùng biến toàn cục `open` thay vì `isHidden` khi đổi nhãn nút "Xem đề bài / Ẩn đề bài" trong `teacher-grading.js`. | Sửa trực tiếp thành `isHidden ? 'Ẩn đề bài' : 'Xem đề bài'`. |

---

## 6. Quy trình kiểm chứng & nghiệm thu

1. **Kiểm tra cấu trúc & đường dẫn:** Đối chiếu toàn bộ 23 màn hình (16 chính + 7 dùng chung) trong `pages/` và `index.html`; kiểm tra 100% ID DOM được các module JS gọi đều tồn tại trong HTML tương ứng.
2. **Kiểm tra dữ liệu `db.json`:** Parse JSON hợp lệ, xác minh đủ 9 thực thể (`users`, `genres`, `works`, `characters`, `workNodes`, `outlines`, `writingTasks`, `essaySubmissions`, `quizResults`), 14 tác phẩm đều có đủ `characters` và `workNodes`, mọi bản ghi có `id`, `createdAt`, `updatedAt`.
3. **Kiểm tra cú pháp JS & CSS:** Chạy trình kiểm tra cân bằng dấu ngoặc (`{}`, `()`, `[]`) có phân tách chuỗi/comment/regex trên toàn bộ file `.js` và `css/style.css`, `css/responsive.css`.
4. **Kiểm tra phân tách gói bàn giao & Git:** Xác nhận `dat-files/` và `dat-files.zip` được cấu hình trong `.gitignore`, các file của thành viên Bùi Thành Đạt không bị sửa ngoài phạm vi trong nhánh làm việc chung.

---

## 7. Bài học rút ra khi làm việc với AI

- **AI mạnh về tốc độ dựng khung và refactor lặp lại**, nhưng dễ làm lệch yêu cầu đề bài nếu không khóa rõ ràng phạm vi (ví dụ: tự ý ẩn Sơ đồ SVG hoặc đổi thuật ngữ miền bài toán).
- **Luôn kiểm chứng sau mỗi lần AI sửa file:** Kiểm tra cú pháp, đối chiếu ID HTML–JS và đọc lại diff từng vùng sửa giúp chặn sớm lỗi sót dòng hoặc nuốt ngoại lệ.
- **Tách công việc theo lát cắt nhỏ** giúp kiểm soát rủi ro tốt hơn, dễ nghiệm thu từng phần và không làm vỡ liên kết giữa các vai trò.

---

## 8. Phân định rõ tính năng Thật (Real) và Mô phỏng (Mock)

| Nhóm tính năng | Trạng thái | Mô tả cụ thể trong VănFlow |
| --- | --- | --- |
| **Lưu trữ dữ liệu CRUD** | **Mock (LocalStorage / JSON Server)** | Mặc định gọi JSON Server ở `localhost:3000` nếu đang bật; khi triển khai bản tĩnh (GitHub Pages / Vercel / Netlify) tự động fallback sang dữ liệu nhúng + `localStorage['vanflow_db_v1']`, hỗ trợ đầy đủ Create / Read / Update / Delete cục bộ theo trình duyệt. |
| **Xác thực & Phân quyền** | **Mock (Client-side Session)** | Kiểm tra đăng nhập, khóa tài khoản, mã lớp mời và chặn quyền (`requireRole`, chuyển hướng `403.html`) xử lý tại client (`js/auth.js`), không dùng backend JWT/OAuth thật. |
| **Sơ đồ SVG tương tác & Phòng thí nghiệm cảnh** | **Thật (Client-side Logic)** | Vẽ SVG động từ `workNodes`, pan/zoom, lọc loại node, tooltip nổi bám chuột, highlight 2 chiều với đoạn trích, kéo thả kính lúp soi nội tâm và nối dây SVG hoàn toàn chạy thật bằng JS/SVG thuần. |
| **Trợ lý AI Văn học & AI-1 / AI-3** | **Lai (Real LLM qua Puter.js + Fallback Local SGK)** | Khi người dùng kết nối Puter.js có mạng sẽ gọi LLM thật (streaming); khi offline, chưa kết nối hoặc lỗi mạng sẽ tự động chuyển sang chế độ dự phòng nội bộ từ dữ liệu SGK `db.json` kèm hộp cảnh báo và nút thao tác fallback. |
| **AI-2 Chấm sơ bộ Rubric** | **Mô phỏng quy tắc (Rule-based Heuristic)** | Phân tích thật trên văn bản bài làm của học sinh (đếm từ, đếm đoạn, phát hiện lặp từ và tô sáng `<mark>`, kiểm tra dấu trích dẫn `“...”`) để gợi ý điểm Rubric 3 tiêu chí; không gọi API chấm văn từ máy chủ ngoài. |
| **Thông báo & Nhật ký hoạt động** | **Mock (Client-side Storage)** | Tổng hợp động từ dữ liệu bài tập, bài nộp, đề xuất kiểm duyệt cảnh và trạng thái đã đọc lưu tách biệt theo `userId` trong `localStorage`. |
