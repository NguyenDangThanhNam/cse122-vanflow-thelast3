# PROJECT_MAP — `cse122-vanflow-thelast3`

## 1. Cây thư mục & vai trò từng file

- `index.html` — Trang chủ thích ứng theo vai trò (Hero, KPI, thông báo gần đây, tiến độ).
- `db.json` — Cơ sở dữ liệu mock JSON (14 collection cho `json-server` / seed `localStorage`).
- `README.md` — Tài liệu mô tả tổng quan dự án.
- `.vscode/settings.json` — Cấu hình workspace VS Code.
- `css/tokens.css` — Design tokens (màu sắc, typography, spacing, theme light/dark).
- `css/style.css` — Stylesheet chính cho layout, sidebar, card, modal, SVG map, drawer AI.
- `css/responsive.css` — Media queries responsive cho mobile/tablet/desktop.
- `design/figma-link.txt` — Đường dẫn file thiết kế Figma của dự án.
- `docs/project-proposal.md` — Tài liệu đề xuất dự án.
- `docs/screen-list.md` — Danh sách màn hình thiết kế.
- `docs/team-assignment.md` — Phân công thành viên nhóm.
- `js/api.js` — Tầng Data Access (`VanFlowAPI`), tự động chọn `json-server` hoặc `localStorage` fallback + seed từ `db.json`.
- `js/auth.js` — Tầng Auth & RBAC (`VanFlowAuth`), đăng nhập/đăng xuất, quản lý lớp học, guard `requireRole`.
- `js/icons.js` — Bộ icon SVG nét mảnh đơn sắc (`window.VanFlowIcons`) và logo mark `VănFlow` dùng chung toàn hệ thống.
- `assets/logo.svg` — Logo SVG mới (sách mở + ngòi bút máy cách điệu chữ `V`) dùng cho header/sidebar và favicon.
- `js/main.js` — App Shell (`VanFlowUI`), render header/sidebar/footer, theme, toast, thông báo, changelog, AI Drawer.
- `js/modules/visitor-auth.js` — Logic cho `visitor-preview`, `login`, `register`, `forgot-password`, `403`, `404`.
- `js/modules/student-basic.js` — Logic `student-dashboard`, `student-quiz`, `profile`, `settings`, `notifications`.
- `js/modules/work-map.js` — Logic `student-work-view`: đọc tác phẩm, Phòng Thí Nghiệm Tương Tác Trực Quan (`#vf-lab-root`) + fallback sơ đồ SVG cũ, AI tóm tắt.
- `js/modules/outline-builder.js` — Logic `student-outline`: lập dàn ý 3 phần, đồng bộ cây dàn ý, kiểm tra mạch lạc, AI1.
- `js/modules/essay-editor.js` — Logic `student-writing`: trình soạn thảo bài văn, đếm từ/đoạn, lưu nháp/nộp bài, tham chiếu dàn ý.
- `js/modules/teacher-manage.js` — Logic `teacher-dashboard`, `teacher-work-manage` (CRUD tác phẩm & Trình biên tập Cảnh tương tác 2 cột, gửi đề xuất GV / xuất bản trực tiếp Admin), `teacher-outline-build`, `teacher-assignment`.
- `js/modules/teacher-grading.js` — Logic `teacher-grading`: chấm điểm rubric 3 tiêu chí, quick tags, nhận xét, AI2 phân tích bài làm.
- `js/modules/admin.js` — Logic `admin-dashboard`, `admin-user-management`, `admin-config` (quản lý thể loại & cấu hình hệ thống).
- `pages/403.html` — Trang báo lỗi không có quyền truy cập.
- `pages/404.html` — Trang báo lỗi không tìm thấy tài nguyên.
- `pages/login.html` — Trang đăng nhập (email/mật khẩu & quick login demo theo vai trò).
- `pages/register.html` — Trang đăng ký tài khoản mới.
- `pages/forgot-password.html` — Trang khôi phục mật khẩu (mô phỏng).
- `pages/visitor-preview.html` — Trang xem trước sơ đồ tác phẩm mẫu dành cho khách (Visitor).
- `pages/genre-works.html` — Trang duyệt danh sách tác phẩm theo thể loại (`genreId`).
- `pages/profile.html` — Trang hồ sơ cá nhân, đổi mật khẩu, avatar và sổ tay ghi chú theo vai trò.
- `pages/settings.html` — Trang cài đặt giao diện (theme, cỡ chữ, nhắc hạn).
- `pages/notifications.html` — Trung tâm thông báo, lọc theo trạng thái/loại/từ khóa và cấu hình nhận thông báo.
- `pages/student-dashboard.html` — Bảng điều khiển sinh viên: KPI, bài tập cần làm, biểu đồ điểm, badge lớp học.
- `pages/student-classes.html` — Tham gia lớp bằng mã mời, xem lớp đã vào, mở khóa đề thi và đi tới làm bài.
- `pages/student-work-view.html` — Đọc tác phẩm văn học và tương tác sơ đồ tư duy SVG.
- `pages/student-outline.html` — Xây dựng dàn ý bài viết, xem dàn ý mẫu GV, chấm độ mạch lạc & AI Tutor.
- `pages/student-writing.html` — Soạn thảo và nộp bài viết tự luận theo nhiệm vụ.
- `pages/student-exam.html` — Phòng thi bấm giờ trực tuyến (`se-start-gate`, đếm ngược phiên thi & hạn nộp).
- `pages/student-quiz.html` — Làm bài trắc nghiệm theo tác phẩm và xem phân tích kỹ năng.
- `pages/student-progress.html` — Thống kê tiến độ học tập, điểm trung bình viết/quiz, bảng rubric và lịch sử nộp bài.
- `pages/teacher-dashboard.html` — Bảng điều khiển giảng viên: thống kê, bài chờ chấm, tiến độ sinh viên.
- `pages/teacher-classes.html` — Tạo và quản lý lớp học của giảng viên (`vf-tc-create-form`).
- `pages/teacher-work-manage.html` — Quản lý tác phẩm và Trình biên tập Cảnh tương tác 2 cột (bôi đen tạo cảnh, preview trực tiếp, lưu đề xuất / xuất bản).
- `pages/teacher-outline-build.html` — Tạo và quản lý dàn ý mẫu cho từng tác phẩm.
- `pages/teacher-assignment.html` — Giao bài tập hoặc tạo đề thi bấm giờ (`form-create-exam`) kèm mã đề & lớp mục tiêu.
- `pages/teacher-grading.html` — Chấm điểm bài nộp theo rubric, gắn quick tags, nhận xét và chạy AI2.
- `pages/admin-dashboard.html` — Bảng điều khiển quản trị viên: thống kê hệ thống, biểu đồ role/thể loại, hoạt động gần đây.
- `pages/admin-moderation.html` — Trang Kiểm duyệt cảnh tương tác độc lập (lọc trạng thái, diff Trước–Sau, duyệt/từ chối đề xuất GV).
- `pages/admin-user-management.html` — Quản lý tài khoản người dùng (CRUD, lọc, xem chi tiết hồ sơ).
- `pages/admin-classes.html` — Danh sách toàn bộ lớp học trong hệ thống (tìm kiếm, điều hướng chi tiết).
- `pages/admin-class-detail.html` — Chi tiết lớp học: sửa thông tin, khóa/mở/xóa lớp, thêm/xóa sinh viên, xem bài nộp.
- `pages/admin-config.html` — Quản lý thể loại văn học, cấu hình hệ thống (từ tối thiểu, thang điểm, AI) và phát hành changelog.

---

## 2. Bản đồ liên kết

### Liên kết HTML → CSS / JS
- **Tất cả HTML** đều nạp Google Fonts (`Be Vietnam Pro`, `Lora`), `css/tokens.css`, `css/style.css`, `css/responsive.css` và bộ lõi `js/api.js` → `js/auth.js` → `js/main.js`.
- **Nhóm Auth & Visitor**: `visitor-preview.html`, `login.html`, `register.html`, `forgot-password.html`, `403.html`, `404.html` → nạp `js/modules/visitor-auth.js`.
- **Nhóm Student**:
  - `student-dashboard.html`, `student-quiz.html`, `profile.html`, `settings.html` → nạp `js/modules/student-basic.js` (`student-dashboard.html` & `profile.html` có thêm inline `<script>`).
  - `student-work-view.html` → nạp `js/modules/work-map.js`.
  - `student-outline.html` → nạp `js/modules/outline-builder.js` (+ inline `<script>` gọi `VanFlowUI.toggleAIDrawer`).
  - `student-writing.html` → nạp `js/modules/essay-editor.js`.
  - `student-classes.html`, `student-exam.html`, `student-progress.html` → chỉ dùng bộ lõi + inline `<script>`.
- **Nhóm Teacher**:
  - `teacher-dashboard.html`, `teacher-work-manage.html`, `teacher-outline-build.html` → nạp `js/modules/teacher-manage.js`.
  - `teacher-grading.html` → nạp `js/modules/teacher-grading.js`.
  - `teacher-assignment.html`, `teacher-classes.html` → dùng bộ lõi + inline `<script>`.
- **Nhóm Admin**:
  - `admin-dashboard.html`, `admin-user-management.html`, `admin-config.html` → nạp `js/modules/admin.js` (2 trang sau có thêm inline `<script>`).
  - `admin-classes.html`, `admin-class-detail.html` → dùng bộ lõi + inline `<script>`.
- **Trang dùng chung khác**: `index.html`, `genre-works.html`, `notifications.html` → dùng bộ lõi + inline `<script>`.

### Luồng điều hướng giữa các trang
- **Guest / Visitor**: `login.html` ↔ `register.html` / `forgot-password.html` / `visitor-preview.html`; `index.html` → `genre-works.html?genreId=...`; lỗi quyền → `403.html` → `login.html` / `index.html`; sai URL → `404.html` → `visitor-preview.html` / `index.html`.
- **Student**: `index.html` → `student-dashboard.html` → (`student-work-view.html` → `student-outline.html` → `student-writing.html`), `student-quiz.html`, `student-progress.html`; `student-classes.html` → `student-writing.html?taskId=...` hoặc `student-exam.html?taskId=...`; `profile.html` ↔ `settings.html` / `student-classes.html`.
- **Teacher**: `teacher-dashboard.html` ↔ `teacher-work-manage.html` ↔ `teacher-outline-build.html` ↔ `teacher-assignment.html` ↔ `teacher-grading.html`; `teacher-classes.html` → `teacher-assignment.html`.
- **Admin**: `admin-dashboard.html` ↔ `admin-user-management.html` ↔ `admin-config.html`; `admin-classes.html` → `admin-class-detail.html?classId=...`.
- **Chung**: `notifications.html` → `profile.html` / `teacher-grading.html` / `admin-user-management.html`.

### Chuỗi gọi hàm chính (`window.*` & nội bộ)
- **Khởi tạo shell (`main.js`)**: `DOMContentLoaded` → `initAppShell()` → `VanFlowAPI.detectServer()` → `initTheme()` → `enforceDefaultLoginGate()` → `loadWorkspaceShellData()` → `renderLeftSidebar()` / `renderHeader()` / `renderFooter()` → `checkAndAnnounceUpdate()` → `renderDemoSwitcher()`.
- **Guard & Auth (`auth.js`)**: Mọi trang role-restricted gọi `VanFlowAuth.requireRole([...])` → `getCurrentUser()` → điều hướng `login.html` hoặc `403.html` nếu không hợp lệ.
- **Đăng nhập (`visitor-auth.js`)**: `initLoginPage()` → `VanFlowAuth.login()` / `VanFlowAuth.quickLogin()` → `VanFlowAPI.getAll('users')` → `setCurrentUser()`.
- **Quản lý lớp (`auth.js` + inline)**: `joinClassByCode()` / `leaveClassByCode()` / `getTeacherClasses()` / `getStudentsForTeacher()` → gọi `VanFlowAPI.getAll('classes'|'users')` & `VanFlowAPI.update('users', ...)`.
- **Học & Viết (`work-map.js` → `outline-builder.js` → `essay-editor.js`)**:
  - `initWorkMapPage()` → `VanFlowAPI.getAll('works'|'workNodes'|'characters')` → `mergeInteractiveLabFromSeed()` → `renderWork()` → nếu có `interactiveLab` chạy `injectLeftColumnAnchors()` + `renderLabScene()` (`setLabPov`, `initXrayLensDrag`, `toggleDetailSwap`, `bindMotifConnector`), ngược lại fallback `renderSvgMap()` → `stepNode()`.
  - `initOutlineBuilder()` → `persistOutline()` lưu vào `localStorage['vanflow_active_outline']` + `VanFlowAPI` → `student-writing.html` (`initEssayEditor()`) đọc lại `vanflow_active_outline` → `saveSubmission()` gọi `VanFlowAPI.create/update('essaySubmissions', ...)`.
- **Giảng viên (`teacher-manage.js` & `teacher-grading.js`)**:
  - `initTeacherWorkManage()` → `renderWorksTable()` / `renderSvgBuilder()` → `VanFlowAPI.create/update/remove('works'|'workNodes', ...)`.
  - `initTeacherGrading()` → `selectSubmission()` → `validateAndComputeTotal()` / `runAi2Analysis()` → `VanFlowAPI.update('essaySubmissions', ...)`.
- **AI Drawer (`main.js`)**: `toggleAIDrawer()` / `openAIDrawer()` → `askLiteratureAI()` (3 tuyến: 0ms `buildDeterministicLiteratureReply()` / `fetchRealtimeWeatherReply()` Open-Meteo / Puter.js v2 Multi-model Fallback `['claude-sonnet-4', 'claude-3-7-sonnet', 'gpt-4o', 'gemini-2.5-flash']` + `ensurePuterSDK()`) + `detectActivePageLiteraryContext()` + `findRelevantLiteratureData()` + `buildUserAccountContext()`.

---

## 3. Dữ liệu dùng chung

### Cấu trúc `db.json` (14 collections)
- `users` (8): `{ id, name, email, password, role, class, status, presence, avatar, phone, dob, gender, school, bio, essayAvg, studyMinutes, streakDays, savedQuotes, createdAt, lastLoginAt, classCodes }`
- `classes` (4): `{ id, code, name, teacherId, teacherName, description, status, createdAt }`
- `notifications` (5): `{ id, userId, type, title, message, link, isRead, createdAt }`
- `systemUpdates` (2): `{ id, version, releaseDate, title, highlights, isLatest }`
- `learningProgress` (4): `{ id, studentId, workId, completedStages, percent, timeSpentMinutes, lastStudiedAt }`
- `quizzes` (6): `{ id, workId, type, difficulty, question, options, answerIndex, explanation }`
- `genres` (6): `{ id, name, description, status }`
- `works` (14): `{ id, genreId, title, author, period, summary, content, theme, status, createdAt, interactiveLab? }`
- `characters` (8): `{ id, workId, name, roleType, traits, description }`
- `workNodes` (52): `{ id, workId, type, label, detail, quoteRef, x, y, connections, stage, stepOrder, mode }`
- `outlines` (6): `{ id, workId, createdBy, title, promptTopic, sections }`
- `writingTasks` (8): `{ id, workId, teacherId, taskType, title, promptDetail, classTarget, classCode, durationMinutes, deadline, maxScore, status, type, examCode }`
- `essaySubmissions` (6): `{ id, taskId, studentId, content, wordCount, status, submittedAt, scores, teacherFeedback, quickTags, classCode }`
- `quizResults` (6): `{ id, workId, studentId, score, totalQuestions, skillBreakdown, completedAt }`

### `localStorage` & `sessionStorage` keys
- **Core DB & Auth (`localStorage`)**:
  - `vanflow_db_v1`: toàn bộ dữ liệu mock fallback của `VanFlowAPI` (lưu ý `profile.html` có tham chiếu legacy key `vanflow_db`).
  - `vanflow_current_user`: thông tin phiên người dùng hiện tại (`VanFlowAuth`).
- **UI & Preferences (`localStorage`)**:
  - `vanflow_theme`: `'light'` | `'dark'`.
  - `vanflow_sidebar_collapsed`: `'1'` | `'0'`.
  - `vanflow_user_settings`: cấu hình người dùng (`settings.html`, `student-basic.js`, `work-map.js`).
  - `vanflow_ai_mode`: chế độ AI Drawer (`main.js`).
  - `vanflow_system_config`: cấu hình hệ thống từ Admin (`admin.js`, `teacher-grading.js`).
- **Theo user / ngữ cảnh (`localStorage`)**:
  - `vanflow_scene_proposals`: danh sách đề xuất tạo/sửa cảnh tương tác từ Giảng viên (`pending`/`approved`/`rejected`).
  - `vanflow_approved_scenes`: bản đồ override `{ [workId]: Scene[] }` đã được QTV duyệt hoặc xuất bản trực tiếp, tự động gộp vào `work-map.js` và trình biên tập.
  - `vanflow_public_notifications`: thông báo xuất bản công khai (`targetRole: 'all'`) và thông báo từ chối riêng (`targetUserId`).
  - `vanflow_read_notifications` & `vanflow_read_notifications_<userId|guest>`: ID thông báo đã đọc.
  - `vanflow_notif_prefs_<userId>`: tùy chọn nhận thông báo.
  - `vanflow_seen_version_<userId|guest>`: phiên bản changelog đã xem.
  - `vanflow_active_outline`: dàn ý đang soạn để chuyển sang `student-writing.html`.
  - `vanflow_ai_notes_<workId>`: ghi chú tóm tắt AI đã lưu theo tác phẩm (`work-map.js`).
  - `vanflow_notes_<role>_<userId>`: sổ tay ghi chú cá nhân trong `profile.html`.
  - `vanflow_exam_started_<userId>_<examId>`: mốc thời gian bắt đầu phiên thi (`student-exam.html`); `clearStudentExamSessions` dọn các key tiền tố `vanflow_exam_<userId>` / `vanflow_active_exam_<userId>`.
- **`sessionStorage`**:
  - `redirect`, `redirectUrl`, `returnUrl`, `vanflow_redirect`, `vf_redirect`: bị xóa bởi `clearRedirectState()` khi điều hướng/reset.

### Biến toàn cục (`window.*`)
- `window.VanFlowAPI` (`js/api.js`): `API_BASE_URL`, `STORAGE_KEY`, `DEFAULT_SEED_DATA`, `detectServer`, `getMode`, `getAll`, `getById`, `create`, `update`, `remove`, `archive`, `resetDemoData`.
- `window.VanFlowAuth` (`js/auth.js`): `AUTH_STORAGE_KEY`, `ROLE_LABELS`, `PRESENCE_LABELS`, `getCurrentUser`, `setCurrentUser`, `login`, `logout`, `quickLogin`, `requireAuth`, `requireRole`, `joinClassByCode`, `leaveClassByCode`, `getTeacherClasses`, `getStudentsForTeacher`, v.v.
- `window.VanFlowUI` (`js/main.js`): `initTheme`, `getTheme`, `setTheme`, `toggleTheme`, `toast`, `renderHeader`, `renderFooter`, `setPageState`, `openChangelogModal`, `toggleAIDrawer`, `openAIDrawer`, `askLiteratureAI`, `getUnifiedNotifications`, `markNotificationAsRead`, `markAllNotificationsAsRead`, `escapeHtml`, v.v.

---

## 4. Trạng thái tính năng

### Luồng Student (Đã hoàn thiện UI + logic client/mock DB)
- **Dashboard & Tiến độ**: Xem KPI, bài tập theo lớp, biểu đồ điểm (`student-dashboard.html`), thống kê chi tiết điểm viết/quiz & bảng rubric (`student-progress.html`).
- **Lớp học & Thi bấm giờ**: Tham gia lớp bằng mã mời (`student-classes.html`), mở khóa đề bằng `examCode`, làm bài thi đếm ngược có lưu nháp & tự khóa khi hết giờ (`student-exam.html`).
- **Đọc tác phẩm & Phòng thí nghiệm tương tác**: Đọc văn bản có neo tương tác, thao tác Phòng Thí Nghiệm Tương Tác Trực Quan (đổi góc nhìn POV, kéo kính soi tâm lý, công tắc thử đổi chi tiết, nối dây hô ứng) hoặc fallback sơ đồ SVG cũ, lưu ghi chú tóm tắt AI (`student-work-view.html`).
- **Lập dàn ý & Viết bài**: Lập dàn ý 3 phần, nạp dàn ý mẫu GV, đo độ mạch lạc, AI1 hỗ trợ (`student-outline.html`); soạn thảo bài văn, đếm từ/đoạn, lưu nháp/nộp bài (`student-writing.html`).
- **Trắc nghiệm**: Làm quiz theo tác phẩm và xem phân tích kỹ năng (`student-quiz.html`).

### Luồng Teacher (Đã hoàn thiện UI + logic client/mock DB)
- **Dashboard & Lớp học**: Xem thống kê tổng quan, danh sách bài chờ chấm, tiến độ sinh viên (`teacher-dashboard.html`); tạo và quản lý lớp học kèm mã lớp (`teacher-classes.html`).
- **Quản lý tác phẩm & Cảnh tương tác**: CRUD tác phẩm văn học, Trình biên tập Cảnh tương tác 2 cột (bôi đen tạo cảnh với `occurrenceIndex`, preview trực tiếp, gửi đề xuất chờ QTV duyệt cho GV hoặc xuất bản trực tiếp cho QTV) (`teacher-work-manage.html`).
- **Dàn ý mẫu & Giao bài/Đề thi**: Tạo/sửa dàn ý mẫu theo tác phẩm (`teacher-outline-build.html`); giao bài viết hoặc tạo đề thi bấm giờ kèm mã đề & hạn nộp (`teacher-assignment.html`).
- **Chấm bài**: Lọc bài nộp theo đề/trạng thái, chấm điểm theo rubric 3 tiêu chí, gắn quick tags, viết nhận xét và chạy AI2 phân tích bài làm (`teacher-grading.html`).

### Luồng Visitor (Đã hoàn thiện UI + logic client/mock DB)
- **Khám phá công khai**: Xem trang chủ giới thiệu (`index.html`), duyệt tác phẩm theo thể loại (`genre-works.html`), xem thử tác phẩm & sơ đồ tư duy SVG mẫu kèm nút reset dữ liệu demo (`visitor-preview.html`).
- **Xác thực & Điều hướng**: Đăng nhập tài khoản hoặc Quick Login demo theo vai trò (`login.html`), đăng ký tài khoản mới (`register.html`), khôi phục mật khẩu mô phỏng (`forgot-password.html`), xử lý trang lỗi phân quyền/không tồn tại (`403.html`, `404.html`).
