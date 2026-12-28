# BÁO CÁO SỬ DỤNG AI — DỰ ÁN VĂNFLOW (BTL-08 / CSE122)

- **Tên dự án:** VănFlow — Nền tảng Học tập, Khám phá Tác phẩm & Viết Văn Ngữ văn THPT
- **Học phần:** Phát triển Ứng dụng Web cơ bản (CSE122)
- **Phiên bản áp dụng:** `v2.3.3-m3` *(theo các commit cache-bust mới nhất như `9fb057c`, `b3e89c1`; lưu ý `index.html` vẫn đang gắn `?v=2.3.0-m3`)*
- **Nhóm thực hiện:** **TheLast3** (hiện còn 2 thành viên):
  - `SV1` — **Nguyễn Đăng Thành Nam** (`NguyenDangThanhNam`, MSV `2551261058`, Nhóm trưởng)
  - `SV2` — **Bùi Thành Đạt** (`santopalo313`)
- **Ghi chú nhân sự:** Thành viên **Hoàng Gia Lương** đã rút học phần/hủy môn trước Mốc 3 (0 commit trong lịch sử Git). Toàn bộ chức năng và màn hình vai trò Giáo viên vẫn được giữ nguyên trong sản phẩm và do `SV1` và `SV2` tiếp nhận, duy trì trung thực theo phân công mới tại `docs/team-assignment.md`.

---

## 1. Công cụ AI đã sử dụng

Tách rõ 2 lớp công cụ AI:

### 1.1. AI hỗ trợ phát triển phần mềm (Development Tooling)

| STT | Công cụ AI | Phạm vi sử dụng |
| --- | --- | --- |
| 1 | **Google Antigravity** *(IDE / AI Agent)* | Đọc ngữ cảnh repo qua `.agent/rules/context_rules.md`, rà soát đa file, kiểm tra kiến trúc HTML/CSS/JS thuần, dò lỗi đường dẫn tương đối/404, đối chiếu `git status`/`git diff`/`git log` và schema `db.json`. *(Ghi chú: `[Tự điền tên model/phiên bản cụ thể đã chọn nếu cần]`)* |
| 2 | **Gemini** | Hỗ trợ phân tích yêu cầu BTL-08, thiết kế prompt kiểm tra/sửa lỗi, rà soát quy trình Git và đồng bộ nội dung tài liệu. *(Ghi chú: `[Tự điền tên model/phiên bản cụ thể đã chọn nếu cần]`)* |

### 1.2. AI tích hợp trong sản phẩm VănFlow (Runtime Features)

| STT | Thành phần trong web | Cơ chế / Công nghệ |
| --- | --- | --- |
| 1 | **AI Drawer (Trợ lý AI Văn học)** — `js/main.js` | Dùng **Puter.js v2 SDK** gọi LLM đa model (`claude-sonnet-4`, `claude-3-7-sonnet`, `gpt-4o`, `gemini-2.5-flash` theo danh sách cấu hình trong `js/main.js`) kết hợp chế độ dự phòng nội bộ từ kho ngữ liệu `db.json`. |
| 2 | **AI-1 (Gợi ý dàn ý 3 phần)** — `js/modules/outline-builder.js` | Luồng 7 bước (`Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save`), gọi `VanFlowUI.askLiteratureAI` kèm khung dự phòng SGK khi offline/lỗi. |
| 3 | **AI-2 (Chấm sơ bộ Rubric)** — `js/modules/teacher-grading.js` | Chấm gợi ý dựa trên quy tắc (rule-based heuristic) trực tiếp trên bài làm (đếm từ, đoạn, lặp từ, dấu trích dẫn), không gọi API LLM ngoài. |
| 4 | **AI-3 (Tóm tắt / khai thác tác phẩm)** — `js/modules/work-map.js` | Luồng 7 bước kết hợp `VanFlowUI.askLiteratureAI` và fallback trực tiếp từ dữ liệu chủ đề/nhân vật trong `db.json`. |

---

## 2. Các prompt tiêu biểu đã dùng

### 2.1. Các prompt đã ghi nhận từ giai đoạn xây dựng

1. **Rà soát cấu trúc & cô lập dữ liệu:**
   - *"Quét dự án, lập bản đồ liên kết giữa các file HTML/JS/CSS và kiểm toán lỗi cô lập dữ liệu theo `userId` và `classCode` trên Dashboard, Lớp học, Chấm bài và Thông báo."*
2. **Nâng cấp Sơ đồ SVG tương tác theo BTL-08 (Mục 11 & 22):**
   - *"Không ẩn chết sơ đồ SVG khi tác phẩm có Phòng thí nghiệm cảnh; dựng thanh chuyển 2 tab với Sơ đồ SVG tương tác làm tab mặc định, bổ sung tooltip nổi bám chuột cho cả node và cạnh quan hệ, đảm bảo 14 tác phẩm đều có đủ `workNodes` và `characters`."*
3. **Chuẩn hóa luồng lỗi & fallback AI (Mục 8 & 12):**
   - *"Bổ sung luồng xử lý lỗi và chế độ dự phòng cho AI-1, AI-2, AI-3: không nuốt lỗi trong `catch`, hiển thị cảnh báo rõ nguyên nhân kèm các nút Thử lại, Chỉnh sửa, Dùng thủ công, Bỏ qua và Báo cáo."*
4. **Chuẩn hóa dữ liệu mẫu & thuật ngữ đề bài:**
   - *"Kiểm tra đủ các thực thể trong `db.json`, đảm bảo mọi bản ghi có `id`, `createdAt`, `updatedAt`, đồng bộ thuật ngữ Ngữ văn THPT (Học sinh, Giáo viên, lớp 12A1–11A1) mà không làm vỡ khóa vai trò nội bộ."*

### 2.2. Nhóm prompt tóm tắt ở giai đoạn Mốc 3 (theo mục tiêu)

- **Kiểm tra chỉ đọc đối chiếu Mốc 3 & Mốc 4:** Yêu cầu kiểm tra tình trạng Git, thống kê commit/commit JS theo tác giả, rà soát tầng JS/Mock API, CRUD 4 vai trò, trực quan hóa, luồng AI 7 bước và tài liệu triển khai mà không sửa file.
- **Truy vết SVG & đường dẫn tương đối cho GitHub Pages:** Rà soát nơi nhúng `VanFlowSvgMap`/`svg-map-engine.js`, `assets/logo.svg`, quét đường dẫn tuyệt đối (`/`) trong HTML/CSS/JS và kiểm tra liên kết 404.
- **Cập nhật tài liệu & phân công nhóm 2 người:** Đồng bộ nhánh local `dev` từ `origin/main` và cập nhật `README.md`, `docs/team-assignment.md`, `docs/screen-list.md`, `docs/project-proposal.md` sau khi thành viên Hoàng Gia Lương rút học phần.
- **Sửa và rà soát file theo vai trò:** Rà soát các lỗi nghiệp vụ cụ thể ở vai trò Học sinh, Hồ sơ, Quản trị viên và Giáo viên theo từng commit nhỏ.

---

## 3. Các phần có sự hỗ trợ của AI

*(Đối chiếu trực tiếp theo file thực tế có trên ổ đĩa; **không** tồn tại `<canvas>` hay `flashcard` trong repo.)*

- **Giao diện & màn hình (31 file HTML):** `index.html` + **30** file trong `pages/` cho đủ 4 vai trò (Khách, Quản trị viên, Giáo viên, Học sinh) và các trang dùng chung.
- **Kiến trúc JS module (`js/modules/` — 9 file):** `admin.js`, `essay-editor.js`, `outline-builder.js`, `student-basic.js`, `svg-map-engine.js`, `teacher-grading.js`, `teacher-manage.js`, `visitor-auth.js`, `work-map.js` (cùng lõi `js/api.js`, `js/auth.js`, `js/icons.js`, `js/main.js`).
- **Trực quan hóa SVG & ôn tập:** Engine `VanFlowSvgMap` (`js/modules/svg-map-engine.js`, đang nhúng ở 4 trang: `admin-config.html`, `student-work-view.html`, `teacher-work-manage.html`, `visitor-preview.html`), `work-map.js` (timeline lanes, highlight 2 chiều với đoạn trích, kéo thả kính lúp X-ray `initXrayLensDrag`), SVG rời `assets/logo.svg` và mini-quiz (`pages/student-quiz.html` + `initStudentQuiz` trong `student-basic.js`).
- **Tầng dữ liệu & Mock API (`js/api.js`, `db.json`):** `db.json` gồm **14 collection**: `users` (8), `classes` (4), `notifications` (5), `systemUpdates` (4), `learningProgress` (4), `quizzes` (6), `genres` (6), `works` (14 — cả 14 có `interactiveLab`), `characters` (19), `workNodes` (57), `outlines` (6), `writingTasks` (8), `essaySubmissions` (6), `quizResults` (6).
- **Tối ưu giao diện & Responsive (`css/tokens.css`, `css/style.css`, `css/responsive.css`):** Chuẩn hóa Light Mode song song Dark Sepia, tách CSS inline tĩnh ra stylesheet chung.
- **Kiểm toán kỹ thuật:** Dò link 404, quét đường dẫn tương đối, đối chiếu ID DOM và kiểm tra cân bằng cú pháp JS/CSS.

---

## 4. Các phần nhóm tự thiết kế & chỉnh sửa thủ công

### 4.1. Thống kê đóng góp thực tế theo `git log`

| Tác giả (tên + email Git) | Tổng commit | Commit chạm file `.js` | Ghi chú |
| --- | :---: | :---: | --- |
| `NguyenDangThanhNam <namkobaka0507@gmail.com>` | **36** | **21** | SV1 — Nhóm trưởng (Core, Khách, QTV, Quản lý GV tiếp nhận) |
| `santopalo313 <datbuithanh0@gmail.com>` | **13** | **4** | SV2 — Học sinh, Hồ sơ, Chấm bài GV & Cài đặt/Thông báo tiếp nhận |
| Hoàng Gia Lương | **0** | **0** | Đã hủy học phần trước Mốc 3 (không có commit giả) |

### 4.2. Các đầu việc kiểm soát thủ công của nhóm

- **Khóa phạm vi & review diff trước khi commit/push:** Yêu cầu kiểm tra chỉ đọc khi rà soát repo, tự đọc lại `git status` và `git diff` trước khi lưu/đẩy mã nguồn.
- **Sửa lỗi nghiệp vụ cụ thể (ghi nhận trực tiếp trong lịch sử commit):**
  - Hồ sơ & lớp học: sửa bảng `classes`, ưu tiên `c.code`, dùng đúng `STORAGE_KEY` (`9fb057c`).
  - Phân quyền & tiến độ Học sinh: bổ sung `requireRole`, đọc `completedAt`, xử lý trạng thái nộp muộn `late` (`389945f`, `11be6d0`, `339d74b`).
  - Bài thi & trắc nghiệm: sửa lưu bài thi sang `essaySubmissions` kèm fallback điểm (`34c76f9`), sửa lỗi chia 0 ở quiz (`339d74b`).
  - Quản trị viên: sửa đọc đúng bảng `essaySubmissions` thay vì `submissions` trong modal hồ sơ (`47b37eb`).
  - Liên kết & điều hướng: sửa link nhập mã lớp sang `student-classes.html` (`8e0b7eb`), sửa link thông báo 404 (`339d74b`).
  - Đồng bộ nhánh & phân công: tách nhánh local `dev` từ `origin/main` và phân chia lại các màn hình Giáo viên cho `SV1` / `SV2` sau khi Hoàng Gia Lương rút môn.
- **Ngữ liệu văn học chuẩn SGK THPT:** Tuyển chọn 14 tác phẩm trọng tâm và kiểm duyệt đoạn trích nguyên tác để các neo trích dẫn (`quoteRef`, `excerptAnchorText`) khớp chính xác.

---

## 5. Các lỗi AI từng tạo ra & cách nhóm hiệu chỉnh

| STT | Lỗi / Vấn đề phát sinh | Cách phát hiện & khắc phục |
| --- | --- | --- |
| 1 | Ẩn luôn `#vf-legacy-map-panel` (Sơ đồ SVG) khi tác phẩm có `interactiveLab`, làm lệch yêu cầu hiển thị Sơ đồ SVG. | Chuyển sang cơ chế 2 tab, đặt **Sơ đồ SVG tương tác** làm tab mặc định và giữ Phòng thí nghiệm cảnh ở tab thứ hai. |
| 2 | Nuốt lỗi bằng `catch (_) {}` trong AI-1 (`outline-builder.js`) và AI-3 (`work-map.js`), khiến người dùng không biết khi AI mở rộng gián đoạn. | Bắt lỗi tường minh vào `aiErrorMsg`, hiển thị `.vf-ai-fallback-box` kèm nút `Thử lại`, `Chỉnh sửa`, `Dùng thủ công`, `Bỏ qua`, `Báo cáo`. |
| 3 | Trỏ nhầm 2 đường dẫn thông báo tới `./student-essay.html` (404) thay vì `./student-writing.html`, và sót nhánh trạng thái `late`. | Đổi lại đúng `./student-writing.html`, bổ sung nhánh `status === 'late'` và trạng thái lọc rỗng `renderEmptyFilteredTask()`. |
| 4 | Sót 1 dòng thừa khi chèn hàm tooltip nổi trong `work-map.js` gây lệch ngoặc `bracesDiff=1`. | Chạy bộ kiểm tra cân bằng ngoặc (regex-aware) phát hiện ngay, xóa dòng thừa và xác nhận `bracesDiff=0, parensDiff=0`. |
| 5 | Dùng biến toàn cục `open` thay vì `isHidden` khi đổi nhãn nút "Xem đề bài / Ẩn đề bài" trong `teacher-grading.js`. | Sửa trực tiếp thành `isHidden ? 'Ẩn đề bài' : 'Xem đề bài'`. |
| 6 | `README.md` từng ghi cũ "16 màn hình" trong khi thực tế repo có **31 file HTML** (`index.html` + 30 file trong `pages/`). | Đã kiểm kê lại toàn bộ ổ đĩa và cập nhật đồng bộ sang 31 màn hình ở `README.md`, `docs/screen-list.md`, `docs/team-assignment.md`, `docs/project-proposal.md`. |
| 7 | Nhánh `origin/dev` từng tụt sau `origin/main` 47 commit do các thay đổi trước đẩy thẳng lên `main`. | Đã kiểm tra `origin/main..origin/dev` (0 commit riêng) và tạo lại nhánh local `dev` từ `origin/main` để tiếp tục làm việc đúng quy trình. |
| 8 | AI Drawer (`js/main.js`) từng chỉ hiển thị khối Explanation và 3 nút `Chấp nhận & Lưu / Chỉnh sửa / Từ chối` khi `reply.length > 40`. | Đã chỉnh sang kiểm tra phản hồi hợp lệ không phải thông báo lỗi (`trimmedReply && !isErrorReply`) để mọi câu trả lời hợp lệ đều hiển thị đủ 7 bước tương tác. |
| 10 | Lỗi nhỏ ở phần tiếp nhận SV2: nút **Đặt lại bộ lọc** ở `pages/notifications.html` quên reset dropdown `#notif-type-filter`; `js/modules/teacher-grading.js` có race condition khi chuyển bài lúc AI-2 đang chạy (550ms) và chưa gọi `selectSubmission(null)` khi danh sách bài rỗng. | Đã reset `#notif-type-filter.value = 'all'` (có kiểm tra null), thêm chặn `if (selectedSubId !== runSubId) return;` + mở lại `aiRunBtn` khi đổi bài, và luôn gọi `selectSubmission(selectedSubId)` khi khởi tạo. |
| 9 | Nhầm lẫn bản giải nén ZIP (không có thư mục `.git`) với bản `git clone` khi kiểm tra lịch sử commit và nhánh. | Luôn xác minh Git trực tiếp trên thư mục làm việc đã `git clone` có đầy đủ `.git`. |

---

## 6. Quy trình kiểm chứng & nghiệm thu

### 6.1. Đã thực hiện (có bằng chứng trong repo / lịch sử kiểm tra)

1. **Kiểm tra cấu trúc & đường dẫn:** Đối chiếu đủ **31 file HTML** (`index.html` + 30 file trong `pages/`) và **9 file** `js/modules/*.js`; quét đường dẫn tuyệt đối `/` trong HTML/CSS (0 kết quả) và xác nhận các tham chiếu trong JS đều có fallback tương đối cho GitHub Pages.
2. **Kiểm tra dữ liệu `db.json`:** Parse JSON hợp lệ, xác minh đủ **14 collection**, 14 tác phẩm đều có `interactiveLab`, 19 nhân vật và 57 `workNodes`.
3. **Kiểm tra cú pháp JS & CSS:** Chạy kiểm tra cân bằng ngoặc (`{}`, `()`, `[]`) có phân tách chuỗi/comment/regex trong quá trình sửa lỗi.
4. **Kiểm tra Git:** Đối chiếu `git status`, `git diff`, `git branch -a`, `git shortlog -sne --all` và thống kê commit JS trên nhánh `dev`.
5. **Test cục bộ theo commit:** Chạy kiểm tra thủ công các luồng sửa lỗi trước khi commit (thể hiện qua chuỗi commit `fix(...)` ở Mốc 3).

### 6.2. Đang chờ / Chưa thực hiện

- **Test thực tế bản deploy GitHub Pages công khai:** *Đang chờ* — cần kích hoạt GitHub Pages cho nhánh `main` và kiểm thử mở trực tiếp `https://nguyendangthanhnam.github.io/cse122-vanflow-thelast3/` (cùng các trang con trong `pages/`) để xác nhận nạp `db.json` và hoạt động đầy đủ sau reload.
- **Quay video thuyết trình / demo OBS:** *Chưa thực hiện* — `[Tự cập nhật trạng thái sau khi quay xong]`.
- **Hoàn tất merge nhánh `dev` → `main` & nộp báo cáo LMS:** *Đang chờ* — cần tự review diff, commit, push nhánh `dev` và tạo PR vào `main`.

---

## 7. Bài học rút ra khi làm việc với AI

- **AI mạnh về tốc độ dựng khung và rà soát lặp lại**, nhưng dễ làm lệch yêu cầu đề bài nếu không khóa rõ phạm vi (ví dụ: tự ý ẩn Sơ đồ SVG hoặc giữ số liệu cũ trong tài liệu).
- **Luôn kiểm chứng sau mỗi lần AI sửa file:** Đọc `git diff`, kiểm tra cú pháp và đối chiếu số liệu thật từ repo giúp chặn sớm lỗi sót dòng, lệch ngoặc hoặc ghi sai số lượng màn hình.
- **Tách công việc theo lát cắt nhỏ** giúp kiểm soát rủi ro tốt hơn, dễ nghiệm thu từng phần và không làm vỡ liên kết giữa các vai trò.

---

## 8. Phân định rõ tính năng Thật (Real) và Mô phỏng (Mock)

| Nhóm tính năng | Trạng thái | Mô tả cụ thể trong VănFlow |
| --- | --- | --- |
| **Lưu trữ dữ liệu CRUD** | **Mock (LocalStorage / JSON Server)** | Mặc định gọi JSON Server ở `http://localhost:3000` chỉ khi chạy trên `localhost`/`127.0.0.1`; khi triển khai tĩnh (GitHub Pages) tự động fallback sang `db.json` tương đối + seed nhúng + `localStorage['vanflow_db_v1']`, hỗ trợ Create / Read / Update / Delete cục bộ theo trình duyệt. |
| **Xác thực & Phân quyền** | **Mock (Client-side Session)** | Kiểm tra đăng nhập, khóa tài khoản, mã lớp mời và chặn quyền (`requireRole`, chuyển hướng `403.html`) xử lý tại client (`js/auth.js`), không dùng backend JWT/OAuth thật. |
| **Sơ đồ SVG tương tác & Phòng thí nghiệm cảnh** | **Thật (Client-side Logic)** | Vẽ SVG động từ `workNodes`, pan/zoom, lọc node, tooltip nổi bám chuột, highlight 2 chiều với đoạn trích, kéo thả kính lúp X-ray và nối dây SVG chạy thật bằng JS/SVG thuần. |
| **Trợ lý AI Drawer & AI-1 / AI-3** | **Lai (Puter.js v2 LLM + RAG / Fallback nội bộ SGK)** | Khi có mạng và kết nối Puter.js sẽ gọi LLM thật (streaming); khi offline hoặc lỗi mạng tự động chuyển sang chế độ dự phòng nội bộ từ dữ liệu SGK `db.json` kèm hộp cảnh báo và các nút thao tác fallback. |
| **AI-2 Chấm sơ bộ Rubric** | **Mô phỏng quy tắc (Rule-based Heuristic)** | Phân tích trực tiếp trên văn bản bài làm (đếm từ, đếm đoạn, phát hiện lặp từ và tô sáng `<mark>`, kiểm tra dấu trích dẫn `“...”`) để gợi ý điểm Rubric 3 tiêu chí; không gọi API LLM từ máy chủ ngoài. |
| **Thông báo & Nhật ký hoạt động** | **Mock (Client-side Storage)** | Tổng hợp động từ dữ liệu bài tập, bài nộp, đề xuất kiểm duyệt cảnh và trạng thái đã đọc lưu tách biệt theo `userId` trong `localStorage`. |
