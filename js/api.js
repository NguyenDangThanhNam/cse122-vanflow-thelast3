/**
 * VănFlow Data Layer (js/api.js)
 * Dual-Mode CRUD wrapper:
 *   1. Tries JSON Server at http://localhost:3000 ONLY when running on localhost / 127.0.0.1.
 *   2. On static hosts (GitHub Pages / Vercel / Netlify) or offline (file://), seamlessly seeds
 *      from relative db.json into localStorage (with embedded DEFAULT_SEED_DATA fallback) —
 *      zero CORS / Mixed-Content errors and 0ms startup delay.
 */
(function (global) {
  'use strict';

  const API_BASE_URL = 'http://localhost:3000';
  const STORAGE_KEY = 'vanflow_db_v1';
  const SERVER_TIMEOUT_MS = 650;

  const CLASS_RESTORE_MAP = {
    'VF-VH101': 'VF-12A1',
    'VF-VH102': 'VF-12A2',
    'VF-VH103': 'VF-12A3',
    'VF-VH104': 'VF-11A1',
    'GK1-VH101': 'GK1-12A1',
    'GK1-VH102': 'GK1-12A2',
    'GK1-VH103': 'GK1-12A3',
    'GK1-VH104': 'GK1-11A1',
    'VH101': '12A1',
    'VH102': '12A2',
    'VH103': '12A3',
    'VH104': '11A1'
  };

  function normalizeClassText(str) {
    if (!str || typeof str !== 'string') return str;
    let out = str;
    Object.keys(CLASS_RESTORE_MAP).forEach(function (oldKey) {
      out = out.split(oldKey).join(CLASS_RESTORE_MAP[oldKey]);
    });
    return out;
  }

  /**
   * Embedded mirror of db.json so file:// or offline execution never fails.
   */
  const DEFAULT_SEED_DATA = {
    "users":  [
                  {
                      "id":  "usr-admin-1",
                      "name":  "Nguyễn Minh Quân",
                      "email":  "admin@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "admin",
                      "class":  "Ban Quản Trị",
                      "status":  "active",
                      "presence":  "online",
                      "avatar":  null,
                      "phone":  "0901234567",
                      "dob":  "1995-04-12",
                      "gender":  "Nam",
                      "school":  "Hệ thống Giáo dục VănFlow",
                      "bio":  "Quản trị viên kỹ thuật và điều phối kho học liệu Ngữ văn THPT.",
                      "essayAvg":  null,
                      "studyMinutes":  420,
                      "streakDays":  15,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-08-15T08:00:00Z",
                      "lastLoginAt":  "2026-12-05T14:00:00Z",
                      "classCodes":  [

                                     ],
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-teacher-1",
                      "name":  "Cô Trần Thị Thanh Mai",
                      "email":  "mai.tran@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "teacher",
                      "class":  "12A1, 12A2",
                      "classCodes":  [
                                         "VF-12A1",
                                         "VF-12A2"
                                     ],
                      "status":  "active",
                      "presence":  "online",
                      "avatar":  null,
                      "phone":  "0912345678",
                      "dob":  "1988-11-20",
                      "gender":  "Nữ",
                      "school":  "THPT Chuyên Chu Văn An",
                      "bio":  "Tổ trưởng chuyên môn Ngữ văn khối 12. Đam mê khơi gợi tư duy phản biện văn học.",
                      "essayAvg":  null,
                      "studyMinutes":  960,
                      "streakDays":  22,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-08-20T08:30:00Z",
                      "lastLoginAt":  "2026-12-05T13:30:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-teacher-2",
                      "name":  "Thầy Lê Hoàng Nam",
                      "email":  "nam.le@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "teacher",
                      "class":  "12A3, 11A1",
                      "classCodes":  [
                                         "VF-12A3",
                                         "VF-11A1"
                                     ],
                      "status":  "active",
                      "presence":  "offline",
                      "avatar":  null,
                      "phone":  "0987654321",
                      "dob":  "1990-06-15",
                      "gender":  "Nam",
                      "school":  "THPT Phan Đình Phùng",
                      "bio":  "Giáo viên Ngữ văn THPT. Chuyên đề Văn học hiện đại và Nghị luận xã hội.",
                      "essayAvg":  null,
                      "studyMinutes":  740,
                      "streakDays":  9,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-08-22T09:15:00Z",
                      "lastLoginAt":  "2026-12-04T21:15:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-student-1",
                      "name":  "Phạm Ngọc Bảo Anh",
                      "email":  "anh.pham@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "student",
                      "class":  "12A1",
                      "classCodes":  [
                                         "VF-12A1"
                                     ],
                      "status":  "active",
                      "presence":  "online",
                      "avatar":  null,
                      "phone":  "0356789123",
                      "dob":  "2008-03-18",
                      "gender":  "Nữ",
                      "school":  "THPT Chuyên Chu Văn An",
                      "bio":  "Mục tiêu 9+ Văn học kỳ thi tốt nghiệp 2026.",
                      "essayAvg":  8.75,
                      "studyMinutes":  750,
                      "streakDays":  12,
                      "savedQuotes":  [
                                          {
                                              "workId":  "wk-1",
                                              "workTitle":  "Vợ chồng A Phủ",
                                              "quote":  "Lòng Mị đang sống về ngày trước, trẻ trung và khao khát tự do.",
                                              "note":  "Dẫn chứng sức sống tiềm tàng đêm tình mùa xuân."
                                          },
                                          {
                                              "workId":  "wk-4",
                                              "workTitle":  "Sóng",
                                              "quote":  "Làm sao được tan ra / Thành trăm con sóng nhỏ / Giữa biển lớn tình yêu / Để ngàn năm còn vỗ",
                                              "note":  "Khổ cuối thể hiện khát vọng bất tử hóa tình yêu."
                                          }
                                      ],
                      "createdAt":  "2026-09-01T07:45:00Z",
                      "lastLoginAt":  "2026-12-05T14:10:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-student-2",
                      "name":  "Đặng Đức Huy",
                      "email":  "huy.dang@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "student",
                      "class":  "12A1",
                      "classCodes":  [
                                         "VF-12A1"
                                     ],
                      "status":  "active",
                      "presence":  "busy",
                      "avatar":  null,
                      "phone":  "0367891234",
                      "dob":  "2008-07-25",
                      "gender":  "Nam",
                      "school":  "THPT Chuyên Chu Văn An",
                      "bio":  "Học khối D01, đang rèn kỹ năng lập dàn ý và phân tích nhân vật.",
                      "essayAvg":  7.5,
                      "studyMinutes":  480,
                      "streakDays":  5,
                      "savedQuotes":  [
                                          {
                                              "workId":  "wk-3",
                                              "workTitle":  "Tây Tiến",
                                              "quote":  "Tây Tiến đoàn binh không mọc tóc / Quân xanh màu lá dữ oai hùm",
                                              "note":  "Bút pháp hiện thực kết hợp cảm hứng bi tráng."
                                          }
                                      ],
                      "createdAt":  "2026-09-01T08:00:00Z",
                      "lastLoginAt":  "2026-12-05T12:40:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-student-3",
                      "name":  "Vũ Khánh Linh",
                      "email":  "linh.vu@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "student",
                      "class":  "12A2",
                      "classCodes":  [
                                         "VF-12A2"
                                     ],
                      "status":  "active",
                      "presence":  "online",
                      "avatar":  null,
                      "phone":  "0378912345",
                      "dob":  "2008-09-09",
                      "gender":  "Nữ",
                      "school":  "THPT Chuyên Chu Văn An",
                      "bio":  "Yêu thích thơ Xuân Quỳnh và tùy bút Nguyễn Tuân.",
                      "essayAvg":  9.0,
                      "studyMinutes":  890,
                      "streakDays":  19,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-09-02T10:10:00Z",
                      "lastLoginAt":  "2026-12-05T14:05:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-student-4",
                      "name":  "Hoàng Gia Bảo",
                      "email":  "bao.hoang@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "student",
                      "class":  "12A3",
                      "classCodes":  [
                                         "VF-12A3"
                                     ],
                      "status":  "active",
                      "presence":  "offline",
                      "avatar":  null,
                      "phone":  "0389123456",
                      "dob":  "2008-01-30",
                      "gender":  "Nam",
                      "school":  "THPT Phan Đình Phùng",
                      "bio":  "Cần cải thiện cách diễn đạt và mở rộng dẫn chứng văn học.",
                      "essayAvg":  6.8,
                      "studyMinutes":  310,
                      "streakDays":  2,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-09-03T14:20:00Z",
                      "lastLoginAt":  "2026-12-03T18:50:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "usr-student-5",
                      "name":  "Ngô Tuấn Kiệt",
                      "email":  "kiet.ngo@vanflow.edu.vn",
                      "password":  "123456",
                      "role":  "student",
                      "class":  "12A3",
                      "classCodes":  [
                                         "VF-12A3"
                                     ],
                      "status":  "disabled",
                      "presence":  "offline",
                      "avatar":  null,
                      "phone":  "0391234567",
                      "dob":  "2008-12-11",
                      "gender":  "Nam",
                      "school":  "THPT Phan Đình Phùng",
                      "bio":  "Tài khoản tạm khóa do vi phạm quy chế nộp bài.",
                      "essayAvg":  5.5,
                      "studyMinutes":  120,
                      "streakDays":  0,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-09-05T11:00:00Z",
                      "lastLoginAt":  "2026-11-15T09:00:00Z",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  }
              ],
    "classes":  [
                    {
                        "id":  "cls-1",
                        "code":  "VF-12A1",
                        "name":  "Lớp 12A1 - Chuyên Văn \u0026 D01",
                        "teacherId":  "usr-teacher-1",
                        "teacherName":  "Cô Trần Thị Thanh Mai",
                        "description":  "Lớp ôn luyện chuyên sâu Văn học 12 học kỳ I.",
                        "status":  "active",
                        "createdAt":  "2026-08-25T08:00:00Z"
                    },
                    {
                        "id":  "cls-2",
                        "code":  "VF-12A2",
                        "name":  "Lớp 12A2 - Bồi dưỡng Nghị luận",
                        "teacherId":  "usr-teacher-1",
                        "teacherName":  "Cô Trần Thị Thanh Mai",
                        "description":  "Rèn kỹ năng lập dàn ý và phân tích tác phẩm trọng tâm.",
                        "status":  "active",
                        "createdAt":  "2026-08-26T08:00:00Z"
                    },
                    {
                        "id":  "cls-3",
                        "code":  "VF-12A3",
                        "name":  "Lớp 12A3 - Ngữ văn Cơ bản",
                        "teacherId":  "usr-teacher-2",
                        "teacherName":  "Thầy Lê Hoàng Nam",
                        "description":  "Hệ thống hóa kiến thức tác phẩm và luyện đề trắc nghiệm.",
                        "status":  "active",
                        "createdAt":  "2026-08-27T08:00:00Z"
                    },
                    {
                        "id":  "cls-4",
                        "code":  "VF-11A1",
                        "name":  "Lớp 11A1 - Nền tảng Ngữ văn",
                        "teacherId":  "usr-teacher-2",
                        "teacherName":  "Thầy Lê Hoàng Nam",
                        "description":  "Tiếp cận văn học trung đại và ký hiện đại.",
                        "status":  "active",
                        "createdAt":  "2026-08-28T08:00:00Z"
                    }
                ],
    "notifications":  [
                          {
                              "id":  "ntf-1",
                              "userId":  "usr-student-1",
                              "type":  "deadline",
                              "title":  "Sắp đến hạn nộp bài: Sức sống tiềm tàng của Mị",
                              "message":  "Bài tập lớp 12A1 sẽ đóng cổng nộp vào 23:59 ngày 15/12/2026.",
                              "link":  "pages/student-writing.html",
                              "isRead":  false,
                              "createdAt":  "2026-12-05T08:00:00Z"
                          },
                          {
                              "id":  "ntf-2",
                              "userId":  "usr-student-1",
                              "type":  "deadline",
                              "title":  "Cô Trần Thị Thanh Mai vừa giao bài tập mới",
                              "message":  "Đề bài: Phân tích lời tự bạch của người đàn bà hàng chài tại tòa án huyện (Lớp 12A1).",
                              "link":  "pages/student-writing.html",
                              "isRead":  false,
                              "createdAt":  "2026-12-04T15:30:00Z"
                          },
                          {
                              "id":  "ntf-3",
                              "userId":  "usr-student-1",
                              "type":  "grade",
                              "title":  "Bài viết của bạn đã được chấm: 9.0 / 10 điểm",
                              "message":  "Cô Trần Thị Thanh Mai đã nhận xét bài Nghị luận về nhân vật Mị.",
                              "link":  "pages/student-dashboard.html",
                              "isRead":  true,
                              "createdAt":  "2026-11-22T10:00:00Z"
                          },
                          {
                              "id":  "ntf-4",
                              "userId":  "usr-teacher-1",
                              "type":  "deadline",
                              "title":  "Học sinh Đặng Đức Huy vừa nộp bài",
                              "message":  "Bài nộp cho đề \u0027Nghị luận: Sức sống tiềm tàng của nhân vật Mị\u0027 đang chờ chấm.",
                              "link":  "pages/teacher-grading.html",
                              "isRead":  false,
                              "createdAt":  "2026-12-05T09:15:00Z"
                          },
                          {
                              "id":  "ntf-5",
                              "userId":  "all",
                              "type":  "system",
                              "title":  "Cập nhật hệ thống VănFlow v2.1.0",
                              "message":  "Ra mắt Trợ lý AI Văn học, bộ đếm thời gian học 5 chặng và quản lý lớp học theo mã mời.",
                              "link":  "pages/notifications.html",
                              "isRead":  false,
                              "createdAt":  "2026-12-05T07:00:00Z"
                          }
                      ],
    "systemUpdates":  [
                          {
                              "id":  "upd-230",
                              "version":  "v2.3.0",
                              "releaseDate":  "2026-12-17",
                              "title":  "Nâng cấp Trợ lý AI lai (Hybrid 0ms + Puter đa model) \u0026 Hiệu ứng chạy chữ mượt",
                              "highlights":  [
                                                 "Trợ lý AI 3 tuyến: Tra cứu 0ms (bài tập, tiến độ 14 tác phẩm, ngày giờ, tính toán), Thời tiết Open-Meteo và Puter AI đa model (Claude Sonnet 4, GPT-4o, Gemini 2.5 Flash).",
                                                 "Hiệu ứng gõ chữ mượt mà cho mọi câu trả lời và tự động làm mới lịch sử chat theo từng tài khoản.",
                                                 "Đồng bộ AI-1 (Gợi ý dàn ý) và AI-3 (Tóm tắt tác phẩm) qua Trợ lý AI kèm fallback ngữ liệu SGK khi offline."
                                             ],
                              "isLatest":  true
                          },
                          {
                              "id":  "upd-220",
                              "version":  "v2.2.0",
                              "releaseDate":  "2026-12-16",
                              "title":  "Ra mắt Phòng thí nghiệm Tâm lý tương tác \u0026 Siết chặt phân quyền lớp học",
                              "highlights":  [
                                                 "Phòng thí nghiệm văn học tương tác (Kính lúp soi nội tâm, công tắc giả định biến đổi chi tiết và nối mạch motif) cho 14 tác phẩm trọng tâm.",
                                                 "Bổ sung tác phẩm Chí Phèo (Nam Cao) với đầy đủ 5 cảnh phân tích diễn biến tâm lý.",
                                                 "Cô lập dữ liệu chặt chẽ theo từng tài khoản và mã lớp mời; chặn truy cập chéo trang Giáo viên."
                                             ],
                              "isLatest":  false
                          },
                          {
                              "id":  "upd-210",
                              "version":  "v2.1.0",
                              "releaseDate":  "2026-12-05",
                              "title":  "Nâng cấp Không gian học tập Editorial, Trợ lý AI \u0026 Lớp học Mã mời",
                              "highlights":  [
                                                 "Giao diện Sidebar + Topbar chuẩn hiện đại, hỗ trợ chuyển đổi Sáng (Giấy ấm) và Tối (Dark Sepia).",
                                                 "Quản lý lớp học khép kín theo mã mời (VD: VF-12A1); Giáo viên chỉ quản lý Học sinh thuộc lớp mình tạo.",
                                                 "Trợ lý AI Văn học hỗ trợ hỏi đáp bài tập và tự động dựng dàn ý chi tiết đẩy thẳng vào trình soạn thảo.",
                                                 "Đa dạng hóa bài tập (Viết luận, Lập dàn ý, Trắc nghiệm, Điền khuyết, Nối nhân vật) kèm bộ đếm thời gian.",
                                                 "Nâng cấp Hồ sơ cá nhân: đổi ảnh đại diện, tự động tạo avatar 2 chữ cái cuối, theo dõi trạng thái Online/Offline."
                                             ],
                              "isLatest":  false
                          },
                          {
                              "id":  "upd-200",
                              "version":  "v2.0.0",
                              "releaseDate":  "2026-11-20",
                              "title":  "Tích hợp Sơ đồ nhân vật SVG tương tác \u0026 Ngân hàng tác phẩm văn học",
                              "highlights":  [
                                                 "Bổ sung 14 tác phẩm trọng tâm thuộc 6 thể loại Ngữ văn THPT.",
                                                 "Tích hợp neo chú thích nghệ thuật trực tiếp trong văn bản tác phẩm."
                                             ],
                              "isLatest":  false
                          }
                      ],
    "learningProgress":  [
                             {
                                 "id":  "prg-1",
                                 "studentId":  "usr-student-1",
                                 "workId":  "wk-1",
                                 "completedStages":  [
                                                         "read",
                                                         "map",
                                                         "quiz",
                                                         "outline",
                                                         "essay"
                                                     ],
                                 "percent":  100,
                                 "timeSpentMinutes":  215,
                                 "lastStudiedAt":  "2026-12-04T20:30:00Z"
                             },
                             {
                                 "id":  "prg-2",
                                 "studentId":  "usr-student-1",
                                 "workId":  "wk-2",
                                 "completedStages":  [
                                                         "read",
                                                         "map",
                                                         "quiz",
                                                         "outline"
                                                     ],
                                 "percent":  80,
                                 "timeSpentMinutes":  160,
                                 "lastStudiedAt":  "2026-12-05T10:15:00Z"
                             },
                             {
                                 "id":  "prg-3",
                                 "studentId":  "usr-student-1",
                                 "workId":  "wk-4",
                                 "completedStages":  [
                                                         "read",
                                                         "map"
                                                     ],
                                 "percent":  40,
                                 "timeSpentMinutes":  85,
                                 "lastStudiedAt":  "2026-12-03T19:00:00Z"
                             },
                             {
                                 "id":  "prg-4",
                                 "studentId":  "usr-student-2",
                                 "workId":  "wk-1",
                                 "completedStages":  [
                                                         "read",
                                                         "map",
                                                         "quiz"
                                                     ],
                                 "percent":  60,
                                 "timeSpentMinutes":  130,
                                 "lastStudiedAt":  "2026-12-04T21:00:00Z"
                             }
                         ],
    "quizzes":  [
                    {
                        "id":  "qitem-1",
                        "workId":  "wk-1",
                        "type":  "multiple_choice",
                        "difficulty":  "Nhận biết",
                        "question":  "Tác phẩm \u0027Vợ chồng A Phủ\u0027 được nhà văn Tô Hoài sáng tác năm 1952, in trong tập truyện nào?",
                        "options":  [
                                        "Truyện Tây Bắc",
                                        "Vang bóng một thời",
                                        "Con trâu",
                                        "Dế Mèn phiêu lưu ký"
                                    ],
                        "answerIndex":  0,
                        "explanation":  "\u0027Vợ chồng A Phủ\u0027 là kết quả chuyến đi thực tế 8 tháng cùng bộ đội vào giải phóng Tây Bắc năm 1952, in trong tập \u0027Truyện Tây Bắc\u0027 (1953)."
                    },
                    {
                        "id":  "qitem-2",
                        "workId":  "wk-1",
                        "type":  "fill_blank",
                        "difficulty":  "Thông hiểu",
                        "question":  "Điền từ còn thiếu vào câu văn miêu tả Mị ở nhà thống lý Pá Tra: \u0027Mỗi ngày Mị càng không nói, lùi lũi như con ______ nuôi trong xó cửa.\u0027",
                        "correctText":  "rùa",
                        "explanation":  "Hình ảnh so sánh \u0027lùi lũi như con rùa nuôi trong xó cửa\u0027 khắc họa sự tê liệt tinh thần và thân phận nô lệ cam chịu của Mị."
                    },
                    {
                        "id":  "qitem-3",
                        "workId":  "wk-1",
                        "type":  "matching",
                        "difficulty":  "Vận dụng",
                        "question":  "Nối chi tiết nghệ thuật với ý nghĩa biểu tượng tương ứng trong \u0027Vợ chồng A Phủ\u0027:",
                        "pairs":  [
                                      {
                                          "left":  "Tiếng sáo đêm tình mùa xuân",
                                          "right":  "Đánh thức ký ức thanh xuân và khát vọng tự do"
                                      },
                                      {
                                          "left":  "Giọt nước mắt của A Phủ",
                                          "right":  "Khơi dậy lòng đồng cảm giai cấp khiến Mị cắt dây trói"
                                      },
                                      {
                                          "left":  "Thúng sợi đay trói đứng Mị",
                                          "right":  "Sự tàn bạo của cường quyền và thần quyền"
                                      }
                                  ],
                        "explanation":  "Mỗi chi tiết đều đóng vai trò mắt xích tâm lý thúc đẩy hành động phản kháng của Mị."
                    },
                    {
                        "id":  "qitem-4",
                        "workId":  "wk-2",
                        "type":  "multiple_choice",
                        "difficulty":  "Thông hiểu",
                        "question":  "Vì sao người đàn bà hàng chài kiên quyết từ chối lời khuyên ly hôn của chánh án Đẩu và nghệ sĩ Phùng?",
                        "options":  [
                                        "Vì chị vẫn còn tình cảm sâu nặng với người chồng vũ phu",
                                        "Vì trên thuyền cần có người đàn ông chèo chống khi biển động để nuôi các con",
                                        "Vì chị sợ dư luận làng chài chê cười",
                                        "Vì chị không có nơi nương tựa trên bờ"
                                    ],
                        "answerIndex":  1,
                        "explanation":  "Chị chấp nhận chịu đựng nỗi đau cá nhân vì tình mẫu tử thiêng liêng và sự từng trải sâu sắc trước cuộc sống mưu sinh khắc nghiệt trên biển."
                    },
                    {
                        "id":  "qitem-5",
                        "workId":  "wk-3",
                        "type":  "fill_blank",
                        "difficulty":  "Nhận biết",
                        "question":  "Hoàn thiện câu thơ trong bài \u0027Tây Tiến\u0027: \u0027Áo bào thay chiếu anh về đất / Sông Mã gầm lên khúc ______.\u0027",
                        "correctText":  "độc hành",
                        "explanation":  "Âm hưởng bi tráng của thiên nhiên như tấu lên khúc tráng ca tiễn đưa người lính về với đất mẹ."
                    },
                    {
                        "id":  "qitem-6",
                        "workId":  "wk-4",
                        "type":  "multiple_choice",
                        "difficulty":  "Vận dụng",
                        "question":  "Hình tượng \u0027sóng\u0027 và \u0027em\u0027 trong bài thơ \u0027Sóng\u0027 của Xuân Quỳnh có mối quan hệ nghệ thuật như thế nào?",
                        "options":  [
                                        "Đối lập hoàn toàn giữa thiên nhiên và con người",
                                        "Song hành, hô ứng và có lúc hòa nhập làm một để bộc lộ tâm trạng",
                                        "Chỉ dùng sóng làm nền tả cảnh biển Diêm Điền",
                                        "Sóng tượng trưng cho người con trai, em tượng trưng cho nỗi nhớ"
                                    ],
                        "answerIndex":  1,
                        "explanation":  "Sóng là ẩn dụ cho tâm hồn người phụ nữ đang yêu; hai hình tượng tuy hai mà một, soi chiếu lẫn nhau suốt bài thơ."
                    }
                ],
    "genres":  [
                   {
                       "id":  "gen-1",
                       "name":  "Truyện ngắn",
                       "description":  "Thể loại tự sự cỡ nhỏ phản ánh lát cắt đời sống, tập trung khắc họa tình huống truyện và chiều sâu tâm lý nhân vật.",
                       "status":  "active",
                       "createdAt":  "2026-11-15T08:00:00Z",
                       "updatedAt":  "2026-12-28T06:00:00Z"
                   },
                   {
                       "id":  "gen-2",
                       "name":  "Thơ trữ tình",
                       "description":  "Tác phẩm thơ giàu nhịp điệu, hình ảnh biểu cảm, thể hiện trực tiếp thế giới nội tâm và cảm xúc thẩm mỹ của chủ thể trữ tình.",
                       "status":  "active",
                       "createdAt":  "2026-11-15T08:00:00Z",
                       "updatedAt":  "2026-12-28T06:00:00Z"
                   },
                   {
                       "id":  "gen-3",
                       "name":  "Ký - Tùy bút",
                       "description":  "Thể văn xuôi kết hợp giữa tính xác thực của đời sống hiện thực với cái tôi phóng khoáng, uyên bác và giàu chất thơ.",
                       "status":  "active",
                       "createdAt":  "2026-11-15T08:00:00Z",
                       "updatedAt":  "2026-12-28T06:00:00Z"
                   },
                   {
                       "id":  "gen-4",
                       "name":  "Kịch",
                       "description":  "Tác phẩm văn học viết cho sân khấu, xây dựng xung đột kịch tính thông qua hệ thống đối thoại và hành động nhân vật.",
                       "status":  "active",
                       "createdAt":  "2026-11-15T08:00:00Z",
                       "updatedAt":  "2026-12-28T06:00:00Z"
                   },
                   {
                       "id":  "gen-5",
                       "name":  "Nghị luận văn học",
                       "description":  "Hệ thống văn bản chính luận và bình luận văn chương sử dụng lý lẽ sắc bén kết hợp dẫn chứng nghệ thuật để làm sáng tỏ luận điểm.",
                       "status":  "active",
                       "createdAt":  "2026-11-15T08:00:00Z",
                       "updatedAt":  "2026-12-28T06:00:00Z"
                   },
                   {
                       "id":  "gen-6",
                       "name":  "Văn học trung đại",
                       "description":  "Kho tàng tác phẩm chữ Hán và chữ Nôm mang đậm tinh thần yêu nước, nhân đạo và niêm luật ước lệ tượng trưng cổ điển.",
                       "status":  "active",
                       "createdAt":  "2026-11-15T08:00:00Z",
                       "updatedAt":  "2026-12-28T06:00:00Z"
                   }
               ],
    "works":  [
                  {
                      "id":  "wk-1",
                      "genreId":  "gen-1",
                      "title":  "Vợ chồng A Phủ",
                      "author":  "Tô Hoài",
                      "period":  "Văn học kháng chiến chống Pháp (1952)",
                      "summary":  "Tác phẩm tái hiện cuộc đời tủi nhục của người dân lao động miền núi Tây Bắc dưới ách thống trị của thực dân phong kiến, đồng thời ca ngợi sức sống tiềm tàng và con đường giác ngộ cách mạng.",
                      "content":  "\u003cp\u003eĐêm xuân trên bản Hồng Ngài, \u003cspan class=\"literary-anchor\" data-node-id=\"node-1\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Tai Mị văng vẳng tiếng sáo gọi bạn đầu làng\u0026rdquo;\u003c/span\u003e. Tiếng sáo thiết tha từ sườn núi vọng lại như đánh thức cả quãng đời thanh xuân tươi đẹp từng bị vùi lấp trong căn buồng tối tăm nơi nhà thống lý Pá Tra.\u003c/p\u003e\n\u003cp\u003eThế nhưng, khi Mị vừa toan bước ra đi chơi xuân, \u003cspan class=\"literary-anchor\" data-node-id=\"node-1a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;A Sử bước lại, nắm lấy thắt lưng, trói đứng Mị vào cột nhà bằng cả một thúng sợi đay\u0026rdquo;\u003c/span\u003e. Bóng tối dày đặc quấn quanh thân thể, nhưng tâm hồn Mị vẫn hướng theo tiếng sáo dập dìu bên ngoài vách nứa.\u003c/p\u003e\n\u003cp\u003eNhững đêm đông giá rét sau đó, khi ngồi sưởi bên bếp lửa, nhìn thấy dòng nước mắt lấp lánh bò xuống hai hõm má xám đen của A Phủ đang bị trói ngoài sân, lòng thương người cùng nỗi tủi hờn bỗng trỗi dậy mãnh liệt. \u003cspan class=\"literary-anchor\" data-node-id=\"node-2\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Mị rút con dao nhỏ cắt lúa, cắt nút dây mây\u0026rdquo;\u003c/span\u003e, giải thoát cho A Phủ giữa đêm khuya tĩnh mịch.\u003c/p\u003e\n\u003cp\u003eThoạt đầu Mị còn đứng lặng trong bóng tối, rồi chợt bừng tỉnh trước nguy cơ cái chết đang rình rập: \u003cspan class=\"literary-anchor\" data-node-id=\"node-1b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Ở đây thì chết mất\u0026rdquo;\u003c/span\u003e. Mị vùng chạy theo A Phủ xuống dốc núi, cùng nhau vượt khỏi đồn bốt thực dân để tìm về vùng căn cứ Phiềng Sa.\u003c/p\u003e\n\u003cp\u003eNhững đêm đông trên núi cao Hồng Ngài dài dằng dặc, gió rét thổi qua vách nứa từng cơn buốt giá. Ánh lửa bếp bập bùng trong căn nhà gỗ rộng thênh thang soi rõ nỗi cô độc của những kiếp người bị đè nén dưới ách thống trị của cha con thống lý Pá Tra, nhưng cũng chính từ đốm lửa nhỏ ấy đã nhen nhóm lên sức phản kháng âm ỉ, chờ ngày bùng cháy thành ngọn lửa tự do.\u003c/p\u003e\n\u003cp\u003eỞ Hồng Ngài người ta thành lệ cứ mỗi năm đến mùa xuân, khi tiếng khèn, tiếng sáo gọi bạn lại vang lên trên các sườn núi đá tai mèo, trai gái trong bản lại nô nức đi chơi Tết. Riêng Mị từ ngày về làm dâu gạt nợ nhà thống lý Pá Tra, mỗi năm trôi qua chỉ biết cúi mặt quay sợi, thái cỏ ngựa, gánh nước bên khe suối. Có lúc Mị tưởng mình đã hóa thành con rùa nuôi trong xó cửa, không còn biết buồn vui hay trông ngóng điều gì ở ngày mai nữa.\u003c/p\u003e\n\u003cp\u003eThế nhưng, hơi men ngày Tết cùng âm thanh thiết tha của tiếng sáo đầu làng đã đánh thức một Mị hoàn toàn khác — một cô gái trẻ trung, từng uống rượu ừng ực từng bát, từng dám cãi lại cường quyền. Từ đêm đông cắt dây mây cứu A Phủ, ngọn lửa âm ỉ trong tâm hồn Mị đã thực sự bùng lên thành hành động tự giải phóng, đưa cả hai người vượt qua đêm tối núi rừng Tây Bắc để bước vào con đường cách mạng sáng tươi ở Phiềng Sa.\u003c/p\u003e",
                      "theme":  "Sức sống tiềm tàng, tinh thần phản kháng và khát vọng tự do của người dân Tây Bắc.",
                      "status":  "published",
                      "createdAt":  "2026-09-01T09:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Tiếng sáo gọi bạn đêm xuân",
                                                                "excerptAnchorText":  "tiếng sáo gọi bạn đầu làng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Tiếng sáo thiết tha vọng lại đánh thức khát vọng thanh xuân của Mị",
                                                                                   "alteredLabel":  "Đêm xuân bản Hồng Ngài hoàn toàn im ắng, không có tiếng sáo",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Tiếng sáo là tác nhân nghệ thuật đánh thức tâm hồn Mị khỏi trạng thái \u0027lùi lũi như con rùa nuôi trong xó cửa\u0027, mở đầu quá trình hồi sinh.",
                                                                                   "alteredConsequence":  "Thiếu tiếng sáo gọi bạn, Mị vẫn chìm trong cõi tê liệt vô cảm, không có động lực để nhận ra mình còn trẻ và muốn đi chơi xuân."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_1",
                                                                                       "name":  "Mị",
                                                                                       "roleTag":  "Cô gái hồi sinh khát vọng",
                                                                                       "surfaceText":  "Vỏ bọc: Lặng lẽ ngồi trong căn buồng tối tăm nhà thống lý Pá Tra.",
                                                                                       "innerText":  "Lõi tâm lý: Ký ức thanh xuân tươi đẹp trỗi dậy mãnh liệt theo từng nhịp sáo gọi bạn.",
                                                                                       "emotionMetric":  82,
                                                                                       "povMonologue":  "Ngày trước mình cũng từng thổi sáo giỏi như thế... mình còn trẻ lắm, mình muốn đi chơi!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_pa_tra_1",
                                                                                       "name":  "Nhà thống lý Pá Tra",
                                                                                       "roleTag":  "Ngục tù tinh thần",
                                                                                       "surfaceText":  "Vỏ bọc: Căn nhà giàu có, uy quyền bậc nhất bản Hồng Ngài.",
                                                                                       "innerText":  "Lõi tâm lý: Bóng tối áp bức của cường quyền và thần quyền vùi lấp tuổi trẻ người phụ nữ.",
                                                                                       "emotionMetric":  45,
                                                                                       "povMonologue":  "Đã về làm dâu gạt nợ nhà này thì chỉ biết cúi đầu làm lụng đến lúc chết.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cửa sổ lỗ vuông mờ mờ trăng trắng",
                                                                                                     "detail":  "Mị sống giam mình trong căn buồng tối như ngục thất tinh thần."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tiếng sáo thiết tha từ sườn núi",
                                                                                                   "detail":  "Âm thanh bên ngoài phá vỡ bức tường câm lặng, kéo Mị về với đời sống."
                                                                                               },
                                                                                  "transformationInsight":  "Tiếng sáo đi từ âm thanh ngoại cảnh trở thành tiếng lòng tự ý thức, chuyển hóa Mị từ con rùa lùi lũi thành người khao khát tự do."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: A Sử trói đứng Mị vào cột nhà",
                                                                "excerptAnchorText":  "trói đứng Mị vào cột nhà",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "A Sử trói đứng Mị bằng cả thúng sợi đay nhưng tâm hồn Mị vẫn bay theo tiếng sáo",
                                                                                   "alteredLabel":  "Mị bị trói và lập tức sợ hãi, van xin A Sử tha thứ",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự đối lập giữa thể xác bị trói chặt và tâm hồn tự do khẳng định sức sống tiềm tàng bất khuất của Mị không gì dập tắt nổi.",
                                                                                   "alteredConsequence":  "Nếu khuất phục ngay khi bị trói, Mị chỉ là nạn nhân cam chịu, mất đi bản lĩnh phản kháng tiềm ẩn."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_2",
                                                                                       "name":  "Mị",
                                                                                       "roleTag":  "Thể xác bị trói, hồn tự do",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng im lặng trong bóng tối dày đặc, bị dây đay siết chặt vào cột nhà.",
                                                                                       "innerText":  "Lõi tâm lý: Quên cả đau đớn thể xác, tâm trí vẫn hướng ra vách nứa theo tiếng sáo dập dìu.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Mày có thể trói xác tao vào cột, nhưng không trói nổi lòng tao đang sống về ngày trước!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_a_su_2",
                                                                                       "name":  "A Sử",
                                                                                       "roleTag":  "Kẻ thực thi bạo quyền",
                                                                                       "surfaceText":  "Vỏ bọc: Lạnh lùng thắt dây đay, tắt đèn, khóa chặt cửa buồng rồi đi chơi.",
                                                                                       "innerText":  "Lõi tâm lý: Độc ác, coi vợ như món đồ sở hữu cần trừng phạt khi dám vượt khỏi khuôn phép.",
                                                                                       "emotionMetric":  68,
                                                                                       "povMonologue":  "Trói chặt nó ở đây cho chừa thói mơ mộng, đàn bà nhà này không có quyền bước chân ra cửa.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Thúng sợi đay trói chặt thân thể",
                                                                                                     "detail":  "Bạo lực gia trưởng cố gắng giam hãm Mị trong bóng tối."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tiếng sáo dập dìu bên vách nứa",
                                                                                                   "detail":  "Tâm hồn Mị vẫn vượt qua vách gỗ để đồng cảm với cuộc đời bên ngoài."
                                                                                               },
                                                                                  "transformationInsight":  "Dây trói càng siết chặt thì nội lực tinh thần của Mị càng trỗi dậy, chuẩn bị cho hành động cắt dây cứu người sau này."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Giọt nước mắt và nhát dao cắt dây mây",
                                                                "excerptAnchorText":  "dòng nước mắt lấp lánh",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Thấy giọt nước mắt A Phủ, Mị thương người rồi cắt dây mây cứu A Phủ",
                                                                                   "alteredLabel":  "Mị quay mặt vào bếp lửa sưởi ấm, mặc kệ A Phủ bị trói ngoài sân",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Giọt nước mắt A Phủ đánh thức lòng trắc ẩn và nỗi tủi hờn đồng cảnh ngộ, biến Mị từ người thụ động thành người chủ động hành động.",
                                                                                   "alteredConsequence":  "Nếu thờ ơ trước cái chết cận kề của A Phủ, sức sống tiềm tàng của Mị mãi chỉ dừng ở suy nghĩ, không thể bùng thành cách mạng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_3",
                                                                                       "name":  "Mị",
                                                                                       "roleTag":  "Người giải phóng đồng loại",
                                                                                       "surfaceText":  "Vỏ bọc: Ngồi sưởi bên bếp lửa đêm đông, lặng lẽ rút con dao nhỏ cắt lúa.",
                                                                                       "innerText":  "Lõi tâm lý: Tình thương người cùng cảnh ngộ bùng lên mạnh mẽ, lấn át cả nỗi sợ hãi cái chết.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Cơ chừng này chỉ đêm mai là người kia chết, chết đau, chết đói... mình phải cứu lấy anh ấy!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_a_phu_3",
                                                                                       "name":  "A Phủ",
                                                                                       "roleTag":  "Nạn nhân kiệt sức",
                                                                                       "surfaceText":  "Vỏ bọc: Bị trói đứng ngoài sân giá rét, hai hõm má xám đen, nước mắt lấp lánh.",
                                                                                       "innerText":  "Lõi tâm lý: Tuyệt vọng trước cái chết cận kề nhưng vẫn giữ khí phách gan góc của người trai Mèo.",
                                                                                       "emotionMetric":  76,
                                                                                       "povMonologue":  "Sức lực cạn kiệt rồi, nhưng chết cũng không thèm van xin lũ thống lý tàn ác.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Ngọn lửa bếp đêm đông",
                                                                                                     "detail":  "Ánh sáng sưởi ấm đôi bàn tay và soi rõ cảnh tượng đau thương ngoài sân."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Nhát dao cắt đứt nút dây mây",
                                                                                                   "detail":  "Hành động dứt khoát chặt đứt xiềng xích của chế độ phong kiến miền núi."
                                                                                               },
                                                                                  "transformationInsight":  "Từ chỗ tự thương thân trong đêm xuân, Mị đã chuyển hóa thành tình thương đồng loại và hành động tự giải phóng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Vùng chạy theo A Phủ về Phiềng Sa",
                                                                "excerptAnchorText":  "Ở đây thì chết mất",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Mị bừng tỉnh chạy theo A Phủ, cùng vượt khỏi đồn bốt về Phiềng Sa",
                                                                                   "alteredLabel":  "Mị ở lại nhà thống lý chịu tội thay cho A Phủ",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cứu người chính là tự cứu mình; bước chạy xuống dốc núi đánh dấu cuộc thoát ly triệt để khỏi kiếp nô lệ để đến với ánh sáng tự do.",
                                                                                   "alteredConsequence":  "Nếu ở lại chịu chết, hành động cắt dây chỉ là sự hy sinh bi lụy, chưa mở ra con đường giác ngộ cách mạng cho nhân vật."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_4",
                                                                                       "name":  "Mị",
                                                                                       "roleTag":  "Người phụ nữ tự cứu mình",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng lặng giây lát trong bóng tối rồi vụt chạy băng xuống dốc núi.",
                                                                                       "innerText":  "Lõi tâm lý: Bừng tỉnh mãnh liệt bản năng sống và khát vọng tự do sau bao năm bị đè nén.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "A Phủ cho tôi đi! Ở đây thì chết mất! Phải chạy khỏi địa ngục này ngay!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_a_phu_4",
                                                                                       "name":  "A Phủ",
                                                                                       "roleTag":  "Người đồng hành vượt ngục",
                                                                                       "surfaceText":  "Vỏ bọc: Khuỵu xuống rồi vùng chạy thục mạng trong đêm tối giá rét.",
                                                                                       "innerText":  "Lõi tâm lý: Biết ơn và gắn kết cùng Mị vượt qua hiểm nguy để tìm đến vùng căn cứ cách mạng.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Thoát rồi! Hai đứa mình cùng chạy về Phiềng Sa để sống một cuộc đời tự do!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Bị trói đứng trong buồng tối",
                                                                                                     "detail":  "Khởi đầu là thân phận trâu ngựa không lối thoát ở Hồng Ngài."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Vượt đồn bốt về căn cứ Phiềng Sa",
                                                                                                   "detail":  "Kết thúc là hành trình tự do và giác ngộ lý tưởng cách mạng."
                                                                                               },
                                                                                  "transformationInsight":  "Cuộc đời Mị vận động từ bóng tối nô lệ ra ánh sáng tự do nhờ sự kết hợp giữa sức sống tiềm tàng và hành động phản kháng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Ngọn lửa bếp Hồng Ngài và khát vọng tự do",
                                                                "excerptAnchorText":  "ngọn lửa tự do",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Đốm lửa bếp đêm đông nhen nhóm sức phản kháng âm ỉ bùng lên thành ngọn lửa tự do",
                                                                                   "alteredLabel":  "Bếp lửa tắt ngấm trong gió rét, Mị cam chịu sống kiếp nô lệ suốt đời",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Hình ảnh ánh lửa bếp xuyên suốt tác phẩm nối liền ký ức thanh xuân với hành động cắt dây cứu người, tô đậm chủ nghĩa nhân đạo cách mạng.",
                                                                                   "alteredConsequence":  "Nếu ngọn lửa tinh thần tắt lịm, cuộc đời Mị sẽ khép lại trong bóng tối tuyệt vọng của chế độ cường quyền miền núi."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_5",
                                                                                       "name":  "Mị (Thức tỉnh hoàn toàn)",
                                                                                       "roleTag":  "Ngọn lửa tự giải phóng",
                                                                                       "surfaceText":  "Vỏ bọc: Bàn tay chai sạn vì quay sợi, thái cỏ ngựa suốt những năm tháng làm dâu gạt nợ.",
                                                                                       "innerText":  "Lõi tâm lý: Bừng sáng ý chí tự do, quyết tâm rũ bỏ bóng tối nhà thống lý để tìm đường về Phiềng Sa.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Từ đốm lửa nhỏ đêm đông ấy, mình đã hiểu chỉ có vùng lên tự cứu lấy mình mới tìm thấy ánh sáng!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Con rùa nuôi trong xó cửa",
                                                                                                     "detail":  "Trạng thái tê liệt, câm lặng của Mị những ngày đầu làm dâu."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Bước vào con đường cách mạng",
                                                                                                   "detail":  "Vượt đêm tối Tây Bắc tìm đến tự do ở Phiềng Sa."
                                                                                               },
                                                                                  "transformationInsight":  "Ánh lửa và tiếng sáo đã hoàn tất hành trình hồi sinh con người từ nô lệ trở thành chủ nhân vận mệnh."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Những ngày làm dâu gạt nợ tăm tối",
                                                                "excerptAnchorText":  "con rùa nuôi trong xó cửa",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Mị cúi mặt quay sợi, thái cỏ ngựa, lùi lũi như con rùa nuôi trong xó cửa",
                                                                                   "alteredLabel":  "Mị được sống tự do, vui vẻ ca hát cùng cha mẹ ruột mỗi ngày",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Hình ảnh so sánh \u0027con rùa nuôi trong xó cửa\u0027 lột tả sự tê liệt tinh thần đến tận cùng dưới ách cường quyền và thần quyền.",
                                                                                   "alteredConsequence":  "Nếu không có quãng đời bị vùi dập tê liệt này, sức phản kháng đêm tình mùa xuân sẽ không có điểm bật tương phản dữ dội."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_6",
                                                                                       "name":  "Mị (Những năm tháng bị đè nén)",
                                                                                       "roleTag":  "Nô lệ mất ý thức",
                                                                                       "surfaceText":  "Vỏ bọc: Ngày nào cũng quay sợi, gánh nước bên khe suối trong im lặng.",
                                                                                       "innerText":  "Lõi tâm lý: Tưởng như đã cam chịu kiếp trâu ngựa, quên mất mình từng là cô gái trẻ trung yêu đời.",
                                                                                       "emotionMetric":  75,
                                                                                       "povMonologue":  "Ngày qua ngày chỉ biết cúi mặt làm lụng, chẳng còn biết buồn vui hay trông ngóng điều gì ở ngày mai nữa...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Quay sợi, thái cỏ ngựa trong buồng tối",
                                                                                                     "detail":  "Thân phận nô lệ câm lặng"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Uống rượu ừng ực từng bát đêm xuân",
                                                                                                   "detail":  "Sức sống tiềm tàng thức tỉnh"
                                                                                               },
                                                                                  "transformationInsight":  "Từ trạng thái tê liệt như con rùa xó cửa, tâm hồn Mị bừng tỉnh mạnh mẽ nhờ men rượu và tiếng sáo."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Bước vào con đường cách mạng ở Phiềng Sa",
                                                                "excerptAnchorText":  "con đường cách mạng sáng tươi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hành động cắt dây mây đưa cả hai người vượt đêm tối Tây Bắc đến với ánh sáng cách mạng Phiềng Sa",
                                                                                   "alteredLabel":  "Mị và A Phủ chạy trốn vào rừng sâu rồi lạc lối trong đêm tối mịt mùng",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Kết thúc mở ra tương lai tươi sáng khẳng định quy luật: từ tự phát vùng lên, người dân lao động Tây Bắc đã tìm thấy lý tưởng cách mạng.",
                                                                                   "alteredConsequence":  "Nếu chỉ chạy trốn vô định vào rừng, cuộc đời Mị và A Phủ sẽ không có điểm tựa để thay đổi số phận."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_mi_7",
                                                                                       "name":  "Mị \u0026 A Phủ",
                                                                                       "roleTag":  "Người lao động giác ngộ",
                                                                                       "surfaceText":  "Vỏ bọc: Vượt qua đêm tối núi rừng đầy gió rét để tìm đến vùng căn cứ.",
                                                                                       "innerText":  "Lõi tâm lý: Tràn đầy niềm tin vào cuộc đời mới tự do, không còn bóng dáng của cha con thống lý Pá Tra.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Phía trước là Phiềng Sa, là ánh sáng tự do — từ nay cuộc đời chúng mình sẽ thuộc về chính mình!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Đêm tối nhà thống lý Pá Tra",
                                                                                                     "detail":  "Ách thống trị phong kiến miền núi"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Ánh sáng Phiềng Sa",
                                                                                                   "detail":  "Tự do và lý tưởng cách mạng"
                                                                                               },
                                                                                  "transformationInsight":  "Hành trình của Mị là bước chuyển tất yếu từ thân phận nô lệ đến người chiến sĩ cách mạng."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-2",
                      "genreId":  "gen-1",
                      "title":  "Chiếc thuyền ngoài xa",
                      "author":  "Nguyễn Minh Châu",
                      "period":  "Văn học thời kỳ đổi mới (1983)",
                      "summary":  "Qua chuyến đi thực tế của nghệ sĩ nhiếp ảnh Phùng, truyện ngắn gửi gắm chiêm nghiệm sâu sắc về mối quan hệ đa chiều giữa nghệ thuật và cuộc đời.",
                      "content":  "\u003cp\u003eSau nhiều ngày phục kích trong sương mù ven biển miền Trung, người nghệ sĩ nhiếp ảnh Phùng bỗng bắt gặp một khung cảnh hiếm có trước ống kính: \u003cspan class=\"literary-anchor\" data-node-id=\"node-3\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Một bức tranh mực tàu của một danh họa thời cổ\u0026rdquo;\u003c/span\u003e với mũi thuyền in một nét mơ hồ lòe nhòe vào bầu sương mù trắng như sữa.\u003c/p\u003e\n\u003cp\u003eThế nhưng, khi chiếc thuyền ngư phủ vừa tiến vào bờ, bức màn sương tan đi cũng là lúc hiện thực phũ phàng lộ diện ngay trước mắt Phùng: \u003cspan class=\"literary-anchor\" data-node-id=\"node-3b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Lão đàn ông lập tức trở nên hùng hổ, mặt đỏ gay, rút trong người ra một chiếc thắt lưng của lính ngụy ngày xưa\u0026rdquo;\u003c/span\u003e và trút những trận đòn tàn nhẫn lên lưng người vợ.\u003c/p\u003e\n\u003cp\u003eChứng kiến cảnh tượng ấy, \u003cspan class=\"literary-anchor\" data-node-id=\"node-3a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;lòng anh bỗng thấy chật chội và ngột ngạt\u0026rdquo;\u003c/span\u003e; Phùng cùng người bạn là chánh án Đẩu tìm cách mời người đàn bà hàng chài lên tòa án huyện với mong muốn khuyên chị ly hôn để thoát khỏi cảnh bạo hành.\u003c/p\u003e\n\u003cp\u003eTrước sự nhiệt thành nhưng có phần giản đơn của hai người trí thức, người đàn bà khốn khổ chỉ nghẹn ngào giải bày nỗi niềm của người mẹ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-4\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Đàn bà ở thuyền chúng tôi cần phải có người đàn ông để chèo chống khi phong ba, để cùng làm ăn nuôi nấng đặng một sắp con\u0026rdquo;\u003c/span\u003e. Câu chuyện ấy khiến Phùng và Đẩu lặng đi trong những chiêm nghiệm sâu xa về cuộc đời.\u003c/p\u003e\n\u003cp\u003eTấm ảnh đen trắng chụp chiếc thuyền ngoài xa trong sương sớm năm ấy vẫn được chọn treo ở nhiều gia đình sành nghệ thuật. Nhưng mỗi lần đứng nhìn kỹ vào bức ảnh, Phùng bao giờ cũng thấy hiện lên cái màu hồng hồng của ánh sương mai và thấy người đàn bà ấy đang bước ra khỏi tấm ảnh, chậm rãi bước trên con đường đầy cát lún, in sâu trong tâm khảm anh bài học về cái nhìn đa diện đối với cuộc đời.\u003c/p\u003e\n\u003cp\u003eTrên chuyến tàu trở về Hà Nội sau ngày làm việc ở vùng biển miền Trung, Phùng vẫn mang theo bên mình bộ ảnh lịch nghệ thuật về biển cả quê hương. Những người sành nghệ thuật khi ngắm bức ảnh con thuyền lưới vó ẩn hiện trong sương sớm đều tấm tắc khen ngợi vẻ đẹp cổ điển, tinh khiết như một bức họa thủy mặc. Không ai biết được phía sau khuôn hình tuyệt mỹ ấy là những trận đòn rớm máu, là tiếng khóc thầm của những đứa trẻ làng chài và câu chuyện đầy nước mắt của người đàn bà không tên.\u003c/p\u003e\n\u003cp\u003eNghệ thuật chân chính, như Nguyễn Minh Châu gửi gắm qua nhân vật Phùng, không bao giờ được phép dừng lại ở lớp sương mù lãng mạn bên ngoài mà phải đủ dũng cảm tiến lại gần bờ cát, nhìn thẳng vào những vết hằn của đời sống thường nhật. Chỉ khi thấu hiểu tận cùng những nghịch lý sinh tồn của con người lao động lam lũ, người nghệ sĩ mới thực sự chạm tới giá trị nhân bản bền vững của cái đẹp.\u003c/p\u003e",
                      "theme":  "Cái nhìn đa diện, thấu cảm trước bi kịch con người và bản chất chân thực của nghệ thuật.",
                      "status":  "published",
                      "createdAt":  "2026-09-02T10:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Bức tranh mực tàu trong sương sớm",
                                                                "excerptAnchorText":  "bức tranh mực tàu của một danh họa",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Chiếc thuyền ẩn hiện đẹp như tranh mực tàu giữa sương mù trắng sữa",
                                                                                   "alteredLabel":  "Chiếc thuyền hiện rõ ngay giữa trưa nắng gắt, lộ rõ vẻ rách nát",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Vẻ đẹp toàn bích nhìn từ xa tạo độ tương phản nghiệt ngã với sự thật tàn khốc khi lại gần, đặt ra vấn đề khoảng cách giữa nghệ thuật và đời thực.",
                                                                                   "alteredConsequence":  "Nếu ngay từ đầu đã thấy cảnh nghèo khổ trần trụi, Phùng sẽ không có khoảnh khắc choáng ngợp và vỡ mộng sâu sắc về cái đẹp."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_phung_1",
                                                                                       "name":  "Nghệ sĩ Phùng",
                                                                                       "roleTag":  "Người đi tìm cái đẹp",
                                                                                       "surfaceText":  "Vỏ bọc: Bấm máy liên tục, say mê trước khoảnh khắc nghệ thuật trời cho.",
                                                                                       "innerText":  "Lõi tâm lý: Bối rối, xúc động tột độ trước vẻ đẹp hài hòa, tưởng rằng cái đẹp chính là đạo đức.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Cả đời cầm máy, chưa bao giờ mình bắt gặp một khung cảnh toàn bích đến lặng người như thế!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chiếc thuyền ngoài xa trong sương",
                                                                                                     "detail":  "Vẻ đẹp lãng mạn, mờ ảo khi nhìn từ khoảng cách xa."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Chiếc thuyền tiến sát bờ",
                                                                                                   "detail":  "Hiện thực bạo lực và lam lũ lộ diện trần trụi ngay trước ống kính."
                                                                                               },
                                                                                  "transformationInsight":  "Khoảng cách không gian từ xa đến gần tượng trưng cho hành trình nhận thức: nghệ thuật không thể tách rời sự thật cuộc đời."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Cảnh bạo hành trên bãi biển",
                                                                "excerptAnchorText":  "rút trong người ra một chiếc thắt lưng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Lão đàn ông rút thắt lưng quật tới tấp lên lưng người vợ cam chịu",
                                                                                   "alteredLabel":  "Người đàn bà chống trả quyết liệt rồi bỏ chạy lên bờ",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự nhẫn nhục lạ lùng của người đàn bà khiến Phùng bàng hoàng nhận ra đằng sau bạo lực còn có một ẩn khuất sinh tồn sâu xa hơn.",
                                                                                   "alteredConsequence":  "Nếu người vợ bỏ chạy ngay, câu chuyện chỉ dừng ở một vụ bạo hành gia đình đơn giản mà thiếu đi chiều sâu bi kịch mưu sinh."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_lao_2",
                                                                                       "name":  "Lão đàn ông hàng chài",
                                                                                       "roleTag":  "Nạn nhân của đói nghèo tha hóa",
                                                                                       "surfaceText":  "Vỏ bọc: Mặt đỏ gay, hùng hổ quất thắt lưng, trút giận dữ tàn nhẫn.",
                                                                                       "innerText":  "Lõi tâm lý: Bế tắc trước gánh nặng mưu sinh và đàn con đông đúc, biến nỗi khổ thành bạo lực mù quáng.",
                                                                                       "emotionMetric":  79,
                                                                                       "povMonologue":  "Cái nghèo cái đói nó bóp nghẹt cổ họng, chẳng biết trút vào đâu ngoài những trận đòn này!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_phung_2",
                                                                                       "name":  "Nghệ sĩ Phùng",
                                                                                       "roleTag":  "Người chứng kiến vỡ mộng",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng sững, vứt chiếc máy ảnh xuống đất, chạy tới can ngăn.",
                                                                                       "innerText":  "Lõi tâm lý: Choáng váng khi chiếc mặt nạ thơ mộng của đời sống bị xé toạc ngay trước mắt.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Sao đằng sau bức tranh tuyệt mỹ kia lại có thể tồn tại sự tàn nhẫn phi lý đến nhường này!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chiếc máy ảnh thu cái đẹp",
                                                                                                     "detail":  "Công cụ ghi lại khoảnh khắc hoàn mỹ của thiên nhiên."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Chiếc máy ảnh rơi xuống cát",
                                                                                                   "detail":  "Phùng gạt bỏ góc nhìn nghệ sĩ thuần túy để hành động vì con người."
                                                                                               },
                                                                                  "transformationInsight":  "Từ người đứng ngoài ngắm cảnh, Phùng buộc phải bước vào giữa hiện thực để đối diện với nỗi đau nhân thế."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Lời khuyên giản đơn ở tòa án huyện",
                                                                "excerptAnchorText":  "lòng anh bỗng thấy chật chội",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Phùng và Đẩu nhiệt tình khuyên người đàn bà bỏ chồng để thoát khổ",
                                                                                   "alteredLabel":  "Phùng và Đẩu lập tức cấp tiền trợ cấp mà không hỏi han thêm",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Lòng tốt sách vở và sự ngây thơ của hai người trí thức làm nổi bật khoảng cách giữa lý thuyết pháp luật và thực tế khắc nghiệt của người dân chài.",
                                                                                   "alteredConsequence":  "Nếu chỉ giải quyết bằng tiền bạc bề ngoài, tác phẩm sẽ mất đi cuộc đối thoại thức tỉnh về cái nhìn đa diện đối với cuộc sống."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_dau_3",
                                                                                       "name":  "Chánh án Đẩu \u0026 Phùng",
                                                                                       "roleTag":  "Trí thức nhiệt thành nhưng giản đơn",
                                                                                       "surfaceText":  "Vỏ bọc: Kiên quyết thuyết phục chị bỏ chồng theo đúng lẽ công bằng.",
                                                                                       "innerText":  "Lõi tâm lý: Chưa hiểu hết những ràng buộc cơm áo và tình mẫu tử của người phụ nữ miền biển.",
                                                                                       "emotionMetric":  75,
                                                                                       "povMonologue":  "Giải pháp rõ ràng thế rồi, sao chị ấy cứ nhất quyết không chịu ký đơn ly hôn?",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cảm giác chật chội, ngột ngạt",
                                                                                                     "detail":  "Phùng bức xúc trước sự phi lý bề mặt của bạo lực."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lặng đi trong chiêm nghiệm",
                                                                                                   "detail":  "Cả hai nhận ra cuộc đời phức tạp hơn rất nhiều những trang sách."
                                                                                               },
                                                                                  "transformationInsight":  "Nhận thức của Phùng và Đẩu chuyển từ phán xét một chiều sang thấu cảm đa chiều."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Lời tự bạch của người đàn bà hàng chài",
                                                                "excerptAnchorText":  "cần phải có người đàn ông",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Chị chấp nhận đòn roi để giữ người đàn ông chèo chống khi biển động",
                                                                                   "alteredLabel":  "Chị đồng ý ký đơn ly hôn ngay tại tòa án huyện",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Tình mẫu tử bao la và sự từng trải sâu sắc giúp chị gánh chịu nỗi đau riêng để bảo vệ đàn con giữa phong ba.",
                                                                                   "alteredConsequence":  "Nếu chị ly hôn ngay, hình tượng người mẹ vị tha giàu đức hy sinh sẽ mờ nhạt và bài học về cái nhìn đa diện không còn sức nặng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_dan_ba_4",
                                                                                       "name":  "Người đàn bà hàng chài",
                                                                                       "roleTag":  "Người mẹ vị tha, thấu đời",
                                                                                       "surfaceText":  "Vỏ bọc: Xấu xí, rụt rè, van xin tòa đừng bắt chị bỏ chồng.",
                                                                                       "innerText":  "Lõi tâm lý: Sâu sắc, giàu đức hy sinh, đặt sự sinh tồn của đàn con lên trên thân phận mình.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Các chú đâu phải người làm ăn trên biển... không có lão ấy, mẹ con tôi lấy ai chống chọi khi phong ba?",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dáng vẻ nhẫn nhục ngoài bãi cát",
                                                                                                     "detail":  "Tưởng như cam chịu mù quáng trước đòn roi."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tình thương con sâu thẳm ở tòa án",
                                                                                                   "detail":  "Lộ rõ bản lĩnh và trái tim bao dung của người mẹ."
                                                                                               },
                                                                                  "transformationInsight":  "Đằng sau vẻ ngoài lam lũ là chiều sâu tâm hồn cao đẹp, dạy cho người nghệ sĩ cách nhìn người không qua vẻ bề ngoài."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Tấm ảnh nghệ thuật và bài học nhìn đời",
                                                                "excerptAnchorText":  "bức ảnh con thuyền lưới vó",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Mỗi lần ngắm tấm ảnh đẹp, Phùng lại thấy hiện ra bóng dáng người đàn bà bước trên cát lún",
                                                                                   "alteredLabel":  "Phùng chỉ thấy bức ảnh đẹp lung linh mà quên hẳn câu chuyện đằng sau",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự ám ảnh kép giữa vẻ đẹp thủy mặc và thân phận lam lũ khẳng định trách nhiệm nhân văn sâu sắc của người nghệ sĩ.",
                                                                                   "alteredConsequence":  "Nếu quên đi hiện thực đau thương phía sau ống kính, nghệ thuật sẽ trở thành thứ trang sức vô cảm."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_phung_5",
                                                                                       "name":  "Nghệ sĩ Phùng",
                                                                                       "roleTag":  "Nghệ sĩ thấu cảm cuộc đời",
                                                                                       "surfaceText":  "Vỏ bọc: Ngắm bức ảnh đen trắng treo trong những gia đình sành nghệ thuật.",
                                                                                       "innerText":  "Lõi tâm lý: Không ngừng trăn trở về mối quan hệ giữa cái đẹp toàn bích và nỗi đau thường nhật của nhân dân.",
                                                                                       "emotionMetric":  93,
                                                                                       "povMonologue":  "Đằng sau bức ảnh tuyệt mỹ kia luôn có hình bóng người đàn bà lam lũ nhắc ta không được nhìn đời giản đơn.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Bức họa thủy mặc trong sương sớm",
                                                                                                     "detail":  "Khoảnh khắc nghệ thuật thuần khiết nhìn từ xa."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Bước chân người đàn bà trên cát lún",
                                                                                                   "detail":  "Hiện thực nhọc nhằn in sâu vào tâm khảm người nghệ sĩ."
                                                                                               },
                                                                                  "transformationInsight":  "Cái đẹp chân chính chỉ bền vững khi gắn liền với lòng trắc ẩn và sự thật đời sống."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Bài học nhân bản từ vết hằn đời sống",
                                                                "excerptAnchorText":  "giá trị nhân bản bền vững của cái đẹp",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Nghệ thuật không dừng ở lớp sương mù lãng mạn mà phải dũng cảm nhìn thẳng vào vết hằn đời sống thường nhật",
                                                                                   "alteredLabel":  "Nghệ sĩ chỉ cần chụp những bức ảnh phong cảnh lung linh để treo trang trí phòng khách",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Nguyễn Minh Châu khẳng định chuẩn mực mới của văn học đổi mới: cái đẹp phải gắn bó máu thịt với số phận và nỗi đau con người.",
                                                                                   "alteredConsequence":  "Nếu né tránh hiện thực lam lũ, nghệ thuật sẽ trở thành ảo ảnh giả tạo, xa rời cuộc đời."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_phung_6",
                                                                                       "name":  "Nghệ sĩ Phùng (Chiêm nghiệm)",
                                                                                       "roleTag":  "Người tìm chân lý nghệ thuật",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng lặng ngắm tấm ảnh lịch treo tường với vẻ trầm tư.",
                                                                                       "innerText":  "Lõi tâm lý: Thấu hiểu sâu sắc rằng giá trị của tác phẩm nằm ở lòng trắc ẩn với con người.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Muốn chạm tới cái đẹp vĩnh cửu, người nghệ sĩ phải dám bước qua làn sương mờ để thấu cảm nỗi đau nhân thế.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Khoảnh khắc bấm máy ngoài xa",
                                                                                                     "detail":  "Cái nhìn lãng mạn ban đầu"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Thấu hiểu nghịch lý sinh tồn trên bờ cát",
                                                                                                   "detail":  "Cái nhìn nhân bản sâu sắc"
                                                                                               },
                                                                                  "transformationInsight":  "Tác phẩm khép lại bằng sự trưởng thành trong nhận thức nghệ thuật của người nghệ sĩ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Người đàn bà bước ra khỏi tấm ảnh",
                                                                "excerptAnchorText":  "bước ra khỏi tấm ảnh",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Mỗi lần nhìn kỹ bức ảnh, Phùng thấy người đàn bà hàng chài đang bước ra khỏi tấm ảnh trên cát lún",
                                                                                   "alteredLabel":  "Phùng chỉ nhìn thấy mặt biển phẳng lặng, không còn bóng dáng người đàn bà lam lũ",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Hình ảnh siêu thực đầy ám ảnh khẳng định: nghệ thuật chân chính luôn mang theo hơi thở và nỗi đau của cuộc đời thực.",
                                                                                   "alteredConsequence":  "Nếu thiếu chi tiết bước ra khỏi tấm ảnh, sự day dứt về thân phận con người của Phùng sẽ trở nên mờ nhạt."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_phung_7",
                                                                                       "name":  "Nghệ sĩ Phùng (Ám ảnh nghệ thuật)",
                                                                                       "roleTag":  "Người chứng kiến suốt đời",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng lặng nhìn tấm ảnh lịch đen trắng treo trong phòng.",
                                                                                       "innerText":  "Lõi tâm lý: Ám ảnh khôn nguôi bởi màu hồng ánh sương mai hòa lẫn bóng dáng người mẹ hàng chài.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Tấm ảnh đã in xong nhưng người đàn bà ấy vẫn bước ra từ đó, nhắc ta mãi về sự thật cuộc đời.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Khoảnh khắc bấm máy ngoài xa",
                                                                                                     "detail":  "Cái đẹp thuần túy trên mặt giấy"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Người đàn bà bước ra khỏi tấm ảnh",
                                                                                                   "detail":  "Hiện thực đời sống xâm nhập vào nghệ thuật"
                                                                                               },
                                                                                  "transformationInsight":  "Ranh giới giữa khung ảnh và cuộc đời bị xóa nhòa để tôn vinh giá trị nhân đạo."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-3",
                      "genreId":  "gen-2",
                      "title":  "Tây Tiến",
                      "author":  "Quang Dũng",
                      "period":  "Thơ ca kháng chiến chống Pháp (1948)",
                      "summary":  "Nỗi nhớ da diết của nhà thơ về đoàn quân Tây Tiến và thiên nhiên miền Tây Bắc vừa hùng vĩ dữ dội, vừa mỹ lệ thơ mộng.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003eSông Mã xa rồi Tây Tiến ơi!\u003cbr\u003e\nNhớ về rừng núi nhớ chơi vơi\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-5\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eDốc lên khúc khuỷu dốc thăm thẳm\u003cbr\u003e\nHeo hút cồn mây súng ngửi trời\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-5b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eDoanh trại bừng lên hội đuốc hoa\u003cbr\u003e\nKìa em xiêm áo tự bao giờ\u003c/span\u003e\u003cbr\u003e\nKhèn lên man điệu nàng e ấp\u003cbr\u003e\nNhạc về Viên Chăn xây hồn thơ\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-5a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTây Tiến đoàn binh không mọc tóc\u003cbr\u003e\nQuân xanh màu lá dữ oai hùm\u003c/span\u003e\u003cbr\u003e\nMắt trừng gửi mộng qua biên giới\u003cbr\u003e\nĐêm mơ Hà Nội dáng kiều thơm\u003c/p\u003e\n\u003cp\u003eRải rác biên cương mồ viễn xứ\u003cbr\u003e\nChiến trường đi chẳng tiếc đời xanh\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-5c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eÁo bào thay chiếu anh về đất\u003cbr\u003e\nSông Mã gầm lên khúc độc hành\u003c/span\u003e\u003c/p\u003e\n\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eTây Tiến người đi không hẹn ước\u003cbr\u003eĐường lên thăm thẳm một chia phôi\u003cbr\u003eAi lên Tây Tiến mùa xuân ấy\u003cbr\u003eHồn về Sầm Nứa chẳng về xuôi.\u003c/p\u003e\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eSài Khao sương lấp đoàn quân mỏi\u003cbr\u003eMường Lát hoa về trong đêm hơi\u003cbr\u003eDốc lên khúc khuỷu dốc thăm thẳm\u003cbr\u003eHeo hút cồn mây súng ngửi trời\u003cbr\u003eNgàn thước lên cao, ngàn thước xuống\u003cbr\u003eNhà ai Pha Luông mưa xa khơi\u003c/p\u003e\u003cp\u003eAnh bạn dãi dầu không bước nữa\u003cbr\u003eGục lên súng mũ bỏ quên đời!\u003cbr\u003eChiều chiều oai linh thác gầm thét\u003cbr\u003eĐêm đêm Mường Hịch cọp trêu người\u003cbr\u003eNhớ ôi Tây Tiến cơm lên khói\u003cbr\u003eMai Châu mùa em thơm nếp xôi.\u003c/p\u003e\u003cp\u003eNgười đi Châu Mộc chiều sương ấy\u003cbr\u003eCó thấy hồn lau nẻo bến bờ\u003cbr\u003eCó nhớ dáng người trên độc mộc\u003cbr\u003eTrôi dòng nước lũ hoa đong đưa.\u003c/p\u003e\u003c/blockquote\u003e",
                      "theme":  "Vẻ đẹp lãng mạn và cảm hứng bi tráng của người lính Vệ quốc trong buổi đầu kháng chiến.",
                      "status":  "published",
                      "createdAt":  "2026-09-03T11:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Hành quân trên dốc núi Tây Bắc",
                                                                "excerptAnchorText":  "Heo hút cồn mây súng ngửi trời",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hình ảnh \u0027súng ngửi trời\u0027 vừa tả độ cao hiểm trở vừa toát lên nét tinh nghịch lính trẻ",
                                                                                   "alteredLabel":  "Thay bằng \u0027Núi cao mây phủ bước chân mòn\u0027 mang giọng điệu than thở",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Chất hài hước lạc quan của người lính biến thiên nhiên dữ dội thành bệ phóng cho tư thế làm chủ đỉnh cao.",
                                                                                   "alteredConsequence":  "Nếu chỉ tả nỗi nhọc nhằn u ám, bài thơ mất đi khí phách hào hùng và chất lãng mạn đặc trưng của Quang Dũng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_linh_1",
                                                                                       "name":  "Người lính Tây Tiến",
                                                                                       "roleTag":  "Chiến sĩ hào hoa vượt gian khổ",
                                                                                       "surfaceText":  "Vỏ bọc: Đeo ba lô vượt dốc núi khúc khuỷu giữa sương mù dày đặc.",
                                                                                       "innerText":  "Lõi tâm lý: Coi thường hiểm nguy, biến gian khổ thành cảm hứng lãng mạn và tiếng cười trẻ trung.",
                                                                                       "emotionMetric":  86,
                                                                                       "povMonologue":  "Dốc cao chạm mây thì đã sao, mũi súng bọn mình sắp chạm tới trời rồi đây này!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dốc lên khúc khuỷu thăm thẳm",
                                                                                                     "detail":  "Thiên nhiên Tây Bắc hiểm trở, khắc nghiệt thử thách bước chân."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tư thế \u0027súng ngửi trời\u0027",
                                                                                                   "detail":  "Con người vươn lên làm chủ thiên nhiên bằng tâm thế lạc quan."
                                                                                               },
                                                                                  "transformationInsight":  "Ngoại cảnh càng dữ dội thì tầm vóc tinh thần và chất lãng mạn của người lính càng tỏa sáng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Đêm liên hoan hội đuốc hoa",
                                                                "excerptAnchorText":  "Doanh trại bừng lên hội đuốc hoa",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Doanh trại bừng sáng ánh đuốc hoa, tiếng khèn và điệu múa tình quân dân",
                                                                                   "alteredLabel":  "Doanh trại tối đèn im ắng, chỉ có tiếng gió rừng rít qua khe cửa",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Đêm liên hoan thắp lên hơi ấm tình người giữa rừng thiêng nước độc, cân bằng lại chất khắc nghiệt của chiến tranh.",
                                                                                   "alteredConsequence":  "Thiếu khoảnh khắc bừng sáng thi vị này, bức tranh Tây Tiến sẽ thiếu đi vẻ đẹp mỹ lệ, thơ mộng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_linh_2",
                                                                                       "name":  "Chủ thể trữ tình (Quang Dũng)",
                                                                                       "roleTag":  "Tâm hồn nghệ sĩ đa cảm",
                                                                                       "surfaceText":  "Vỏ bọc: Ngỡ ngàng reo lên trước ánh đuốc và tà áo cô gái vùng cao.",
                                                                                       "innerText":  "Lõi tâm lý: Trân trọng từng phút giây bình yên hiếm hoi, nâng niu vẻ đẹp văn hóa bản mường.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Giữa núi rừng chiến trận mà lại có đêm hội rực rỡ, ấm áp tình quân dân đến thế!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Rừng núi hoang sơ, lạnh lẽo",
                                                                                                     "detail":  "Không gian chiến trường đầy sương giá và hiểm nguy."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hội đuốc hoa xây hồn thơ",
                                                                                                   "detail":  "Ánh sáng ấm áp của tình người và âm nhạc vùng cao."
                                                                                               },
                                                                                  "transformationInsight":  "Sự đan xen giữa chất thép và chất thơ tạo nên bản sắc vừa hùng tráng vừa trữ tình của Tây Tiến."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Chân dung lẫm liệt và giấc mơ Hà Nội",
                                                                "excerptAnchorText":  "Đêm mơ Hà Nội dáng kiều thơm",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Bên ngoài dữ oai hùm nhưng đêm về vẫn mơ dáng kiều thơm Hà Nội",
                                                                                   "alteredLabel":  "Chỉ giữ nét dữ dằn \u0027quân xanh màu lá dữ oai hùm\u0027, bỏ giấc mơ Hà Nội",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Giấc mơ Hà Nội chứng minh đằng sau vẻ ngoài tiều tụy vì sốt rét là trái tim đa tình, hào hoa của chàng trai Thủ đô.",
                                                                                   "alteredConsequence":  "Nếu bỏ đi nét mơ mộng, hình tượng người lính sẽ trở nên khô cứng, mất đi vẻ đẹp lãng mạn rất riêng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_linh_3",
                                                                                       "name":  "Chiến sĩ Tây Tiến",
                                                                                       "roleTag":  "Trái tim hào hoa đất Hà thành",
                                                                                       "surfaceText":  "Vỏ bọc: Đầu trọc vì sốt rét, da xanh màu lá, ánh mắt trừng uy nghiêm.",
                                                                                       "innerText":  "Lõi tâm lý: Mang theo nỗi nhớ dịu dàng về Hà Nội và người thương như điểm tựa tinh thần.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Ngoài mặt phải giữ oai phong trấn áp quân thù, nhưng đêm nằm vẫn nhớ khôn nguôi dáng người thương nơi phố cũ.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Ngoại hình \u0027không mọc tóc, xanh màu lá\u0027",
                                                                                                     "detail":  "Dấu vết tàn phá khắc nghiệt của bệnh sốt rét rừng."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Giấc mơ \u0027dáng kiều thơm\u0027",
                                                                                                   "detail":  "Tâm hồn trẻ trung, lãng mạn không bao giờ úa tàn."
                                                                                               },
                                                                                  "transformationInsight":  "Thân xác có thể gầy rộc vì chiến tranh nhưng tâm hồn người lính vẫn giữ nguyên vẻ hào hoa."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Khúc bi tráng bên dòng Sông Mã",
                                                                "excerptAnchorText":  "Áo bào thay chiếu anh về đất",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Gọi tấm áo sờn là \u0027áo bào\u0027 và để Sông Mã gầm khúc độc hành tiễn biệt",
                                                                                   "alteredLabel":  "Tả thẳng \u0027Thây vùi đất lạnh không manh chiếu\u0027 với tiếng khóc nỉ non",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cách nói trang trọng hóa sự hy sinh và tiếng sông gầm hùng vĩ nâng cái chết bi thương thành tượng đài bi tráng bất tử.",
                                                                                   "alteredConsequence":  "Nếu tả thuần túy bi lụy, bài thơ sẽ chìm vào tang thương mà thiếu đi khí phách kiêu hùng của người ra đi vì nước."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_linh_4",
                                                                                       "name":  "Đồng đội Tây Tiến",
                                                                                       "roleTag":  "Tượng đài bất tử",
                                                                                       "surfaceText":  "Vỏ bọc: Những nấm mồ viễn xứ rải rác dọc biên cương, không manh chiếu liệm.",
                                                                                       "innerText":  "Lõi tâm lý: Thanh thản dâng hiến tuổi xanh, hóa thân vào hồn thiêng sông núi.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Chiến trường đi chẳng tiếc đời xanh, gửi thân lại đất mẹ để sông Mã mãi ngân khúc anh hùng.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Tiếng gọi \u0027Sông Mã xa rồi Tây Tiến ơi\u0027",
                                                                                                     "detail":  "Nỗi nhớ mở đầu mang âm hưởng bâng khuâng chơi vơi."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sông Mã gầm lên khúc độc hành",
                                                                                                   "detail":  "Dòng sông trở thành chứng nhân lịch sử tiễn đưa người anh hùng."
                                                                                               },
                                                                                  "transformationInsight":  "Khép lại bằng âm hưởng bi tráng: cái chết không làm mất đi người lính mà tạc họ vào thiên nhiên bất tử."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Ký ức Châu Mộc và hồn thơ sông núi",
                                                                "excerptAnchorText":  "dáng người trên độc mộc",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Bức tranh sông nước Châu Mộc đầy sương khói, hồn lau và dáng người trên thuyền độc mộc",
                                                                                   "alteredLabel":  "Lược bỏ đoạn ký ức sông nước Châu Mộc, chỉ giữ các câu tả hành quân gian khổ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cảnh chiều sương Châu Mộc nhuốm màu huyền thoại làm dịu lại sự khốc liệt của chiến tranh, tôn vinh vẻ đẹp thơ mộng Tây Bắc.",
                                                                                   "alteredConsequence":  "Thiếu nét chấm phá trữ tình này, chất lãng mạn hào hoa đặc trưng của hồn thơ Quang Dũng sẽ suy giảm."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_qd_5",
                                                                                       "name":  "Chủ thể trữ tình (Quang Dũng)",
                                                                                       "roleTag":  "Hồn thơ lãng mạn Tây Tiến",
                                                                                       "surfaceText":  "Vỏ bọc: Gợi nhớ khói cơm Mai Châu, mùa nếp xôi và chiều sương Châu Mộc.",
                                                                                       "innerText":  "Lõi tâm lý: Nỗi nhớ da diết đồng đội và thiên nhiên miền Tây như một phần máu thịt tuổi trẻ.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Ai lên Tây Tiến mùa xuân ấy... hồn thơ ta vẫn mãi neo lại nơi bến bờ Châu Mộc đầy hoa đong đưa.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Sài Khao sương lấp đoàn quân mỏi",
                                                                                                     "detail":  "Những bước chân gian nan nơi núi cao sương phủ."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hồn về Sầm Nứa chẳng về xuôi",
                                                                                                   "detail":  "Lời thề gắn bó vĩnh cửu với chiến trường Tây Bắc."
                                                                                               },
                                                                                  "transformationInsight":  "Nỗi nhớ Tây Tiến đi từ cảnh sắc thiên nhiên hùng vĩ kết tinh thành tâm hồn gắn bó trọn đời."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Lời thề bi tráng \u0027Hồn về Sầm Nứa chẳng về xuôi\u0027",
                                                                "excerptAnchorText":  "Hồn về Sầm Nứa chẳng về xuôi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Người lính Tây Tiến ra đi không hẹn ước, gửi trọn linh hồn lại Sầm Nứa chẳng về xuôi",
                                                                                   "alteredLabel":  "Người lính đếm từng ngày mong sớm hết hạn nghĩa vụ để quay về thành phố",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khí phách cảm tử \u0027quyết tử cho Tổ quốc quyết sinh\u0027 biến sự ra đi không hẹn ngày về thành bản anh hùng ca bất tử.",
                                                                                   "alteredConsequence":  "Nếu mang tâm thế đếm ngày trở về, tầm vóc bi tráng của đoàn quân Tây Tiến sẽ không còn trọn vẹn."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_qd_6",
                                                                                       "name":  "Chiến sĩ Tây Tiến",
                                                                                       "roleTag":  "Người lính cảm tử",
                                                                                       "surfaceText":  "Vỏ bọc: Lặng lẽ hành quân lên miền biên viễn không một lời hẹn ước.",
                                                                                       "innerText":  "Lõi tâm lý: Sẵn sàng hiến dâng trọn vẹn tuổi xuân cho núi rừng Tây Bắc và Tổ quốc.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Đường lên thăm thẳm chia phôi, nhưng lòng đã quyết gửi lại Sầm Nứa chẳng màng ngày về xuôi.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Đêm mơ Hà Nội dáng kiều thơm",
                                                                                                     "detail":  "Nỗi nhớ dịu dàng chốn hậu phương"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hồn về Sầm Nứa chẳng về xuôi",
                                                                                                   "detail":  "Lời thề hy sinh trọn đời cho chiến trường"
                                                                                               },
                                                                                  "transformationInsight":  "Tình yêu hậu phương và lý tưởng chiến đấu hòa quyện tạo nên vẻ đẹp bi tráng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Khoảnh khắc \u0027Gục lên súng mũ bỏ quên đời!\u0027",
                                                                "excerptAnchorText":  "Gục lên súng mũ bỏ quên đời!",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Quang Dũng dùng cụm từ \u0027bỏ quên đời!\u0027 để nói về cái chết nhẹ tựa lông hồng của đồng đội",
                                                                                   "alteredLabel":  "Miêu tả cái chết bằng những từ ngữ tang tóc, đau đớn bi lụy",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cách nói \u0027gục lên súng mũ\u0027 và \u0027bỏ quên đời\u0027 giữ nguyên tư thế hiên ngang ngay cả khi hy sinh, đậm chất bi tráng.",
                                                                                   "alteredConsequence":  "Nếu tả cái chết thê lương bi lụy, tinh thần lạc quan kiêu hùng của người lính Tây Tiến sẽ bị lu mờ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_qd_7",
                                                                                       "name":  "Đồng đội Tây Tiến",
                                                                                       "roleTag":  "Tư thế hy sinh hiên ngang",
                                                                                       "surfaceText":  "Vỏ bọc: Gục xuống bên khẩu súng và chiếc mũ giữa đèo cao sương phủ.",
                                                                                       "innerText":  "Lõi tâm lý: Thanh thản coi nhẹ cái chết như một giấc ngủ quên sau chặng đường hành quân dài.",
                                                                                       "emotionMetric":  97,
                                                                                       "povMonologue":  "Anh bạn dãi dầu không bước nữa — ngủ quên trên súng mũ giữa đất trời Tây Bắc hùng vĩ.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Ngàn thước lên cao, ngàn thước xuống",
                                                                                                     "detail":  "Thiên nhiên hiểm trở thử thách"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Gục lên súng mũ bỏ quên đời",
                                                                                                   "detail":  "Cái chết hóa thành bất tử"
                                                                                               },
                                                                                  "transformationInsight":  "Nỗi đau mất mát được nâng lên thành vẻ đẹp kiêu hùng vượt lên cái chết."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-4",
                      "genreId":  "gen-2",
                      "title":  "Sóng",
                      "author":  "Xuân Quỳnh",
                      "period":  "Thơ ca chống Mỹ (1967)",
                      "summary":  "Bài thơ mượn hình tượng sóng biển để giãi bày khát vọng tình yêu thủy chung, nồng nàn và ước muốn vượt lên giới hạn hữu hạn của đời người.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003eDữ dội và dịu êm\u003cbr\u003e\nỒn ào và lặng lẽ\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-6\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eSông không hiểu nổi mình\u003cbr\u003e\nSóng tìm ra tận bể\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-6a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCon sóng dưới lòng sâu\u003cbr\u003e\nCon sóng trên mặt nước\u003c/span\u003e\u003cbr\u003e\nÔi con sóng nhớ bờ\u003cbr\u003e\nNgày đêm không ngủ được\u003cbr\u003e\nLòng em nhớ đến anh\u003cbr\u003e\nCả trong mơ còn thức\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-6b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCuộc đời tuy dài thế\u003cbr\u003e\nNăm tháng vẫn đi qua\u003c/span\u003e\u003cbr\u003e\nNhư biển kia dẫu rộng\u003cbr\u003e\nMây vẫn bay về xa\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-6c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eLàm sao được tan ra\u003cbr\u003e\nThành trăm con sóng nhỏ\u003c/span\u003e\u003cbr\u003e\nGiữa biển lớn tình yêu\u003cbr\u003e\nĐể ngàn năm còn vỗ\u003c/p\u003e\n\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eTrước muôn trùng sóng bể\u003cbr\u003eEm nghĩ về anh, em\u003cbr\u003eEm nghĩ về biển lớn\u003cbr\u003eTừ nơi nào sóng lên?\u003cbr\u003eSóng bắt đầu từ gió\u003cbr\u003eGió bắt đầu từ đâu?\u003cbr\u003eEm cũng không biết nữa\u003cbr\u003eKhi nào ta yêu nhau.\u003c/p\u003e\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eGió từ đâu thổi tới\u003cbr\u003eMà biển rộng mênh mông\u003cbr\u003eSóng vỗ vào bờ cát\u003cbr\u003eNhư lòng em nhớ mong.\u003c/p\u003e\u003cp\u003eDẫu xuôi về phương Bắc\u003cbr\u003eDẫu ngược về phương Nam\u003cbr\u003eNơi nào em cũng nghĩ\u003cbr\u003eHướng về anh — một phương.\u003c/p\u003e\u003cp\u003eỞ ngoài kia đại dương\u003cbr\u003eTrăm nghìn con sóng đó\u003cbr\u003eCon nào chẳng tới bờ\u003cbr\u003eDù muôn vời cách trở.\u003c/p\u003e\u003cp\u003eCon sóng dưới lòng sâu\u003cbr\u003eCon sóng trên mặt nước\u003cbr\u003eVẫn ngày đêm thao thức\u003cbr\u003eGiữ trọn lời thủy chung.\u003c/p\u003e\u003c/blockquote\u003e",
                      "theme":  "Tình yêu mãnh liệt, thủy chung gắn liền với nỗi trăn trở về sự vĩnh cửu của người phụ nữ.",
                      "status":  "published",
                      "createdAt":  "2026-09-04T13:30:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Hai trạng thái đối cực của sóng",
                                                                "excerptAnchorText":  "Dữ dội và dịu êm",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sóng mang hai thái cực đối lập và dứt khoát từ bỏ chật hẹp để tìm ra bể lớn",
                                                                                   "alteredLabel":  "Sóng chấp nhận nằm yên trong dòng sông nhỏ bé êm ả",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khắc họa tâm lý phức tạp của người phụ nữ khi yêu và khát vọng vươn tới tình yêu lớn lao, bao dung.",
                                                                                   "alteredConsequence":  "Nếu bằng lòng với chật hẹp, bài thơ mất đi nét hiện đại, chủ động của cái tôi nữ tính dám tìm kiếm hạnh phúc."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_1",
                                                                                       "name":  "Em (Sóng)",
                                                                                       "roleTag":  "Trái tim khao khát tự do",
                                                                                       "surfaceText":  "Vỏ bọc: Chuyển động thiên nhiên lúc dữ dội ồn ào, lúc dịu êm lặng lẽ.",
                                                                                       "innerText":  "Lõi tâm lý: Tâm trạng đa cung bậc và khát vọng thoát khỏi sự tầm thường để tìm bến bờ đồng cảm.",
                                                                                       "emotionMetric":  85,
                                                                                       "povMonologue":  "Nếu không được thấu hiểu trong những giới hạn chật hẹp, lòng mình phải tìm ra biển lớn tình yêu!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dòng sông chật hẹp",
                                                                                                     "detail":  "Không gian nhỏ bé không hiểu nổi khát vọng của sóng."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Bể lớn mênh mông",
                                                                                                   "detail":  "Không gian khoáng đạt nơi sóng tìm thấy bản thể đích thực."
                                                                                               },
                                                                                  "transformationInsight":  "Hành trình từ sông ra bể là ẩn dụ cho hành trình tự nhận thức và tìm kiếm tình yêu đích thực."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Nỗi nhớ da diết vượt không gian, thời gian",
                                                                "excerptAnchorText":  "Ôi con sóng nhớ bờ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Nỗi nhớ bao trùm cả tầng sâu mặt nước và đi vào cả trong giấc mơ",
                                                                                   "alteredLabel":  "Nỗi nhớ chỉ thoáng qua vào buổi chiều rồi tan biến khi đêm xuống",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Tô đậm sự thủy chung tuyệt đối và cường độ mãnh liệt của tình yêu vượt qua ranh giới ý thức và vô thức.",
                                                                                   "alteredConsequence":  "Nếu nỗi nhớ chỉ thoáng qua, tiếng nói tình yêu của Xuân Quỳnh sẽ thiếu đi sức lay động mãnh liệt."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_2",
                                                                                       "name":  "Em",
                                                                                       "roleTag":  "Người phụ nữ yêu hết mình",
                                                                                       "surfaceText":  "Vỏ bọc: Con sóng dưới lòng sâu, trên mặt nước ngày đêm không ngủ.",
                                                                                       "innerText":  "Lõi tâm lý: Thổ lộ trực tiếp nỗi nhớ anh thường trực ngay cả khi chìm vào giấc ngủ.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Cả khi nhắm mắt ngủ rồi, trái tim em vẫn thao thức hướng về anh không một giây ngơi nghỉ.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Con sóng nhớ bờ ngày đêm",
                                                                                                     "detail":  "Mượn quy luật tự nhiên của sóng để giãi bày."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lòng em nhớ anh trong mơ",
                                                                                                   "detail":  "Cái tôi trữ tình trực tiếp cất tiếng nói chân thành."
                                                                                               },
                                                                                  "transformationInsight":  "Từ hình ảnh ẩn dụ, tình cảm bùng lên thành lời tự bạch nồng nàn không cần che giấu."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Nỗi âu lo trước sự hữu hạn của thời gian",
                                                                "excerptAnchorText":  "Cuộc đời tuy dài thế",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Nhận thức sâu sắc rằng năm tháng vẫn trôi qua và mây vẫn bay về xa",
                                                                                   "alteredLabel":  "Tin rằng tuổi trẻ và thời gian sẽ đứng yên mãi mãi không đổi thay",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Nỗi trăn trở rất nhân bản trước sự mong manh của kiếp người làm nền cho khát vọng bất tử hóa tình yêu ở khổ cuối.",
                                                                                   "alteredConsequence":  "Thiếu nỗi âu lo trước thời gian, ước muốn \u0027tan ra thành trăm con sóng nhỏ\u0027 sẽ mất đi tính triết lý sâu sắc."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_3",
                                                                                       "name":  "Em",
                                                                                       "roleTag":  "Tâm hồn nhạy cảm với thời gian",
                                                                                       "surfaceText":  "Vỏ bọc: Nhìn biển rộng, mây trôi và chiêm nghiệm về năm tháng.",
                                                                                       "innerText":  "Lõi tâm lý: Thấp thỏm lo âu trước quy luật phôi pha của tuổi trẻ và đời người hữu hạn.",
                                                                                       "emotionMetric":  78,
                                                                                       "povMonologue":  "Thời gian cứ lặng lẽ trôi đi, làm sao giữ được tình yêu này mãi vẹn nguyên trước vô cùng?",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Năm tháng vẫn đi qua",
                                                                                                     "detail":  "Cảm giác hữu hạn của một đời người."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Biển rộng, mây bay xa",
                                                                                                   "detail":  "Đối chiếu với cái vô biên của vũ trụ."
                                                                                               },
                                                                                  "transformationInsight":  "Nỗi lo âu trước sự chảy trôi của thời gian thôi thúc con người tìm cách vượt thoát giới hạn."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Khát vọng tan ra để bất tử hóa tình yêu",
                                                                "excerptAnchorText":  "Để ngàn năm còn vỗ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Ước được tan ra thành trăm con sóng nhỏ hòa vào biển lớn tình yêu",
                                                                                   "alteredLabel":  "Thu mình lại giữ riêng một góc nhỏ để tránh bị tan biến",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khát vọng hiến dâng cao thượng: hòa cái tôi cá nhân vào tình yêu rộng lớn để sống mãi cùng thời gian.",
                                                                                   "alteredConsequence":  "Nếu thu mình giữ lấy cái tôi nhỏ bé, bài thơ sẽ khép lại trong sự ích kỷ, đánh mất tầm vóc nhân văn."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_4",
                                                                                       "name":  "Em (Khát vọng vĩnh cửu)",
                                                                                       "roleTag":  "Trái tim hiến dâng bất tử",
                                                                                       "surfaceText":  "Vỏ bọc: Trăm con sóng nhỏ vỗ bờ không ngừng nghỉ.",
                                                                                       "innerText":  "Lõi tâm lý: Chiến thắng nỗi sợ thời gian bằng sự hòa nhập trọn vẹn vào tình yêu vĩnh hằng.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Thà hóa thành trăm con sóng nhỏ giữa biển lớn tình yêu để nhịp vỗ yêu thương còn mãi ngàn năm!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Một con sóng nhỏ tìm ra bể",
                                                                                                     "detail":  "Khởi đầu từ khát vọng cá nhân đi tìm tình yêu."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Trăm con sóng nhỏ vỗ ngàn năm",
                                                                                                   "detail":  "Kết tinh thành tình yêu bất tử hòa cùng đại dương."
                                                                                               },
                                                                                  "transformationInsight":  "Tình yêu chân chính giúp con người vượt qua giới hạn hữu hạn của kiếp sống để chạm tới vĩnh cửu."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Câu hỏi cội nguồn tình yêu và lời thề thủy chung",
                                                                "excerptAnchorText":  "Sóng bắt đầu từ gió",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Lý giải cội nguồn tình yêu hồn nhiên \u0027Em cũng không biết nữa / Khi nào ta yêu nhau\u0027",
                                                                                   "alteredLabel":  "Đặt ra một ngày tháng cụ thể và lý do thực dụng khiến hai người yêu nhau",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cái lắc đầu duyên dáng, hồn nhiên khẳng định tình yêu đích thực là bí ẩn kỳ diệu vượt ngoài lý giải lý trí thông thường.",
                                                                                   "alteredConsequence":  "Nếu giải thích tình yêu bằng lý trí khô khan, bài thơ sẽ đánh mất vẻ đẹp nữ tính dịu dàng và chất thơ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_5",
                                                                                       "name":  "Em (Xuân Quỳnh)",
                                                                                       "roleTag":  "Trái tim hồn nhiên, chung thủy",
                                                                                       "surfaceText":  "Vỏ bọc: Tự hỏi sóng bắt đầu từ gió, gió bắt đầu từ đâu như câu hỏi trẻ thơ.",
                                                                                       "innerText":  "Lõi tâm lý: Khẳng định tình yêu bất chấp phương hướng Bắc – Nam, trước sau chỉ hướng về anh một phương.",
                                                                                       "emotionMetric":  93,
                                                                                       "povMonologue":  "Em chẳng cần biết tình yêu bắt đầu từ giây phút nào, chỉ biết nơi nào em cũng hướng về anh!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Câu hỏi \u0027Từ nơi nào sóng lên?\u0027",
                                                                                                     "detail":  "Sự băn khoăn dịu dàng về nguồn gốc tình yêu."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hướng về anh — một phương",
                                                                                                   "detail":  "Niềm tin tuyệt đối vào sự thủy chung."
                                                                                               },
                                                                                  "transformationInsight":  "Từ thắc mắc hồn nhiên về quy luật tự nhiên, nhân vật trữ tình khẳng định bản lĩnh thủy chung son sắt."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Lời thề chung thủy vượt mọi phương hướng",
                                                                "excerptAnchorText":  "Hướng về anh — một phương",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Dẫu xuôi Bắc hay ngược Nam, trái tim người phụ nữ vẫn chỉ hướng về anh — một phương duy nhất",
                                                                                   "alteredLabel":  "Tình yêu dễ dàng đổi hướng theo khoảng cách địa lý và những ngã rẽ cuộc đời",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cách nói \u0027ngược Bắc - xuôi Nam\u0027 kết hợp chữ \u0027một phương\u0027 khẳng định sự thủy chung tuyệt đối trong tình yêu Xuân Quỳnh.",
                                                                                   "alteredConsequence":  "Nếu thiếu lời khẳng định dứt khoát này, hình tượng sóng sẽ thiếu đi điểm neo tinh thần vững chắc."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_6",
                                                                                       "name":  "Em (Thủy chung)",
                                                                                       "roleTag":  "Người phụ nữ son sắt",
                                                                                       "surfaceText":  "Vỏ bọc: Nhắc đến bốn phương trời rộng lớn với giọng thơ thiết tha.",
                                                                                       "innerText":  "Lõi tâm lý: Đặt anh làm trung tâm duy nhất của mọi hướng đi trong cuộc đời.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Dù đi đến tận phương trời nào, trái tim em cũng chỉ có một hướng duy nhất là hướng về anh.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Sóng vỗ vào bờ cát nhớ mong",
                                                                                                     "detail":  "Nỗi nhớ da diết thường trực"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hướng về anh — một phương",
                                                                                                   "detail":  "Lời thề thủy chung bất biến"
                                                                                               },
                                                                                  "transformationInsight":  "Tình yêu trong thơ Xuân Quỳnh vừa hồn nhiên vừa kiên định vượt qua mọi khoảng cách."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Niềm tin tất thắng vào bến bờ hạnh phúc",
                                                                "excerptAnchorText":  "Con nào chẳng tới bờ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Trăm nghìn con sóng ngoài đại dương dẫu muôn vời cách trở cuối cùng con nào cũng tới bờ",
                                                                                   "alteredLabel":  "Con sóng kiệt sức tan biến giữa đại dương mênh mông không bao giờ chạm được bến bờ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Quy luật tự nhiên \u0027con nào chẳng tới bờ\u0027 nâng đỡ niềm tin mãnh liệt vào hạnh phúc đích thực của tình yêu chân chính.",
                                                                                   "alteredConsequence":  "Nếu phủ nhận khả năng tới bờ, bài thơ sẽ rơi vào bi quan, mất đi chất lạc quan nhân hậu của Xuân Quỳnh."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_em_7",
                                                                                       "name":  "Em (Niềm tin tình yêu)",
                                                                                       "roleTag":  "Trái tim lạc quan",
                                                                                       "surfaceText":  "Vỏ bọc: Quan sát trăm nghìn con sóng nối đuôi nhau vượt đại dương.",
                                                                                       "innerText":  "Lõi tâm lý: Tin tưởng tuyệt đối rằng tình yêu chân thành sẽ vượt qua mọi thử thách để cập bến.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Dẫu muôn vời cách trở, chỉ cần giữ trọn lời thủy chung thì tình yêu nhất định sẽ cập bến bình yên.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cách trở ngoài đại dương",
                                                                                                     "detail":  "Thử thách của không gian và thời gian"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Con nào chẳng tới bờ",
                                                                                                   "detail":  "Đích đến tất yếu của tình yêu chân thành"
                                                                                               },
                                                                                  "transformationInsight":  "Niềm tin kiên định giúp người phụ nữ giữ trọn ngọn lửa yêu thương suốt đời."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-5",
                      "genreId":  "gen-1",
                      "title":  "Vợ nhặt",
                      "author":  "Kim Lân",
                      "period":  "Văn học hiện thực sau 1945 (1955)",
                      "summary":  "Tình huống Tràng nhặt được vợ giữa nạn đói khủng khiếp năm Ất Dậu 1945 làm bừng sáng tình người và niềm tin vào sự đổi đời.",
                      "content":  "\u003cp\u003eChiều chiều giữa năm đói Ất Dậu 1945, xóm ngụ cư chìm trong không khí thê lương, \u003cspan class=\"literary-anchor\" data-node-id=\"node-7c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;người chết như ngả rạ\u0026rdquo;\u003c/span\u003e, mùi ẩm thối của rác rưởi và mùi gây của xác người thoang thoảng trong gió.\u003c/p\u003e\n\u003cp\u003eGiữa cảnh khốn cùng ấy, anh cu Tràng đẩy xe bò thóc đi qua dốc tỉnh, cất tiếng hò vu vơ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-7a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Muốn ăn cơm trắng mấy giò này, lại đây mà đẩy xe bò với anh\u0026rdquo;\u003c/span\u003e. Chỉ qua vài câu đùa tưởng chừng bâng quơ cùng bốn bát bánh đúc, người đàn bà rách rưới đã theo Tràng về làm vợ.\u003c/p\u003e\n\u003cp\u003eVề đến căn lều vẹo vọ, bà cụ Tứ ban đầu sững sờ rồi nén tiếng thở dài thương xót cho cả hai đứa con. Bà nhẹ nhàng khuyên nhủ đôi vợ chồng trẻ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-7b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Ai giàu ba họ, ai khó ba đời\u0026rdquo;\u003c/span\u003e, thắp lên ngọn lửa hy vọng giữa buổi tối tăm.\u003c/p\u003e\n\u003cp\u003eSáng hôm sau, trong bữa cơm đón nàng dâu mới, \u003cspan class=\"literary-anchor\" data-node-id=\"node-7\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;trên mâm cơm ngày đói chỉ có một lùm rau chuối thái rối, và một đĩa muối ăn với cháo\u0026rdquo;\u003c/span\u003e cùng nồi cháo cám đắng chát. Đúng lúc ấy, tiếng trống thúc thuế dồn dập ngoài đê hòa với hình ảnh lá cờ đỏ sao vàng rực rỡ hiện lên trong tâm trí Tràng.\u003c/p\u003e\n\u003cp\u003eNgoài đường cái quan, tiếng trống thúc thuế vẫn dồn dập từng hồi khô khốc, nhưng trong căn nhà vẹo vọ cuối xóm ngụ cư, ánh nắng ban mai đã bắt đầu hắt vào sân một màu vàng nhạt. Bà cụ Tứ lúi húi quét dọn lại cái sân đất, người vợ nhặt cũng thay đổi hẳn từ nết ăn nết ở, cùng Tràng hướng ánh mắt về phía chân trời nơi đoàn người đói đang rầm rập kéo nhau đi phá kho thóc Nhật.\u003c/p\u003e\n\u003cp\u003eNgồi bên mâm cơm đạm bạc chỉ có đĩa muối trắng, lùm rau chuối thái rối và nồi cháo cám đắng chát, bà cụ Tứ vẫn cố nén tiếng thở dài để giữ cho không khí gia đình được ấm cúng. Người đàn bà theo Tràng về làm vợ sáng nay dậy sớm cùng mẹ chồng thu dọn nhà cửa, vẻ mặt hiền hậu, đúng mực khác hẳn dáng vẻ chỏng lỏn, liều lĩnh lúc còn đứng vạ vật ngoài dốc tỉnh chờ miếng ăn.\u003c/p\u003e\n\u003cp\u003eGiữa ranh giới mong manh của sự sống và cái chết trong nạn đói khủng khiếp năm Ất Dậu 1945, ba con người nghèo khổ trong túp lều rách nát ấy vẫn biết cưu mang, đùm bọc lấy nhau. Tiếng trống thúc thuế dồn dập ngoài đê không dập tắt nổi niềm tin đang nhen nhóm trong lòng Tràng: hình ảnh đoàn người đói đi phá kho thóc Nhật dưới lá cờ đỏ sao vàng báo hiệu một sự đổi thay tất yếu đang đến gần.\u003c/p\u003e",
                      "theme":  "Giá trị nhân đạo sâu sắc: dù bên bờ vực cái chết, con người vẫn hướng về sự sống và tổ ấm.",
                      "status":  "published",
                      "createdAt":  "2026-09-05T15:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Bức tranh nạn đói xóm ngụ cư",
                                                                "excerptAnchorText":  "người chết như ngả rạ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Xóm ngụ cư thê lương, người chết như ngả rạ, không khí đặc quánh mùi tử khí",
                                                                                   "alteredLabel":  "Xóm ngụ cư chỉ hơi thiếu ăn nhẹ, mọi sinh hoạt vẫn diễn ra bình thường",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Bối cảnh cái chết cận kề tô đậm giá trị phi thường của hành động cưu mang nhau và khát vọng sống mãnh liệt của con người.",
                                                                                   "alteredConsequence":  "Nếu nạn đói không khốc liệt đến tận cùng, việc Tràng lấy vợ sẽ trở thành chuyện bình thường, làm mờ đi ý nghĩa nhân đạo sâu sắc."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_xom_1",
                                                                                       "name":  "Dân xóm ngụ cư",
                                                                                       "roleTag":  "Những kiếp người bên bờ vực",
                                                                                       "surfaceText":  "Vỏ bọc: Lầm lũi bước đi trong chiều tà, gương mặt hốc hác, xám xịt như bóng ma.",
                                                                                       "innerText":  "Lõi tâm lý: Kiệt quệ thể xác nhưng vẫn ánh lên niềm ngạc nhiên và thèm khát hơi ấm gia đình khi thấy Tràng có vợ.",
                                                                                       "emotionMetric":  72,
                                                                                       "povMonologue":  "Đói thế này mà anh Tràng còn rước thêm một người về, không biết có nuôi nổi nhau qua ngày mai không...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Không khí thê lương, mùi gây xác người",
                                                                                                     "detail":  "Bóng tối của cái đói và cái chết bao trùm đầu truyện."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Khuôn mặt Tràng phớn phở lạ thường",
                                                                                                   "detail":  "Niềm vui hạnh phúc bất ngờ thắp sáng cả xóm ngụ cư."
                                                                                               },
                                                                                  "transformationInsight":  "Chính trên nền bức tranh u ám của cái chết, tình người và niềm vui sống lại càng tỏa sáng rực rỡ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Bốn bát bánh đúc và cuộc nhặt vợ",
                                                                "excerptAnchorText":  "bốn bát bánh đúc",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Chỉ qua câu hò đùa và bốn bát bánh đúc, người đàn bà theo Tràng về làm vợ",
                                                                                   "alteredLabel":  "Tràng tổ chức sính lễ linh đình với đầy đủ trầu cau theo đúng tục lệ",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Chi tiết bốn bát bánh đúc phơi bày sự rẻ rúng đến xót xa của thân phận con người trong nạn đói, đồng thời cho thấy sự hào phóng, nhân hậu của Tràng.",
                                                                                   "alteredConsequence":  "Nếu có cưới hỏi đủ đầy, tình huống truyện sẽ mất đi tính chất éo le \u0027nhặt\u0027 được vợ và sức tố cáo nạn đói 1945."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_trang_2",
                                                                                       "name":  "Tràng",
                                                                                       "roleTag":  "Anh nông dân giàu lòng trắc ẩn",
                                                                                       "surfaceText":  "Vỏ bọc: Đẩy xe bò thóc nặng nhọc, nói đùa cợt vu vơ để quên mệt.",
                                                                                       "innerText":  "Lõi tâm lý: Ban đầu chột dạ \u0027thóc gạo này đến cái thân mình cũng chả biết có nuôi nổi không\u0027, nhưng rồi thương người và \u0027tặc lưỡi\u0027 chấp nhận.",
                                                                                       "emotionMetric":  84,
                                                                                       "povMonologue":  "Thôi thì đằng nào cũng một kiếp người, có thêm người về làm bạn cũng đỡ hiu quạnh giữa lúc đói khát này.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_vo_2",
                                                                                       "name":  "Người vợ nhặt",
                                                                                       "roleTag":  "Người phụ nữ khao khát sống",
                                                                                       "surfaceText":  "Vỏ bọc: Chỏng lỏn, ăn liền bốn bát bánh đúc, theo không về nhà Tràng.",
                                                                                       "innerText":  "Lõi tâm lý: Sĩ diện bị cái đói bào mòn, nhưng sâu thẳm là bản năng bám víu vào sự sống và khao khát một mái ấm.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Liều theo anh ấy về biết đâu còn có cơ hội sống tiếp và được làm một người vợ đàng hoàng...",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Câu hò đùa bâng quơ ngoài dốc tỉnh",
                                                                                                     "detail":  "Khởi đầu tưởng như một trò đùa giữa lúc đói khát."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Nên vợ nên chồng thật sự",
                                                                                                   "detail":  "Hai con người khốn khổ nương tựa vào nhau tạo thành gia đình."
                                                                                               },
                                                                                  "transformationInsight":  "Từ một cuộc \u0027nhặt\u0027 tưởng chừng rẻ rúng, tình nghĩa vợ chồng chân thành đã nảy mầm."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Tấm lòng người mẹ nghèo (Bà cụ Tứ)",
                                                                "excerptAnchorText":  "Ai giàu ba họ, ai khó ba đời",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Bà cụ Tứ nén nỗi lo, mở lòng đón nàng dâu mới và động viên hai con",
                                                                                   "alteredLabel":  "Bà cụ Tứ nổi giận đuổi người đàn bà lạ ra khỏi nhà vì sợ tốn gạo",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Tấm lòng bao dung của người mẹ nghèo biến cuộc hôn nhân éo le thành tổ ấm thực sự, thắp lên niềm tin vào tương lai.",
                                                                                   "alteredConsequence":  "Nếu bà cụ Tứ từ chối, tác phẩm sẽ rơi vào bi kịch lạnh lẽo, đánh mất ngọn lửa nhân ái ấm áp nhất của Kim Lân."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_cu_tu_3",
                                                                                       "name":  "Bà cụ Tứ",
                                                                                       "roleTag":  "Người mẹ nhân hậu, vị tha",
                                                                                       "surfaceText":  "Vỏ bọc: Sững sờ rồi lặng lẽ thở dài, giấu nước mắt vào kẽ mắt kèm nhèm.",
                                                                                       "innerText":  "Lõi tâm lý: Vừa xót xa cho cảnh ngộ con trai, vừa thương người đàn bà khốn khổ nên hết lòng vun vén.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Người ta có gặp bước khó khăn này mới lấy đến con mình... thôi thì cố gắng đùm bọc nhau mà sống.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Nước mắt tủi hờn khi con lấy vợ giữa đói",
                                                                                                     "detail":  "Nỗi lo âu thực tế của người mẹ nghèo."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lời khuyên lạc quan \u0027ai khó ba đời\u0027",
                                                                                                   "detail":  "Truyền hơi ấm và niềm tin cho đôi trẻ bước qua bóng tối."
                                                                                               },
                                                                                  "transformationInsight":  "Tình mẫu tử vượt lên trên nỗi sợ cái đói, biến nỗi xót xa thành điểm tựa tinh thần vững chắc."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Bữa cơm ngày đói và lá cờ đỏ sao vàng",
                                                                "excerptAnchorText":  "lá cờ đỏ sao vàng rực rỡ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Giữa mâm cơm cháo cám đắng chát, Tràng nghĩ tới đoàn người phá kho thóc và lá cờ đỏ",
                                                                                   "alteredLabel":  "Bữa cơm kết thúc trong im lặng tuyệt vọng khi nồi cháo cám đã cạn",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Hình ảnh lá cờ đỏ sao vàng mở ra lối thoát lịch sử tươi sáng: người nông dân không chỉ chờ đợi mà sẽ vùng lên đổi đời.",
                                                                                   "alteredConsequence":  "Nếu kết thúc trong bế tắc, tác phẩm chỉ dừng lại ở văn học hiện thực phê phán trước 1945 mà thiếu ánh sáng cách mạng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_trang_4",
                                                                                       "name":  "Tràng",
                                                                                       "roleTag":  "Người nông dân hướng về ánh sáng mới",
                                                                                       "surfaceText":  "Vỏ bọc: Ngồi ăn miếng cháo cám nghẹn cổ giữa tiếng trống thúc thuế dồn dập.",
                                                                                       "innerText":  "Lõi tâm lý: Bắt đầu thức tỉnh ý thức phản kháng, hướng niềm tin về Việt Minh và ngày mai tươi sáng.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Đoàn người đi phá kho thóc Nhật hôm qua đông lắm... tương lai rồi sẽ khác, không thể chết đói mãi thế này!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chiều tối âm u đầu truyện",
                                                                                                     "detail":  "Không gian ngột ngạt của xóm ngụ cư trong nạn đói."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Ánh sáng lá cờ đỏ trong tâm trí",
                                                                                                   "detail":  "Tín hiệu của cuộc khởi nghĩa và hy vọng đổi đời."
                                                                                               },
                                                                                  "transformationInsight":  "Mạch truyện vận động từ bóng tối cái chết hướng thẳng về ánh sáng của sự sống và cách mạng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Ánh nắng ban mai và sự đổi thay từ căn lều nghèo",
                                                                "excerptAnchorText":  "ánh nắng ban mai đã bắt đầu hắt vào sân",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Người vợ nhặt dậy sớm dọn dẹp nhà cửa, hiền hậu đúng mực dưới ánh nắng ban mai",
                                                                                   "alteredLabel":  "Sáng hôm sau người vợ nhặt lẳng lặng bỏ đi khi thấy nồi cháo cám đắng chát",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự hồi sinh nhân phẩm của người phụ nữ đói khát chứng minh sức mạnh cảm hóa kỳ diệu của tình thương gia đình.",
                                                                                   "alteredConsequence":  "Nếu bỏ đi vì cháo cám, tác phẩm sẽ biến thành câu chuyện thực dụng lạnh lẽo, mất đi niềm tin vào con người."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_vo_5",
                                                                                       "name":  "Người vợ nhặt",
                                                                                       "roleTag":  "Sự hồi sinh của nữ tính",
                                                                                       "surfaceText":  "Vỏ bọc: Dậy sớm quét tước sân nhà cùng bà cụ Tứ, ăn nói nhỏ nhẹ đúng mực.",
                                                                                       "innerText":  "Lõi tâm lý: Rũ bỏ dáng vẻ liều lĩnh ngoài chợ để sống trọn vẹn thiên chức một người vợ, người con dâu hiền hậu.",
                                                                                       "emotionMetric":  91,
                                                                                       "povMonologue":  "Có một mái ấm và tình thương của mẹ chồng, mình bỗng thấy cuộc đời đáng sống và có hy vọng hơn bao giờ hết.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dáng vẻ chỏng lỏn ngoài dốc tỉnh",
                                                                                                     "detail":  "Cái đói ép con người mất đi sự ý tứ."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hiền hậu thu dọn nhà cửa sáng sớm",
                                                                                                   "detail":  "Tình thương đánh thức vẻ đẹp đích thực của người phụ nữ."
                                                                                               },
                                                                                  "transformationInsight":  "Tình người trong hoạn nạn có khả năng phục hồi phẩm giá và khơi dậy ánh sáng tương lai."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Tình người trong túp lều rách giữa nạn đói",
                                                                "excerptAnchorText":  "ba con người nghèo khổ trong túp lều",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Giữa ranh giới mong manh của sự sống và cái chết, ba con người nghèo khổ vẫn biết cưu mang đùm bọc nhau",
                                                                                   "alteredLabel":  "Mỗi người tự lo giữ miếng ăn cho riêng mình, mặc kệ mẹ già và người mới đến",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Tình thương giữa những người cùng khổ chứng minh bản chất nhân hậu của người lao động Việt Nam không bị cái đói hủy diệt.",
                                                                                   "alteredConsequence":  "Nếu chỉ có sự ích kỷ giành giật sự sống, truyện ngắn sẽ mất đi giá trị nhân đạo ấm áp nhất."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_gia_dinh_6",
                                                                                       "name":  "Mẹ con Tràng \u0026 Vợ nhặt",
                                                                                       "roleTag":  "Tổ ấm giữa cơn đói",
                                                                                       "surfaceText":  "Vỏ bọc: Ngồi quây quần bên mâm cơm đạm bạc chỉ có rau chuối và cháo cám.",
                                                                                       "innerText":  "Lõi tâm lý: Tự nguyện sẻ chia từng miếng ăn ít ỏi để giữ hơi ấm gia đình.",
                                                                                       "emotionMetric":  93,
                                                                                       "povMonologue":  "Dẫu ngày mai ra sao, hôm nay có nhau trong căn nhà này cũng đủ thấy lòng ấm áp lạ thường.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cảnh người chết như ngả rạ",
                                                                                                     "detail":  "Bóng tối của cái đói năm 1945"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Đùm bọc nhau trong túp lều rách",
                                                                                                   "detail":  "Ánh sáng của tình người bất diệt"
                                                                                               },
                                                                                  "transformationInsight":  "Tình thương biến túp lều rách nát thành pháo đài bảo vệ nhân phẩm con người."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Niềm tin đổi đời trước tiếng trống thúc thuế",
                                                                "excerptAnchorText":  "sự đổi thay tất yếu đang đến gần",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hình ảnh đoàn người đi phá kho thóc Nhật dưới lá cờ đỏ sao vàng báo hiệu sự đổi thay tất yếu",
                                                                                   "alteredLabel":  "Tràng nhắm mắt chịu trận trước tiếng trống thúc thuế mà không nghĩ tới tương lai",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Ánh sáng cách mạng ở phần kết mở ra lối thoát lịch sử cho người nông dân thoát khỏi kiếp chết đói.",
                                                                                   "alteredConsequence":  "Nếu không có viễn cảnh phá kho thóc Nhật, câu chuyện sẽ khép lại trong bế tắc tuyệt vọng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_trang_7",
                                                                                       "name":  "Tràng (Giác ngộ)",
                                                                                       "roleTag":  "Người nông dân hướng về tương lai",
                                                                                       "surfaceText":  "Vỏ bọc: Lắng nghe tiếng trống thúc thuế dồn dập ngoài đê với ánh mắt bừng sáng.",
                                                                                       "innerText":  "Lõi tâm lý: Tin chắc cuộc sống đói khổ này sắp chấm dứt khi nhân dân vùng lên theo Việt Minh.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Đoàn người phá kho thóc đông lắm — ngày mai nhất định sẽ khác, không thể chết đói mãi thế này!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Tiếng trống thúc thuế dồn dập",
                                                                                                     "detail":  "Áp bức của chế độ thực dân phát xít"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Đoàn người dưới lá cờ đỏ sao vàng",
                                                                                                   "detail":  "Sức mạnh vùng lên đổi đời"
                                                                                               },
                                                                                  "transformationInsight":  "Từ tình thương gia đình nhỏ, Tràng hòa nhịp vào dòng chảy cách mạng lớn của dân tộc."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-6",
                      "genreId":  "gen-3",
                      "title":  "Người lái đò Sông Đà",
                      "author":  "Nguyễn Tuân",
                      "period":  "Văn học xây dựng CNXH miền Bắc (1960)",
                      "summary":  "Tùy bút ca ngợi vẻ đẹp hung bạo nhưng trữ tình của sông Đà và tôn vinh chất vàng mười của người lao động bình dị nơi Tây Bắc.",
                      "content":  "\u003cp\u003eTrên hành trình ngược dòng sông Đà hùng vĩ, \u003cspan class=\"literary-anchor\" data-node-id=\"node-8a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;đá ở đây từ ngàn năm vẫn mai phục hết trong lòng sông\u0026rdquo;\u003c/span\u003e, dựng vách thành hai bên bờ và bày ra ba trùng vi thạch trận hiểm ác chực nuốt chửng con thuyền.\u003c/p\u003e\n\u003cp\u003eGiữa tiếng nước gầm réo điên cuồng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-8\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;ông lái đò hai tay giữ mái chèo, mắt luôn nhớ mặt từng con thác đá\u0026rdquo;\u003c/span\u003e, bình tĩnh ghì cương lái con thuyền lướt qua cửa sinh cuối cùng như một người nghệ sĩ tài hoa trên sông nước.\u003c/p\u003e\n\u003cp\u003eQua khỏi ghềnh thác dữ dội, dòng sông hiện ra với vẻ đẹp hoàn toàn khác biệt: \u003cspan class=\"literary-anchor\" data-node-id=\"node-8b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Con sông Đà tuôn dài tuôn dài như một áng tóc trữ tình\u0026rdquo;\u003c/span\u003e, đầu tóc chân tóc ẩn hiện trong mây trời Tây Bắc bung nở hoa ban hoa gạo tháng hai.\u003c/p\u003e\n\u003cp\u003eKhi con thuyền cập bến phẳng lặng, người anh hùng trên sông nước lại trở về với dáng vẻ bình dị, lặng lẽ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-8c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Chẳng có tên tuổi gì ở trên đá\u0026rdquo;\u003c/span\u003e, tựa thứ vàng mười đã qua thử lửa của người lao động miền Tây Bắc.\u003c/p\u003e\n\u003cp\u003eChuyến đò xuôi dòng Đà Giang buổi chiều tà trôi êm như một khúc nhạc đồng quê. Hai bên bờ sông, những nương ngô nhú lên mấy lá non đầu mùa, đàn hươu thơ ngộ ngẩng đầu nhung khỏi ngọn cỏ sương mà lắng nghe tiếng còi súp-lê của một chuyến xe lửa đầu tiên đường sắt Phú Thọ - Yên Bái - Lai Châu. Dòng sông hung bạo phút trước nay đã hóa thành một cố nhân dịu hiền, sâu lắng.\u003c/p\u003e\n\u003cp\u003eTrước khi bước vào cuộc thủy chiến ác liệt với những hòn đá hung dữ nơi thác Ghềnh Sông Đà, ông lái đò đã thuộc nằm lòng từng luồng lạch, từng con sóng dữ như một vị chỉ huy dày dạn trận mạc trên sông nước. Mỗi lần thác đá hò reo vây bủa, co kéo con thuyền vào những cửa tử hóc hiểm, đôi mắt ông vẫn sáng quắc, hai bàn tay nắm chặt mái chèo điều khiển con thuyền lách qua khe cửa sinh hẹp như đường chỉ.\u003c/p\u003e\n\u003cp\u003eQua khỏi quãng sông hung bạo đầy tiếng gầm thét ấy, thuyền xuôi về hạ lưu phẳng lặng, nơi mặt nước Sông Đà trải rộng lặng tờ như mặt hồ thu. Dải sông lấp lánh ánh nắng chiều dịu ngọt, hai bên bờ cỏ gianh đồi núi đang ra những nõn búp xanh mơn mởn, gợi lên vẻ đẹp thanh bình, thơ mộng của miền đất Tây Bắc giàu tiềm năng và sức sống.\u003c/p\u003e",
                      "theme":  "Ngợi ca thiên nhiên đất nước kỳ vĩ và chủ nghĩa anh hùng trong lao động sản xuất.",
                      "status":  "published",
                      "createdAt":  "2026-09-06T16:15:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Thạch trận hung bạo trên sông Đà",
                                                                "excerptAnchorText":  "ba trùng vi thạch trận hiểm ác",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Đá sông Đà mai phục ngàn năm, bày ba trùng vi thạch trận chực nuốt chửng thuyền",
                                                                                   "alteredLabel":  "Đoạn sông chỉ có vài ghềnh đá nhỏ nhấp nhô không gây nguy hiểm",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Thiên nhiên được nhân hóa như một đội quân hung tợn nhằm thử thách và làm nổi bật bản lĩnh phi thường của người lái đò.",
                                                                                   "alteredConsequence":  "Nếu sông Đà hiền hòa dễ dãi, cuộc vượt thác sẽ mất đi tính sử thi và vẻ đẹp anh hùng của người lao động."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_song_da_1",
                                                                                       "name":  "Sông Đà (Hung bạo)",
                                                                                       "roleTag":  "Thiên nhiên hiểm ác",
                                                                                       "surfaceText":  "Vỏ bọc: Đá dựng vách thành, sóng nước gầm réo điên cuồng.",
                                                                                       "innerText":  "Lõi tâm lý: Thử thách nghiệt ngã của tự nhiên Tây Bắc đòi hỏi con người phải chinh phục bằng trí tuệ và dũng khí.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Hàng ngàn năm nay ta giữ chặt cửa ải đá này, kẻ nào non tay đều phải chìm xuống đáy sâu!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Đá mai phục ngàn năm trong lòng sông",
                                                                                                     "detail":  "Thế trận hiểm ác giăng bẫy con thuyền."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Thạch trận bị phá vỡ hoàn toàn",
                                                                                                   "detail":  "Thiên nhiên hung dữ khuất phục trước tài nghệ con người."
                                                                                               },
                                                                                  "transformationInsight":  "Sức mạnh dữ dội của tự nhiên trở thành phông nền tôn vinh tầm vóc người lao động mới."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Ông lái đò vượt trùng vi như người nghệ sĩ",
                                                                "excerptAnchorText":  "mắt luôn nhớ mặt từng con thác đá",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Ông lái đò bình tĩnh ghì cương, thuộc lòng từng cửa sinh cửa tử",
                                                                                   "alteredLabel":  "Ông lái đò hoảng loạn nhắm mắt buông chèo phó mặc cho dòng nước",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự điềm tĩnh và kinh nghiệm dày dặn biến công việc lao động nguy hiểm thành một màn trình diễn nghệ thuật tài hoa.",
                                                                                   "alteredConsequence":  "Nếu chỉ nhờ may mắn thoát nạn, ông lái đò không thể trở thành biểu tượng của \u0027người nghệ sĩ trên sông nước\u0027."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_lai_do_2",
                                                                                       "name":  "Ông lái đò",
                                                                                       "roleTag":  "Nghệ sĩ tài hoa trên sông nước",
                                                                                       "surfaceText":  "Vỏ bọc: Hai tay giữ chặt mái chèo, ghì cương lái thuyền lướt qua cửa sinh.",
                                                                                       "innerText":  "Lõi tâm lý: Tỉnh táo tuyệt đối, nén đau đớn thể xác, làm chủ hoàn toàn nhịp điệu trận đánh.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Cửa tử bên trái, cửa sinh ở giữa — cứ bình tĩnh nắm chắc tay chèo, thác dữ mấy cũng phải lùi bước!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Đối diện cửa tử giữa tiếng thác gầm",
                                                                                                     "detail":  "Ranh giới sinh tử căng như dây đàn."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lướt qua cửa sinh cuối cùng",
                                                                                                   "detail":  "Chiến thắng ngoạn mục bằng trí tuệ và tay nghề điêu luyện."
                                                                                               },
                                                                                  "transformationInsight":  "Lao động gian khổ được nâng tầm thành nghệ thuật khi con người am hiểu và làm chủ quy luật tự nhiên."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Sông Đà tuôn dài như áng tóc trữ tình",
                                                                "excerptAnchorText":  "như một áng tóc trữ tình",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Qua khỏi ghềnh thác, sông Đà hiện ra dịu dàng, thơ mộng như áng tóc trữ tình",
                                                                                   "alteredLabel":  "Suốt từ thượng nguồn đến hạ lưu sông Đà vẫn đục ngầu và dữ tợn như cũ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Sự chuyển đổi đột ngột từ \u0027hung bạo\u0027 sang \u0027trữ tình\u0027 thể hiện cái nhìn đa diện, tinh tế và tình yêu thiên nhiên say đắm của Nguyễn Tuân.",
                                                                                   "alteredConsequence":  "Nếu chỉ có nét hung bạo, hình tượng sông Đà sẽ đơn điệu và thiếu đi chất thơ bay bổng của tùy bút."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_nguyen_tuan_3",
                                                                                       "name":  "Tác giả (Nguyễn Tuân)",
                                                                                       "roleTag":  "Cái tôi tài hoa, uyên bác",
                                                                                       "surfaceText":  "Vỏ bọc: Say sưa ngắm dải sông uốn lượn ẩn hiện trong mây trời hoa ban hoa gạo.",
                                                                                       "innerText":  "Lõi tâm lý: Rung động sâu sắc trước vẻ đẹp mềm mại, quyến rũ của giang sơn gấm vóc.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Con sông vừa gầm thét hung hãn phút trước, nay bỗng dịu dàng như mái tóc người thiếu nữ Tây Bắc!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Kẻ thù số một hung bạo",
                                                                                                     "detail":  "Diện mạo dữ dội nơi thượng nguồn ghềnh thác."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Cố nhân êm đềm, trữ tình",
                                                                                                   "detail":  "Diện mạo đằm thắm, thơ mộng khi về xuôi."
                                                                                               },
                                                                                  "transformationInsight":  "Hai nét tính cách đối lập cùng hòa quyện tạo nên vẻ đẹp hoàn mỹ của dòng sông Tây Bắc."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Chất vàng mười bình dị sau thử lửa",
                                                                "excerptAnchorText":  "Chẳng có tên tuổi gì ở trên đá",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Vượt thác xong, ông lái đò lại sống lặng lẽ, khiêm nhường không màng danh tiếng",
                                                                                   "alteredLabel":  "Ông lái đò khắc tên mình lên vách đá và khoe chiến tích khắp bản",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự khiêm nhường lặng lẽ khẳng định vẻ đẹp \u0027chất vàng mười\u0027 đích thực của người lao động bình dị thời kỳ mới.",
                                                                                   "alteredConsequence":  "Nếu phô trương thành tích, hình tượng người anh hùng lao động sẽ mất đi nét đẹp thuần hậu, cao quý."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_lai_do_4",
                                                                                       "name":  "Ông lái đò",
                                                                                       "roleTag":  "Chất vàng mười Tây Bắc",
                                                                                       "surfaceText":  "Vỏ bọc: Đốt lửa trong hang đá, nướng ống cơm lam, bàn chuyện cá anh vũ.",
                                                                                       "innerText":  "Lõi tâm lý: Coi việc vượt thác sinh tử chỉ là công việc thường ngày bình dị, không chút tự mãn.",
                                                                                       "emotionMetric":  86,
                                                                                       "povMonologue":  "Sông thác hiểm trở mấy rồi cũng qua, mai lại bắt đầu một chuyến đò mới bình yên thôi.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Người chỉ huy dũng mãnh giữa thạch trận",
                                                                                                     "detail":  "Khoảnh khắc phi thường trên đầu sóng ngọn gió."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Người lao động vô danh bên bến lặng",
                                                                                                   "detail":  "Trở về đời thường giản dị như chưa từng có hiểm nguy."
                                                                                               },
                                                                                  "transformationInsight":  "Chủ nghĩa anh hùng trong lao động không nằm ở danh vọng mà ở sự bền bỉ, lặng thầm cống hiến."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Khúc nhạc đồng quê chiều tà trên dòng Đà Giang",
                                                                "excerptAnchorText":  "những nương ngô nhú lên mấy lá non",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Cảnh bờ sông êm ả với nương ngô non, đàn hươu thơ ngộ và tiếng còi xe lửa",
                                                                                   "alteredLabel":  "Hai bên bờ sông vẫn là vách đá dựng đứng âm u không một bóng sự sống",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Bức tranh tràn đầy sức sống thanh bình làm nổi bật vẻ đẹp trù phú của thiên nhiên Tây Bắc sau khi được con người chinh phục.",
                                                                                   "alteredConsequence":  "Thiếu cảnh sắc hạ lưu tươi mới, bài tùy bút sẽ thiếu đi dư âm lạc quan về công cuộc xây dựng đất nước."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_nt_5",
                                                                                       "name":  "Nguyễn Tuân",
                                                                                       "roleTag":  "Tâm hồn say mê vẻ đẹp đất nước",
                                                                                       "surfaceText":  "Vỏ bọc: Lắng nghe tiếng còi tàu đường sắt Phú Thọ - Yên Bái - Lai Châu vọng qua triền sông.",
                                                                                       "innerText":  "Lõi tâm lý: Tràn ngập niềm tự hào trước diện mạo Tây Bắc vừa cổ kính thơ mộng vừa đang chuyển mình hiện đại.",
                                                                                       "emotionMetric":  89,
                                                                                       "povMonologue":  "Dòng sông Đà hùng vĩ đang hòa nhịp cùng hơi thở dựng xây cuộc sống mới trên miền Tây Tổ quốc!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Khe cửa tử hóc hiểm nơi thượng nguồn",
                                                                                                     "detail":  "Thiên nhiên thách thức sinh mạng con người."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Nương ngô non và búp xanh nơi hạ lưu",
                                                                                                   "detail":  "Thiên nhiên hiền hòa nuôi dưỡng sự sống."
                                                                                               },
                                                                                  "transformationInsight":  "Thiên nhiên Tây Bắc chuyển từ đối thủ dữ dội thành người bạn đồng hành êm đềm bên con người."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Phẩm chất chỉ huy dày dạn trước thác dữ",
                                                                "excerptAnchorText":  "lách qua khe cửa sinh hẹp như đường chỉ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Đôi mắt sáng quắc, hai tay nắm chặt mái chèo điều khiển con thuyền lách qua khe cửa sinh hẹp như đường chỉ",
                                                                                   "alteredLabel":  "Ông lái đò nhắm mắt phó mặc con thuyền trôi tự do theo dòng xoáy",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Chi tiết \u0027hẹp như đường chỉ\u0027 tôn vinh tài nghệ siêu việt và bản lĩnh thép của người lao động bình dị.",
                                                                                   "alteredConsequence":  "Nếu không có sự chính xác tuyệt đối này, ông lái đò không thể vượt qua ba trùng vi thạch trận."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_lai_do_6",
                                                                                       "name":  "Ông lái đò (Bản lĩnh)",
                                                                                       "roleTag":  "Vị chỉ huy sông nước",
                                                                                       "surfaceText":  "Vỏ bọc: Hai tay ghì chặt mái chèo giữa vòng vây bọt nước trắng xóa.",
                                                                                       "innerText":  "Lõi tâm lý: Tập trung cao độ, biến kinh nghiệm tích lũy cả đời thành phản xạ nghệ thuật hoàn hảo.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Cửa sinh chỉ hẹp như sợi chỉ, nhưng chỉ cần tay lái vững vàng thì không con thác nào cản nổi!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Thác đá hò reo vây bủa",
                                                                                                     "detail":  "Sức mạnh hung bạo của tự nhiên"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lách qua khe cửa sinh",
                                                                                                   "detail":  "Chiến thắng của trí tuệ và dũng khí"
                                                                                               },
                                                                                  "transformationInsight":  "Con người làm chủ hoàn toàn thiên nhiên khắc nghiệt bằng tay nghề điêu luyện."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Dải sông lấp lánh ánh nắng hạ lưu",
                                                                "excerptAnchorText":  "mặt nước Sông Đà trải rộng lặng tờ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Qua khỏi ghềnh thác, mặt nước Sông Đà trải rộng lặng tờ như mặt hồ thu bên những nõn búp xanh mơn mởn",
                                                                                   "alteredLabel":  "Dòng sông vẫn cuồn cuộn đục ngầu và gầm réo dữ tợn cho đến tận cửa biển",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Cảnh sắc thanh bình ở hạ lưu hoàn thiện bức tranh đối lập hài hòa giữa \u0027hung bạo\u0027 và \u0027trữ tình\u0027 của dòng sông Tây Bắc.",
                                                                                   "alteredConsequence":  "Nếu thiếu đoạn hạ lưu êm đềm này, bài tùy bút sẽ mất đi dư vị thơ mộng và sức sống mới của miền Tây."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_nt_7",
                                                                                       "name":  "Tác giả (Nguyễn Tuân)",
                                                                                       "roleTag":  "Người say đắm vẻ đẹp giang sơn",
                                                                                       "surfaceText":  "Vỏ bọc: Lặng ngắm dải sông lấp lánh ánh nắng chiều dịu ngọt.",
                                                                                       "innerText":  "Lõi tâm lý: Cảm nhận trọn vẹn sức sống thanh bình đang sinh sôi trên mảnh đất Tây Bắc.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Sau bao ghềnh thác dữ dội, Sông Đà lại trải lòng êm ả như một khúc nhạc thanh bình của quê hương.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Sóng dữ thượng nguồn",
                                                                                                     "detail":  "Vẻ đẹp hùng vĩ dữ dội"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Mặt hồ thu lặng tờ nơi hạ lưu",
                                                                                                   "detail":  "Vẻ đẹp thơ mộng trữ tình"
                                                                                               },
                                                                                  "transformationInsight":  "Thiên nhiên đất nước hiện lên toàn bích qua cái nhìn tài hoa và yêu nước của Nguyễn Tuân."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-7",
                      "genreId":  "gen-3",
                      "title":  "Ai đã đặt tên cho dòng sông?",
                      "author":  "Hoàng Phủ Ngọc Tường",
                      "period":  "Bút ký văn học sau 1975 (1981)",
                      "summary":  "Bút ký tài hoa khám phá vẻ đẹp của sông Hương từ thượng nguồn Trường Sơn hùng vĩ đến khi dịu dàng ôm lấy cố đô Huế.",
                      "content":  "\u003cp\u003eTrong những trang bút ký tài hoa, Hoàng Phủ Ngọc Tường lần theo thủy trình sông Hương từ đại ngàn Trường Sơn, nơi dòng sông mang vẻ đẹp \u003cspan class=\"literary-anchor\" data-node-id=\"node-9\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;như một cô gái Di-gan phóng khoáng và man dại\u0026rdquo;\u003c/span\u003e giữa lòng rừng già âm u.\u003c/p\u003e\n\u003cp\u003eRa khỏi vùng núi, dòng sông chuyển mình mềm mại qua những cánh đồng châu thổ, \u003cspan class=\"literary-anchor\" data-node-id=\"node-9a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;uốn những đường cong thật mềm như tìm kiếm người tình mong đợi\u0026rdquo;\u003c/span\u003e trước khi ôm trọn lấy kinh thành Huế cổ kính.\u003c/p\u003e\n\u003cp\u003eChảy giữa lòng cố đô, \u003cspan class=\"literary-anchor\" data-node-id=\"node-9b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;sông Hương trôi đi chậm, thực chậm, cơ hồ chỉ còn là một mặt hồ yên tĩnh\u0026rdquo;\u003c/span\u003e, mang theo điệu slow tình cảm dành riêng cho thành phố của thi ca và nhã nhạc.\u003c/p\u003e\n\u003cp\u003eTừ đó, dòng sông đi vào \u003cspan class=\"literary-anchor\" data-node-id=\"node-9c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003echiều sâu văn hóa, lịch sử và thi ca của xứ Huế trầm mặc\u003c/span\u003e, trở thành chứng nhân thủy chung của bao biến thiên dân tộc.\u003c/p\u003e\n\u003cp\u003eCó một dòng thi ca về sông Hương, và tôi hy vọng đã nhận xét một cách công bằng về nó khi nói rằng dòng sông ấy không bao giờ tự lặp lại mình trong cảm hứng của các nghệ sĩ. Mỗi nhà thơ đều có một khám phá riêng về nó: từ xanh biếc thường ngày, nó bỗng thay màu thực bất ngờ, dòng sông trắng - lá cây xanh trong cái nhìn tinh khôi của Tản Đà, từ tha thiết mơ màng nó chợt nhiên hùng tráng lên như kiếm dựng trời xanh trong khí phách của Cao Bá Quát.\u003c/p\u003e\n\u003cp\u003eĐi dọc theo chiều dài lịch sử từ những trang sử cổ Đại Việt đến những năm tháng chiến tranh khốc liệt, dòng sông Hương luôn hiện diện như một chứng nhân thủy chung, son sắt của dân tộc. Dòng sông từng soi bóng những đoàn thuyền chiến thuở dựng nước, từng chứng kiến bao biến thiên của kinh thành Phú Xuân và từng gánh trên mình những chiến công thầm lặng trong cuộc kháng chiến bảo vệ Tổ quốc.\u003c/p\u003e\n\u003cp\u003eKhi bước ra khỏi trang sách lịch sử để trở về với đời thường, sông Hương lại thu mình thành một dòng chảy hiền hòa, êm dịu, lặng lẽ bồi đắp phù sa văn hóa cho vùng đất cố đô. Dưới ánh đèn hoa đăng lung linh bên cầu Trường Tiền hay trong tiếng ca Huế dìu dặt đêm khuya trên mặt nước, dòng sông ấy mãi mãi là biểu tượng thiêng liêng cho tâm hồn thanh lịch, sâu lắng và giàu nghĩa tình của người dân xứ Huế.\u003c/p\u003e",
                      "theme":  "Tình yêu quê hương đất nước tha thiết gắn với chiều sâu văn hóa – lịch sử cố đô Huế.",
                      "status":  "published",
                      "createdAt":  "2026-09-07T08:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Sông Hương nơi đại ngàn Trường Sơn",
                                                                "excerptAnchorText":  "cô gái Di-gan phóng khoáng và man dại",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Ở thượng nguồn, sông Hương mang vẻ đẹp phóng khoáng, man dại như cô gái Di-gan",
                                                                                   "alteredLabel":  "Ngay từ đầu nguồn, sông Hương đã chảy lờ đờ và phẳng lặng như mặt ao",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khám phá mới mẻ về bản lĩnh hoang dại nơi đầu nguồn giải thích sức sống mãnh liệt ẩn sau vẻ dịu dàng của sông Hương.",
                                                                                   "alteredConsequence":  "Nếu thiếu giai đoạn phóng khoáng nơi rừng già, hình tượng sông Hương sẽ chỉ có một sắc thái êm đềm đơn giản."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_sh_1",
                                                                                       "name":  "Sông Hương (Thượng nguồn)",
                                                                                       "roleTag":  "Bản trường ca rừng già",
                                                                                       "surfaceText":  "Vỏ bọc: Rầm rộ giữa bóng cây đại ngàn, mãnh liệt qua ghềnh thác.",
                                                                                       "innerText":  "Lõi tâm lý: Chứa đựng cá tính tự do, cuộn xoáy bí ẩn trước khi bước vào hành trình tìm về kinh thành.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Giữa đại ngàn Trường Sơn âm u, ta tự do hát bản trường ca phóng khoáng của riêng mình.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cô gái Di-gan phóng khoáng",
                                                                                                     "detail":  "Tính cách hoang dại, mạnh mẽ nơi thượng nguồn."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Người mẹ phù sa dịu hiền",
                                                                                                   "detail":  "Chuyển mình đằm thắm khi rời khỏi rừng núi."
                                                                                               },
                                                                                  "transformationInsight":  "Thủy trình sông Hương là hành trình chuyển hóa từ bản năng tự do sang vẻ đẹp văn hóa dịu dàng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Sông Hương chuyển mình về với Huế",
                                                                "excerptAnchorText":  "tìm kiếm người tình mong đợi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sông Hương uốn những đường cong thật mềm như tìm kiếm người tình mong đợi",
                                                                                   "alteredLabel":  "Sông Hương chảy thẳng tuột một mạch ra biển mà không ngoái lại",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Nhân hóa dòng sông như người con gái chung tình giúp mối quan hệ giữa sông Hương và thành phố Huế trở nên có hồn, đầy quyến luyến.",
                                                                                   "alteredConsequence":  "Nếu chảy thẳng vô cảm, vẻ đẹp tình tứ và sự gắn bó máu thịt giữa dòng sông với cố đô sẽ biến mất."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_sh_2",
                                                                                       "name":  "Sông Hương (Ngoại vi Huế)",
                                                                                       "roleTag":  "Người tình dịu dàng của cố đô",
                                                                                       "surfaceText":  "Vỏ bọc: Chuyển dòng liên tục, uốn lượn mềm mại qua các cánh đồng châu thổ.",
                                                                                       "innerText":  "Lõi tâm lý: Nôn nao, đắm say hướng về kinh thành Huế như cuộc hẹn hò của tình yêu.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Ta uốn mình qua bao khúc quanh chỉ để sớm được gặp lại thành phố thân thương đang chờ đợi.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Khúc quanh tìm kiếm ở ngoại vi",
                                                                                                     "detail":  "Dáng vẻ mềm mại như đang đi tìm người tình."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Ôm trọn lấy kinh thành Huế",
                                                                                                   "detail":  "Khoảnh khắc hội ngộ êm đềm giữa lòng cố đô."
                                                                                               },
                                                                                  "transformationInsight":  "Dòng chảy địa lý được tác giả cảm nhận như nhịp đập của một câu chuyện tình yêu thủy chung."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Điệu slow tình cảm giữa lòng cố đô",
                                                                "excerptAnchorText":  "một mặt hồ yên tĩnh",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sông Hương trôi đi thực chậm, cơ hồ như một mặt hồ yên tĩnh dành riêng cho Huế",
                                                                                   "alteredLabel":  "Sông Hương chảy xiết ào ạt qua thành phố như dòng thác lũ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Nhịp chảy chậm rãi tạo nên điệu slow trữ tình, phản chiếu trọn vẹn không khí cổ kính, trầm mặc của thi ca và nhã nhạc cung đình.",
                                                                                   "alteredConsequence":  "Nếu chảy xiết ồn ào, sông Hương sẽ phá vỡ sự thanh bình và chiều sâu âm nhạc đặc trưng của xứ Huế."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tac_gia_3",
                                                                                       "name":  "Hoàng Phủ Ngọc Tường",
                                                                                       "roleTag":  "Người tri âm của dòng sông",
                                                                                       "surfaceText":  "Vỏ bọc: Lặng lẽ quan sát dòng nước trôi chậm trong đêm ánh hoa đăng.",
                                                                                       "innerText":  "Lõi tâm lý: Thấu cảm sâu sắc sự lưu luyến không nỡ rời xa của dòng sông dành cho Huế.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Sông chảy chậm đến thế là bởi quá yêu thành phố này nên dùng dằng chẳng muốn trôi đi.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dòng chảy chậm cơ hồ đứng yên",
                                                                                                     "detail":  "Sự tĩnh lặng bên ngoài của mặt nước."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Điệu slow tình cảm sâu lắng",
                                                                                                   "detail":  "Tình cảm lưu luyến sâu thẳm bên trong."
                                                                                               },
                                                                                  "transformationInsight":  "Sự tĩnh tại của dòng sông chính là không gian nuôi dưỡng tâm hồn âm nhạc và thi ca xứ Huế."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Chứng nhân văn hóa, lịch sử xứ Huế",
                                                                "excerptAnchorText":  "chiều sâu văn hóa, lịch sử",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sông Hương hòa vào chiều sâu văn hóa, lịch sử và thi ca của dân tộc",
                                                                                   "alteredLabel":  "Sông Hương chỉ được miêu tả thuần túy như một tuyến đường giao thông thủy",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Nâng tầm một dòng sông địa lý thành biểu tượng văn hóa – lịch sử bất diệt của đất nước.",
                                                                                   "alteredConsequence":  "Nếu chỉ tả góc độ địa lý đơn thuần, bài bút ký sẽ mất đi chất tài hoa, uyên bác và hồn cốt dân tộc."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_sh_4",
                                                                                       "name":  "Sông Hương (Lịch sử)",
                                                                                       "roleTag":  "Chứng nhân thủy chung",
                                                                                       "surfaceText":  "Vỏ bọc: Lặng lẽ soi bóng thành quách, lăng tẩm và những mái nhà cổ.",
                                                                                       "innerText":  "Lõi tâm lý: Lưu giữ ký ức hào hùng và bi tráng của bao thế hệ người Việt qua mọi biến thiên.",
                                                                                       "emotionMetric":  89,
                                                                                       "povMonologue":  "Bao triều đại đi qua, bao vần thơ ra đời, ta vẫn ở đây giữ trọn linh hồn cho đất cố đô.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dòng sông tự nhiên từ Trường Sơn",
                                                                                                     "detail":  "Khởi nguồn là vẻ đẹp thiên nhiên hoang sơ."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Dòng sông văn hóa và lịch sử",
                                                                                                   "detail":  "Kết tinh thành biểu tượng tinh thần của xứ Huế."
                                                                                               },
                                                                                  "transformationInsight":  "Thiên nhiên và lịch sử giao hòa làm nên tên gọi và linh hồn bất tử của sông Hương."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Đèn hoa đăng cầu Trường Tiền và linh hồn Huế",
                                                                "excerptAnchorText":  "ánh đèn hoa đăng lung linh",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sông Hương soi bóng ánh đèn hoa đăng lung linh và tiếng ca Huế dìu dặt đêm khuya",
                                                                                   "alteredLabel":  "Dòng sông chảy qua thành phố chìm trong bóng tối yên ắng không âm thanh",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự hòa quyện giữa sông nước, ánh sáng và âm nhạc dân tộc làm nổi bật chiều sâu văn hóa độc đáo của đất cố đô.",
                                                                                   "alteredConsequence":  "Nếu tách rời ca Huế và ánh sáng hoa đăng, sông Hương sẽ mất đi nét quyến rũ trữ tình đặc trưng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_sh_5",
                                                                                       "name":  "Sông Hương \u0026 Văn hóa Huế",
                                                                                       "roleTag":  "Dòng sông thi ca và âm nhạc",
                                                                                       "surfaceText":  "Vỏ bọc: Mặt nước phản chiếu ánh đèn hoa đăng bên cầu Trường Tiền.",
                                                                                       "innerText":  "Lõi tâm lý: Ôm ấp và truyền giữ mạch nguồn âm nhạc cung đình, dân ca xứ Huế qua bao thế hệ.",
                                                                                       "emotionMetric":  91,
                                                                                       "povMonologue":  "Trong từng nhịp phách ca Huế đêm khuya trên sông, linh hồn cố đô vẫn ngân vang mãi không dứt.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dòng sông chiến sử thuở Đại Việt",
                                                                                                     "detail":  "Sông Hương gắn với lịch sử hào hùng."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tiếng ca Huế dìu dặt đêm khuya",
                                                                                                   "detail":  "Sông Hương hòa vào đời sống văn hóa thanh lịch."
                                                                                               },
                                                                                  "transformationInsight":  "Lịch sử hào hùng và văn hóa trữ tình cùng kết tinh làm nên bản sắc vĩnh cửu của sông Hương."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Sông Hương trong thơ ca nhiều thế hệ",
                                                                "excerptAnchorText":  "không bao giờ tự lặp lại mình",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sông Hương biến hóa kỳ diệu trong thơ Tản Đà \u0027dòng sông trắng - lá cây xanh\u0027 và khí phách kiếm dựng của Cao Bá Quát",
                                                                                   "alteredLabel":  "Mọi nhà thơ đều nhìn thấy sông Hương giống hệt nhau bằng một gam màu đơn điệu",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Chứng minh vẻ đẹp đa thanh, đa sắc của dòng sông qua góc nhìn uyên bác về văn hóa – thi ca của Hoàng Phủ Ngọc Tường.",
                                                                                   "alteredConsequence":  "Nếu thiếu liên hệ thi ca này, chiều sâu văn hiến của dòng sông sẽ kém phần phong phú."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hpnt_6",
                                                                                       "name":  "Hoàng Phủ Ngọc Tường",
                                                                                       "roleTag":  "Nhà văn hóa uyên bác",
                                                                                       "surfaceText":  "Vỏ bọc: Dẫn chứng tinh tế các vần thơ cổ kim viết về sông Hương.",
                                                                                       "innerText":  "Lõi tâm lý: Say sưa khám phá sự giao thoa kỳ diệu giữa thiên nhiên xứ Huế và tâm hồn thi nhân.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Mỗi nhà thơ đến với sông Hương đều tìm thấy một sắc màu riêng không bao giờ lặp lại!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Dòng sông trắng - lá cây xanh",
                                                                                                     "detail":  "Vẻ đẹp tinh khôi trong thơ Tản Đà"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Kiếm dựng trời xanh",
                                                                                                   "detail":  "Khí phách hùng tráng trong thơ Cao Bá Quát"
                                                                                               },
                                                                                  "transformationInsight":  "Sông Hương là nguồn cảm hứng bất tận nuôi dưỡng nhiều phong cách nghệ thuật khác nhau."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Biểu tượng tâm hồn thanh lịch xứ Huế",
                                                                "excerptAnchorText":  "tâm hồn thanh lịch, sâu lắng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Sông Hương mãi mãi là biểu tượng thiêng liêng cho tâm hồn thanh lịch, sâu lắng và giàu nghĩa tình của người Huế",
                                                                                   "alteredLabel":  "Sông Hương chỉ là một cảnh quan thiên nhiên thuần túy không gắn với tính cách con người",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khép lại thiên bút ký bằng sự đồng nhất tuyệt đối giữa dòng chảy tự nhiên và bản sắc tâm hồn con người cố đô.",
                                                                                   "alteredConsequence":  "Nếu tách rời dòng sông khỏi tính cách người Huế, bài viết sẽ mất đi điểm tựa nhân văn sâu sắc."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hue_7",
                                                                                       "name":  "Sông Hương \u0026 Người Huế",
                                                                                       "roleTag":  "Sự hòa quyện thiên nhiên - con người",
                                                                                       "surfaceText":  "Vỏ bọc: Lặng lẽ bồi đắp phù sa văn hóa cho vùng đất cố đô.",
                                                                                       "innerText":  "Lõi tâm lý: Giữ trọn nghĩa tình thủy chung, sâu lắng qua mọi biến thiên của lịch sử.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Dòng sông và con người xứ Huế đã hòa làm một trong vẻ đẹp thanh lịch, thủy chung muôn đời.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Kinh thành Phú Xuân lịch sử",
                                                                                                     "detail":  "Chứng nhân bao biến thiên dân tộc"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Bồi đắp phù sa văn hóa",
                                                                                                   "detail":  "Nuôi dưỡng tâm hồn xứ Huế"
                                                                                               },
                                                                                  "transformationInsight":  "Từ địa lý và lịch sử, sông Hương vươn lên thành biểu tượng tinh thần bất tử."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-8",
                      "genreId":  "gen-4",
                      "title":  "Hồn Trương Ba, da hàng thịt",
                      "author":  "Lưu Quang Vũ",
                      "period":  "Kịch hiện đại Việt Nam (1984)",
                      "summary":  "Bi kịch của Trương Ba khi phải sống nhờ trong thân xác anh hàng thịt thô lỗ, đặt ra triết lý sâu sắc về sự thống nhất giữa linh hồn và thể xác.",
                      "content":  "\u003cp\u003eSau cái chết oan uổng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-10\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eHồn Trương Ba thanh cao phải trú nhờ trong thân xác anh hàng thịt phàm tục\u003c/span\u003e để tiếp tục tồn tại trên cõi đời.\u003c/p\u003e\n\u003cp\u003eSự khập khiễng giữa phần hồn và phần xác nhanh chóng đẩy ông vào bi kịch gia đình: \u003cspan class=\"literary-anchor\" data-node-id=\"node-10a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003engười thân trong gia đình đau khổ, xa lánh vì nhận ra ông không còn vẹn nguyên\u003c/span\u003e như người cha, người ông hiền hậu thuở trước.\u003c/p\u003e\n\u003cp\u003eTrong màn đối thoại căng thẳng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-10b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003exác hàng thịt mỉa mai rằng linh hồn không thể tách rời sức mạnh vật chất\u003c/span\u003e và từng bước chi phối ham muốn tầm thường của Trương Ba.\u003c/p\u003e\n\u003cp\u003eKhông chấp nhận lối sống giả tạo, chắp vá, \u003cspan class=\"literary-anchor\" data-node-id=\"node-10c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTrương Ba kiên quyết trả lại thân xác để được sống là chính mình trọn vẹn\u003c/span\u003e, chọn cái chết thanh thản để hóa thân vào khu vườn sum suê.\u003c/p\u003e\n\u003cp\u003eCuối cùng, giữa khu vườn xanh mướt ánh nắng sớm mai, ngọn lửa thanh khiết của tình thương và lẽ sống chân chính đã chiến thắng. Hồn Trương Ba không còn phải nương nhờ trong thân xác vay mượn chắp vá nữa, mà tan vào cây na, vào vòm lá, vào từng nụ hoa tươi non của mảnh vườn xưa để sống mãi một cách trọn vẹn, thanh cao trong ký ức của vợ con và bé Cương.\u003c/p\u003e\n\u003cp\u003eTrước khi đưa ra quyết định cuối cùng trả lại thân xác cho anh hàng thịt, Hồn Trương Ba đã trải qua những giờ phút dằn vặt khủng khiếp giữa hai bờ lý trí và bản năng. Ông đau đớn nhận ra rằng dù cố gắng giữ gìn cốt cách thanh cao đến mấy, một khi đã chấp nhận sống nhờ trong tấm áo xác thịt phàm tục, tâm hồn ông cũng dần bị vấy bẩn, méo mó trước cái nhìn thất vọng của vợ, con dâu và cháu gái Cương.\u003c/p\u003e\n\u003cp\u003eMàn đối thoại với Đế Thích ở hồi kết khẳng định bản lĩnh tỉnh táo của Trương Ba: ông thà chấp nhận cái chết thực sự để giữ trọn vẹn sự trong sạch của tâm hồn, còn hơn tồn tại lay lắt trong thân xác của người khác hoặc nhập vào cơ thể bé Cu Tị. Lời tuyên bố sống là chính mình của ông vang lên như một thông điệp nhân văn sâu sắc vượt thời đại của kịch Lưu Quang Vũ.\u003c/p\u003e",
                      "theme":  "Khát vọng được sống đúng với bản chất cao đẹp, hài hòa giữa tâm hồn và thể xác.",
                      "status":  "published",
                      "createdAt":  "2026-09-08T09:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Bi kịch sống nhờ thân xác kẻ khác",
                                                                "excerptAnchorText":  "trú nhờ trong thân xác anh hàng thịt",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hồn Trương Ba thanh cao buộc phải sống nhờ trong thân xác anh hàng thịt phàm tục",
                                                                                   "alteredLabel":  "Trương Ba được nhập về đúng thân xác thật của mình còn nguyên vẹn",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Tình huống nghịch lý \u0027bên trong một đằng, bên ngoài một nẻo\u0027 mở ra xung đột kịch triết lý sâu sắc về lẽ sống.",
                                                                                   "alteredConsequence":  "Nếu sống lại trong thân xác cũ, vở kịch sẽ không còn mâu thuẫn giữa linh hồn và thể xác."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hon_1",
                                                                                       "name":  "Hồn Trương Ba",
                                                                                       "roleTag":  "Linh hồn bị giam cầm",
                                                                                       "surfaceText":  "Vỏ bọc: Mang thân hình lực lưỡng, thô kệch của anh hàng thịt.",
                                                                                       "innerText":  "Lõi tâm lý: Khổ sở, ghê tởm chính lớp vỏ xác thịt mình đang phải trú ngụ từng ngày.",
                                                                                       "emotionMetric":  85,
                                                                                       "povMonologue":  "Thân xác này không phải của ta! Mỗi cử chỉ thô lỗ của nó đang làm vấy bẩn tâm hồn ta...",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cái chết oan uổng và sự sửa sai vội vàng",
                                                                                                     "detail":  "Trương Ba chấp nhận sống nhờ để tiếp tục tồn tại."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Nhận ra sự tồn tại đầy giả tạo",
                                                                                                   "detail":  "Không thể giữ được sự trong sạch khi sống chắp vá."
                                                                                               },
                                                                                  "transformationInsight":  "Tồn tại bằng mọi giá không phải là sống thực sự khi tâm hồn và thể xác xung đột."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Sự xa lánh của người thân trong gia đình",
                                                                "excerptAnchorText":  "người thân trong gia đình đau khổ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Vợ con và cháu gái đau khổ, xa lánh vì nhận ra ông không còn vẹn nguyên",
                                                                                   "alteredLabel":  "Cả gia đình vui vẻ chấp nhận ngay diện mạo và thói quen mới của ông",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Nỗi đau của người thân là tấm gương phơi bày sự tha hóa âm thầm của Trương Ba khi sống nhờ xác hàng thịt.",
                                                                                   "alteredConsequence":  "Nếu gia đình không phản ứng, Trương Ba sẽ không có cú sốc thức tỉnh để quyết định từ bỏ xác thịt."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_gia_dinh_2",
                                                                                       "name":  "Người thân Trương Ba",
                                                                                       "roleTag":  "Tấm gương soi bi kịch",
                                                                                       "surfaceText":  "Vỏ bọc: Lảng tránh, bật khóc, không dám nhìn thẳng vào ông.",
                                                                                       "innerText":  "Lõi tâm lý: Thương xót nhưng không thể chấp nhận một người cha, người ông có bàn tay giết mổ thô bạo.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Ông không còn là ông Trương Ba hiền hậu ngày xưa nữa rồi... sao chúng tôi có thể đối diện với điều này?",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Niềm vui đoàn tụ ban đầu",
                                                                                                     "detail":  "Tưởng rằng sống lại là hạnh phúc cho cả nhà."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Nỗi cô độc giữa chính gia đình mình",
                                                                                                   "detail":  "Bị người thương yêu nhất xa lánh vì sự lai tạp."
                                                                                               },
                                                                                  "transformationInsight":  "Sự tha hóa không chỉ hủy hoại bản thân mà còn làm tổn thương những người xung quanh."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Cuộc đối thoại giữa Hồn và Xác",
                                                                "excerptAnchorText":  "không thể tách rời sức mạnh vật chất",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Xác hàng thịt mỉa mai, khẳng định sức mạnh vật chất đang từng bước chi phối Hồn",
                                                                                   "alteredLabel":  "Xác hàng thịt hoàn toàn im lặng và ngoan ngoãn nghe theo mọi mệnh lệnh của Hồn",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Màn đối thoại lột tả chân lý nghiệt ngã: con người không thể sống tách rời thể xác và hoàn cảnh vật chất sẽ tác động ngược lại tinh thần.",
                                                                                   "alteredConsequence":  "Nếu thể xác không có tiếng nói, vở kịch mất đi màn tranh luận triết lý sắc sảo nhất về bản chất con người."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_xac_3",
                                                                                       "name":  "Xác hàng thịt",
                                                                                       "roleTag":  "Tiếng nói bản năng vật chất",
                                                                                       "surfaceText":  "Vỏ bọc: Cười nhạo sự tự phụ thanh cao của Hồn Trương Ba.",
                                                                                       "innerText":  "Lõi tâm lý: Phơi bày sự thật rằng Hồn đang dần bị đồng hóa bởi những ham muốn tầm thường của Xác.",
                                                                                       "emotionMetric":  82,
                                                                                       "povMonologue":  "Ông đừng làm bộ thanh cao nữa! Chính ông cũng đang thèm thịt, thèm rượu nhờ cái thân xác này đấy thôi!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_hon_3",
                                                                                       "name":  "Hồn Trương Ba",
                                                                                       "roleTag":  "Lý trí giằng xé",
                                                                                       "surfaceText":  "Vỏ bọc: Cố gắng phủ nhận, bịt tai không muốn nghe lời Xác.",
                                                                                       "innerText":  "Lõi tâm lý: Bàng hoàng nhận ra mình đang thua cuộc trước sự lấn át âm thầm của bản năng.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Không! Ta không muốn trở thành kẻ dung tục... nhưng sao ta ngày càng bất lực thế này?",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Hồn tự tin mình hoàn toàn thanh cao",
                                                                                                     "detail":  "Nghĩ rằng có thể giữ tâm hồn sạch sẽ dù ở thân xác bẩn."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Thừa nhận sự đồng hóa đáng sợ",
                                                                                                   "detail":  "Nhận ra không thể sống chung với sự giả dối."
                                                                                               },
                                                                                  "transformationInsight":  "Đối thoại nội tâm buộc nhân vật phải đối diện với sự thật trần trụi về chính mình."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Trả lại thân xác để được là chính mình",
                                                                "excerptAnchorText":  "trả lại thân xác",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Trương Ba kiên quyết trả lại xác cho anh hàng thịt, chọn cái chết thanh thản",
                                                                                   "alteredLabel":  "Trương Ba tiếp tục cầu xin Đế Thích cho nhập vào xác cu Tị",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Quyết định cao thượng khẳng định triết lý nhân sinh: \u0027Được sống làm người quý giá thật, nhưng được sống đúng là mình còn quý giá hơn\u0027.",
                                                                                   "alteredConsequence":  "Nếu lại nhập vào xác đứa trẻ, Trương Ba sẽ tiếp tục vòng lặp bi kịch ích kỷ, đánh mất tầm vóc nhân cách."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hon_4",
                                                                                       "name":  "Hồn Trương Ba",
                                                                                       "roleTag":  "Nhân cách toàn vẹn",
                                                                                       "surfaceText":  "Vỏ bọc: Bình tĩnh đối thoại với Đế Thích, dứt khoát từ chối sự ban ơn chắp vá.",
                                                                                       "innerText":  "Lõi tâm lý: Thanh thản chọn cái chết thể xác để bảo toàn sự trong sạch và bất tử trong ký ức người thân.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Không thể bên trong một đằng, bên ngoài một nẻo được. Tôi muốn được là tôi toàn vẹn!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Ham sống trong thân xác chắp vá",
                                                                                                     "detail":  "Sự tồn tại đầy dằn vặt và tha hóa."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hóa thân vào khu vườn sum suê",
                                                                                                   "detail":  "Sự bất tử thanh cao trong tâm tưởng người ở lại."
                                                                                               },
                                                                                  "transformationInsight":  "Từ bỏ sự sống giả tạo chính là cách cao đẹp nhất để giữ trọn vẹn phẩm giá con người."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Hóa thân vào khu vườn xanh mướt ánh nắng",
                                                                "excerptAnchorText":  "khu vườn xanh mướt ánh nắng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hồn Trương Ba tan vào cây na, vòm lá và nụ hoa tươi non trong ký ức gia đình",
                                                                                   "alteredLabel":  "Hồn Trương Ba biến mất hoàn toàn trong cô quạnh, không để lại dấu ấn gì",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Kết thúc đầy chất thơ khẳng định cái chết để giữ trọn nhân cách sẽ mang lại sự bất tử thanh cao trong lòng người ở lại.",
                                                                                   "alteredConsequence":  "Nếu kết thúc trong hư vô lạnh lẽo, thông điệp tích cực về chiến thắng của lẽ sống chân chính sẽ bị giảm nhẹ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hon_5",
                                                                                       "name":  "Hồn Trương Ba (Bất tử)",
                                                                                       "roleTag":  "Sự thanh thản trọn vẹn",
                                                                                       "surfaceText":  "Vỏ bọc: Cây na, vòm lá và ánh nắng sớm mai trong mảnh vườn xưa.",
                                                                                       "innerText":  "Lõi tâm lý: Bình yên tuyệt đối khi được trở về với sự trong sạch và tình yêu thương nguyên vẹn của người thân.",
                                                                                       "emotionMetric":  97,
                                                                                       "povMonologue":  "Ta không mất đi đâu cả — ta đang sống mãi trong khu vườn này và trong trái tim những người ta yêu thương!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Thân xác vay mượn chắp vá",
                                                                                                     "detail":  "Nỗi khổ sở vì sống giả tạo."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tan vào cây na, nụ hoa tươi non",
                                                                                                   "detail":  "Sự hòa nhập thanh cao với thiên nhiên và ký ức."
                                                                                               },
                                                                                  "transformationInsight":  "Từ bỏ thân xác ô tạp là bước giải phóng giúp linh hồn đạt tới sự toàn vẹn vĩnh cửu."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Lựa chọn tỉnh táo trước cám dỗ nhập xác",
                                                                "excerptAnchorText":  "nhập vào cơ thể bé Cu Tị",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Trương Ba dứt khoát từ chối nhập vào thân xác bé Cu Tị, thà chết để giữ trọn sự trong sạch tâm hồn",
                                                                                   "alteredLabel":  "Trương Ba vui vẻ đồng ý nhập vào xác bé Cu Tị để được sống thêm một kiếp nữa",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Hành động từ chối cơ hội sống lần thứ hai chứng minh sự giác ngộ triệt để của Trương Ba: không đánh đổi nhân cách lấy sự tồn tại.",
                                                                                   "alteredConsequence":  "Nếu đồng ý nhập xác bé Cu Tị, mọi bài học triết lý về \u0027sống là chính mình\u0027 trước đó sẽ sụp đổ hoàn toàn."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hon_6",
                                                                                       "name":  "Hồn Trương Ba (Đối thoại Đế Thích)",
                                                                                       "roleTag":  "Bản lĩnh tỉnh táo",
                                                                                       "surfaceText":  "Vỏ bọc: Kiên quyết lắc đầu trước lời đề nghị đầy cám dỗ của Đế Thích.",
                                                                                       "innerText":  "Lõi tâm lý: Thấu hiểu nỗi đau khi sống nhờ xác người khác và quyết tâm bảo vệ sự bình yên cho bé Cu Tị.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Ta không thể lặp lại sai lầm cũ! Hãy để bé Cu Tị được sống cuộc đời của chính nó, còn ta chọn ra đi thanh thản.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Sống nhờ xác anh hàng thịt",
                                                                                                     "detail":  "Sai lầm chấp nhận tồn tại chắp vá"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Từ chối xác bé Cu Tị",
                                                                                                   "detail":  "Sự thức tỉnh triệt để về lẽ sống"
                                                                                               },
                                                                                  "transformationInsight":  "Từ chối đặc ân giả tạo là bước ngoặt khẳng định chiến thắng của nhân phẩm."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Thông điệp sống là chính mình vượt thời đại",
                                                                "excerptAnchorText":  "Lời tuyên bố sống là chính mình",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Lời tuyên bố \u0027sống là chính mình\u0027 vang lên như thông điệp nhân văn sâu sắc vượt thời đại của Lưu Quang Vũ",
                                                                                   "alteredLabel":  "Trương Ba chấp nhận sống giả tạo suốt đời vì sợ cái chết",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Đoạn kết nâng xung đột cá nhân thành chân lý phổ quát cho mọi thời đại: con người phải được sống đúng bản chất tự nhiên và cao đẹp.",
                                                                                   "alteredConsequence":  "Nếu thiếu thông điệp triết lý này, vở kịch chỉ dừng ở một câu chuyện dân gian kỳ ảo thông thường."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_lqv_7",
                                                                                       "name":  "Thông điệp kịch Lưu Quang Vũ",
                                                                                       "roleTag":  "Chân lý nhân sinh",
                                                                                       "surfaceText":  "Vỏ bọc: Khung cảnh bình yên của khu vườn sum suê dưới ánh nắng sớm.",
                                                                                       "innerText":  "Lõi tâm lý: Khẳng định quyền được sống chân thực, hài hòa giữa tâm hồn và thể xác.",
                                                                                       "emotionMetric":  98,
                                                                                       "povMonologue":  "Được sống làm người quý giá thật, nhưng được sống đúng là mình còn quý giá hơn!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Bi kịch bên trong một đằng, bên ngoài một nẻo",
                                                                                                     "detail":  "Sự chia lìa hồn - xác"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hòa nhập trọn vẹn trong ký ức",
                                                                                                   "detail":  "Chiến thắng của lẽ sống chân chính"
                                                                                               },
                                                                                  "transformationInsight":  "Cái chết thể xác mở ra sự bất tử tinh thần cho con người biết giữ trọn phẩm giá."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-9",
                      "genreId":  "gen-4",
                      "title":  "Vũ Như Tô (Hồi V: Vĩnh biệt Cửu Trùng Đài)",
                      "author":  "Nguyễn Huy Tưởng",
                      "period":  "Bi kịch lịch sử (1941)",
                      "summary":  "Xung đột bi tráng giữa khát vọng sáng tạo cái đẹp vĩnh cửu của kiến trúc sư Vũ Như Tô và nỗi thống khổ của nhân dân dưới triều Lê Tương Dực.",
                      "content":  "\u003cp\u003eSay mê giấc mộng tạo nên kiệt tác để đời cho đất nước, \u003cspan class=\"literary-anchor\" data-node-id=\"node-11\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eVũ Như Tô dốc toàn bộ tâm huyết xây dựng Cửu Trùng Đài tráng lệ\u003c/span\u003e, tin rằng cái đẹp tuyệt đối sẽ trường tồn.\u003c/p\u003e\n\u003cp\u003eThế nhưng công trình vĩ đại ấy lại đặt trên \u003cspan class=\"literary-anchor\" data-node-id=\"node-11a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003emồ hôi, xương máu và sưu cao thuế nặng khiến nhân dân oán thán nổi dậy\u003c/span\u003e chống lại triều đình Lê Tương Dực.\u003c/p\u003e\n\u003cp\u003eKhi quân khởi nghĩa tràn vào kinh thành, \u003cspan class=\"literary-anchor\" data-node-id=\"node-11b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eĐan Thiềm hết lời khuyên Vũ Như Tô trốn đi để giữ lấy tài năng cho đời\u003c/span\u003e, nhưng người nghệ sĩ vẫn cố bám trụ cùng tòa đài.\u003c/p\u003e\n\u003cp\u003eCuối cùng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-11c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCửu Trùng Đài bốc cháy ngùn ngụt kéo theo sự sụp đổ của một giấc mộng nghệ thuật\u003c/span\u003e tách rời khỏi nỗi thống khổ của nhân dân.\u003c/p\u003e\n\u003cp\u003eTiếng trống quân khởi nghĩa vang dội khắp kinh thành Thăng Long, ánh lửa bốc cao từ phía Cửu Trùng Đài soi rọi gương mặt thất thần của người kiến trúc sư tài hoa. Trong giờ phút sinh tử ấy, bi kịch lớn nhất của Vũ Như Tô không chỉ là cái chết cận kề, mà là nỗi đau đớn vỡ òa khi nhận ra kiệt tác để đời của mình lại trở thành nguyên nhân gây nên máu và nước mắt cho chính nhân dân mà ông hằng muốn phụng sự.\u003c/p\u003e\n\u003cp\u003eTrước giờ phút Cửu Trùng Đài bị ngọn lửa căm hờn của dân chúng thiêu rụi, Đan Thiềm vẫn cố gắng hết sức khuyên Vũ Như Tô tìm đường lẩn trốn để bảo toàn sinh mạng và giữ lại tài năng cho hậu thế. Nhưng trong tâm thức người kiến trúc sư tài ba ấy, sự tồn tại của bản thân gắn liền làm một với tòa đài tráng lệ: ông không tin mình có tội khi dốc hết tâm huyết để sáng tạo nên một công trình vĩ đại cho đất nước.\u003c/p\u003e\n\u003cp\u003eBi kịch của Vũ Như Tô là bi kịch muôn thuở của người nghệ sĩ mang hoài bão lớn nhưng lại đặt lý tưởng cái đẹp tách rời khỏi hoàn cảnh lịch sử và nỗi thống khổ của nhân dân. Ánh lửa bùng lên cuối hồi V vừa khép lại cuộc đời bi tráng của người thợ cả tài hoa, vừa để lại lời nhắc nhở thấm thía về sứ mệnh phụng sự con người của nghệ thuật chân chính.\u003c/p\u003e",
                      "theme":  "Mâu thuẫn bi kịch giữa lý tưởng nghệ thuật thuần túy và lợi ích thiết thực của nhân dân.",
                      "status":  "published",
                      "createdAt":  "2026-09-09T10:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Giấc mộng Cửu Trùng Đài",
                                                                "excerptAnchorText":  "xây dựng Cửu Trùng Đài tráng lệ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Vũ Như Tô dốc toàn bộ tâm huyết xây dựng Cửu Trùng Đài tráng lệ cho đất nước",
                                                                                   "alteredLabel":  "Vũ Như Tô chỉ xây một cung điện nhỏ bình thường để lấy tiền thưởng của vua",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khát vọng nghệ thuật thuần túy và tài năng thiên bẩm làm nên tầm vóc bi kịch cao cả của người nghệ sĩ.",
                                                                                   "alteredConsequence":  "Nếu chỉ xây công trình tầm thường vì tư lợi, Vũ Như Tô sẽ chỉ là kẻ xu nịnh, không còn bi kịch lý tưởng nghệ thuật."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_vnt_1",
                                                                                       "name":  "Vũ Như Tô",
                                                                                       "roleTag":  "Kiến trúc sư say mê cái đẹp",
                                                                                       "surfaceText":  "Vỏ bọc: Ngày đêm miệt mài bên bản vẽ và công trường Cửu Trùng Đài.",
                                                                                       "innerText":  "Lõi tâm lý: Tin tuyệt đối rằng một kiệt tác vĩnh cửu sẽ đem lại vinh quang cho non sông ngàn đời.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Ta chỉ muốn dựng nên một tòa đài cao vút trời mây, để muôn đời sau còn biết đất nước mình có người tài hoa!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Giấc mộng nghệ thuật thuần túy",
                                                                                                     "detail":  "Khát vọng sáng tạo cái đẹp tuyệt đối bất chấp hoàn cảnh."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sự sụp đổ của tòa đài",
                                                                                                   "detail":  "Cái đẹp tách rời đời sống nhân dân không thể đứng vững."
                                                                                               },
                                                                                  "transformationInsight":  "Lý tưởng nghệ thuật cao đẹp nhưng mù quáng trước thực tại sẽ tự đẩy mình vào ngõ cụt."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Sưu cao thuế nặng và nỗi oán thán",
                                                                "excerptAnchorText":  "khiến nhân dân oán thán nổi dậy",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Công trình đặt trên mồ hôi, xương máu và sưu cao thuế nặng khiến dân nổi dậy",
                                                                                   "alteredLabel":  "Ngân khố triều đình dồi dào, nhân dân vui vẻ đóng góp xây đài",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Phơi bày mâu thuẫn không thể điều hòa giữa lý tưởng cái đẹp của nghệ sĩ và quyền sống tối thiểu của nhân dân.",
                                                                                   "alteredConsequence":  "Nếu nhân dân không thống khổ, xung đột bi kịch trung tâm của hồi V sẽ hoàn toàn biến mất."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_dan_2",
                                                                                       "name":  "Nhân dân \u0026 Quân khởi nghĩa",
                                                                                       "roleTag":  "Lực lượng đòi công lý",
                                                                                       "surfaceText":  "Vỏ bọc: Vùng lên phá bỏ công trình và trừng trị triều đình thối nát.",
                                                                                       "innerText":  "Lõi tâm lý: Căm phẫn tột độ vì bị bóc lột đến kiệt quệ để phục vụ cho thú vui bạo chúa.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Xương máu của dân đổ xuống cho tòa đài này quá nhiều rồi, phải đốt sạch nó đi!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Mồ hôi, xương máu đổ xuống công trường",
                                                                                                     "detail":  "Nền móng thực tế đầy đau thương của Cửu Trùng Đài."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Ngọn lửa khởi nghĩa thiêu rụi",
                                                                                                   "detail":  "Cái giá tất yếu khi nghệ thuật đứng trên nỗi đau dân chúng."
                                                                                               },
                                                                                  "transformationInsight":  "Cái đẹp không thể xây bằng máu và nước mắt của nhân dân mà vẫn tồn tại bình yên."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Lời khuyên sinh tử của Đan Thiềm",
                                                                "excerptAnchorText":  "trốn đi để giữ lấy tài năng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Đan Thiềm hết lời khuyên trốn đi nhưng Vũ Như Tô cố bám trụ cùng tòa đài",
                                                                                   "alteredLabel":  "Vũ Như Tô nghe lời Đan Thiềm bỏ trốn ngay từ đầu khi nghe tin loạn",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự cố chấp bi tráng của Vũ Như Tô chứng minh ông sống chết vì nghệ thuật chứ không phải vì ham sống sợ chết.",
                                                                                   "alteredConsequence":  "Nếu bỏ trốn để thoát thân, Vũ Như Tô sẽ mất đi khí phách của một nghệ sĩ chân chính trung thành với tác phẩm."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_dt_3",
                                                                                       "name":  "Đan Thiềm",
                                                                                       "roleTag":  "Người tri kỷ sáng suốt",
                                                                                       "surfaceText":  "Vỏ bọc: Hốt hoảng giục giã Vũ Như Tô chạy trốn trước khi quân nổi dậy ập vào.",
                                                                                       "innerText":  "Lõi tâm lý: Vừa đau đớn nhìn tòa đài sụp đổ, vừa tha thiết muốn giữ lại mạng sống cho thiên tài.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Ông Cả ơi, đài tan thì xây lại được, chứ tài năng của ông mất đi thì lấy ai bù đắp cho đời!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Tình tri kỷ gắn kết bên tòa đài",
                                                                                                     "detail":  "Đan Thiềm là người duy nhất hiểu giấc mộng của Vũ Như Tô."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tiếng khóc vĩnh biệt trong cơn loạn",
                                                                                                   "detail":  "Sự chia ly bi thương giữa lý trí tỉnh táo và đam mê mù quáng."
                                                                                               },
                                                                                  "transformationInsight":  "Đan Thiềm đại diện cho tiếng nói thức tỉnh nhưng bất lực trước sự cố chấp của người nghệ sĩ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Cửu Trùng Đài bốc cháy ngùn ngụt",
                                                                "excerptAnchorText":  "Cửu Trùng Đài bốc cháy ngùn ngụt",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Cửu Trùng Đài bốc cháy kéo theo sự sụp đổ của giấc mộng nghệ thuật tách rời nhân dân",
                                                                                   "alteredLabel":  "Quân khởi nghĩa tha cho tòa đài và giữ nguyên làm di tích",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Ngọn lửa kết thúc vở bi kịch để lại câu hỏi day dứt muôn đời về mối quan hệ giữa nghệ thuật và cuộc sống.",
                                                                                   "alteredConsequence":  "Nếu tòa đài không cháy, bi kịch \u0027vĩnh biệt Cửu Trùng Đài\u0027 sẽ không đạt tới cao trào xé lòng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_vnt_4",
                                                                                       "name":  "Vũ Như Tô",
                                                                                       "roleTag":  "Bi kịch của người nghệ sĩ cô độc",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng sững nhìn ngọn lửa nuốt chửng công trình cả đời.",
                                                                                       "innerText":  "Lõi tâm lý: Bàng hoàng, tuyệt vọng đến tột cùng khi lý tưởng cả đời tan thành tro bụi.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Đốt thực rồi! Ôi mộng lớn! Ôi Đan Thiềm! Ôi Cửu Trùng Đài!",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Tòa đài tráng lệ vươn cao",
                                                                                                     "detail":  "Biểu tượng của khát vọng sáng tạo vĩnh cửu."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Đống tro tàn trong đêm loạn",
                                                                                                   "detail":  "Bài học xương máu về nghệ thuật vị nhân sinh."
                                                                                               },
                                                                                  "transformationInsight":  "Nghệ thuật chân chính chỉ trường tồn khi gắn bó mật thiết với hạnh phúc của nhân dân."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Bi kịch nhận thức giữa tiếng trống khởi nghĩa",
                                                                "excerptAnchorText":  "Tiếng trống quân khởi nghĩa",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Vũ Như Tô bàng hoàng khi nhận ra kiệt tác của mình gắn với máu và nước mắt dân lành",
                                                                                   "alteredLabel":  "Vũ Như Tô vẫn khăng khăng nguyền rủa nhân dân là lũ ngu muội không biết thưởng thức",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khoảnh khắc đau đớn vỡ òa nâng bi kịch của Vũ Như Tô lên tầm cao nhân bản: ông khao khát phụng sự đất nước nhưng đi nhầm đường.",
                                                                                   "alteredConsequence":  "Nếu chỉ biết khinh miệt dân chúng, nhân vật sẽ mất đi sự cảm thông của khán giả."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_vnt_5",
                                                                                       "name":  "Vũ Như Tô",
                                                                                       "roleTag":  "Người nghệ sĩ bừng tỉnh muộn màng",
                                                                                       "surfaceText":  "Vỏ bọc: Gương mặt thất thần dưới ánh lửa bốc cao từ Cửu Trùng Đài.",
                                                                                       "innerText":  "Lõi tâm lý: Giằng xé giữa tình yêu cái đẹp và nỗi xót xa khi thấy lý tưởng mình vô tình gây họa cho dân.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Ta xây đài để làm rạng danh đất nước, sao lại hóa thành máu và nước mắt của chính đồng bào mình thế này!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Tin rằng nghệ thuật đứng trên tất cả",
                                                                                                     "detail":  "Ảo tưởng về cái đẹp thuần túy."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sứ mệnh phụng sự con người",
                                                                                                   "detail":  "Chân lý thấm thía đổi bằng sinh mạng."
                                                                                               },
                                                                                  "transformationInsight":  "Cái chết của Vũ Như Tô khép lại bi kịch lịch sử bằng câu hỏi sâu sắc về trách nhiệm xã hội của nghệ sĩ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Bi kịch gắn liền sinh mạng với tòa đài",
                                                                "excerptAnchorText":  "sự tồn tại của bản thân gắn liền làm một",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Vũ Như Tô từ chối bỏ trốn vì tin sinh mạng ông gắn liền làm một với tòa đài tráng lệ",
                                                                                   "alteredLabel":  "Vũ Như Tô vội vã thu dọn hành lý bỏ trốn ngay khi nghe tin quân khởi nghĩa tiến vào",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Lòng trung thành tuyệt đối với lý tưởng sáng tạo biến Vũ Như Tô thành hình tượng bi tráng đáng kính trọng dù mắc sai lầm.",
                                                                                   "alteredConsequence":  "Nếu bỏ trốn để giữ mạng, nhân vật sẽ trở nên tầm thường và mất đi sức nặng của bi kịch."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_vnt_6",
                                                                                       "name":  "Vũ Như Tô (Kiên định)",
                                                                                       "roleTag":  "Nghệ sĩ trung thành với tác phẩm",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng hiên ngang trước cửa tòa đài đang bị bao vây.",
                                                                                       "innerText":  "Lõi tâm lý: Không tin mình có tội khi dốc hết tâm huyết sáng tạo công trình vĩ đại cho đất nước.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Cửu Trùng Đài là máu thịt của đời ta — đài còn thì ta còn, đài mất thì ta sống làm gì nữa!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Lời khuyên chạy trốn của Đan Thiềm",
                                                                                                     "detail":  "Cơ hội giữ mạng sống"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Bám trụ cùng tòa đài",
                                                                                                   "detail":  "Sự thủy chung bi tráng với nghệ thuật"
                                                                                               },
                                                                                  "transformationInsight":  "Tình yêu nghệ thuật thuần khiết đẩy người nghệ sĩ đến lựa chọn sinh tử đầy day dứt."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Lời nhắc nhở về sứ mệnh nghệ thuật vị nhân sinh",
                                                                "excerptAnchorText":  "sứ mệnh phụng sự con người",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Ánh lửa cuối hồi V khép lại đời người thợ cả và để lại bài học thấm thía về sứ mệnh phụng sự con người",
                                                                                   "alteredLabel":  "Vở kịch kết thúc mà không gợi ra suy ngẫm nào về mối quan hệ giữa nghệ thuật và nhân dân",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Bi kịch lịch sử trở thành tấm gương soi cho mọi thế hệ nghệ sĩ về trách nhiệm với hạnh phúc của nhân dân.",
                                                                                   "alteredConsequence":  "Nếu thiếu chiều sâu tư tưởng này, tác phẩm sẽ chỉ là một câu chuyện cung đình cổ xưa."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_nht_7",
                                                                                       "name":  "Tư tưởng Nguyễn Huy Tưởng",
                                                                                       "roleTag":  "Triết lý nghệ thuật",
                                                                                       "surfaceText":  "Vỏ bọc: Ánh lửa tàn trên nền Cửu Trùng Đài đổ nát.",
                                                                                       "innerText":  "Lõi tâm lý: Niềm trăn trở lớn về sự thống nhất giữa cái Đẹp và cái Thiện.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Một kiệt tác vĩ đại đến đâu cũng không thể đứng vững nếu xây trên nỗi thống khổ của nhân dân.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Giấc mộng cái đẹp tuyệt đối",
                                                                                                     "detail":  "Lý tưởng tách rời thực tại"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sứ mệnh phụng sự con người",
                                                                                                   "detail":  "Chân lý nghệ thuật chân chính"
                                                                                               },
                                                                                  "transformationInsight":  "Bi kịch Vũ Như Tô mở ra nhận thức đúng đắn về nghệ thuật gắn liền với đời sống."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-10",
                      "genreId":  "gen-5",
                      "title":  "Tuyên ngôn Độc lập",
                      "author":  "Hồ Chí Minh",
                      "period":  "Văn chính luận cách mạng (1945)",
                      "summary":  "Bản văn chính luận mẫu mực tuyên bố trước quốc dân đồng bào và thế giới về quyền tự do, độc lập thiêng liêng của dân tộc Việt Nam.",
                      "content":  "\u003cp\u003eMở đầu bản Tuyên ngôn lịch sử tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh khẳng định chân lý bất hủ dựa trên \u003cspan class=\"literary-anchor\" data-node-id=\"node-12\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTuyên ngôn Độc lập năm 1776 của nước Mỹ và Tuyên ngôn Nhân quyền và Dân quyền năm 1791 của Cách mạng Pháp\u003c/span\u003e: \u0026ldquo;Tất cả mọi người đều sinh ra có quyền bình đẳng. Tạo hóa cho họ những quyền không ai có thể xâm phạm được; trong những quyền ấy, có quyền được sống, quyền tự do và quyền mưu cầu hạnh phúc.\u0026rdquo;\u003c/p\u003e\n\u003cp\u003eTừ cơ sở pháp lý ấy, Người vạch trần \u003cspan class=\"literary-anchor\" data-node-id=\"node-12a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003etội ác tàn bạo của thực dân Pháp về chính trị, kinh tế và hai lần bán nước ta cho Nhật\u003c/span\u003e, khiến hàng triệu đồng bào ta chết đói từ Quảng Trị đến Bắc Kỳ.\u003c/p\u003e\n\u003cp\u003eBởi vậy, \u003cspan class=\"literary-anchor\" data-node-id=\"node-12b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003enhân dân Việt Nam đã giành lại độc lập từ tay Nhật chứ không phải từ tay Pháp\u003c/span\u003e, kiên quyết xóa bỏ mọi hiệp ước mà Pháp đã ký về nước Việt Nam.\u003c/p\u003e\n\u003cp\u003eKhép lại bản văn chính luận mẫu mực là lời tuyên bố đanh thép trước toàn thế giới: \u003cspan class=\"literary-anchor\" data-node-id=\"node-12c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập. Toàn thể dân tộc Việt Nam quyết đem tất cả tinh thần và lực lượng, tính mạng và của cải để giữ vững quyền tự do, độc lập ấy.\u0026rdquo;\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003eBản Tuyên ngôn Độc lập đọc tại Quảng trường Ba Đình mùa thu năm 1945 không chỉ là lời kết án đanh thép chế độ thực dân gần một thế kỷ, mà còn là văn kiện lịch sử kết tinh khát vọng tự do ngàn đời của dân tộc Việt Nam. Từng câu chữ ngắn gọn, chặt chẽ, vang vọng âm hưởng hào hùng đã mở ra kỷ nguyên mới — kỷ nguyên độc lập, tự do và làm chủ vận mệnh của nhân dân lao động.\u003c/p\u003e\n\u003cp\u003eTrong không khí trang nghiêm và xúc động của ngày Quốc khánh đầu tiên tại Quảng trường Ba Đình lịch sử, giọng đọc ấm áp, vang vọng của Chủ tịch Hồ Chí Minh đã chạm tới trái tim hàng chục vạn đồng bào có mặt dưới nắng thu Hà Nội. Từng luận điểm sắc bén trong bản Tuyên ngôn vừa kế thừa tinh hoa tư tưởng tiến bộ của nhân loại, vừa đưa ra những chứng cứ lịch sử không thể bác bỏ về tội ác của thực dân Pháp và phát xít Nhật trên dải đất hình chữ S.\u003c/p\u003e\n\u003cp\u003eBằng nghệ thuật lập luận chặt chẽ, ngôn từ giản dị mà hàm súc, bản Tuyên ngôn Độc lập không chỉ là văn kiện khai sinh ra nước Việt Nam Dân chủ Cộng hòa, mà còn là lời khẳng định đanh thép trước toàn thế giới về ý chí quật cường và quyết tâm bảo vệ nền tự do mới giành được của cả dân tộc Việt Nam.\u003c/p\u003e",
                      "theme":  "Khẳng định chân lý độc lập chủ quyền dân tộc bằng tư duy chính luận sắc bén và hùng hồn.",
                      "status":  "published",
                      "createdAt":  "2026-09-10T11:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Cơ sở pháp lý bất hủ về quyền con người",
                                                                "excerptAnchorText":  "Tất cả mọi người đều sinh ra",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Trích dẫn Tuyên ngôn Mỹ 1776 và Pháp 1791 để nâng quyền dân tộc lên chân lý toàn nhân loại",
                                                                                   "alteredLabel":  "Bỏ qua phần trích dẫn quốc tế, đi thẳng vào việc kể tội thực dân Pháp",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Dùng chính lý lẽ của phương Tây để \u0027gậy ông đập lưng ông\u0027, tạo nền tảng pháp lý vững chắc không thể chối cãi.",
                                                                                   "alteredConsequence":  "Nếu thiếu phần mở đầu này, bản Tuyên ngôn sẽ giảm bớt tầm vóc quốc tế và tính thuyết phục ngoại giao."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hcm_1",
                                                                                       "name":  "Chủ tịch Hồ Chí Minh",
                                                                                       "roleTag":  "Nhà chính luận kiệt xuất",
                                                                                       "surfaceText":  "Vỏ bọc: Đọc vang những lời trích dẫn trang trọng trên lễ đài Ba Đình.",
                                                                                       "innerText":  "Lõi tâm lý: Khôn khéo, bản lĩnh đặt dân tộc Việt Nam ngang hàng với các cường quốc trên thế giới.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Chính tổ tiên các người đã viết ra chân lý bình đẳng ấy, nay chúng ta dùng nó để khẳng định quyền sống của dân tộc mình.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Quyền bình đẳng của mọi con người",
                                                                                                     "detail":  "Chân lý phổ quát được thế giới công nhận."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Quyền bình đẳng của mọi dân tộc",
                                                                                                   "detail":  "Suy rộng ra chân lý không ai chối cãi cho Việt Nam."
                                                                                               },
                                                                                  "transformationInsight":  "Từ quyền cá nhân nâng lên quyền dân tộc là bước lập luận tài tình mở đường cho toàn bài."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Bản cáo trạng tội ác thực dân Pháp",
                                                                "excerptAnchorText":  "hai lần bán nước ta cho Nhật",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Vạch trần tội ác chính trị, kinh tế và hai lần hèn nhát bán nước ta cho Nhật",
                                                                                   "alteredLabel":  "Chỉ phê phán nhẹ nhàng những sai sót hành chính của chính quyền thuộc địa",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Lập luận đanh thép bằng chứng cứ xác thực bác bỏ hoàn toàn luận điệu \u0027khai hóa\u0027 và \u0027bảo hộ\u0027 giả dối của Pháp.",
                                                                                   "alteredConsequence":  "Nếu không chỉ rõ tội ác và sự phản bội, ta sẽ không có đủ lý lẽ xóa bỏ quyền cai trị của thực dân Pháp."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hcm_2",
                                                                                       "name":  "Chủ tịch Hồ Chí Minh",
                                                                                       "roleTag":  "Người đại diện công lý dân tộc",
                                                                                       "surfaceText":  "Vỏ bọc: Liệt kê dồn dập các sự thật lịch sử không thể chối cãi.",
                                                                                       "innerText":  "Lõi tâm lý: Đau xót sâu sắc trước cảnh đồng bào chết đói và căm phẫn sự tàn bạo của kẻ xâm lược.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Hơn hai triệu đồng bào ta chết đói vì chính sách tàn bạo của chúng — sự thật này cả thế giới phải biết!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chiêu bài \u0027tự do, bình đẳng, bác ái\u0027",
                                                                                                     "detail":  "Lời rêu rao giả dối của thực dân."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Thực tế tắm máu và nạn đói",
                                                                                                   "detail":  "Hành động phản nhân loại bị lột trần."
                                                                                               },
                                                                                  "transformationInsight":  "Đối lập giữa lời nói và việc làm là đòn đánh chí mạng vào tính chính danh của kẻ xâm lược."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Khẳng định thực tế giành độc lập từ tay Nhật",
                                                                "excerptAnchorText":  "giành lại độc lập từ tay Nhật",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Nhấn mạnh dân ta giành độc lập từ tay Nhật chứ không phải từ tay Pháp",
                                                                                   "alteredLabel":  "Thừa nhận Pháp vẫn còn quyền bảo hộ trên danh nghĩa tại Đông Dương",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khẳng định dứt khoát cơ sở thực tế của chính quyền cách mạng, chặn đứng âm mưu tái chiếm của thực dân Pháp.",
                                                                                   "alteredConsequence":  "Nếu mập mờ về chủ quyền, Việt Nam sẽ mất đi thế chủ động pháp lý trước phe Đồng minh."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_dan_toc_3",
                                                                                       "name":  "Nhân dân Việt Nam",
                                                                                       "roleTag":  "Chủ nhân đất nước",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng chật kín Quảng trường Ba Đình lắng nghe từng lời tuyên bố.",
                                                                                       "innerText":  "Lõi tâm lý: Tự hào, đồng lòng xóa bỏ mọi xiềng xích thực dân phong kiến.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Chính tay chúng ta đã đánh đổ phát xít Nhật và chế độ quân chủ, đất nước này là của nhân dân ta!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Pháp bỏ chạy, Nhật hàng Đồng minh",
                                                                                                     "detail":  "Sự sụp đổ thực tế của bộ máy cai trị cũ."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Thành lập nước Việt Nam Dân chủ Cộng hòa",
                                                                                                   "detail":  "Chính quyền mới hợp pháp của nhân dân."
                                                                                               },
                                                                                  "transformationInsight":  "Lập luận chặt chẽ biến thắng lợi Cách mạng Tháng Tám thành chân lý pháp lý không thể đảo ngược."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Lời thề giữ vững nền độc lập thiêng liêng",
                                                                "excerptAnchorText":  "Nước Việt Nam có quyền hưởng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Tuyên bố quyết đem tất cả tinh thần, lực lượng, tính mạng, của cải để giữ vững độc lập",
                                                                                   "alteredLabel":  "Chỉ bày tỏ mong muốn hòa bình chung chung mà không nêu quyết tâm bảo vệ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Lời thề đanh thép kết tinh ý chí sắt đá của toàn dân tộc, biến văn bản thành khúc tráng ca bất hủ.",
                                                                                   "alteredConsequence":  "Nếu thiếu lời thề quyết tâm, bản Tuyên ngôn sẽ thiếu đi sức mạnh răn đe và khí thế hào hùng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hcm_4",
                                                                                       "name":  "Hồ Chí Minh \u0026 Toàn dân tộc",
                                                                                       "roleTag":  "Ý chí độc lập bất khuất",
                                                                                       "surfaceText":  "Vỏ bọc: Lời tuyên bố vang dội, dứt khoát trước toàn thế giới.",
                                                                                       "innerText":  "Lõi tâm lý: Niềm tự hào dân tộc vỡ òa hòa cùng quyết tâm hy sinh tất cả vì tự do.",
                                                                                       "emotionMetric":  98,
                                                                                       "povMonologue":  "Thà hy sinh tất cả chứ nhất định không chịu mất nước, nhất định không chịu làm nô lệ!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chân lý bình đẳng của tạo hóa",
                                                                                                     "detail":  "Điểm tựa lý lẽ mở đầu bản văn."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sự thật nước Việt Nam tự do, độc lập",
                                                                                                   "detail":  "Lời khẳng định đanh thép khép lại bản văn."
                                                                                               },
                                                                                  "transformationInsight":  "Từ chân lý phổ quát đến hành động bảo vệ chủ quyền tạo nên kết cấu hoàn chỉnh mẫu mực."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Âm hưởng hào hùng ngày Quốc khánh đầu tiên",
                                                                "excerptAnchorText":  "giọng đọc ấm áp, vang vọng",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Giọng đọc ấm áp, giản dị mà hàm súc chạm tới trái tim hàng chục vạn đồng bào tại Ba Đình",
                                                                                   "alteredLabel":  "Bản văn viết bằng ngôn từ bác học cầu kỳ, xa lạ với quần chúng lao động",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Sự kết hợp giữa tính pháp lý đanh thép và phong cách giản dị gần gũi tạo nên sức lay động lịch sử vô song.",
                                                                                   "alteredConsequence":  "Nếu viết cầu kỳ xa cách, bản Tuyên ngôn khó lòng trở thành tiếng nói chung của toàn thể quốc dân đồng bào."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hcm_5",
                                                                                       "name":  "Chủ tịch Hồ Chí Minh",
                                                                                       "roleTag":  "Lãnh tụ gần gũi, kiệt xuất",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng trên lễ đài Ba Đình dưới nắng thu Hà Nội, giọng đọc vang vọng.",
                                                                                       "innerText":  "Lõi tâm lý: Hạnh phúc vỡ òa cùng dân tộc trong giờ phút khai sinh nước Việt Nam mới.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Tôi nói đồng bào nghe rõ không? Từ giây phút này, nước Việt Nam đã thực sự bước vào kỷ nguyên tự do!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Ách nô lệ gần một thế kỷ",
                                                                                                     "detail":  "Quá khứ đau thương được khép lại."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Kỷ nguyên độc lập, tự do",
                                                                                                   "detail":  "Trang sử mới mở ra cho toàn dân tộc."
                                                                                               },
                                                                                  "transformationInsight":  "Bản Tuyên ngôn là điểm giao thoa giữa trí tuệ chính luận sắc bén và trái tim yêu nước nồng nàn."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Sức mạnh của lập luận chặt chẽ và ngôn từ hàm súc",
                                                                "excerptAnchorText":  "khai sinh ra nước Việt Nam Dân chủ Cộng hòa",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Bản Tuyên ngôn kết hợp lập luận đanh thép với ngôn từ giản dị mà hàm súc, khai sinh nước Việt Nam mới",
                                                                                   "alteredLabel":  "Văn bản sử dụng lối viết dài dòng, thiếu cấu trúc logic rõ ràng",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khẳng định giá trị mẫu mực của văn chính luận Hồ Chí Minh: lý lẽ sắc bén, bằng chứng thép và tình cảm tha thiết.",
                                                                                   "alteredConsequence":  "Nếu thiếu sự chặt chẽ và hàm súc, bản Tuyên ngôn sẽ không có sức thuyết phục lịch sử bền vững."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hcm_6",
                                                                                       "name":  "Chủ tịch Hồ Chí Minh",
                                                                                       "roleTag":  "Bậc thầy văn chính luận",
                                                                                       "surfaceText":  "Vỏ bọc: Từng câu chữ ngắn gọn, đanh thép vang vọng giữa nắng thu Ba Đình.",
                                                                                       "innerText":  "Lõi tâm lý: Dồn trọn trí tuệ và tâm huyết cách mạng để bảo vệ chủ quyền non sông trước toàn thế giới.",
                                                                                       "emotionMetric":  97,
                                                                                       "povMonologue":  "Mỗi câu chữ trong bản Tuyên ngôn là kết tinh của xương máu đồng bào và khát vọng tự do ngàn đời!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cơ sở pháp lý quốc tế",
                                                                                                     "detail":  "Điểm tựa lý lẽ vững chắc"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lời tuyên bố khai sinh nước mới",
                                                                                                   "detail":  "Khẳng định chủ quyền bất khả xâm phạm"
                                                                                               },
                                                                                  "transformationInsight":  "Tư duy chính luận sắc sảo biến ý chí dân tộc thành văn kiện lịch sử bất hủ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Ý chí quật cường bảo vệ nền tự do mới giành được",
                                                                "excerptAnchorText":  "ý chí quật cường và quyết tâm bảo vệ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Khẳng định ý chí quật cường và quyết tâm bảo vệ nền tự do mới giành được của cả dân tộc",
                                                                                   "alteredLabel":  "Chỉ kêu gọi sự thương xót của cộng đồng quốc tế mà không chuẩn bị tinh thần tự vệ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Tư thế làm chủ vận mệnh khẳng định dân tộc Việt Nam đủ sức mạnh tự bảo vệ nền độc lập bằng chính xương máu mình.",
                                                                                   "alteredConsequence":  "Nếu trông chờ vào lòng tốt của ngoại bang, bản Tuyên ngôn sẽ thiếu đi khí phách tự chủ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_hcm_7",
                                                                                       "name":  "Dân tộc Việt Nam",
                                                                                       "roleTag":  "Chủ nhân vận mệnh",
                                                                                       "surfaceText":  "Vỏ bọc: Hàng chục vạn đồng bào đứng trang nghiêm dưới nắng thu Ba Đình.",
                                                                                       "innerText":  "Lõi tâm lý: Sẵn sàng bước vào mọi cuộc chiến đấu mới để giữ vững giang sơn độc lập.",
                                                                                       "emotionMetric":  98,
                                                                                       "povMonologue":  "Nền tự do này đổi bằng máu của bao thế hệ — toàn dân tộc quyết giữ vững đến cùng!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chứng cứ tội ác thực dân",
                                                                                                     "detail":  "Bản cáo trạng quá khứ"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Ý chí quật cường bảo vệ tự do",
                                                                                                   "detail":  "Lời thề hướng tới tương lai"
                                                                                               },
                                                                                  "transformationInsight":  "Tuyên ngôn Độc lập kết nối quá khứ đấu tranh với quyết tâm bảo vệ chủ quyền muôn đời."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-11",
                      "genreId":  "gen-5",
                      "title":  "Một thời đại trong thi ca",
                      "author":  "Hoài Thanh",
                      "period":  "Phê bình văn học hiện đại (1941)",
                      "summary":  "Tiểu luận phê bình xuất sắc tổng kết tinh thần cốt lõi của phong trào Thơ mới qua sự khám phá chữ \"Tôi\" đầy cảm thông và tinh tế.",
                      "content":  "\u003cp\u003eĐể nhận diện diện mạo tinh thần của phong trào Thơ mới, \u003cspan class=\"literary-anchor\" data-node-id=\"node-13\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eHoài Thanh đặt bài thơ xưa bên cạnh bài thơ nay để đối chiếu tinh thần\u003c/span\u003e, chỉ ra sự chuyển biến sâu sắc từ cái nhìn cộng đồng sang cảm thức cá nhân.\u003c/p\u003e\n\u003cp\u003eNhà phê bình khẳng định bước ngoặt lớn lao của thi ca hiện đại: \u003cspan class=\"literary-anchor\" data-node-id=\"node-13a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Ngày trước là thời chữ Ta, bây giờ là thời chữ Tôi\u0026rdquo;\u003c/span\u003e với ý thức cá nhân trỗi dậy vừa kiêu hãnh vừa bơ vơ giữa cuộc đời.\u003c/p\u003e\n\u003cp\u003eMang theo nỗi buồn thế hệ ấy, \u003cspan class=\"literary-anchor\" data-node-id=\"node-13b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003ecác thi sĩ Thơ mới tìm cách thoát ly vào tình yêu, thiên nhiên, mộng ảo\u003c/span\u003e nhằm tìm một điểm tựa tinh thần.\u003c/p\u003e\n\u003cp\u003eSau cùng, Hoài Thanh trân trọng tôn vinh \u003cspan class=\"literary-anchor\" data-node-id=\"node-13c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003emột thời đại rực rỡ gửi trọn tình yêu quê hương vào tình yêu tiếng Việt\u003c/span\u003e, khẳng định mạch ngầm yêu nước kín đáo trong tiếng mẹ đẻ.\u003c/p\u003e\n\u003cp\u003eNhìn lại chặng đường mười năm đầy biến động của phong trào Thơ mới, Hoài Thanh không chỉ đóng vai trò một nhà phê bình sắc sảo mà còn là người tri âm sâu sắc với từng nỗi niềm thi sĩ. Ông tin rằng dẫu cái Tôi cá nhân có lúc lạc lối trong sầu muộn, thì tình yêu tha thiết dành cho tiếng Việt và hồn quê đất nước vẫn là sợi dây neo giữ bền chặt nhất đưa thi ca trở về với cội nguồn dân tộc.\u003c/p\u003e\n\u003cp\u003eTrong lời bình luận tinh tế của Hoài Thanh, sự xuất hiện của chữ \u0027Tôi\u0027 trên thi đàn Việt Nam thập niên 1930 ban đầu từng gây ra biết bao ngỡ ngàng và phản ứng trái chiều từ lớp nho sĩ bảo thủ. Thế nhưng chính cái \u0027Tôi\u0027 bỡ ngỡ, đầy khát vọng sống và yêu thương ấy đã thổi một luồng sinh khí mới mẻ vào ngôn ngữ thơ ca, phá vỡ những khuôn sáo ước lệ hàng trăm năm để mở đường cho cảm xúc cá nhân chân thành được cất tiếng.\u003c/p\u003e\n\u003cp\u003eDù nhiều thi sĩ Thơ mới từng chìm trong nỗi buồn man mác hay tìm đường thoát ly vào cõi mộng, Hoài Thanh vẫn nhận ra sợi chỉ đỏ xuyên suốt giữ cho phong trào không bao giờ đánh mất bản sắc: đó là tình yêu tha thiết đối với quê hương, đất nước được gửi gắm kín đáo qua từng thanh âm trong trẻo, giàu nhạc tính của tiếng Việt.\u003c/p\u003e",
                      "theme":  "Khám phá bản chất nhân văn và giá trị nghệ thuật của cái Tôi cá nhân trong phong trào Thơ mới.",
                      "status":  "published",
                      "createdAt":  "2026-09-11T12:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Đối chiếu tinh thần thơ xưa và thơ nay",
                                                                "excerptAnchorText":  "đối chiếu tinh thần",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hoài Thanh đặt bài thơ xưa bên bài thơ nay để tìm ra tinh thần cốt lõi của Thơ mới",
                                                                                   "alteredLabel":  "Chỉ so sánh số lượng chữ và niêm luật bằng trắc bên ngoài của hai thể thơ",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Phương pháp phê bình tinh tế giúp người đọc nhận ra Thơ mới là cuộc cách mạng sâu sắc về tâm hồn chứ không chỉ là hình thức.",
                                                                                   "alteredConsequence":  "Nếu chỉ xét niêm luật bề mặt, ta sẽ bỏ lỡ bản chất nhân văn và sự giải phóng cảm xúc của thời đại."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_ht_1",
                                                                                       "name":  "Hoài Thanh",
                                                                                       "roleTag":  "Nhà phê bình tinh tế, thấu cảm",
                                                                                       "surfaceText":  "Vỏ bọc: Đặt hai bài thơ cạnh nhau, phân tích điềm tĩnh và khách quan.",
                                                                                       "innerText":  "Lõi tâm lý: Rung động sâu xa trước vẻ đẹp mới mẻ của tâm hồn thi sĩ đương thời.",
                                                                                       "emotionMetric":  84,
                                                                                       "povMonologue":  "Không thể dùng thước đo cũ để phán xét thơ mới — phải lắng nghe xem tinh thần thời đại đang đập nhịp gì.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cái nhìn rạch ròi giữa xưa và nay",
                                                                                                     "detail":  "Đặt vấn đề khoa học và giàu sức thuyết phục."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Nhận diện tinh thần chung của thời đại",
                                                                                                   "detail":  "Tổng hợp thành quy luật vận động của thi ca."
                                                                                               },
                                                                                  "transformationInsight":  "Phê bình văn học chân chính bắt đầu từ sự đối chiếu khách quan và kết thúc bằng sự thấu cảm."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Bước ngoặt từ chữ Ta sang chữ Tôi",
                                                                "excerptAnchorText":  "bây giờ là thời chữ Tôi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Khẳng định bước ngoặt từ \u0027thời chữ Ta\u0027 cộng đồng sang \u0027thời chữ Tôi\u0027 cá nhân",
                                                                                   "alteredLabel":  "Cho rằng Thơ mới vẫn hoàn toàn phục tùng cái Ta ước lệ như thơ trung đại",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Định danh chính xác linh hồn của phong trào Thơ mới: sự thức tỉnh của ý thức cá nhân.",
                                                                                   "alteredConsequence":  "Nếu phủ nhận chữ Tôi, toàn bộ giá trị cách tân của Xuân Diệu, Huy Cận, Hàn Mặc Tử sẽ không thể lý giải."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_toi_2",
                                                                                       "name":  "Cái Tôi Thơ mới",
                                                                                       "roleTag":  "Ý thức cá nhân trỗi dậy",
                                                                                       "surfaceText":  "Vỏ bọc: Xuất hiện đường hoàng trên thi đàn với giọng điệu riêng biệt.",
                                                                                       "innerText":  "Lõi tâm lý: Vừa kiêu hãnh đòi quyền sống riêng tư, vừa thấy mình bơ vơ, lạc lõng giữa cuộc đời.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Tôi muốn được cất lên tiếng nói của riêng trái tim mình, dù có phải đối diện với nỗi cô đơn!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chữ Ta hòa tan trong cộng đồng",
                                                                                                     "detail":  "Cái nhìn quen thuộc của thơ ca cổ điển."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Chữ Tôi bơ vơ nhưng chân thực",
                                                                                                   "detail":  "Cảm thức cá nhân sâu sắc của thời đại mới."
                                                                                               },
                                                                                  "transformationInsight":  "Sự ra đời của chữ Tôi đánh dấu bước trưởng thành của ý thức cá nhân trong văn học Việt Nam."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Nỗi buồn thế hệ và hành trình thoát ly",
                                                                "excerptAnchorText":  "thoát ly vào tình yêu, thiên nhiên",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Các thi sĩ gửi nỗi buồn bơ vơ vào tình yêu, thiên nhiên, mộng ảo để tìm điểm tựa",
                                                                                   "alteredLabel":  "Các thi sĩ hoàn toàn thờ ơ, không hề có nỗi buồn hay trăn trở nào",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Hoài Thanh lý giải đầy bao dung nguyên nhân bi kịch của cái Tôi trong xã hội thuộc địa chật hẹp.",
                                                                                   "alteredConsequence":  "Nếu không thấy được nỗi buồn bơ vơ phía sau sự thoát ly, ta sẽ dễ dàng quy kết Thơ mới là ủy mị."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_thi_si_3",
                                                                                       "name":  "Các thi sĩ Thơ mới",
                                                                                       "roleTag":  "Những tâm hồn bơ vơ tìm điểm tựa",
                                                                                       "surfaceText":  "Vỏ bọc: Đắm mình trong trăng sao, mộng ảo và tiếng yêu đương.",
                                                                                       "innerText":  "Lõi tâm lý: Bế tắc trước thực tại mất nước, đành gửi gắm khát vọng tự do vào thế giới tinh thần.",
                                                                                       "emotionMetric":  86,
                                                                                       "povMonologue":  "Đời thực chật hẹp quá, chúng tôi đành trốn lên tiên cảnh hoặc lặn sâu vào tiếng Việt để giữ lấy chút hồn thơ.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cảm giác bơ vơ mất điểm tựa",
                                                                                                     "detail":  "Nỗi buồn chung của cả một thế hệ trí thức."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tìm về tình yêu và thiên nhiên",
                                                                                                   "detail":  "Nơi trú ẩn cho tâm hồn nhạy cảm."
                                                                                               },
                                                                                  "transformationInsight":  "Đằng sau những vần thơ thoát ly là nỗi đau ngấm ngầm của những con người khao khát tự do."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Tình yêu quê hương gửi vào tiếng Việt",
                                                                "excerptAnchorText":  "gửi trọn tình yêu quê hương",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Tôn vinh tình yêu tiếng Việt như mạch ngầm yêu nước kín đáo của các nhà thơ mới",
                                                                                   "alteredLabel":  "Kết luận Thơ mới chỉ là trào lưu vay mượn hoàn toàn từ văn học Pháp",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Khẳng định giá trị dân tộc bền vững của Thơ mới: yêu tiếng mẹ đẻ chính là yêu giang sơn đất nước.",
                                                                                   "alteredConsequence":  "Nếu coi là vay mượn thuần túy, tiểu luận sẽ đánh mất phát hiện nhân văn sâu sắc nhất về hồn cốt Việt."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_ht_4",
                                                                                       "name":  "Hoài Thanh",
                                                                                       "roleTag":  "Người giữ hồn tiếng Việt",
                                                                                       "surfaceText":  "Vỏ bọc: Viết những lời kết trang trọng, giàu chất trữ tình.",
                                                                                       "innerText":  "Lõi tâm lý: Xúc động và tự hào khi thấy tiếng Việt được trau chuốt rực rỡ qua bàn tay các thi sĩ.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Chưa bao giờ tiếng Việt của chúng ta lại giàu có, uyển chuyển và tha thiết đến thế!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cái Tôi cá nhân tưởng như ích kỷ",
                                                                                                     "detail":  "Khởi đầu với nỗi băn khoăn riêng tư."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Hòa chung vào tình yêu tiếng Việt",
                                                                                                   "detail":  "Gặp gỡ lòng yêu nước kín đáo của dân tộc."
                                                                                               },
                                                                                  "transformationInsight":  "Cái Tôi Thơ mới cuối cùng vẫn tìm thấy bến đỗ thiêng liêng trong văn hóa và ngôn ngữ dân tộc."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Cái \u0027Tôi\u0027 bỡ ngỡ và luồng sinh khí mới của thi ca",
                                                                "excerptAnchorText":  "thổi một luồng sinh khí mới mẻ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Cái \u0027Tôi\u0027 phá vỡ khuôn sáo ước lệ hàng trăm năm để tiếng lòng chân thành được cất lên",
                                                                                   "alteredLabel":  "Chấp nhận giữ nguyên khuôn sáo ước lệ cổ điển và cấm đoán cảm xúc cá nhân",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Hoài Thanh khẳng định vai trò giải phóng ngôn ngữ và tâm hồn to lớn của Thơ mới đối với tiến trình hiện đại hóa văn học.",
                                                                                   "alteredConsequence":  "Nếu giữ khuôn sáo cũ, thi ca Việt Nam sẽ không thể có bước phát triển rực rỡ trong thập niên 1930."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_ht_5",
                                                                                       "name":  "Hoài Thanh",
                                                                                       "roleTag":  "Người bảo vệ giá trị cách tân",
                                                                                       "surfaceText":  "Vỏ bọc: Tổng kết chặng đường mười năm đầy biến động của Thơ mới.",
                                                                                       "innerText":  "Lõi tâm lý: Tin tưởng mãnh liệt vào sức sống bất diệt của tiếng Việt qua bàn tay sáng tạo của các thi sĩ.",
                                                                                       "emotionMetric":  91,
                                                                                       "povMonologue":  "Dẫu có những lúc sầu muộn lạc lối, chính tình yêu tiếng Việt đã đưa các nhà thơ trở về với hồn quê đất nước.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Ngỡ ngàng trước cái Tôi mới lạ",
                                                                                                     "detail":  "Phản ứng trái chiều buổi đầu."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sợi chỉ đỏ yêu tiếng Việt, hồn quê",
                                                                                                   "detail":  "Sự thừa nhận xứng đáng về giá trị dân tộc."
                                                                                               },
                                                                                  "transformationInsight":  "Cách tân nghệ thuật chân chính luôn bắt nguồn từ sự thành thực của tâm hồn và tình yêu tiếng mẹ đẻ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Sợi chỉ đỏ yêu nước qua từng thanh âm tiếng Việt",
                                                                "excerptAnchorText":  "từng thanh âm trong trẻo, giàu nhạc tính",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hoài Thanh phát hiện tình yêu quê hương gửi gắm kín đáo qua từng thanh âm trong trẻo của tiếng Việt",
                                                                                   "alteredLabel":  "Các thi sĩ Thơ mới quay lưng hoàn toàn với tiếng nói và văn hóa dân tộc",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Đánh giá công bằng, nhân văn của nhà phê bình giúp khẳng định vị trí xứng đáng của Thơ mới trong lịch sử văn học dân tộc.",
                                                                                   "alteredConsequence":  "Nếu không nhận ra mạch ngầm yêu tiếng Việt, phong trào Thơ mới sẽ bị hiểu lầm là xa rời gốc rễ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_ht_6",
                                                                                       "name":  "Hoài Thanh (Tổng kết)",
                                                                                       "roleTag":  "Nhà phê bình nhân văn",
                                                                                       "surfaceText":  "Vỏ bọc: Lời văn phê bình uyển chuyển, giàu cảm xúc và nhạc tính.",
                                                                                       "innerText":  "Lõi tâm lý: Niềm tin sắt son vào sức sống trường tồn của ngôn ngữ và tâm hồn Việt Nam.",
                                                                                       "emotionMetric":  93,
                                                                                       "povMonologue":  "Yêu tiếng Việt tha thiết chính là cách người thi sĩ Thơ mới giữ trọn tình yêu với Tổ quốc mình.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Nỗi buồn cá nhân bơ vơ",
                                                                                                     "detail":  "Cảm thức cô đơn ban đầu"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sợi chỉ đỏ yêu tiếng Việt",
                                                                                                   "detail":  "Điểm tựa gắn kết cội nguồn dân tộc"
                                                                                               },
                                                                                  "transformationInsight":  "Tiếng mẹ đẻ là nhịp cầu đưa cái Tôi cá nhân trở về với cái Ta dân tộc."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Phá vỡ khuôn sáo ước lệ hàng trăm năm",
                                                                "excerptAnchorText":  "phá vỡ những khuôn sáo ước lệ hàng trăm năm",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Cái \u0027Tôi\u0027 mới mẻ đã phá vỡ khuôn sáo ước lệ hàng trăm năm để mở đường cho cảm xúc chân thành",
                                                                                   "alteredLabel":  "Thi ca tiếp tục bó buộc trong niêm luật cổ điển và không cho phép cái Tôi cất tiếng",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Nhận định sắc sảo của Hoài Thanh chỉ ra bước chuyển mình lịch sử từ văn học trung đại sang văn học hiện đại.",
                                                                                   "alteredConsequence":  "Nếu không phá vỡ khuôn sáo ước lệ, thơ ca Việt Nam thập niên 1930 không thể đạt tới độ tinh tế tâm lý."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_ht_7",
                                                                                       "name":  "Hoài Thanh (Nhận định lịch sử)",
                                                                                       "roleTag":  "Người tổng kết thời đại",
                                                                                       "surfaceText":  "Vỏ bọc: Phân tích điềm tĩnh bước chuyển biến của ngôn ngữ thơ ca.",
                                                                                       "innerText":  "Lõi tâm lý: Trân trọng sự dũng cảm của thế hệ thi sĩ trẻ dám sống thật với cảm xúc cá nhân.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Phá vỡ khuôn sáo cũ không phải là quay lưng với truyền thống, mà là mở cửa cho trái tim chân thành cất tiếng.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Nho sĩ bảo thủ ngỡ ngàng",
                                                                                                     "detail":  "Rào cản của tư duy cũ"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Cảm xúc cá nhân chân thành cất tiếng",
                                                                                                   "detail":  "Thắng lợi của cuộc cách mạng thi ca"
                                                                                               },
                                                                                  "transformationInsight":  "Phong trào Thơ mới giải phóng cái Tôi và làm giàu đẹp thêm cho tiếng Việt."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-12",
                      "genreId":  "gen-6",
                      "title":  "Trao duyên (Trích Truyện Kiều)",
                      "author":  "Nguyễn Du",
                      "period":  "Văn học trung đại Việt Nam (Đầu thế kỷ XIX)",
                      "summary":  "Đoạn trích khắc họa bi kịch tình yêu tan vỡ và nỗi đau xé lòng của Thúy Kiều khi phải trao lại mối tình đầu với Kim Trọng cho em gái Thúy Vân.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-14\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCậy em em có chịu lời\u003cbr\u003e\nNgồi lên cho chị lạy rồi sẽ thưa\u003c/span\u003e\u003cbr\u003e\nGiữa đường đứt gánh tương tư\u003cbr\u003e\nKeo loan chắp mối tơ thừa mặc em\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-14a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eChiếc vành với bức tờ mây\u003cbr\u003e\nDuyên này thì giữ vật này của chung\u003c/span\u003e\u003cbr\u003e\nDù em nên vợ nên chồng\u003cbr\u003e\nXót người mệnh bạc ắt lòng chẳng quên\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-14b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eMai sau dù có bao giờ\u003cbr\u003e\nĐốt lò hương ấy so tơ phím này\u003c/span\u003e\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-14c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTrông ra ngọn cỏ lá cây\u003cbr\u003e\nThấy hiu hiu gió thì hay chị về\u003c/span\u003e\u003c/p\u003e\n\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eBây giờ trâm gãy bình tan\u003cbr\u003eKể làm sao xiết muôn vàn ái ân\u003cbr\u003eTrăm nghìn gửi lạy tình quân\u003cbr\u003eTơ duyên ngắn ngủi có ngần ấy thôi\u003cbr\u003ePhận sao phận bạc như vôi\u003cbr\u003eĐã đành nước chảy hoa trôi lỡ làng\u003cbr\u003eÔi Kim lang! Hỡi Kim lang!\u003cbr\u003eThôi thôi thiếp đã phụ chàng từ đây!\u003c/p\u003e\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eNỗi mình thêm tức nỗi nhà\u003cbr\u003eThềm hoa một bước, lệ hoa mấy hàng\u003cbr\u003eNgại ngùng dợn gió e sương\u003cbr\u003eNgừng hoa bóng thẹn, trông gương mặt dày\u003cbr\u003eMối càng vấn vít, tơ càng vương\u003cbr\u003eLiệu bề tâm sự nói năng sao vừa.\u003c/p\u003e\u003cp\u003eRằng: \u0027Trong buổi mới bơ vơ\u003cbr\u003eQuân tử có nghĩ bây giờ đến chăng?\u003cbr\u003eTưởng thề thốt nặng nghìn cân\u003cbr\u003eBỗng dưng đứt gánh giữa chừng mà đau!\u003cbr\u003eVầng trăng ai xẻ làm đôi\u003cbr\u003eNửa in gối chiếc, nửa soi dặm trường.\u0027\u003c/p\u003e\u003c/blockquote\u003e",
                      "theme":  "Bi kịch thân phận người phụ nữ tài sắc và tấm lòng vị tha, thủy chung sâu nặng.",
                      "status":  "published",
                      "createdAt":  "2026-09-12T13:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Lời cậy nhờ đứt ruột của Thúy Kiều",
                                                                "excerptAnchorText":  "Cậy em em có chịu lời",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Kiều dùng từ \u0027cậy\u0027 và \u0027lạy\u0027 đặt mình vào thế cầu khẩn trước em gái để trao duyên",
                                                                                   "alteredLabel":  "Kiều nói thẳng \u0027Chị giao lại mối duyên này cho em\u0027 bằng giọng điệu ra lệnh",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Chữ \u0027cậy\u0027 và hành động \u0027lạy\u0027 cho thấy sự giằng xé nội tâm dữ dội: đây là việc hệ trọng thiêng liêng khiến Kiều phải hạ mình khẩn cầu.",
                                                                                   "alteredConsequence":  "Nếu dùng giọng ra lệnh, vẻ đẹp tế nhị, xót xa và nỗi đau phải hy sinh tình yêu của Thúy Kiều sẽ mờ nhạt."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_1",
                                                                                       "name":  "Thúy Kiều",
                                                                                       "roleTag":  "Người chị đau đớn trao duyên",
                                                                                       "surfaceText":  "Vỏ bọc: Chắp tay lạy em gái, nén nghẹn mở lời nhờ vả.",
                                                                                       "innerText":  "Lõi tâm lý: Tim như thắt lại khi tự tay cắt đứt mối tình đầu đẹp nhất đời mình để báo hiếu.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Vân ơi, chị không còn đường nào khác... chỉ có em mới giúp chị trả trọn nghĩa tình với chàng Kim!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Lời khẩn cầu \u0027cậy em... lạy rồi sẽ thưa\u0027",
                                                                                                     "detail":  "Mở đầu cuộc trao duyên đầy nước mắt."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lời vĩnh biệt \u0027thấy hiu hiu gió thì hay chị về\u0027",
                                                                                                   "detail":  "Tự coi mình như người đã chết khi mất tình yêu."
                                                                                               },
                                                                                  "transformationInsight":  "Tâm trạng Kiều chuyển từ nỗ lực lý trí sang sự sụp đổ hoàn toàn của trái tim."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Giằng xé khi trao kỷ vật tình yêu",
                                                                "excerptAnchorText":  "Duyên này thì giữ vật này của chung",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Kiều trao chiếc vành và tờ mây nhưng vẫn khăng khăng gọi là \u0027của chung\u0027",
                                                                                   "alteredLabel":  "Kiều dứt khoát đốt bỏ mọi kỷ vật để quên hẳn Kim Trọng",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Hai chữ \u0027của chung\u0027 lột tả bi kịch tâm lý chân thực: lý trí muốn trao đi nhưng trái tim thủy chung vẫn không thể buông bỏ.",
                                                                                   "alteredConsequence":  "Nếu đốt bỏ kỷ vật dứt khoát, Kiều sẽ không còn mâu thuẫn nội tâm giằng xé làm lay động bao thế hệ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_2",
                                                                                       "name":  "Thúy Kiều",
                                                                                       "roleTag":  "Trái tim không thể quên",
                                                                                       "surfaceText":  "Vỏ bọc: Đưa tận tay em gái chiếc vành và bức tờ mây thề nguyền.",
                                                                                       "innerText":  "Lõi tâm lý: Đau đớn nhận ra tình yêu với Kim Trọng mãi mãi là phần máu thịt không thể chia cắt.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Duyên thì đành trao cho em, nhưng kỷ vật này vẫn là của chung giữa chị, em và chàng Kim...",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Keo loan chắp mối tơ thừa",
                                                                                                     "detail":  "Lý trí cố gắng thuyết phục bản thân buông tay."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Vật này của chung",
                                                                                                   "detail":  "Tình cảm níu giữ lại kỷ niệm không thể xóa nhòa."
                                                                                               },
                                                                                  "transformationInsight":  "Cuộc đấu tranh giữa nghĩa vụ hiếu thảo và tình yêu chung thủy tạo nên sức hấp dẫn tâm lý tuyệt vời."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Lời hẹn ước mai sau bên lò hương",
                                                                "excerptAnchorText":  "Mai sau dù có bao giờ",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Kiều dặn em mai sau đốt lò hương, gảy phím đàn hãy nhớ tới người chị mệnh bạc",
                                                                                   "alteredLabel":  "Kiều bảo em hãy quên hẳn tên chị đi để sống thanh thản",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Khát vọng được nhớ tới dù chỉ qua làn khói hương và tiếng đàn thể hiện nỗi sợ bị lãng quên của con người trước bi kịch.",
                                                                                   "alteredConsequence":  "Nếu bảo em quên hẳn, đoạn thơ sẽ mất đi dư âm ám ảnh và lòng khát khao được sống mãi trong ký ức người thân."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_3a",
                                                                                       "name":  "Thúy Kiều",
                                                                                       "roleTag":  "Nỗi niềm khắc khoải nhớ thương",
                                                                                       "surfaceText":  "Vỏ bọc: Dặn dò tỉ mỉ về lò hương và phím đàn trong tương lai.",
                                                                                       "innerText":  "Lõi tâm lý: Chới với trước viễn cảnh bị thời gian và hạnh phúc mới xóa nhòa dấu vết.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Mai sau dù có bao giờ đốt nén hương, so phím đàn ấy... xin đừng quên người chị xấu số này!",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Chiếc vành với bức tờ mây",
                                                                                                     "detail":  "Kỷ vật hữu hình của mối tình đầu."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lò hương ấy, tơ phím này",
                                                                                                   "detail":  "Không gian tâm linh kết nối quá khứ và tương lai."
                                                                                               },
                                                                                  "transformationInsight":  "Kỷ vật vật chất chuyển hóa thành âm thanh và hương khói vương vấn mãi không tan."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Lời dặn dò từ cõi chết",
                                                                "excerptAnchorText":  "Thấy hiu hiu gió thì hay chị về",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Kiều hình dung linh hồn mình nương theo ngọn gió hiu hiu trở về thăm hai người",
                                                                                   "alteredLabel":  "Kiều hẹn ngày trở về sum họp vui vẻ cùng gia đình sau vài năm",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Kiều tự coi mình như người đã chết về tinh thần, đẩy nỗi đau trao duyên lên đến đỉnh điểm bi thương.",
                                                                                   "alteredConsequence":  "Nếu còn hẹn ngày sum họp tươi sáng, đoạn trích sẽ mất đi âm hưởng bi kịch xé lòng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_3",
                                                                                       "name":  "Thúy Kiều",
                                                                                       "roleTag":  "Người mệnh bạc cô đơn",
                                                                                       "surfaceText":  "Vỏ bọc: Dặn dò em gái thắp hương, gảy đàn tưởng nhớ mình.",
                                                                                       "innerText":  "Lõi tâm lý: Tuyệt vọng hoàn toàn về tương lai, chỉ mong giữ được chút linh hồn hướng về người yêu.",
                                                                                       "emotionMetric":  98,
                                                                                       "povMonologue":  "Mai sau em có hạnh phúc bên chàng, xin đừng quên một linh hồn oan khuất vẫn dõi theo hai người...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Đối thoại trực tiếp với Thúy Vân",
                                                                                                     "detail":  "Bắt đầu bằng lời nhờ vả rõ ràng."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Độc thoại hướng về cõi âm",
                                                                                                   "detail":  "Chìm vào nỗi đau riêng tư quên cả người đối diện."
                                                                                               },
                                                                                  "transformationInsight":  "Đoạn trích khép lại bằng sự tan vỡ hoàn toàn của hiện tại, chỉ còn lại tiếng vọng của tình yêu bất tử."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Tiếng khóc vỡ òa gọi tên Kim Trọng",
                                                                "excerptAnchorText":  "Ôi Kim lang! Hỡi Kim lang!",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Kiều chuyển sang độc thoại hướng về Kim Trọng, thốt lên tiếng gọi xé lòng \u0027Ôi Kim lang!\u0027",
                                                                                   "alteredLabel":  "Kiều giữ thái độ điềm tĩnh lý trí đến câu thơ cuối cùng mà không bật khóc",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Nhịp thơ ngắt đôi đột ngột như tiếng nấc nghẹn ngào đẩy bi kịch tình yêu tan vỡ lên tột đỉnh xót xa.",
                                                                                   "alteredConsequence":  "Nếu giữ vẻ điềm tĩnh lạnh lùng, nhân vật Thúy Kiều sẽ mất đi tính nhân bản chân thực của trái tim đang rỉ máu."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_5",
                                                                                       "name":  "Thúy Kiều",
                                                                                       "roleTag":  "Trái tim vỡ òa tuyệt vọng",
                                                                                       "surfaceText":  "Vỏ bọc: Chắp tay lạy tạ tình quân từ phương xa trong nước mắt.",
                                                                                       "innerText":  "Lõi tâm lý: Quên hết xung quanh, chỉ còn nỗi đau đớn tột cùng vì cảm thấy mình đã phụ bạc người yêu.",
                                                                                       "emotionMetric":  99,
                                                                                       "povMonologue":  "Chàng Kim ơi, từ giây phút này vầng trăng thề đã xẻ làm đôi, thiếp đành mang tiếng phụ chàng suốt kiếp!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cố gắng kìm nén để trao duyên cho em",
                                                                                                     "detail":  "Mở đầu bằng sự bình tĩnh gượng gạo."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tiếng gọi thất thanh \u0027Thôi thôi thiếp đã phụ chàng\u0027",
                                                                                                   "detail":  "Khép lại trong cơn bão cảm xúc vỡ òa."
                                                                                               },
                                                                                  "transformationInsight":  "Diễn biến tâm lý từ gượng gạo lý trí đến bùng nổ đau thương tạo nên kiệt tác tâm lý của Nguyễn Du."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Nỗi thẹn và dự cảm thân phận hoa trôi bèo dạt",
                                                                "excerptAnchorText":  "bóng thẹn, trông gương mặt dày",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Kiều thốt lên nỗi tủi hổ \u0027bóng thẹn, trông gương mặt dày\u0027 khi tự thấy mình lỡ làng, bơ vơ",
                                                                                   "alteredLabel":  "Kiều thản nhiên bước tiếp mà không hề có mặc cảm tội lỗi hay đau xót cho duyên phận",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Nỗi đau tự vấn chứng tỏ tâm hồn trong sáng và lòng tự trọng cao quý của người con gái tài sắc.",
                                                                                   "alteredConsequence":  "Nếu không có nỗi thẹn đau đớn này, bi kịch nội tâm của Thúy Kiều sẽ mất đi chiều sâu đạo đức."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_6",
                                                                                       "name":  "Thúy Kiều (Tự vấn)",
                                                                                       "roleTag":  "Tâm hồn tự trọng, đa cảm",
                                                                                       "surfaceText":  "Vỏ bọc: Nhìn bóng mình trong gương với nỗi thẹn thùng, xót xa.",
                                                                                       "innerText":  "Lõi tâm lý: Tự trách bản thân vì đã không giữ trọn lời thề nặng nghìn cân với Kim Trọng.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Mặt dày thẹn với bóng gương, mối tình nặng nghìn cân nay đứt gánh giữa chừng biết nói năng sao vừa!",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Thề thốt nặng nghìn cân",
                                                                                                     "detail":  "Lời hẹn ước thiêng liêng"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Đứt gánh giữa chừng mà đau",
                                                                                                   "detail":  "Hiện thực tan vỡ xé lòng"
                                                                                               },
                                                                                  "transformationInsight":  "Sự đối lập giữa quá khứ thề nguyền và hiện tại lỡ làng nhân đôi nỗi đau thân phận."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Vầng trăng xẻ đôi và nỗi cô đơn dặm trường",
                                                                "excerptAnchorText":  "Vầng trăng ai xẻ làm đôi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hình ảnh ẩn dụ \u0027Vầng trăng ai xẻ làm đôi / Nửa in gối chiếc, nửa soi dặm trường\u0027 khép lại nỗi chia lìa",
                                                                                   "alteredLabel":  "Vầng trăng vẫn tròn trịa sáng trong soi chung cho hai người sum họp",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Vầng trăng thề xưa nay bị xẻ đôi trở thành biểu tượng kinh điển cho sự chia cắt không thể hàn gắn của tình yêu.",
                                                                                   "alteredConsequence":  "Nếu vầng trăng vẫn tròn đầy, âm hưởng bi thương sâu lắng của đoạn trích sẽ không còn trọn vẹn."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_7",
                                                                                       "name":  "Thúy Kiều (Chia lìa)",
                                                                                       "roleTag":  "Biểu tượng tình yêu tan vỡ",
                                                                                       "surfaceText":  "Vỏ bọc: Ngước nhìn vầng trăng khuyết trên bầu trời đêm cô quạnh.",
                                                                                       "innerText":  "Lõi tâm lý: Cảm nhận rõ rệt khoảng cách vô biên giữa gối chiếc cô đơn và dặm trường xa thẳm.",
                                                                                       "emotionMetric":  98,
                                                                                       "povMonologue":  "Vầng trăng năm xưa từng chứng giám lời thề, nay đã xẻ làm đôi chia cắt đôi ta muôn trùng...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Vầng trăng vằng vặc chứng thề",
                                                                                                     "detail":  "Hạnh phúc trọn vẹn thuở ban đầu"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Vầng trăng xẻ làm đôi",
                                                                                                   "detail":  "Sự chia lìa vĩnh viễn của hai tâm hồn"
                                                                                               },
                                                                                  "transformationInsight":  "Thiên nhiên đồng cảm và khắc sâu nỗi cô đơn tuyệt đối của nhân vật trữ tình."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-13",
                      "genreId":  "gen-6",
                      "title":  "Chí khí anh hùng (Trích Truyện Kiều)",
                      "author":  "Nguyễn Du",
                      "period":  "Văn học trung đại Việt Nam (Đầu thế kỷ XIX)",
                      "summary":  "Bức chân dung lý tưởng hóa về người anh hùng Từ Hải với khát vọng tung hoành bốn bể và mối tình tri kỷ cùng Thúy Kiều.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-15\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eNửa năm hương lửa đương nồng\u003cbr\u003e\nTrượng phu thoắt đã động lòng bốn phương\u003c/span\u003e\u003cbr\u003e\nTrông vời trời bể mênh mang\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-15a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eThanh gươm yên ngựa lên đường thẳng rong\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-15b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eNàng rằng phận gái chữ tòng\u003cbr\u003e\nChàng đi thiếp cũng một lòng xin đi\u003c/span\u003e\u003cbr\u003e\nTừ rằng tâm phúc tương tri\u003cbr\u003e\nSao chưa thoát khỏi nữ nhi thường tình\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-15c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eBao giờ mười vạn tinh binh\u003cbr\u003e\nTiếng chiêng dậy đất bóng tinh rợp đường\u003c/span\u003e\u003cbr\u003e\nLàm cho rõ mặt phi thường\u003cbr\u003e\nBấy giờ ta sẽ rước nàng nghi gia\u003c/p\u003e\n\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eQuyết lời dứt áo ra đi\u003cbr\u003eGió mây bằng đã đến kì dặm khơi\u003cbr\u003eTừ Hải lên đường với khí thế ngang tàng của bậc đại trượng phu coi nhẹ công danh tầm thường, chỉ hướng tới sự nghiệp lớn lao xứng với chí khí tung hoành giữa trời đất mênh mông.\u003c/p\u003e\u003c/blockquote\u003e\n\u003cblockquote class=\"poem-excerpt\"\u003e\u003cp\u003eĐoạn trường ai có qua cầu mới hay\u003cbr\u003eTừ công vốn bậc anh tài\u003cbr\u003eRâu hùm hàm én mày ngài vai năm tấc rộng thân mười thước cao.\u003cbr\u003eĐường đường một đấng anh hào\u003cbr\u003eCôn quyền hơn sức lược thao gồm tài.\u003c/p\u003e\u003cp\u003eQuen biết nhau giữa chốn phong trần\u003cbr\u003eHai bên cùng biết người thân tri âm.\u003cbr\u003eNửa năm gắn bó sắt cầm\u003cbr\u003eChí lớn bỗng động bốn phương trời mây.\u003cbr\u003eChàng rằng: \u0027Tâm phúc xưa nay\u003cbr\u003eLàm trai há chịu bó tay một vùng!\u0027\u003c/p\u003e\u003c/blockquote\u003e",
                      "theme":  "Khát vọng tự do, công danh sự nghiệp phi thường của bậc trượng phu thời phong kiến.",
                      "status":  "published",
                      "createdAt":  "2026-09-13T14:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Chí lớn bốn phương của bậc trượng phu",
                                                                "excerptAnchorText":  "Trượng phu thoắt đã động lòng bốn phương",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Đang sống êm ấm, Từ Hải thoắt động lòng bốn phương, quyết chí ra đi",
                                                                                   "alteredLabel":  "Từ Hải say đắm hạnh phúc riêng tư, quên hẳn chí lớn vẫy vùng",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Chữ \u0027thoắt\u0027 thể hiện sự dứt khoát phi thường: tình yêu không trói buộc được đôi cánh đại bàng của bậc anh hùng.",
                                                                                   "alteredConsequence":  "Nếu lưu luyến không nỡ rời đi, Từ Hải sẽ chỉ là một chàng trai bình thường, mất đi khí phách anh hùng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tu_hai_1",
                                                                                       "name":  "Từ Hải",
                                                                                       "roleTag":  "Bậc trượng phu chí lớn",
                                                                                       "surfaceText":  "Vỏ bọc: Đứng nhìn trời bể mênh mang, ánh mắt hướng về chân trời rộng lớn.",
                                                                                       "innerText":  "Lõi tâm lý: Không cam chịu cuộc sống an nhàn chật hẹp, khao khát lập nên sự nghiệp kinh thiên động địa.",
                                                                                       "emotionMetric":  90,
                                                                                       "povMonologue":  "Làm trai giữa đất trời này, sao có thể bó gối mãi trong chốn hương lửa êm đềm!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Nửa năm hương lửa đương nồng",
                                                                                                     "detail":  "Hạnh phúc lứa đôi êm ấm nơi phòng khuê."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Động lòng bốn phương",
                                                                                                   "detail":  "Khát vọng tung hoành vượt lên tình riêng."
                                                                                               },
                                                                                  "transformationInsight":  "Từ Hải không phủ nhận tình yêu nhưng đặt lý tưởng anh hùng lên hàng đầu."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Tư thế lên đường hiên ngang",
                                                                "excerptAnchorText":  "Thanh gươm yên ngựa lên đường thẳng rong",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Chỉ với thanh gươm yên ngựa, Từ Hải lên đường thẳng rong đầy tự tin",
                                                                                   "alteredLabel":  "Từ Hải do dự chần chừ, lo lắng không biết tương lai sẽ ra sao",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Hình ảnh cô độc nhưng kiêu hùng khẳng định bản lĩnh tự lực cánh sinh của người anh hùng lý tưởng.",
                                                                                   "alteredConsequence":  "Nếu lo âu do dự, vẻ đẹp lãng mạn sử thi của nhân vật Từ Hải sẽ sụp đổ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tu_hai_2",
                                                                                       "name":  "Từ Hải",
                                                                                       "roleTag":  "Người anh hùng tự tin",
                                                                                       "surfaceText":  "Vỏ bọc: Một mình một ngựa với thanh gươm thẳng tiến về phía trước.",
                                                                                       "innerText":  "Lõi tâm lý: Tràn đầy khí phách, tin chắc vào tài năng và cơ đồ của bản thân.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Chỉ cần thanh gươm và con ngựa này, ta sẽ tự tay mở ra một trang sử mới!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Trời bể mênh mang",
                                                                                                     "detail":  "Không gian vũ trụ rộng lớn mời gọi."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Lên đường thẳng rong",
                                                                                                   "detail":  "Hành động dứt khoát không chút vướng bận."
                                                                                               },
                                                                                  "transformationInsight":  "Không gian kỳ vĩ tương xứng với tầm vóc phi thường của người anh hùng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Cuộc đối thoại giữa tri kỷ",
                                                                "excerptAnchorText":  "Chàng đi thiếp cũng một lòng xin đi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Từ Hải nhắc Kiều là \u0027tâm phúc tương tri\u0027, khuyên nàng vượt khỏi thói nữ nhi thường tình",
                                                                                   "alteredLabel":  "Từ Hải đồng ý cho Kiều đi theo hầu hạ bên cạnh mình",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Từ Hải trân trọng Kiều như người bạn tri kỷ ngang hàng, nâng tầm tình yêu của hai người lên sự đồng điệu lý tưởng.",
                                                                                   "alteredConsequence":  "Nếu chỉ cho đi theo làm bạn đồng hành thông thường, lời hứa hẹn sự nghiệp lớn ở cuối đoạn trích sẽ không còn."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_kieu_3b",
                                                                                       "name":  "Thúy Kiều",
                                                                                       "roleTag":  "Người vợ chung thủy",
                                                                                       "surfaceText":  "Vỏ bọc: Xin được theo chàng trên bước đường gió bụi.",
                                                                                       "innerText":  "Lõi tâm lý: Lo lắng cho sự an nguy của chồng và khao khát được ở bên sẻ chia.",
                                                                                       "emotionMetric":  85,
                                                                                       "povMonologue":  "Chàng đi đâu thiếp xin theo đó, trọn đạo vợ chồng không nề gian khổ.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_tu_hai_3",
                                                                                       "name":  "Từ Hải",
                                                                                       "roleTag":  "Người chồng tri kỷ",
                                                                                       "surfaceText":  "Vỏ bọc: Nhẹ nhàng trách yêu Kiều chưa thoát khỏi nữ nhi thường tình.",
                                                                                       "innerText":  "Lõi tâm lý: Tin tưởng Kiều đủ bản lĩnh thấu hiểu chí lớn của mình.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Nàng là tri kỷ của ta, hãy tin tưởng chờ ngày ta công thành danh toại trở về!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Phận gái chữ tòng",
                                                                                                     "detail":  "Quan niệm gắn bó truyền thống của Kiều."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tâm phúc tương tri",
                                                                                                   "detail":  "Sự thấu hiểu vượt lên lễ giáo thông thường."
                                                                                               },
                                                                                  "transformationInsight":  "Tình yêu giữa Từ Hải và Thúy Kiều được xây dựng trên nền tảng của sự tin cậy và tri âm."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Lời hẹn ước mười vạn tinh binh",
                                                                "excerptAnchorText":  "Bấy giờ ta sẽ rước nàng nghi gia",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hẹn ngày có mười vạn tinh binh, tiếng chiêng dậy đất mới rước Kiều nghi gia",
                                                                                   "alteredLabel":  "Hẹn một năm sau sẽ lặng lẽ quay về sống ẩn dật nơi thôn quê",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Lời hẹn hào sảng khẳng định niềm tin tất thắng và sự trân trọng tuyệt đối Từ Hải dành cho Thúy Kiều.",
                                                                                   "alteredConsequence":  "Nếu hẹn về sống ẩn dật, hình tượng người anh hùng \u0027mặt phi thường\u0027 sẽ bị thu nhỏ lại."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tu_hai_4",
                                                                                       "name":  "Từ Hải",
                                                                                       "roleTag":  "Người anh hùng tất thắng",
                                                                                       "surfaceText":  "Vỏ bọc: Hứa hẹn ngày trở về rước Kiều vô cùng long trọng.",
                                                                                       "innerText":  "Lõi tâm lý: Muốn bù đắp cho mọi tủi nhục quá khứ của Kiều bằng vinh quang rực rỡ nhất.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Ngày ta nắm trong tay mười vạn tinh binh, cả thiên hạ sẽ chứng kiến ta rước nàng về làm phu nhân!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Thanh gươm yên ngựa đơn độc",
                                                                                                     "detail":  "Xuất phát điểm tay trắng lên đường."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Mười vạn tinh binh rước nàng nghi gia",
                                                                                                   "detail":  "Đích đến vinh quang của bậc anh hùng."
                                                                                               },
                                                                                  "transformationInsight":  "Khát vọng và niềm tin sắt đá biến lời hứa thành biểu tượng của chí khí anh hùng."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Chân dung người anh hùng ngang tàng",
                                                                "excerptAnchorText":  "vai năm tấc rộng thân mười thước cao",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Miêu tả Từ Hải bằng bút pháp ước lệ kỳ vĩ \u0027râu hùm hàm én mày ngài\u0027, chí khí tung hoành",
                                                                                   "alteredLabel":  "Miêu tả Từ Hải như một nho sinh mảnh mai, yếu đuối chỉ quen đọc sách",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Vẻ đẹp ngoại hình phi thường tương xứng hoàn hảo với tầm vóc chí khí anh hùng vượt khuôn khổ phong kiến.",
                                                                                   "alteredConsequence":  "Nếu thiếu diện mạo lẫm liệt kỳ vĩ, hình tượng Từ Hải sẽ không còn sức thuyết phục của bậc đại trượng phu."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tu_hai_5",
                                                                                       "name":  "Từ Hải",
                                                                                       "roleTag":  "Bậc đại trượng phu phi thường",
                                                                                       "surfaceText":  "Vỏ bọc: Dáng vẻ uy nghi lẫm liệt, côn quyền lược thao gồm đủ tài năng.",
                                                                                       "innerText":  "Lõi tâm lý: Khát vọng tự do tuyệt đối, không chịu bó tay trong một vùng chật hẹp.",
                                                                                       "emotionMetric":  94,
                                                                                       "povMonologue":  "Làm trai giữa trời đất bao la, há lại chịu bó tay ở một chốn tầm thường sao!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Diện mạo \u0027vai năm tấc rộng thân mười thước cao\u0027",
                                                                                                     "detail":  "Tầm vóc vĩ đại của bậc anh hào."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Gió mây bằng đã đến kì dặm khơi",
                                                                                                   "detail":  "Đôi cánh chim bằng bay ra biển lớn."
                                                                                               },
                                                                                  "transformationInsight":  "Ngoại hình kỳ vĩ và lý tưởng tự do hợp nhất thành bức tượng đài anh hùng lý tưởng của Nguyễn Du."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Khí thế gió mây bằng bay ra biển lớn",
                                                                "excerptAnchorText":  "Gió mây bằng đã đến kì dặm khơi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Hình ảnh chim bằng cưỡi gió mây bay ra biển khơi khẳng định tầm vóc anh hùng vũ trụ của Từ Hải",
                                                                                   "alteredLabel":  "Từ Hải ví mình như cánh chim nhỏ quanh quẩn bên mái hiên nhà",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Điển tích chim bằng tung cánh ngoài biển lớn nâng tầm hành động ra đi thành khúc tráng ca tự do hào sảng.",
                                                                                   "alteredConsequence":  "Nếu thiếu hình ảnh ước lệ kỳ vĩ này, kết thúc đoạn trích sẽ giảm đi khí thế ngang tàng."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tu_hai_6",
                                                                                       "name":  "Từ Hải (Chim bằng)",
                                                                                       "roleTag":  "Khí phách anh hùng vũ trụ",
                                                                                       "surfaceText":  "Vỏ bọc: Dứt áo ra đi đầy uy phong giữa trời đất mênh mông.",
                                                                                       "innerText":  "Lõi tâm lý: Tràn đầy khát khao vẫy vùng, coi nhẹ công danh tầm thường để lập nên sự nghiệp lớn.",
                                                                                       "emotionMetric":  96,
                                                                                       "povMonologue":  "Gió mây đã tới kỳ, cánh chim bằng phải sải rộng ra biển khơi để thỏa chí tang bồng!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Nửa năm gắn bó sắt cầm",
                                                                                                     "detail":  "Chốn êm ấm phòng khuê"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Cánh chim bằng dặm khơi",
                                                                                                   "detail":  "Chân trời tự do rộng lớn"
                                                                                               },
                                                                                  "transformationInsight":  "Khát vọng tự do và công danh phi thường tạo nên vẻ đẹp lãng mạn bất tử của Từ Hải."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_7",
                                                                "title":  "Cảnh 7: Tuyên ngôn sống \u0027Làm trai há chịu bó tay một vùng!\u0027",
                                                                "excerptAnchorText":  "Làm trai há chịu bó tay một vùng!",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Từ Hải khẳng định bản lĩnh phi thường: \u0027Làm trai há chịu bó tay một vùng!\u0027",
                                                                                   "alteredLabel":  "Từ Hải chấp nhận sống an phận thủ thường tại một vùng nhỏ bé để giữ bình yên",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Câu hỏi tu từ mạnh mẽ vang lên như tuyên ngôn lý tưởng sống tung hoành của bậc đại trượng phu.",
                                                                                   "alteredConsequence":  "Nếu bằng lòng bó tay một vùng, Từ Hải sẽ không còn là hình tượng anh hùng lý tưởng của Nguyễn Du."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_tu_hai_7",
                                                                                       "name":  "Từ Hải (Tuyên ngôn chí khí)",
                                                                                       "roleTag":  "Bậc anh hùng tung hoành",
                                                                                       "surfaceText":  "Vỏ bọc: Cất lời dứt khoát trước lúc lên đường chinh phục bốn phương.",
                                                                                       "innerText":  "Lõi tâm lý: Không thể kìm hãm khát vọng tự do và công danh vĩ đại trong giới hạn chật hẹp.",
                                                                                       "emotionMetric":  97,
                                                                                       "povMonologue":  "Trời đất rộng lớn là nơi vẫy vùng — làm trai quyết không bó tay chịu khuất phục một vùng!",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Nửa năm gắn bó sắt cầm",
                                                                                                     "detail":  "Giới hạn êm ấm của tình riêng"
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Làm trai há chịu bó tay một vùng",
                                                                                                   "detail":  "Khát vọng tung hoành bốn phương"
                                                                                               },
                                                                                  "transformationInsight":  "Đoạn trích khép lại bằng âm hưởng hào hùng của chí khí anh hùng."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  },
                  {
                      "id":  "wk-14",
                      "genreId":  "gen-1",
                      "title":  "Chí Phèo",
                      "author":  "Nam Cao",
                      "period":  "Văn học hiện thực phê phán (1941)",
                      "summary":  "Kiệt tác tố cáo xã hội thực dân phong kiến đẩy người nông dân lương thiện vào con đường tha hóa, đồng thời khẳng định bản chất lương thiện và khát vọng hoàn lương của con người.",
                      "content":  "\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-16\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eHắn vừa đi vừa chửi\u003c/span\u003e. Bao giờ cũng thế, cứ rượu xong là hắn chửi. Bắt đầu hắn chửi trời. Có hề gì? Trời có của riêng nhà nào? Rồi hắn chửi đời. Thế cũng chẳng sao: đời là tất cả nhưng chẳng là ai. Tức mình, hắn chửi ngay tất cả làng Vũ Đại. Nhưng cả làng Vũ Đại ai cũng nhủ: \u0027Chắc nó trừ mình ra!\u0027. Không ai lên tiếng cả. Tức thật! Ồ! Thế này thì tức thật! Tức chết đi được mất! Đã thế, hắn phải chửi cha đứa nào không chửi nhau với hắn. Nhưng cũng không ai ra điều. Mẹ kiếp! Thế có phí rượu không? Thế thì có khổ hắn không? Không biết đứa chết mẹ nào lại đẻ ra thân hắn cho hắn khổ đến nông nỗi này?\u003c/p\u003e\n\u003cp\u003eHắn về lần này trông khác hẳn, mới đầu chẳng ai biết hắn là ai. Trông đặc như thằng săng đá! Cái đầu thì trọc lốc, cái răng cạo trắng hớn, cái mặt thì đen mà rất cơng cơng, hai mắt gườm gườm trông gớm chết! Hắn mặc quần nái đen với cái áo tây vàng, ngực phanh đầy những nét chạm trổ rồng phượng. Hắn đi thẳng vào nhà cụ Bá, rút dao ra, \u003cspan class=\"literary-anchor\" data-node-id=\"node-16a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003elấy mảnh chai cào vào mặt ăn vạ\u003c/span\u003e. Máu ở mặt chảy ròng ròng, hắn vừa la làng vừa chửi bới om sòm để bán rẻ nhân tính cho nhà Bá Kiến.\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-16b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eSau trận ốm và cuộc gặp gỡ với Thị Nở\u003c/span\u003e, Chí Phèo tỉnh dậy thấy lòng mơ hồ buồn. Bên ngoài, tiếng chim hót ngoài kia vui vẻ quá! Có tiếng cười nói của những người đi chợ, tiếng anh thuyền chài gõ mái chèo đuổi cá. Trời ơi! Hắn thèm lương thiện, hắn muốn làm hòa với mọi người biết bao! Rồi Thị Nở mang sang cho hắn \u003cspan class=\"literary-anchor\" data-node-id=\"node-16c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003emột bát cháo hành\u003c/span\u003e. Hắn ngạc nhiên, mắt ươn ướt. Đời hắn chưa bao giờ được săn sóc bởi một bàn tay đàn bà; bát cháo hành ăn rất ngon làm lòng hắn thành trẻ con.\u003c/p\u003e\n\u003cp\u003eNhưng niềm vui chưa được mấy ngày thì bà cô Thị Nở nhất quyết ngăn cản, mắng nhiếc Thị thậm tệ vì không ai lại đi lấy một thằng chỉ có một nghề là rạch mặt ăn vạ. Thị Nở trút hết lời bà cô vào mặt Chí Phèo rồi ngoay ngoảy bỏ về. Hắn ngẩn người nhìn theo, hiểu ra tất cả, rồi ôm mặt khóc rưng rức. Hắn càng uống rượu lại càng tỉnh ra, thoang thoảng đâu đây vẫn thấy hơi cháo hành. Cánh cửa trở về làm người lương thiện đã vĩnh viễn đóng sập trước mắt hắn.\u003c/p\u003e\n\u003cp\u003eHắn xách dao ra đi, không rẽ vào nhà Thị Nở mà đi thẳng đến nhà Bá Kiến. Đứng trước mặt kẻ đã đẩy đời mình vào kiếp quỷ dữ, hắn chỉ tay vào mặt Bá Kiến mà gào lên: \u0027Tao muốn làm người lương thiện!... Ai cho tao lương thiện? Làm thế nào cho mất được những vết mảnh chai trên mặt này? Tao không thể là người lương thiện nữa. Biết không!\u0027. Nói đoạn, hắn vung dao đâm chết Bá Kiến rồi tự kết liễu đời mình. Nghe tin Chí Phèo chết, cả làng Vũ Đại xôn xao bàn tán, riêng Thị Nở nhìn nhanh xuống bụng mình và thoáng thấy hiện ra hình ảnh \u003cspan class=\"literary-anchor\" data-node-id=\"node-16d\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003emột cái lò gạch cũ bỏ không\u003c/span\u003e, xa nhà cửa và vắng người qua lại.\u003c/p\u003e\n\u003cp\u003eĐám đông dân làng Vũ Đại đứng xúm quanh sân nhà Bá Kiến bàn tán xôn xao trước hai cái xác nằm vắt ngang ngưỡng cửa, nhưng tuyệt nhiên không một ai thực sự hiểu vì sao thằng Chí Phèo lại gào lên đòi làm người lương thiện trước khi chết. Cái vòng luẩn quẩn của đói nghèo, áp bức và sự vô cảm vẫn còn lơ lửng trên mái đình, lũy tre làng Vũ Đại như một câu hỏi nhức nhối không lời đáp.\u003c/p\u003e",
                      "theme":  "Bi kịch tha hóa và bi kịch bị cự tuyệt quyền làm người của người nông dân trước Cách mạng.",
                      "status":  "published",
                      "createdAt":  "2026-09-14T09:00:00Z",
                      "interactiveLab":  {
                                             "scenes":  [
                                                            {
                                                                "id":  "scene_1",
                                                                "title":  "Cảnh 1: Tiếng chửi đầu làng Vũ Đại",
                                                                "excerptAnchorText":  "Hắn vừa đi vừa chửi",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Chửi trời, chửi đời, chửi cả làng Vũ Đại nhưng không ai đáp",
                                                                                   "alteredLabel":  "Dân làng xúm lại cãi vã, chửi trả tay đôi với Chí",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "tense",
                                                                                   "originalConsequence":  "Sự im lặng tuyệt đối của cả làng cho thấy Chí bị loại hoàn toàn khỏi cộng đồng loài người — chửi mà không ai thèm chấp là nỗi cô độc tận cùng.",
                                                                                   "alteredConsequence":  "Nếu có người cãi lại, Chí vẫn còn được coi là một con người trong xã hội; chi tiết cả làng \u0027không ai ra điều\u0027 mới lột tả hết bi kịch bị cự tuyệt quyền làm người."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_chi_1",
                                                                                       "name":  "Chí Phèo",
                                                                                       "roleTag":  "Kẻ bị cự tuyệt làm người",
                                                                                       "surfaceText":  "Vỏ bọc: Say khướt, chửi bới hung hãn khắp đường làng từ trời đất đến cả làng Vũ Đại.",
                                                                                       "innerText":  "Lõi tâm lý: Tuyệt vọng vì không còn ai coi mình là người; tiếng chửi thực chất là tiếng kêu cứu bất lực muốn được giao tiếp với đồng loại.",
                                                                                       "emotionMetric":  88,
                                                                                       "povMonologue":  "Tao chửi cả làng này chỉ để xem còn ai coi tao là một con người biết nói tiếng người hay không...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_lang",
                                                                                       "name":  "Dân làng Vũ Đại",
                                                                                       "roleTag":  "Đám đông quay lưng",
                                                                                       "surfaceText":  "Vỏ bọc: Đóng chặt cổng, nhủ thầm \u0027chắc nó trừ mình ra\u0027, coi như không nghe thấy gì.",
                                                                                       "innerText":  "Lõi tâm lý: Vừa sợ hãi con quỷ dữ của làng, vừa thờ ơ vô cảm trước một kiếp người bị đẩy vào đường cùng.",
                                                                                       "emotionMetric":  35,
                                                                                       "povMonologue":  "Đóng cửa lại cho yên thân, dây vào thằng rạch mặt ăn vạ chỉ tổ rước họa vào nhà.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Mở đầu tác phẩm",
                                                                                                     "detail":  "Tiếng chửi bật ra trong cơn say, bị cả làng Vũ Đại bỏ mặc trong sự im lặng lạnh lẽo."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sau khi gặp Thị Nở",
                                                                                                   "detail":  "Lần đầu tiên nghe thấy tiếng chim hót, tiếng anh thuyền chài gõ mái chèo và tiếng người nói chuyện."
                                                                                               },
                                                                                  "transformationInsight":  "Từ chỗ chỉ phát ra tiếng chửi vô vọng giữa sự câm lặng của làng, tình người đã đánh thức thính giác và khát vọng trở lại làm người lương thiện trong Chí."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_2",
                                                                "title":  "Cảnh 2: Rạch mặt ăn vạ ở nhà Bá Kiến",
                                                                "excerptAnchorText":  "lấy mảnh chai cào vào mặt",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Chí tự cào rách mặt mình để ăn vạ và được Bá Kiến thu nạp làm tay sai",
                                                                                   "alteredLabel":  "Chí rút dao đâm thẳng Bá Kiến ngay ngày đầu mới ra tù",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cái bắt tay giữa kẻ thống trị xảo quyệt và thằng cùng đường biến Chí từ nạn nhân thành con quỷ dữ chuyên đi đâm thuê chém mướn phá nát làng quê.",
                                                                                   "alteredConsequence":  "Nếu trả thù ngay lúc chưa thức tỉnh, cái chết của Chí chỉ là một vụ án mạng bộc phát của kẻ lưu manh, chưa lột tả được quá trình tha hóa nhân tính."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_chi_2a",
                                                                                       "name":  "Chí Phèo (sau khi ra tù)",
                                                                                       "roleTag":  "Con quỷ dữ của làng Vũ Đại",
                                                                                       "surfaceText":  "Vỏ bọc: Đầu trọc lốc, mặt đen cơng cơng, ngực xăm trổ, sẵn sàng rạch mặt ăn vạ.",
                                                                                       "innerText":  "Lõi tâm lý: Bị nhà tù thực dân nhào nặn méo mó cả hình hài lẫn nhân tính, lấy việc hủy hoại thân xác làm công cụ sinh tồn.",
                                                                                       "emotionMetric":  82,
                                                                                       "povMonologue":  "Đời tao đã nát bét trong tù rồi, giờ chỉ còn cái xác này để liều mạng kiếm miếng ăn.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_ba_kien_2",
                                                                                       "name":  "Bá Kiến",
                                                                                       "roleTag":  "Kẻ thống trị lọc lõi",
                                                                                       "surfaceText":  "Vỏ bọc: Nhẹ nhàng dỗ dành, giết gà đãi rượu, dúi cho Chí đồng bạc uống thuốc.",
                                                                                       "innerText":  "Lõi tâm lý: Mưu mô thâm độc, dùng \u0027mềm nắn rắn buông\u0027 để biến kẻ liều mạng thành công cụ trị những thằng đầu bò khác.",
                                                                                       "emotionMetric":  75,
                                                                                       "povMonologue":  "Trị không nổi thằng liều thì phải mua chuộc nó, biến nó thành con chó săn đắc lực cho nhà mình.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Những vết mảnh chai đầu tiên",
                                                                                                     "detail":  "Chí tự hủy hoại gương mặt lương thiện để nhập vai lưu manh làm tay sai cho Bá Kiến."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Câu hỏi trước lúc chết",
                                                                                                   "detail":  "\u0027Làm thế nào cho mất được những vết mảnh chai trên mặt này?\u0027 — nỗi đau không thể xóa bỏ quá khứ tội lỗi."
                                                                                               },
                                                                                  "transformationInsight":  "Những vết sẹo mảnh chai đi từ công cụ kiếm cơm của kẻ lưu manh trở thành dấu ấn vĩnh viễn ngăn cản Chí quay về làm người lương thiện."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_3",
                                                                "title":  "Cảnh 3: Bát cháo hành của Thị Nở",
                                                                "excerptAnchorText":  "một bát cháo hành",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Bát cháo hành nóng hổi Thị Nở tự tay nấu mang sang",
                                                                                   "alteredLabel":  "Một nắm tiền lẻ bố thí vứt lại bên chõng tre",
                                                                                   "originalAtmosphere":  "warm",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Lần đầu tiên Chí được một người đàn bà chăm sóc bằng tình thương tự nguyện không vụ lợi; hơi ấm bát cháo làm tan lớp vỏ quỷ dữ.",
                                                                                   "alteredConsequence":  "Tiền bạc chỉ là sự bố thí bề trên hoặc đổi chác; thiếu hơi ấm bình dị của bát cháo hành, phần lương thiện trong Chí không bao giờ thức dậy."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_chi_3",
                                                                                       "name":  "Chí Phèo",
                                                                                       "roleTag":  "Người tỉnh giấc lương thiện",
                                                                                       "surfaceText":  "Vỏ bọc: Ngạc nhiên, rưng rưng nước mắt, lần đầu tiên thấy cháo hành ăn rất ngon.",
                                                                                       "innerText":  "Lõi tâm lý: Bàng hoàng nhận ra mình từng mơ ước một gia đình lương thiện; vừa hạnh phúc vừa sợ hãi bị bỏ rơi trở lại.",
                                                                                       "emotionMetric":  95,
                                                                                       "povMonologue":  "Cả đời này chưa ai cho mình thứ gì mà không cướp đoạt... hóa ra làm người lương thiện ấm áp đến thế.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_thi_no_3",
                                                                                       "name":  "Thị Nở",
                                                                                       "roleTag":  "Nhịp cầu nối với đời thường",
                                                                                       "surfaceText":  "Vỏ bọc: Dáng vẻ xấu ma chê quỷ hờn, cười ngô nghê nhìn Chí ăn hết bát cháo.",
                                                                                       "innerText":  "Lõi tâm lý: Bản năng thương người mộc mạc, hồn nhiên không chút định kiến của xã hội làng Vũ Đại.",
                                                                                       "emotionMetric":  78,
                                                                                       "povMonologue":  "Trông hắn ốm nằm co quắp tội nghiệp quá, nấu cho bát cháo hành giải cảm cho đỡ khổ.",
                                                                                       "povAtmosphere":  "warm"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Khi nhận bát cháo hành",
                                                                                                     "detail":  "Mắt ươn ướt, thấy lòng thành trẻ con, khao khát được Thị Nở mở đường làm hòa với mọi người."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Khi bị bà cô Thị Nở cự tuyệt",
                                                                                                   "detail":  "Ngẩn người nhìn theo, càng uống càng tỉnh, thoang thoảng ngửi thấy hơi cháo hành trước khi xách dao đi."
                                                                                               },
                                                                                  "transformationInsight":  "Hơi cháo hành đi từ biểu tượng của hy vọng hồi sinh thành nỗi đau nhận ra cánh cửa làm người lương thiện đã vĩnh viễn đóng sập."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_4",
                                                                "title":  "Cảnh 4: Bị bà cô Thị Nở cự tuyệt",
                                                                "excerptAnchorText":  "ôm mặt khóc rưng rức",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Bà cô Thị Nở cấm cản vì định kiến xã hội, Thị Nở bỏ về",
                                                                                   "alteredLabel":  "Bà cô Thị Nở đồng ý cho hai người chung sống yên ổn",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Cái tát phũ phàng từ định kiến làng Vũ Đại dập tắt tia hy vọng cuối cùng, đẩy Chí từ chỗ tỉnh ngộ sang bi kịch tuyệt vọng cùng cực.",
                                                                                   "alteredConsequence":  "Nếu được dung nạp dễ dàng, tác phẩm sẽ thành truyện cổ tích có hậu, đánh mất sức tố cáo xã hội phong kiến tàn nhẫn bóp nghẹt quyền làm người."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_chi_4",
                                                                                       "name":  "Chí Phèo",
                                                                                       "roleTag":  "Kẻ bị đẩy khỏi ngưỡng cửa hoàn lương",
                                                                                       "surfaceText":  "Vỏ bọc: Ngẩn người nhìn theo, ôm mặt khóc rưng rức, uống rượu nhưng càng uống càng tỉnh.",
                                                                                       "innerText":  "Lõi tâm lý: Thấm thía nỗi đau bị cả xã hội từ chối; nhận ra mùi cháo hành cũng chính là mùi của hạnh phúc không bao giờ với tới.",
                                                                                       "emotionMetric":  92,
                                                                                       "povMonologue":  "Ngay cả một người đàn bà dở hơi, xấu xí nhất làng cũng không thèm chấp nhận mình làm chồng...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_ba_co",
                                                                                       "name":  "Bà cô Thị Nở",
                                                                                       "roleTag":  "Tiếng nói định kiến làng Vũ Đại",
                                                                                       "surfaceText":  "Vỏ bọc: Chống nạnh mắng nhiếc cháu gái, sỉ nhục Chí Phèo là thằng rạch mặt ăn vạ.",
                                                                                       "innerText":  "Lõi tâm lý: Đại diện cho sự bảo thủ, định kiến lạnh lùng của xã hội cũ, coi quá khứ tội lỗi của người khác là bản án chung thân.",
                                                                                       "emotionMetric":  70,
                                                                                       "povMonologue":  "Đàn bà không chồng thì thôi chứ ai lại đi lấy cái thằng không cha không mẹ, chuyên nghề ăn vạ.",
                                                                                       "povAtmosphere":  "tense"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Giọt nước mắt bên bát cháo hành",
                                                                                                     "detail":  "Nước mắt của sự xúc động, hạnh phúc khi lần đầu cảm nhận được tình thương."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Tiếng khóc rưng rức khi Thị Nở bỏ đi",
                                                                                                   "detail":  "Nước mắt của sự tủi hờn, bế tắc khi nhận ra mình không còn đường quay về."
                                                                                               },
                                                                                  "transformationInsight":  "Hai lần rơi nước mắt đánh dấu trọn vẹn bi kịch nhân tính của Chí Phèo: đủ lương thiện để khao khát hạnh phúc nhưng không đủ cơ hội để được sống như một con người."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_5",
                                                                "title":  "Cảnh 5: Bi kịch đòi lương thiện và cái chết",
                                                                "excerptAnchorText":  "Ai cho tao lương thiện?",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Đâm chết Bá Kiến rồi tự sát để bảo toàn nhân tính vừa thức tỉnh",
                                                                                   "alteredLabel":  "Nhận tiền của Bá Kiến rồi tiếp tục say xỉn làm tay sai như cũ",
                                                                                   "originalAtmosphere":  "tense",
                                                                                   "alteredAtmosphere":  "cold",
                                                                                   "originalConsequence":  "Cái chết bi tráng khẳng định Chí đã hoàn toàn thức tỉnh: thà chết trong tư cách một con người còn hơn tiếp tục sống kiếp quỷ dữ.",
                                                                                   "alteredConsequence":  "Nếu lại nhận tiền rồi bỏ đi, sự thức tỉnh bên bát cháo hành trở nên vô nghĩa, biến Chí thành kẻ hèn nhát cam chịu làm công cụ."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_chi_5",
                                                                                       "name":  "Chí Phèo",
                                                                                       "roleTag":  "Bi kịch của người thức tỉnh",
                                                                                       "surfaceText":  "Vỏ bọc: Xách dao xông thẳng vào nhà Bá Kiến, chỉ mặt gào thét dữ dội.",
                                                                                       "innerText":  "Lõi tâm lý: Tỉnh táo tuyệt đối; nhận ra kẻ thù thực sự cướp đi cuộc đời mình là Bá Kiến và dùng cái chết để chấm dứt kiếp quỷ.",
                                                                                       "emotionMetric":  98,
                                                                                       "povMonologue":  "Tao không cần tiền của mày nữa! Tao chỉ muốn làm người lương thiện nhưng chính mày đã cướp mất rồi!",
                                                                                       "povAtmosphere":  "tense"
                                                                                   },
                                                                                   {
                                                                                       "id":  "char_ba_kien_5",
                                                                                       "name":  "Bá Kiến",
                                                                                       "roleTag":  "Kẻ phải trả giá",
                                                                                       "surfaceText":  "Vỏ bọc: Vẫn quen thói cười nhạt, định rút bao bạc ném ra để xua đuổi Chí như mọi lần.",
                                                                                       "innerText":  "Lõi tâm lý: Chủ quan, không ngờ con quỷ do chính tay mình tạo ra nay đã thức tỉnh và không còn bị mua chuộc bằng tiền.",
                                                                                       "emotionMetric":  65,
                                                                                       "povMonologue":  "Lại hết tiền uống rượu chứ gì, cầm lấy mấy đồng rồi cút đi cho rảnh nợ.",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Cái lò gạch cũ nơi Chí bị bỏ rơi",
                                                                                                     "detail":  "Khởi đầu kiếp sống mồ côi, không cha không mẹ, bị vứt bỏ bên lề cuộc đời."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Cái lò gạch cũ trong ý nghĩ Thị Nở",
                                                                                                   "detail":  "Hình ảnh ám ảnh cuối truyện, dự báo một \u0027Chí Phèo con\u0027 sắp chào đời trong vòng luẩn quẩn bế tắc."
                                                                                               },
                                                                                  "transformationInsight":  "Kết cấu đầu cuối tương ứng với hình ảnh cái lò gạch cũ nâng bi kịch cá nhân Chí Phèo thành bi kịch chung của cả tầng lớp nông dân trong xã hội cũ."
                                                                              }
                                                            },
                                                            {
                                                                "id":  "scene_6",
                                                                "title":  "Cảnh 6: Câu hỏi nhức nhối trên lũy tre làng Vũ Đại",
                                                                "excerptAnchorText":  "câu hỏi nhức nhối không lời đáp",
                                                                "detailSwap":  {
                                                                                   "originalLabel":  "Dân làng xôn xao trước hai cái xác nhưng tuyệt nhiên không hiểu vì sao Chí đòi lương thiện",
                                                                                   "alteredLabel":  "Cả làng Vũ Đại lập tức hiểu ra bi kịch của Chí Phèo và thay đổi xã hội ngay lập tức",
                                                                                   "originalAtmosphere":  "cold",
                                                                                   "alteredAtmosphere":  "warm",
                                                                                   "originalConsequence":  "Sự vô cảm của đám đông sau cái chết của Chí tố cáo sâu sắc bi kịch bế tắc không lối thoát của nông thôn Việt Nam trước 1945.",
                                                                                   "alteredConsequence":  "Nếu xã hội lập tức giác ngộ dễ dàng, giá trị hiện thực phê phán sắc lạnh của Nam Cao sẽ bị làm mềm đi."
                                                                               },
                                                                "characters":  [
                                                                                   {
                                                                                       "id":  "char_lang_6",
                                                                                       "name":  "Đám đông làng Vũ Đại",
                                                                                       "roleTag":  "Sự vô cảm dai dẳng",
                                                                                       "surfaceText":  "Vỏ bọc: Xúm quanh sân nhà Bá Kiến bàn tán xôn xao như xem một sự kiện lạ.",
                                                                                       "innerText":  "Lõi tâm lý: Coi cái chết của Chí Phèo chỉ là chuyện kết liễu một thằng quỷ dữ, không nhận ra bi kịch nhân tính.",
                                                                                       "emotionMetric":  72,
                                                                                       "povMonologue":  "Thằng Chí Phèo đâm chết cụ Bá rồi tự sát, thế là làng mình đỡ được một tay đầu bò, nhưng rồi mai mốt lại có đứa khác thôi...",
                                                                                       "povAtmosphere":  "cold"
                                                                                   }
                                                                               ],
                                                                "motifLink":  {
                                                                                  "startPoint":  {
                                                                                                     "label":  "Sự thờ ơ trước tiếng chửi đầu truyện",
                                                                                                     "detail":  "Cả làng đóng cổng bỏ mặc Chí cô độc."
                                                                                                 },
                                                                                  "endPoint":  {
                                                                                                   "label":  "Sự không thấu hiểu trước cái chết cuối truyện",
                                                                                                   "detail":  "Bi kịch bị cự tuyệt vẫn lơ lửng trên lũy tre làng."
                                                                                               },
                                                                                  "transformationInsight":  "Vòng luẩn quẩn đói nghèo và định kiến xã hội tiếp tục đe dọa số phận người nông dân lương thiện."
                                                                              }
                                                            }
                                                        ]
                                         },
                      "fullTextUrl":  "",
                      "updatedAt":  "2026-12-28T06:00:00Z"
                  }
              ],
    "characters":  [
                       {
                           "id":  "chr-1",
                           "workId":  "wk-1",
                           "name":  "Mị",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Xinh đẹp, hiếu thảo, cam chịu rồi trỗi dậy phản kháng mãnh liệt",
                           "description":  "Cô gái Mèo bị bắt về làm con dâu gạt nợ nhà thống lý Pá Tra; từ trạng thái tê liệt tinh thần dần hồi sinh qua tiếng sáo đêm tình và hành động cắt dây cởi trói cứu A Phủ.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-2",
                           "workId":  "wk-1",
                           "name":  "A Phủ",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Gan góc, khỏe mạnh, thẳng thắn, yêu tự do",
                           "description":  "Chàng trai mồ côi nghèo khổ dám đánh con quan; bị phạt trói đứng chờ chết nhưng sau khi được Mị giải thoát đã giác ngộ và trở thành du kích ở Phiềng Sa.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-3",
                           "workId":  "wk-2",
                           "name":  "Người đàn bà hàng chài",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Nhẫn nhục, sâu sắc, giàu đức hy sinh và tình mẫu tử",
                           "description":  "Ẩn sau vẻ ngoài thô kệch, cam chịu là sự thấu hiểu lẽ đời sâu xa; chị chấp nhận nỗi đau riêng để bảo vệ các con trên chiếc thuyền mưu sinh.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-4",
                           "workId":  "wk-2",
                           "name":  "Nghệ sĩ Phùng",
                           "roleType":  "Nhân vật phụ",
                           "traits":  "Nhạy cảm trước cái đẹp, trung thực, giàu trăn trở",
                           "description":  "Người trực tiếp chứng kiến nghịch lý giữa bức ảnh cảnh đắt trời cho và bi kịch đằng sau màn sương, đại diện cho hành trình nhận thức lại về nghệ thuật.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-5",
                           "workId":  "wk-3",
                           "name":  "Người lính Tây Tiến",
                           "roleType":  "Hình tượng nghệ thuật",
                           "traits":  "Hào hoa, lãng mạn, kiên cường, coi cái chết nhẹ tựa lông hồng",
                           "description":  "Tập thể thanh niên trí thức Hà Nội hành quân qua miền Tây Bắc khắc nghiệt nhưng vẫn giữ trọn tâm hồn mơ mộng và khí phách bi tráng.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-6",
                           "workId":  "wk-4",
                           "name":  "Hình tượng Sóng",
                           "roleType":  "Hình tượng nghệ thuật",
                           "traits":  "Đối cực, vận động không ngừng, thủy chung",
                           "description":  "Ẩn dụ sóng đôi cùng cái tôi trữ tình \u0027em\u0027 để diễn tả những cung bậc phức tạp, mãnh liệt và khát khao bất tử hóa tình yêu.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-7",
                           "workId":  "wk-5",
                           "name":  "Anh cu Tràng",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Nghèo khổ, chất phác, lạc quan, giàu lòng trắc ẩn",
                           "description":  "Dân xóm ngụ cư liều lĩnh cưu mang một người đàn bà giữa nạn đói, qua đó bộc lộ vẻ đẹp nhân hậu và tinh thần hướng về tương lai.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "chr-8",
                           "workId":  "wk-6",
                           "name":  "Ông lái đò Sông Đà",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Từng trải, mưu trí, dũng cảm, phong thái nghệ sĩ",
                           "description":  "Người lao động suốt mười năm xuôi ngược trên dòng Đà giang, biến cuộc vượt thác sinh tử thành nghệ thuật chế ngự thiên nhiên.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-9",
                           "name":  "Sông Hương",
                           "traits":  "Phóng khoáng ở thượng nguồn, dịu dàng thơ mộng giữa lòng Huế, thủy chung trong lịch sử",
                           "workId":  "wk-7",
                           "roleType":  "Hình tượng trung tâm",
                           "description":  "Dòng sông được nhân hóa như một cô gái Di-gan rồi người tình dịu dàng, gắn bó máu thịt với văn hóa cố đô.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-10",
                           "name":  "Hồn Trương Ba",
                           "traits":  "Thanh cao, tự trọng, khao khát sống trọn vẹn là chính mình",
                           "workId":  "wk-8",
                           "roleType":  "Nhân vật chính",
                           "description":  "Bi kịch bị giam cầm trong thân xác hàng thịt dung tục, cuối cùng chọn cái chết để giữ sự trong sạch của tâm hồn.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-11",
                           "name":  "Xác Hàng Thịt",
                           "traits":  "Thô lỗ, bản năng, thực dụng",
                           "workId":  "wk-8",
                           "roleType":  "Nhân vật đối lập",
                           "description":  "Đại diện cho sức mạnh lấn át của phần xác tầm thường đối với linh hồn thanh cao.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-12",
                           "name":  "Vũ Như Tô",
                           "traits":  "Kiến trúc sư thiên tài, say mê cái đẹp tuyệt đối, bi kịch xa rời nhân dân",
                           "workId":  "wk-9",
                           "roleType":  "Nhân vật chính",
                           "description":  "Người nghệ sĩ mang hoài bão xây Cửu Trùng Đài tráng lệ nhưng mâu thuẫn gay gắt với lợi ích sinh tồn của dân chúng.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-13",
                           "name":  "Đan Thiềm",
                           "traits":  "Biệt nhỡn liên tài, tỉnh táo, hết lòng vì cái đẹp",
                           "workId":  "wk-9",
                           "roleType":  "Nhân vật phụ tiêu biểu",
                           "description":  "Người tri kỷ khuyến khích tài năng của Vũ Như Tô và sẵn sàng bảo vệ ông trước cơn giận dữ của quân nổi loạn.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-14",
                           "name":  "Chủ tịch Hồ Chí Minh",
                           "traits":  "Tầm vóc lịch sử, lập luận sắc bén, giàu tình cảm yêu nước",
                           "workId":  "wk-10",
                           "roleType":  "Chủ thể chính luận",
                           "description":  "Người thay mặt dân tộc Việt Nam tuyên bố nền độc lập tự do trước toàn thể quốc dân và thế giới.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-15",
                           "name":  "Nhà phê bình Hoài Thanh",
                           "traits":  "Tinh tế, uyên bác, thấm đẫm cảm xúc thẩm mỹ",
                           "workId":  "wk-11",
                           "roleType":  "Chủ thể nghị luận",
                           "description":  "Người tổng kết tinh thần thơ mới qua sự đối sánh sắc sảo giữa chữ \"ta\" truyền thống và chữ \"tôi\" hiện đại.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-16",
                           "name":  "Thúy Kiều",
                           "traits":  "Hiếu thảo, thủy chung, giàu đức hi sinh, đau đớn tột cùng",
                           "workId":  "wk-12",
                           "roleType":  "Nhân vật chính",
                           "description":  "Trong đêm trao duyên, Kiều nén nỗi đau tan vỡ tình yêu đầu đời để nhờ em gái Thúy Vân trả nghĩa Kim Trọng.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-17",
                           "name":  "Từ Hải",
                           "traits":  "Phi thường, khí phách ngang tàng, trọng nghĩa khí",
                           "workId":  "wk-13",
                           "roleType":  "Nhân vật anh hùng",
                           "description":  "Bậc trượng phu có chí lớn \"chọc trời khuấy nước\", tri kỷ tri âm của Thúy Kiều.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-18",
                           "name":  "Chí Phèo",
                           "traits":  "Bị lưu manh hóa, cô độc tận cùng, khao khát lương thiện",
                           "workId":  "wk-14",
                           "roleType":  "Nhân vật chính",
                           "description":  "Từ anh canh điền hiền lành bị nhà tù thực dân biến thành con quỷ dữ làng Vũ Đại, thức tỉnh nhờ bát cháo hành Thị Nở.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       },
                       {
                           "id":  "ch-19",
                           "name":  "Thị Nở \u0026 Bá Kiến",
                           "traits":  "Tình người mộc mạc đối lập cường hào xảo quyệt",
                           "workId":  "wk-14",
                           "roleType":  "Tuyến nhân vật đối lập",
                           "description":  "Thị Nở đánh thức nhân tính của Chí Phèo; Bá Kiến là đại diện cho thế lực phong kiến đẩy Chí vào bi kịch.",
                           "createdAt":  "2026-11-15T08:00:00Z",
                           "updatedAt":  "2026-12-28T06:00:00Z"
                       }
                   ],
    "workNodes":  [
                      {
                          "id":  "node-1",
                          "workId":  "wk-1",
                          "type":  "character",
                          "label":  "Mị \u0026 Tiếng sáo đêm tình",
                          "detail":  "Tiếng sáo đầu làng đánh thức ký ức thanh xuân, kéo Mị ra khỏi trạng thái \u0027lùi lũi như con rùa nuôi trong xó cửa\u0027.",
                          "quoteRef":  "Tai Mị văng vẳng tiếng sáo gọi bạn đầu làng...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-2",
                                                  "relationLabel":  "Thức tỉnh -\u003e Hành động"
                                              },
                                              {
                                                  "targetId":  "node-1a",
                                                  "relationLabel":  "Xung đột"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-2",
                          "workId":  "wk-1",
                          "type":  "event",
                          "label":  "Đêm cắt dây cởi trói A Phủ",
                          "detail":  "Giọt nước mắt của A Phủ đánh thức lòng đồng cảm giai cấp, khiến Mị quyết định giải thoát cho A Phủ và tự giải phóng chính mình.",
                          "quoteRef":  "Mị rút con dao nhỏ cắt lúa, cắt nút dây mây...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-1",
                                                  "relationLabel":  "Đỉnh điểm sức sống"
                                              },
                                              {
                                                  "targetId":  "node-1b",
                                                  "relationLabel":  "Kết quả"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-1a",
                          "workId":  "wk-1",
                          "type":  "character",
                          "label":  "A Sử \u0026 Nhà thống lý Pá Tra",
                          "detail":  "Đại diện cho thế lực cường quyền và thần quyền tàn bạo giam cầm tuổi trẻ của Mị bằng món nợ truyền kiếp.",
                          "quoteRef":  "Mị bị trói đứng vào cột nhà bằng cả một thúng sợi đay...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-2",
                                                  "relationLabel":  "Áp bức -\u003e Phản kháng"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-1b",
                          "workId":  "wk-1",
                          "type":  "theme",
                          "label":  "Giải phóng \u0026 Giác ngộ cách mạng",
                          "detail":  "Từ hành động tự phát cắt dây trói, Mị và A Phủ chạy đến Phiềng Sa, tìm thấy ánh sáng cách mạng.",
                          "quoteRef":  "Ở đây thì chết mất...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-3",
                          "workId":  "wk-2",
                          "type":  "theme",
                          "label":  "Bức ảnh cảnh đắt trời cho",
                          "detail":  "Khoảnh khắc thẩm mỹ tuyệt đối khi chiếc thuyền ẩn hiện trong sương sớm — biểu tượng của vẻ đẹp bề mặt nghệ thuật.",
                          "quoteRef":  "Một bức tranh mực tàu của một danh họa thời cổ...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-4",
                                                  "relationLabel":  "Tương phản hiện thực"
                                              },
                                              {
                                                  "targetId":  "node-3a",
                                                  "relationLabel":  "Góc nhìn"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-4",
                          "workId":  "wk-2",
                          "type":  "character",
                          "label":  "Câu chuyện tại tòa án huyện",
                          "detail":  "Người đàn bà hàng chài lý giải nỗi khổ và tình thương con, mở ra cái nhìn đa chiều cho Phùng và chánh án Đẩu.",
                          "quoteRef":  "Đàn bà ở thuyền chúng tôi cần phải có người đàn ông để chèo chống...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-3",
                                                  "relationLabel":  "Giải mã chiều sâu"
                                              },
                                              {
                                                  "targetId":  "node-3b",
                                                  "relationLabel":  "Chứng kiến"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-3a",
                          "workId":  "wk-2",
                          "type":  "character",
                          "label":  "Nghệ sĩ Phùng \u0026 Chánh án Đẩu",
                          "detail":  "Hai người trí thức đại diện cho cái nhìn nghệ thuật và pháp lý ban đầu còn đơn giản trước hiện thực đời sống phức tạp.",
                          "quoteRef":  "Lòng anh bỗng thấy chật chội và ngột ngạt...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-4",
                                                  "relationLabel":  "Thức tỉnh nhận thức"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-3b",
                          "workId":  "wk-2",
                          "type":  "event",
                          "label":  "Cảnh bạo lực trên bãi biển",
                          "detail":  "Hiện thực phũ phàng ngay sau bức ảnh đẹp: gã chồng đánh vợ tàn nhẫn và đứa con thằng Phác phản ứng dữ dội.",
                          "quoteRef":  "Lão đàn ông lập tức trở nên hùng hổ, mặt đỏ gay...",
                          "x":  890,
                          "y":  250,
                          "connections":  [
                                              {
                                                  "targetId":  "node-3a",
                                                  "relationLabel":  "Tác động tâm lý"
                                              }
                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-5",
                          "workId":  "wk-3",
                          "type":  "theme",
                          "label":  "Thiên nhiên Tây Bắc \u0026 Bi tráng",
                          "detail":  "Những con dốc dựng đứng kết hợp cùng hình ảnh \u0027súng ngửi trời\u0027 tạo nên bút pháp vừa dữ dội vừa lãng mạn hào hùng.",
                          "quoteRef":  "Dốc lên khúc khuỷu dốc thăm thẳm, Heo hút cồn mây súng ngửi trời",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-5a",
                                                  "relationLabel":  "Thử thách"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-5a",
                          "workId":  "wk-3",
                          "type":  "character",
                          "label":  "Đoàn binh Tây Tiến hào hoa",
                          "detail":  "Người lính trí thức Hà Nội mang vẻ đẹp oai phong lẫm liệt nhưng tâm hồn vẫn mộng mơ, nhớ dáng kiều thơm.",
                          "quoteRef":  "Tây Tiến đoàn binh không mọc tóc, Quân xanh màu lá dữ oai hùm",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-5b",
                                                  "relationLabel":  "Ký ức"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-5b",
                          "workId":  "wk-3",
                          "type":  "detail",
                          "label":  "Đêm liên hoan \u0026 Sông nước",
                          "detail":  "Kỷ niệm ấm áp bên ánh đuốc hoa miền sơn cước và vẻ đẹp thơ mộng của dòng sông Mã mùa nước lũ.",
                          "quoteRef":  "Doanh trại bừng lên hội đuốc hoa...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-5c",
                                                  "relationLabel":  "Hòa quyện"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-5c",
                          "workId":  "wk-3",
                          "type":  "theme",
                          "label":  "Sự hy sinh \u0026 Khúc độc hành",
                          "detail":  "Cái chết của người lính được nâng lên tầm bi tráng với hình ảnh áo bào thay chiếu và tiếng gầm sông Mã.",
                          "quoteRef":  "Áo bào thay chiếu anh về đất, Sông Mã gầm lên khúc độc hành",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-6",
                          "workId":  "wk-4",
                          "type":  "character",
                          "label":  "Sóng \u0026 Cái tôi \u0027Em\u0027",
                          "detail":  "Hành trình sóng từ sông tìm ra bể là ẩn dụ cho người phụ nữ chủ động rời bỏ chật chội để tìm kiếm tình yêu đích thực.",
                          "quoteRef":  "Sông không hiểu nổi mình, Sóng tìm ra tận bể",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-6a",
                                                  "relationLabel":  "Khởi nguồn"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-6a",
                          "workId":  "wk-4",
                          "type":  "theme",
                          "label":  "Nỗi nhớ \u0026 Lòng thủy chung",
                          "detail":  "Nỗi nhớ bao trùm cả không gian và thời gian, khẳng định sự son sắt hướng về phương Bắc, phương Nam.",
                          "quoteRef":  "Con sóng dưới lòng sâu, Con sóng trên mặt nước...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-6b",
                                                  "relationLabel":  "Trăn trở"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-6b",
                          "workId":  "wk-4",
                          "type":  "detail",
                          "label":  "Lo âu trước hữu hạn đời người",
                          "detail":  "Cảm nhận sâu sắc về sự trôi chảy của thời gian và khát khao giữ mãi tình yêu trước biển lớn cuộc đời.",
                          "quoteRef":  "Cuộc đời tuy dài thế, Năm tháng vẫn đi qua...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-6c",
                                                  "relationLabel":  "Thăng hoa"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-6c",
                          "workId":  "wk-4",
                          "type":  "theme",
                          "label":  "Khát vọng hóa thân vĩnh cửu",
                          "detail":  "Ước muốn tan ra thành trăm con sóng nhỏ để tình yêu trường tồn bất tử cùng đại dương.",
                          "quoteRef":  "Làm sao được tan ra, Thành trăm con sóng nhỏ...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-7",
                          "workId":  "wk-5",
                          "type":  "event",
                          "label":  "Bữa cơm ngày đói \u0026 Lá cờ đỏ",
                          "detail":  "Nồi cháo cám đắng chát đối lập với niềm vui sum họp gia đình và tín hiệu cách mạng đang đến gần.",
                          "quoteRef":  "Trên mâm cơm ngày đói chỉ có một lùm rau chuối thái rối...",
                          "x":  130,
                          "y":  140,
                          "connections":  [

                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-7a",
                          "workId":  "wk-5",
                          "type":  "character",
                          "label":  "Anh cu Tràng \u0026 Thị",
                          "detail":  "Cuộc gặp gỡ trớ trêu giữa nạn đói 1945 nhưng lấp lánh tình người và khát vọng mái ấm.",
                          "quoteRef":  "Muốn ăn cơm trắng mấy giò này, Lại đây mà đẩy xe bò với anh...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-7b",
                                                  "relationLabel":  "Đón nhận"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-7b",
                          "workId":  "wk-5",
                          "type":  "character",
                          "label":  "Bà cụ Tứ",
                          "detail":  "Người mẹ nghèo giàu lòng nhân ái, vừa xót thương cho số phận con vừa gieo niềm tin vào tương lai.",
                          "quoteRef":  "Ai giàu ba họ, ai khó ba đời...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-7",
                                                  "relationLabel":  "Thắp sáng"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-7c",
                          "workId":  "wk-5",
                          "type":  "theme",
                          "label":  "Bức tranh xóm ngụ cư 1945",
                          "detail":  "Không khí ảm đạm của cái đói bao trùm làm nền nổi bật sức sống mãnh liệt của tình người.",
                          "quoteRef":  "Người chết như ngả rạ...",
                          "x":  890,
                          "y":  250,
                          "connections":  [
                                              {
                                                  "targetId":  "node-7a",
                                                  "relationLabel":  "Bối cảnh"
                                              }
                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-8",
                          "workId":  "wk-6",
                          "type":  "character",
                          "label":  "Nghệ sĩ trên thác dữ",
                          "detail":  "Hình ảnh ông lái đò bình tĩnh vượt qua ba trùng vi thạch trận bằng trí nhớ, lòng dũng cảm và tay lái điêu luyện.",
                          "quoteRef":  "Ông lái đò hai tay giữ mái chèo, mắt luôn nhớ mặt từng con thác đá",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-8a",
                                                  "relationLabel":  "Chinh phục"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-8a",
                          "workId":  "wk-6",
                          "type":  "theme",
                          "label":  "Sông Đà hung bạo",
                          "detail":  "Thiên nhiên Tây Bắc với đá bờ sông dựng vách thành, hút nước xoáy và ba trùng vi thạch trận hiểm ác.",
                          "quoteRef":  "Đá ở đây từ ngàn năm vẫn mai phục hết trong lòng sông...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-8b",
                                                  "relationLabel":  "Tương phản"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-8b",
                          "workId":  "wk-6",
                          "type":  "theme",
                          "label":  "Sông Đà trữ tình",
                          "detail":  "Dòng sông tuôn dài như áng tóc trữ tình, đổi màu theo mùa và gợi cảm giác cổ kính, êm đềm.",
                          "quoteRef":  "Con sông Đà tuôn dài tuôn dài như một áng tóc trữ tình...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-8c",
                                                  "relationLabel":  "Tôn vinh"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-8c",
                          "workId":  "wk-6",
                          "type":  "event",
                          "label":  "Chất vàng mười Tây Bắc",
                          "detail":  "Khúc ca ngợi vẻ đẹp của người lao động bình dị, vô danh nhưng mang tầm vóc anh hùng.",
                          "quoteRef":  "Chẳng có tên tuổi gì ở trên đá...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-9",
                          "workId":  "wk-7",
                          "type":  "character",
                          "label":  "Sông Hương vùng thượng nguồn",
                          "detail":  "Mang vẻ đẹp phóng khoáng, man dại như cô gái Di-gan giữa đại ngàn Trường Sơn.",
                          "quoteRef":  "Sông Hương như một cô gái Di-gan phóng khoáng và man dại...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-9a",
                                                  "relationLabel":  "Hành trình"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-9a",
                          "workId":  "wk-7",
                          "type":  "event",
                          "label":  "Chuyển dòng qua ngoại vi Huế",
                          "detail":  "Sông Hương uốn những đường cong mềm mại, thay đổi sắc nước liên tục như hành trình tìm người tình.",
                          "quoteRef":  "Uốn những đường cong thật mềm như tìm kiếm người tình mong đợi...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-9b",
                                                  "relationLabel":  "Hội ngộ"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-9b",
                          "workId":  "wk-7",
                          "type":  "character",
                          "label":  "Điệu slow giữa lòng cố đô",
                          "detail":  "Dòng sông trôi thật chậm qua thành phố Huế như mặt hồ yên tĩnh đầy lưu luyến.",
                          "quoteRef":  "Sông Hương trôi đi chậm, thực chậm, cơ hồ chỉ còn là một mặt hồ yên tĩnh...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-9c",
                                                  "relationLabel":  "Lắng đọng"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-9c",
                          "workId":  "wk-7",
                          "type":  "theme",
                          "label":  "Chiều sâu văn hóa \u0026 lịch sử",
                          "detail":  "Sông Hương trở thành chứng nhân lịch sử và nguồn cảm hứng bất tận của thi ca, âm nhạc xứ Huế.",
                          "quoteRef":  "Chiều sâu văn hóa, lịch sử và thi ca của xứ Huế trầm mặc...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-10",
                          "workId":  "wk-8",
                          "type":  "character",
                          "label":  "Hồn Trương Ba trong xác hàng thịt",
                          "detail":  "Sự cư ngụ trớ trêu giữa linh hồn thanh cao và thể xác thô lỗ tạo nên bi kịch tha hóa.",
                          "quoteRef":  "Hồn Trương Ba thanh cao phải trú nhờ trong thân xác anh hàng thịt phàm tục...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-10a",
                                                  "relationLabel":  "Hệ quả"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-10a",
                          "workId":  "wk-8",
                          "type":  "event",
                          "label":  "Bi kịch với người thân",
                          "detail":  "Vợ, con dâu và cháu gái lần lượt đau khổ vì nhận ra sự thay đổi phũ phàng ở Trương Ba.",
                          "quoteRef":  "Người thân trong gia đình đau khổ, xa lánh vì nhận ra ông không còn vẹn nguyên...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-10b",
                                                  "relationLabel":  "Xung đột"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-10b",
                          "workId":  "wk-8",
                          "type":  "character",
                          "label":  "Đối thoại Hồn và Xác",
                          "detail":  "Cuộc tranh luận triết học giữa lý tưởng tinh thần và sức mạnh chi phối của bản năng thể xác.",
                          "quoteRef":  "Xác hàng thịt mỉa mai rằng linh hồn không thể tách rời sức mạnh vật chất...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-10c",
                                                  "relationLabel":  "Giải thoát"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-10c",
                          "workId":  "wk-8",
                          "type":  "theme",
                          "label":  "Khát vọng sống là chính mình",
                          "detail":  "Trương Ba chọn cái chết để trả lại thân xác, bảo toàn sự trong sạch và thống nhất nhân cách.",
                          "quoteRef":  "Trương Ba kiên quyết trả lại thân xác để được sống là chính mình trọn vẹn...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-11",
                          "workId":  "wk-9",
                          "type":  "character",
                          "label":  "Vũ Như Tô \u0026 Cửu Trùng Đài",
                          "detail":  "Người nghệ sĩ thiên tài mang khát vọng dựng nên kiệt tác kiến trúc ngàn năm cho đất nước.",
                          "quoteRef":  "Vũ Như Tô dốc toàn bộ tâm huyết xây dựng Cửu Trùng Đài tráng lệ...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-11a",
                                                  "relationLabel":  "Mâu thuẫn"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-11a",
                          "workId":  "wk-9",
                          "type":  "event",
                          "label":  "Nỗi thống khổ của nhân dân",
                          "detail":  "Việc xây đài tốn kém xương máu khiến dân chúng lầm than, biến kiệt tác thành đối tượng bị căm thù.",
                          "quoteRef":  "Mồ hôi, xương máu và sưu cao thuế nặng khiến nhân dân oán thán nổi dậy...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-11b",
                                                  "relationLabel":  "Biến cố"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-11b",
                          "workId":  "wk-9",
                          "type":  "character",
                          "label":  "Đan Thiềm \u0026 Lời khuyên thoát thân",
                          "detail":  "Người tri kỷ tỉnh táo nhận ra thời thế, thiết tha khuyên Vũ Như Tô trốn đi để giữ tài năng.",
                          "quoteRef":  "Đan Thiềm hết lời khuyên Vũ Như Tô trốn đi để giữ lấy tài năng cho đời...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-11c",
                                                  "relationLabel":  "Kết cục"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-11c",
                          "workId":  "wk-9",
                          "type":  "theme",
                          "label":  "Sự sụp đổ của giấc mộng nghệ thuật",
                          "detail":  "Cửu Trùng Đài bị thiêu rụi đặt ra câu hỏi nhức nhối: xây đài là đúng hay sai?",
                          "quoteRef":  "Cửu Trùng Đài bốc cháy ngùn ngụt kéo theo sự sụp đổ của một giấc mộng nghệ thuật...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-12",
                          "workId":  "wk-10",
                          "type":  "theme",
                          "label":  "Cơ sở pháp lý bình đẳng",
                          "detail":  "Trích dẫn hai bản Tuyên ngôn lớn của Mỹ và Pháp để khẳng định quyền tự do tất yếu của dân tộc.",
                          "quoteRef":  "Hồ Chí Minh trích dẫn Tuyên ngôn Độc lập Mỹ 1776 và Tuyên ngôn Nhân quyền Pháp 1791...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-12a",
                                                  "relationLabel":  "Đối chiếu"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-12a",
                          "workId":  "wk-10",
                          "type":  "event",
                          "label":  "Bản cáo trạng tội ác thực dân",
                          "detail":  "Vạch trần bộ mặt giả nhân giả nghĩa của thực dân Pháp suốt hơn 80 năm đô hộ.",
                          "quoteRef":  "Tội ác tàn bạo của thực dân Pháp về chính trị, kinh tế và hai lần bán nước ta...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-12b",
                                                  "relationLabel":  "Phủ định"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-12b",
                          "workId":  "wk-10",
                          "type":  "detail",
                          "label":  "Khẳng định chính nghĩa giành độc lập",
                          "detail":  "Chứng minh Việt Nam đứng về phía Đồng minh đánh Nhật, xóa bỏ mọi hiệp ước của Pháp.",
                          "quoteRef":  "Nhân dân Việt Nam đã giành lại độc lập từ tay Nhật chứ không phải từ tay Pháp...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-12c",
                                                  "relationLabel":  "Tuyên bố"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-12c",
                          "workId":  "wk-10",
                          "type":  "theme",
                          "label":  "Lời thề giữ vững độc lập tự do",
                          "detail":  "Khép lại bằng lời tuyên bố đanh thép về quyền hưởng tự do và quyết tâm bảo vệ Tổ quốc.",
                          "quoteRef":  "Nước Việt Nam có quyền hưởng tự do và độc lập...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-13",
                          "workId":  "wk-11",
                          "type":  "theme",
                          "label":  "Phương pháp nhận diện Thơ mới",
                          "detail":  "So sánh tổng thể tinh thần thơ xưa và thơ nay thay vì tách rời từng câu chữ vụn vặt.",
                          "quoteRef":  "Hoài Thanh đặt bài thơ xưa bên cạnh bài thơ nay để đối chiếu tinh thần...",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-13a",
                                                  "relationLabel":  "Phát hiện"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-13a",
                          "workId":  "wk-11",
                          "type":  "character",
                          "label":  "Sự trỗi dậy của chữ Tôi",
                          "detail":  "Bước ngoặt từ ý thức cộng đồng chữ Ta sang cá tính sáng tạo độc lập của chữ Tôi.",
                          "quoteRef":  "Ngày trước là thời chữ Ta, bây giờ là thời chữ Tôi với ý thức cá nhân trỗi dậy...",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-13b",
                                                  "relationLabel":  "Bi kịch"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-13b",
                          "workId":  "wk-11",
                          "type":  "detail",
                          "label":  "Hành trình thoát ly tìm điểm tựa",
                          "detail":  "Các nhà thơ gửi gắm nỗi buồn thế hệ vào tình yêu, thiên nhiên, mộng ảo và nghệ thuật.",
                          "quoteRef":  "Các thi sĩ Thơ mới tìm cách thoát ly vào tình yêu, thiên nhiên, mộng ảo...",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-13c",
                                                  "relationLabel":  "Kết tinh"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-13c",
                          "workId":  "wk-11",
                          "type":  "theme",
                          "label":  "Tình yêu tiếng Việt \u0026 quê hương",
                          "detail":  "Khẳng định mạch ngầm yêu nước kín đáo trong việc trau dồi vẻ đẹp tiếng mẹ đẻ.",
                          "quoteRef":  "Một thời đại rực rỡ gửi trọn tình yêu quê hương vào tình yêu tiếng Việt...",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-14",
                          "workId":  "wk-12",
                          "type":  "character",
                          "label":  "Lời nhờ cậy khẩn thiết",
                          "detail":  "Thúy Kiều dùng hành động lạy và thưa trang trọng để đặt Thúy Vân vào thế không thể chối từ.",
                          "quoteRef":  "Cậy em em có chịu lời / Ngồi lên cho chị lạy rồi sẽ thưa",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-14a",
                                                  "relationLabel":  "Trao kỷ vật"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-14a",
                          "workId":  "wk-12",
                          "type":  "event",
                          "label":  "Trao kỷ vật \u0026 giằng xé nội tâm",
                          "detail":  "Cụm từ \"của chung\" bộc lộ nỗi đau đớn tột cùng: trao duyên nhưng không thể trao trọn tình.",
                          "quoteRef":  "Chiếc vành với bức tờ mây / Duyên này thì giữ vật này của chung",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-14b",
                                                  "relationLabel":  "Dự cảm"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-14b",
                          "workId":  "wk-12",
                          "type":  "theme",
                          "label":  "Nỗi đau hướng về cõi âm",
                          "detail":  "Kiều tự coi mình như người đã chết, linh hồn vất vưởng theo tiếng đàn và ngọn gió.",
                          "quoteRef":  "Mai sau dù có bao giờ / Đốt lò hương ấy so tơ phím này",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-14c",
                                                  "relationLabel":  "Tuyệt vọng"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-14c",
                          "workId":  "wk-12",
                          "type":  "character",
                          "label":  "Tiếng khóc thương thân \u0026 Kim Trọng",
                          "detail":  "Từ đối thoại với em chuyển sang độc thoại nội tâm bi thương, hướng trọn tình yêu về chàng Kim.",
                          "quoteRef":  "Trông ra ngọn cỏ lá cây / Thấy hiu hiu gió thì hay chị về",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-15",
                          "workId":  "wk-13",
                          "type":  "character",
                          "label":  "Khát vọng bốn phương của Từ Hải",
                          "detail":  "Không đắm chìm trong hạnh phúc êm ấm, bậc trượng phu luôn khao khát sự nghiệp lớn.",
                          "quoteRef":  "Nửa năm hương lửa đương nồng / Trượng phu thoắt đã động lòng bốn phương",
                          "x":  130,
                          "y":  140,
                          "connections":  [
                                              {
                                                  "targetId":  "node-15a",
                                                  "relationLabel":  "Hành động"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-15a",
                          "workId":  "wk-13",
                          "type":  "event",
                          "label":  "Tư thế lên đường dứt khoát",
                          "detail":  "Hình ảnh thanh gươm yên ngựa giữa trời bể mênh mang khắc họa tầm vóc vũ trụ của người anh hùng.",
                          "quoteRef":  "Thanh gươm yên ngựa lên đường thẳng rong",
                          "x":  380,
                          "y":  260,
                          "connections":  [
                                              {
                                                  "targetId":  "node-15b",
                                                  "relationLabel":  "Đối thoại"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-15b",
                          "workId":  "wk-13",
                          "type":  "character",
                          "label":  "Thúy Kiều xin đi theo",
                          "detail":  "Thúy Kiều muốn làm tròn đạo vợ chồng, chia sẻ gian nan cùng người tri kỷ.",
                          "quoteRef":  "Nàng rằng phận gái chữ tòng / Chàng đi thiếp cũng một lòng xin đi",
                          "x":  640,
                          "y":  130,
                          "connections":  [
                                              {
                                                  "targetId":  "node-15c",
                                                  "relationLabel":  "Lời hẹn ước"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  3,
                          "mode":  "argument",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-15c",
                          "workId":  "wk-13",
                          "type":  "theme",
                          "label":  "Lời hẹn mười vạn tinh binh",
                          "detail":  "Từ Hải vượt lên tình cảm thường tình, hẹn ngày rước Kiều bằng uy danh hiển hách.",
                          "quoteRef":  "Bao giờ mười vạn tinh binh / Tiếng chiêng dậy đất bóng tinh rợp đường",
                          "x":  890,
                          "y":  250,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-16",
                          "workId":  "wk-14",
                          "type":  "character",
                          "label":  "Chí Phèo",
                          "detail":  "Người nông dân lương thiện bị xã hội thực dân phong kiến đẩy vào con đường tha hóa thành con quỷ dữ làng Vũ Đại.",
                          "quoteRef":  "Hắn vừa đi vừa chửi. Bao giờ cũng thế, cứ rượu xong là hắn chửi.",
                          "x":  130,
                          "y":  200,
                          "connections":  [
                                              {
                                                  "targetId":  "node-16a",
                                                  "relationLabel":  "Bán rẻ nhân tính"
                                              },
                                              {
                                                  "targetId":  "node-16b",
                                                  "relationLabel":  "Thức tỉnh lương thiện"
                                              }
                                          ],
                          "stage":  "Khởi nguồn",
                          "stepOrder":  1,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-16a",
                          "workId":  "wk-14",
                          "type":  "character",
                          "label":  "Bá Kiến",
                          "detail":  "Kẻ thống trị lọc lõi, tàn ác đẩy Chí Phèo vào tù rồi thu nạp làm tay sai đâm thuê chém mướn.",
                          "quoteRef":  "lấy mảnh chai cào vào mặt ăn vạ",
                          "x":  340,
                          "y":  120,
                          "connections":  [
                                              {
                                                  "targetId":  "node-16d",
                                                  "relationLabel":  "Bi kịch kết thúc"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  2,
                          "mode":  "character",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-16b",
                          "workId":  "wk-14",
                          "type":  "character",
                          "label":  "Thị Nở",
                          "detail":  "Người đàn bà xấu xí nhưng có tấm lòng mộc mạc, là nhịp cầu duy nhất kéo Chí Phèo trở lại làm người.",
                          "quoteRef":  "Sau trận ốm và cuộc gặp gỡ với Thị Nở, Chí Phèo tỉnh dậy thấy lòng mơ hồ buồn.",
                          "x":  380,
                          "y":  330,
                          "connections":  [
                                              {
                                                  "targetId":  "node-16c",
                                                  "relationLabel":  "Trao tình thương"
                                              }
                                          ],
                          "stage":  "Diễn biến",
                          "stepOrder":  3,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-16c",
                          "workId":  "wk-14",
                          "type":  "detail",
                          "label":  "Bát cháo hành",
                          "detail":  "Chi tiết nghệ thuật đắt giá biểu tượng cho tình người bình dị làm tan lớp vỏ quỷ dữ và đánh thức khát vọng hoàn lương.",
                          "quoteRef":  "Rồi Thị Nở mang sang cho hắn một bát cháo hành.",
                          "x":  640,
                          "y":  220,
                          "connections":  [
                                              {
                                                  "targetId":  "node-16d",
                                                  "relationLabel":  "Bị cự tuyệt"
                                              }
                                          ],
                          "stage":  "Cao trào",
                          "stepOrder":  4,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      },
                      {
                          "id":  "node-16d",
                          "workId":  "wk-14",
                          "type":  "theme",
                          "label":  "Cái lò gạch cũ",
                          "detail":  "Hình ảnh kết cấu đầu cuối tương ứng, dự báo vòng luẩn quẩn bế tắc của người nông dân trong xã hội cũ.",
                          "quoteRef":  "thoáng thấy hiện ra hình ảnh một cái lò gạch cũ bỏ không",
                          "x":  880,
                          "y":  220,
                          "connections":  [

                                          ],
                          "stage":  "Kết cục",
                          "stepOrder":  5,
                          "mode":  "both",
                          "createdAt":  "2026-11-15T08:00:00Z",
                          "updatedAt":  "2026-12-28T06:00:00Z"
                      }
                  ],
    "outlines":  [
                     {
                         "id":  "out-1",
                         "workId":  "wk-1",
                         "createdBy":  "usr-teacher-1",
                         "title":  "Phân tích sức sống tiềm tàng của Mị trong đêm cởi trói A Phủ",
                         "promptTopic":  "Cảm nhận diễn biến tâm lý nhân vật Mị trong đêm mùa đông trên núi cao (Vợ chồng A Phủ - Tô Hoài).",
                         "sections":  [
                                          {
                                              "id":  "sec-101",
                                              "part":  "intro",
                                              "point":  "Giới thiệu nhà văn Tô Hoài, hoàn cảnh sáng tác tập Truyện Tây Bắc và vị trí đoạn trích đêm đông cứu A Phủ.",
                                              "subPoints":  [
                                                                "Tô Hoài là cây bút văn xuôi xuất sắc viết về miền núi Tây Bắc.",
                                                                "Đoạn trích đánh dấu bước ngoặt từ tự phát sang tự giác của nhân vật Mị."
                                                            ],
                                              "evidenceQuote":  "Tập Truyện Tây Bắc (1953) là kết quả chuyến đi thực tế cùng bộ đội giải phóng."
                                          },
                                          {
                                              "id":  "sec-102",
                                              "part":  "body",
                                              "point":  "Diễn biến tâm lý từ vô cảm trước nỗi đau của A Phủ đến bừng tỉnh vì giọt nước mắt.",
                                              "subPoints":  [
                                                                "Ban đầu Mị thản nhiên thổi lửa hơ tay vì bản thân cũng từng bị trói.",
                                                                "Ánh lửa bập bùng soi rõ dòng nước mắt lấp lánh của A Phủ khơi dậy nỗi xót thương và phẫn uất."
                                                            ],
                                              "evidenceQuote":  "Trời ơi, nó bắt trói đứng người ta đến chết..."
                                          },
                                          {
                                              "id":  "sec-103",
                                              "part":  "conclusion",
                                              "point":  "Khẳng định giá trị nhân đạo mới mẻ và nghệ thuật miêu tả tâm lý tinh tế của Tô Hoài.",
                                              "subPoints":  [
                                                                "Mị tự cứu mình khi cứu người.",
                                                                "Tấm gương về khát vọng tự do bất diệt của người lao động."
                                                            ],
                                              "evidenceQuote":  "A Phủ cho tôi đi! Ở đây thì chết mất."
                                          }
                                      ],
                         "createdAt":  "2026-11-15T08:00:00Z",
                         "updatedAt":  "2026-12-28T06:00:00Z"
                     },
                     {
                         "id":  "out-2",
                         "workId":  "wk-2",
                         "createdBy":  "usr-teacher-1",
                         "title":  "Nghịch lý nghệ thuật và cuộc đời trong Chiếc thuyền ngoài xa",
                         "promptTopic":  "Phân tích hai phát hiện của nghệ sĩ nhiếp ảnh Phùng và thông điệp nghệ thuật của Nguyễn Minh Châu.",
                         "sections":  [
                                          {
                                              "id":  "sec-201",
                                              "part":  "intro",
                                              "point":  "Giới thiệu Nguyễn Minh Châu — người mở đường tinh anh cho văn học Việt Nam thời kỳ đổi mới.",
                                              "subPoints":  [
                                                                "Truyện ngắn viết năm 1983 mang đậm cảm hứng thế sự - đời tư."
                                                            ],
                                              "evidenceQuote":  "Nguyễn Minh Châu là nhà văn đi tìm hạt ngọc ẩn giấu bên trong tâm hồn con người."
                                          },
                                          {
                                              "id":  "sec-202",
                                              "part":  "body",
                                              "point":  "Đối chiếu phát hiện thứ nhất (bức tranh toàn bích) và phát hiện thứ hai (cảnh bạo lực).",
                                              "subPoints":  [
                                                                "Vẻ đẹp lãng mạn của chiếc thuyền trong màn sương khiến Phùng ngỡ ngàng.",
                                                                "Sự thật phũ phàng khi con thuyền tiến vào bờ bộc lộ khoảng cách giữa mỹ cảm và hiện thực."
                                                            ],
                                              "evidenceQuote":  "Bản thân cái đẹp chính là đạo đức."
                                          },
                                          {
                                              "id":  "sec-203",
                                              "part":  "conclusion",
                                              "point":  "Tổng kết bài học về cái nhìn đa chiều dành cho người nghệ sĩ và độc giả.",
                                              "subPoints":  [
                                                                "Nghệ thuật chân chính không thể tách rời nỗi đau của con người."
                                                            ],
                                              "evidenceQuote":  "Không thể nhìn đời một cách đơn giản, xuôi chiều."
                                          }
                                      ],
                         "createdAt":  "2026-11-15T08:00:00Z",
                         "updatedAt":  "2026-12-28T06:00:00Z"
                     },
                     {
                         "id":  "out-3",
                         "workId":  "wk-3",
                         "createdBy":  "usr-teacher-2",
                         "title":  "Cảm hứng lãng mạn và bi tráng qua hình tượng người lính Tây Tiến",
                         "promptTopic":  "Phân tích đoạn thơ khắc họa chân dung người lính Tây Tiến (Tây Tiến đoàn binh không mọc tóc...).",
                         "sections":  [
                                          {
                                              "id":  "sec-301",
                                              "part":  "intro",
                                              "point":  "Giới thiệu Quang Dũng và hoàn cảnh ra đời bài thơ Tây Tiến tại Phù Lưu Chanh (1948).",
                                              "subPoints":  [
                                                                "Nỗi nhớ chơi vơi xuyên suốt tác phẩm."
                                                            ],
                                              "evidenceQuote":  "Sông Mã xa rồi Tây Tiến ơi!"
                                          },
                                          {
                                              "id":  "sec-302",
                                              "part":  "body",
                                              "point":  "Vẻ đẹp ngoại hình dị thường hòa quyện cùng tâm hồn hào hoa, lý tưởng cao đẹp.",
                                              "subPoints":  [
                                                                "Diện mạo \u0027không mọc tóc\u0027, \u0027xanh màu lá\u0027 do sốt rét rừng nhưng vẫn toát lên khí thế \u0027dữ oai hùm\u0027.",
                                                                "Trái tim hướng về Hà Nội và sự hy sinh thanh thản \u0027Áo bào thay chiếu anh về đất\u0027."
                                                            ],
                                              "evidenceQuote":  "Chiến trường đi chẳng tiếc đời xanh."
                                          },
                                          {
                                              "id":  "sec-303",
                                              "part":  "conclusion",
                                              "point":  "Đánh giá thành công của bút pháp lãng mạn kết hợp âm hưởng bi tráng sử thi.",
                                              "subPoints":  [
                                                                "Khắc tạc tượng đài bất tử về anh bộ đội Cụ Hồ thời chống Pháp."
                                                            ],
                                              "evidenceQuote":  "Tây Tiến người đi không hẹn ước."
                                          }
                                      ],
                         "createdAt":  "2026-11-15T08:00:00Z",
                         "updatedAt":  "2026-12-28T06:00:00Z"
                     },
                     {
                         "id":  "out-4",
                         "workId":  "wk-4",
                         "createdBy":  "usr-student-1",
                         "title":  "Vẻ đẹp tâm hồn người phụ nữ đang yêu trong bài thơ Sóng",
                         "promptTopic":  "Cảm nhận vẻ đẹp nữ tính, truyền thống và hiện đại của cái tôi trữ tình qua bốn khổ đầu bài thơ Sóng.",
                         "sections":  [
                                          {
                                              "id":  "sec-401",
                                              "part":  "intro",
                                              "point":  "Giới thiệu nữ sĩ Xuân Quỳnh và thi phẩm tiêu biểu viết tại vùng biển Diêm Điền (1967).",
                                              "subPoints":  [
                                                                "Âm điệu năm chữ mô phỏng nhịp sóng vỗ dạt dào."
                                                            ],
                                              "evidenceQuote":  "Dữ dội và dịu êm / Ồn ào và lặng lẽ."
                                          },
                                          {
                                              "id":  "sec-402",
                                              "part":  "body",
                                              "point":  "Phân tích trạng thái tâm lý đối cực và hành trình chủ động đi tìm tình yêu lớn.",
                                              "subPoints":  [
                                                                "Sóng vượt khỏi dòng sông chật hẹp để ra biển khơi bao la.",
                                                                "Tình yêu gắn liền với khát vọng tuổi trẻ và câu hỏi muôn thuở về cội nguồn cảm xúc."
                                                            ],
                                              "evidenceQuote":  "Em cũng không biết nữa / Khi nào ta yêu nhau."
                                          },
                                          {
                                              "id":  "sec-403",
                                              "part":  "conclusion",
                                              "point":  "Khái quát sức sống bền bỉ của bài thơ trong nền thơ ca hiện đại Việt Nam.",
                                              "subPoints":  [
                                                                "Sự hòa quyện giữa nét dịu dàng truyền thống và bản lĩnh tự chủ hiện đại."
                                                            ],
                                              "evidenceQuote":  "Làm sao được tan ra thành trăm con sóng nhỏ."
                                          }
                                      ],
                         "createdAt":  "2026-11-15T08:00:00Z",
                         "updatedAt":  "2026-12-28T06:00:00Z"
                     },
                     {
                         "id":  "out-5",
                         "workId":  "wk-5",
                         "createdBy":  "usr-teacher-2",
                         "title":  "Tình huống truyện độc đáo và giá trị nhân đạo trong Vợ nhặt",
                         "promptTopic":  "Phân tích ý nghĩa nhân văn của chi tiết bữa cơm ngày đói trong truyện ngắn Vợ nhặt.",
                         "sections":  [
                                          {
                                              "id":  "sec-501",
                                              "part":  "intro",
                                              "point":  "Giới thiệu nhà văn Kim Lân và bối cảnh nạn đói khủng khiếp năm 1945.",
                                              "subPoints":  [
                                                                "Tình huống Tràng \u0027nhặt\u0027 được vợ vừa bi hài vừa cảm động."
                                                            ],
                                              "evidenceQuote":  "Người chết như ngả rạ..."
                                          },
                                          {
                                              "id":  "sec-502",
                                              "part":  "body",
                                              "point":  "Tình mẫu tử của bà cụ Tứ và không khí ấm áp đối lập với sự tàn khốc của miếng cháo cám.",
                                              "subPoints":  [
                                                                "Lời động viên đầy lạc quan của bà cụ Tứ dành cho đôi vợ chồng trẻ.",
                                                                "Hình ảnh lá cờ đỏ mở ra hướng đi mới thoát khỏi cảnh tối tăm."
                                                            ],
                                              "evidenceQuote":  "Chè khoán đây, ngon đáo để cơ."
                                          },
                                          {
                                              "id":  "sec-503",
                                              "part":  "conclusion",
                                              "point":  "Khẳng định tài năng kể chuyện tự nhiên, ngôn ngữ mộc mạc giàu sức gợi của Kim Lân.",
                                              "subPoints":  [
                                                                "Niềm tin vào phẩm chất tốt đẹp của người nông dân."
                                                            ],
                                              "evidenceQuote":  "Trong óc Tràng vẫn thấy đám người đói và lá cờ đỏ bay phấp phới."
                                          }
                                      ],
                         "createdAt":  "2026-11-15T08:00:00Z",
                         "updatedAt":  "2026-12-28T06:00:00Z"
                     },
                     {
                         "id":  "out-6",
                         "workId":  "wk-6",
                         "createdBy":  "usr-student-3",
                         "title":  "Chất tài hoa nghệ sĩ của ông lái đò Sông Đà",
                         "promptTopic":  "Phân tích hình tượng người lái đò trong cuộc vượt thạch trận trên sông Đà (Nguyễn Tuân).",
                         "sections":  [
                                          {
                                              "id":  "sec-601",
                                              "part":  "intro",
                                              "point":  "Giới thiệu phong cách nghệ thuật độc đáo, uyên bác của Nguyễn Tuân sau Cách mạng tháng Tám.",
                                              "subPoints":  [
                                                                "Chuyển hướng đi tìm cái đẹp từ lớp người vang bóng sang người lao động mới."
                                                            ],
                                              "evidenceQuote":  "Tập tùy bút Sông Đà (1960)."
                                          },
                                          {
                                              "id":  "sec-602",
                                              "part":  "body",
                                              "point":  "Trí dũng tuyệt vời của ông lái đò trước ba trùng vi thạch trận hung bạo.",
                                              "subPoints":  [
                                                                "Nắm chắc binh pháp của thần sông thần đá.",
                                                                "Cưỡi lên thác Sông Đà như cưỡi hổ, giữ nhịp chèo điêu luyện dù mang thương tích."
                                                            ],
                                              "evidenceQuote":  "Nắm chặt được cái bờm sóng đúng luồng rồi, ông đò ghì cương lái..."
                                          },
                                          {
                                              "id":  "sec-603",
                                              "part":  "conclusion",
                                              "point":  "Khẳng định đóng góp của Nguyễn Tuân trong việc tôn vinh vẻ đẹp bình dị nhưng phi thường.",
                                              "subPoints":  [
                                                                "Vốn từ vựng phong phú kết hợp kiến thức quân sự, điện ảnh, thể thao."
                                                            ],
                                              "evidenceQuote":  "Thứ vàng mười của tâm hồn Tây Bắc."
                                          }
                                      ],
                         "createdAt":  "2026-11-15T08:00:00Z",
                         "updatedAt":  "2026-12-28T06:00:00Z"
                     }
                 ],
    "writingTasks":  [
                         {
                             "id":  "tsk-1",
                             "workId":  "wk-1",
                             "teacherId":  "usr-teacher-1",
                             "taskType":  "essay",
                             "title":  "Nghị luận: Sức sống tiềm tàng của nhân vật Mị trong đêm mùa xuân",
                             "promptDetail":  "Anh/chị hãy viết bài văn khoảng 600–800 chữ phân tích diễn biến tâm trạng và hành động của Mị trong đêm tình mùa xuân ở Hồng Ngài (Vợ chồng A Phủ - Tô Hoài).",
                             "classTarget":  "12A1",
                             "classCode":  "VF-12A1",
                             "durationMinutes":  60,
                             "deadline":  "2026-12-15T23:59:00Z",
                             "maxScore":  10,
                             "status":  "open",
                             "type":  "assignment",
                             "examCode":  null,
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-2",
                             "workId":  "wk-2",
                             "teacherId":  "usr-teacher-1",
                             "taskType":  "excerpt_analysis",
                             "title":  "Phân tích lời tự bạch của người đàn bà hàng chài tại tòa án huyện",
                             "promptDetail":  "Làm rõ vẻ đẹp khuất lấp của người đàn bà hàng chài và thông điệp nghệ thuật Nguyễn Minh Châu gửi gắm qua đoạn đối thoại tại tòa án huyện.",
                             "classTarget":  "12A1, 12A2",
                             "classCode":  "VF-12A1, VF-12A2",
                             "durationMinutes":  45,
                             "deadline":  "2026-12-20T23:59:00Z",
                             "maxScore":  10,
                             "status":  "open",
                             "type":  "assignment",
                             "examCode":  null,
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-3",
                             "workId":  "wk-3",
                             "teacherId":  "usr-teacher-2",
                             "taskType":  "outline",
                             "title":  "Lập dàn ý chi tiết: Bức tranh thiên nhiên Tây Bắc trong 14 câu đầu Tây Tiến",
                             "promptDetail":  "Xây dựng dàn ý 3 phần phân tích sự kết hợp hài hòa giữa nét vẽ gân guốc, dữ dội và nét bút mềm mại, thơ mộng trong đoạn mở đầu bài thơ Tây Tiến.",
                             "classTarget":  "12A3",
                             "classCode":  "VF-12A3",
                             "durationMinutes":  30,
                             "deadline":  "2026-12-18T23:59:00Z",
                             "maxScore":  10,
                             "status":  "open",
                             "type":  "assignment",
                             "examCode":  null,
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-4",
                             "workId":  "wk-4",
                             "teacherId":  "usr-teacher-1",
                             "taskType":  "essay",
                             "title":  "Nghị luận về khát vọng tình yêu vĩnh cửu trong 3 khổ cuối bài Sóng",
                             "promptDetail":  "Từ hình tượng \u0027sóng\u0027 và \u0027biển lớn tình yêu\u0027, hãy bình luận quan niệm sống và yêu tích cực của nhà thơ Xuân Quỳnh.",
                             "classTarget":  "12A2",
                             "classCode":  "VF-12A2",
                             "durationMinutes":  60,
                             "deadline":  "2026-12-22T23:59:00Z",
                             "maxScore":  10,
                             "status":  "open",
                             "type":  "assignment",
                             "examCode":  null,
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-5",
                             "workId":  "wk-5",
                             "teacherId":  "usr-teacher-2",
                             "taskType":  "quiz",
                             "title":  "Luyện tập tổng hợp: Tình huống truyện \u0026 Nhân vật trong Vợ nhặt",
                             "promptDetail":  "Hoàn thành bộ câu hỏi trắc nghiệm, điền khuyết dẫn chứng và giải thích ý nghĩa chi tiết bữa cơm ngày đói.",
                             "classTarget":  "12A3",
                             "classCode":  "VF-12A3",
                             "durationMinutes":  20,
                             "deadline":  "2026-11-28T23:59:00Z",
                             "maxScore":  10,
                             "status":  "closed",
                             "type":  "assignment",
                             "examCode":  null,
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-6",
                             "workId":  "wk-6",
                             "teacherId":  "usr-teacher-2",
                             "taskType":  "excerpt_analysis",
                             "title":  "Vẻ đẹp trữ tình của dòng sông Đà qua góc nhìn tài hoa Nguyễn Tuân",
                             "promptDetail":  "Viết đoạn văn nghị luận (400 chữ) phân tích hình ảnh Sông Đà như một cố nhân đầy chất thơ ở phần cuối thiên tùy bút.",
                             "classTarget":  "11A1",
                             "classCode":  "VF-11A1",
                             "durationMinutes":  40,
                             "deadline":  "2026-11-25T23:59:00Z",
                             "maxScore":  10,
                             "status":  "closed",
                             "type":  "assignment",
                             "examCode":  null,
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-exam-1",
                             "title":  "Kiểm tra Giữa kì I: Phân tích hình tượng nhân vật Mị (Vợ chồng A Phủ)",
                             "workId":  "wk-1",
                             "classCode":  "VF-12A1",
                             "teacherId":  "usr-teacher-1",
                             "type":  "exam",
                             "examCode":  "GK1-12A1",
                             "durationMinutes":  45,
                             "deadline":  "2026-12-30",
                             "status":  "open",
                             "prompt":  "Phân tích sức sống tiềm tàng và khát vọng tự do của nhân vật Mị trong đêm tình mùa xuân ở Hồng Ngài.",
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         },
                         {
                             "id":  "tsk-exam-2",
                             "title":  "Kiểm tra Cuối kì I: Vẻ đẹp người lính Tây Tiến qua đoạn thơ thứ nhất",
                             "workId":  "wk-3",
                             "classCode":  "VF-12A2, VF-12A3",
                             "teacherId":  "usr-teacher-2",
                             "type":  "exam",
                             "examCode":  "CK1-VAN12",
                             "durationMinutes":  60,
                             "deadline":  "2026-12-31",
                             "status":  "open",
                             "prompt":  "Cảm nhận về bức tranh thiên nhiên miền Tây Bắc hùng vĩ, dữ dội và hình tượng người lính Tây Tiến trong 14 câu thơ đầu.",
                             "createdAt":  "2026-11-15T08:00:00Z",
                             "updatedAt":  "2026-12-28T06:00:00Z"
                         }
                     ],
    "essaySubmissions":  [
                             {
                                 "id":  "sub-1",
                                 "taskId":  "tsk-1",
                                 "studentId":  "usr-student-1",
                                 "content":  "Trong bức tranh hiện thực miền núi Tây Bắc của Tô Hoài, đêm tình mùa xuân ở Hồng Ngài là khoảnh khắc bùng cháy rực rỡ nhất của sức sống tiềm tàng nơi cô Mị. Ban đầu, Mị dường như đã tê liệt mọi giác quan sau những năm tháng làm con dâu gạt nợ, sống lùi lũi bên ô cửa sổ mờ mờ trăng trắng. Thế nhưng, tiếng sáo gọi bạn thiết tha vọng lại từ đầu làng đã len lỏi vào tâm thức, đánh thức một cô Mị từng thổi lá hay như thổi sáo. Hành động lén lấy hũ rượu uống ực từng bát không chỉ là men say thể xác mà là men phản kháng nuốt trọn đắng cay để tìm lại tuổi trẻ. Khi Mị sửa soạn váy áo chuẩn bị đi chơi, dù bị A Sử trói đứng bằng cả thúng sợi đay, hồn Mị vẫn bay theo những cuộc chơi rộn rã tiếng sáo. Chính sự đối lập giữa thể xác bị giam cầm và tâm hồn tự do đã khẳng định sức mạnh nhân bản bất khuất mà không cường quyền nào dập tắt nổi.",
                                 "wordCount":  182,
                                 "status":  "graded",
                                 "submittedAt":  "2026-11-20T19:45:00Z",
                                 "scores":  {
                                                "content":  3.5,
                                                "structure":  2.75,
                                                "expression":  2.75,
                                                "total":  9.0
                                            },
                                 "teacherFeedback":  "Bài viết nắm chắc diễn biến tâm lý, dẫn chứng tinh tế và diễn đạt giàu cảm xúc. Cần mở rộng thêm phần đánh giá nghệ thuật miêu tả nội tâm của Tô Hoài ở kết bài.",
                                 "quickTags":  [
                                                   "Dẫn chứng chuẩn",
                                                   "Lập luận chặt chẽ",
                                                   "Giàu chất văn"
                                               ],
                                 "classCode":  "VF-12A1",
                                 "createdAt":  "2026-11-20T19:45:00Z",
                                 "updatedAt":  "2026-12-28T06:00:00Z"
                             },
                             {
                                 "id":  "sub-2",
                                 "taskId":  "tsk-1",
                                 "studentId":  "usr-student-2",
                                 "content":  "Nhân vật Mị trong Vợ chồng A Phủ ban đầu chịu nhiều áp bức từ gia đình thống lý Pá Tra. Vào mùa xuân, khi nghe thấy tiếng sáo, Mị nhớ lại ngày xưa và uống rượu rất nhiều. Sau đó Mị muốn đi chơi Tết nhưng bị A Sử trói lại trong buồng tối. Tuy vậy trong lòng Mị vẫn hướng về tiếng sáo và những ngày tháng tự do.",
                                 "wordCount":  68,
                                 "status":  "submitted",
                                 "submittedAt":  "2026-11-29T21:10:00Z",
                                 "scores":  null,
                                 "teacherFeedback":  "",
                                 "quickTags":  [

                                               ],
                                 "classCode":  "VF-12A1",
                                 "createdAt":  "2026-11-29T21:10:00Z",
                                 "updatedAt":  "2026-12-28T06:00:00Z"
                             },
                             {
                                 "id":  "sub-3",
                                 "taskId":  "tsk-2",
                                 "studentId":  "usr-student-3",
                                 "content":  "Tại tòa án huyện, hình ảnh người đàn bà hàng chài đã tạo nên một cuộc đảo chiều nhận thức mạnh mẽ cho nghệ sĩ Phùng và chánh án Đẩu. Khác với vẻ lam lũ, cam chịu khi bị chồng đánh trên bãi biển, trước công đường chị hiện lên với sự từng trải và bao dung sâu sắc. Chị từ chối ly hôn không phải vì ngu muội mà bởi tình mẫu tử thiêng liêng: trên chiếc thuyền chài giữa biển động, gia đình cần có bàn tay người đàn ông chèo chống lúc phong ba. Lời bộc bạch mộc mạc ấy chứng minh cuộc đời phức tạp hơn mọi giáo điều lý thuyết, buộc người nghệ sĩ phải bước ra khỏi khung hình hoàn mỹ để chạm tới nỗi đau thật của nhân sinh.",
                                 "wordCount":  141,
                                 "status":  "graded",
                                 "submittedAt":  "2026-11-22T15:30:00Z",
                                 "scores":  {
                                                "content":  3.75,
                                                "structure":  2.5,
                                                "expression":  2.75,
                                                "total":  9.0
                                            },
                                 "teacherFeedback":  "Phân tích rất trúng trọng tâm nghịch lý nhận thức. Bố cục rõ ràng, câu văn sáng.",
                                 "quickTags":  [
                                                   "Sâu sắc",
                                                   "Đúng trọng tâm"
                                               ],
                                 "classCode":  "VF-12A1",
                                 "createdAt":  "2026-11-22T15:30:00Z",
                                 "updatedAt":  "2026-12-28T06:00:00Z"
                             },
                             {
                                 "id":  "sub-4",
                                 "taskId":  "tsk-3",
                                 "studentId":  "usr-student-4",
                                 "content":  "Quang Dũng mở đầu bài thơ Tây Tiến bằng nỗi nhớ chơi vơi gắn với dòng sông Mã và địa danh miền Tây Bắc. Các câu thơ sử dụng nhiều thanh trắc gợi cảm giác hiểm trở của dốc núi dựng đứng...",
                                 "wordCount":  42,
                                 "status":  "draft",
                                 "submittedAt":  null,
                                 "scores":  null,
                                 "teacherFeedback":  "",
                                 "quickTags":  [

                                               ],
                                 "classCode":  "VF-12A3",
                                 "createdAt":  "2026-11-15T08:00:00Z",
                                 "updatedAt":  "2026-12-28T06:00:00Z"
                             },
                             {
                                 "id":  "sub-5",
                                 "taskId":  "tsk-5",
                                 "studentId":  "usr-student-4",
                                 "content":  "Tình huống Tràng nhặt được vợ giữa nạn đói năm 1945 tưởng chừng phi lý nhưng lại rất hợp lý trong hoàn cảnh cùng cực lúc bấy giờ. Khi cái đói đẩy giá trị con người xuống rẻ mạt như rơm rác, hành động cưu mang một người đàn bà xa lạ thể hiện lòng nhân hậu mộc mạc của Tràng và khát vọng bám víu sự sống của người phụ nữ không tên.",
                                 "wordCount":  76,
                                 "status":  "graded",
                                 "submittedAt":  "2026-11-26T20:00:00Z",
                                 "scores":  {
                                                "content":  2.75,
                                                "structure":  2.0,
                                                "expression":  2.25,
                                                "total":  7.0
                                            },
                                 "teacherFeedback":  "Hiểu đúng ý nghĩa nhân đạo của tình huống truyện nhưng phân tích còn ngắn, cần trích dẫn thêm chi tiết đối thoại và phản ứng của bà cụ Tứ.",
                                 "quickTags":  [
                                                   "Đúng hướng",
                                                   "Cần mở rộng dẫn chứng"
                                               ],
                                 "classCode":  "VF-12A3",
                                 "createdAt":  "2026-11-26T20:00:00Z",
                                 "updatedAt":  "2026-12-28T06:00:00Z"
                             },
                             {
                                 "id":  "sub-6",
                                 "taskId":  "tsk-4",
                                 "studentId":  "usr-student-1",
                                 "content":  "Ở ba khổ cuối bài thơ Sóng, Xuân Quỳnh chuyển từ nỗi nhớ không gian sang sự chiêm nghiệm sâu sắc về quy luật thời gian và hữu hạn của kiếp người. Trước biển rộng trời cao, nữ sĩ bộc lộ khát vọng được \u0027tan ra thành trăm con sóng nhỏ\u0027 để hòa nhập tình yêu cá nhân vào tình yêu vĩnh cửu của nhân loại.",
                                 "wordCount":  65,
                                 "status":  "submitted",
                                 "submittedAt":  "2026-11-30T10:15:00Z",
                                 "scores":  null,
                                 "teacherFeedback":  "",
                                 "quickTags":  [

                                               ],
                                 "classCode":  "VF-12A2",
                                 "createdAt":  "2026-11-30T10:15:00Z",
                                 "updatedAt":  "2026-12-28T06:00:00Z"
                             }
                         ],
    "quizResults":  [
                        {
                            "id":  "qz-1",
                            "workId":  "wk-1",
                            "studentId":  "usr-student-1",
                            "score":  9,
                            "totalQuestions":  10,
                            "skillBreakdown":  {
                                                   "reading":  95,
                                                   "character":  90,
                                                   "artDevice":  85
                                               },
                            "completedAt":  "2026-11-18T14:20:00Z",
                            "createdAt":  "2026-11-18T14:20:00Z",
                            "updatedAt":  "2026-12-28T06:00:00Z"
                        },
                        {
                            "id":  "qz-2",
                            "workId":  "wk-2",
                            "studentId":  "usr-student-1",
                            "score":  8,
                            "totalQuestions":  10,
                            "skillBreakdown":  {
                                                   "reading":  85,
                                                   "character":  80,
                                                   "artDevice":  75
                                               },
                            "completedAt":  "2026-11-21T16:45:00Z",
                            "createdAt":  "2026-11-21T16:45:00Z",
                            "updatedAt":  "2026-12-28T06:00:00Z"
                        },
                        {
                            "id":  "qz-3",
                            "workId":  "wk-3",
                            "studentId":  "usr-student-2",
                            "score":  7,
                            "totalQuestions":  10,
                            "skillBreakdown":  {
                                                   "reading":  75,
                                                   "character":  70,
                                                   "artDevice":  65
                                               },
                            "completedAt":  "2026-11-23T09:10:00Z",
                            "createdAt":  "2026-11-23T09:10:00Z",
                            "updatedAt":  "2026-12-28T06:00:00Z"
                        },
                        {
                            "id":  "qz-4",
                            "workId":  "wk-4",
                            "studentId":  "usr-student-3",
                            "score":  10,
                            "totalQuestions":  10,
                            "skillBreakdown":  {
                                                   "reading":  100,
                                                   "character":  100,
                                                   "artDevice":  100
                                               },
                            "completedAt":  "2026-11-24T11:30:00Z",
                            "createdAt":  "2026-11-24T11:30:00Z",
                            "updatedAt":  "2026-12-28T06:00:00Z"
                        },
                        {
                            "id":  "qz-5",
                            "workId":  "wk-5",
                            "studentId":  "usr-student-4",
                            "score":  6,
                            "totalQuestions":  10,
                            "skillBreakdown":  {
                                                   "reading":  70,
                                                   "character":  60,
                                                   "artDevice":  50
                                               },
                            "completedAt":  "2026-11-25T19:00:00Z",
                            "createdAt":  "2026-11-25T19:00:00Z",
                            "updatedAt":  "2026-12-28T06:00:00Z"
                        },
                        {
                            "id":  "qz-6",
                            "workId":  "wk-6",
                            "studentId":  "usr-student-3",
                            "score":  9,
                            "totalQuestions":  10,
                            "skillBreakdown":  {
                                                   "reading":  90,
                                                   "character":  88,
                                                   "artDevice":  92
                                               },
                            "completedAt":  "2026-11-27T20:15:00Z",
                            "createdAt":  "2026-11-27T20:15:00Z",
                            "updatedAt":  "2026-12-28T06:00:00Z"
                        }
                    ]
};

  let detectedMode = null;
  let modeCheckPromise = null;

  function cloneData(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function getLocalDb() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('[VanFlowAPI] Unable to read localStorage, using seed.', err);
    }
    const seed = cloneData(DEFAULT_SEED_DATA);
    seed._schemaV2 = true;
    seed._schemaV3 = true;
    seed._schemaV5 = true;
    saveLocalDb(seed);
    return seed;
  }

  function saveLocalDb(db) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      console.warn('[VanFlowAPI] Unable to write localStorage.', err);
    }
  }

  function resolveDbJsonCandidates() {
    const candidates = [];
    if (typeof document !== 'undefined' && document.body && document.body.dataset && document.body.dataset.basePath) {
      const cleanBase = document.body.dataset.basePath.replace(/\/+$/, '');
      candidates.push(cleanBase + '/db.json');
    }
    const pathname = (global.location && global.location.pathname) || '';
    if (pathname.indexOf('/pages/') !== -1) {
      candidates.push('../db.json', './db.json');
    } else {
      candidates.push('./db.json', '../db.json');
    }
    return candidates.filter(function (item, idx, arr) { return arr.indexOf(item) === idx; });
  }

  async function trySeedFromDbJson() {
    if (global.location && global.location.protocol === 'file:') {
      return null;
    }
    const candidates = resolveDbJsonCandidates();
    for (let i = 0; i < candidates.length; i++) {
      try {
        const res = await fetch(candidates[i], { cache: 'no-store' });
        if (res && res.ok) {
          const json = await res.json();
          if (json && typeof json === 'object' && Array.isArray(json.works)) {
            return json;
          }
        }
      } catch (_) {}
    }
    return null;
  }

  function hasLegacySyntheticContent(db) {
    if (!db || !Array.isArray(db.works)) return false;
    return db.works.some(function (w) {
      const c = String(w && w.content ? w.content : '');
      return c.indexOf('[Khởi nguồn]') !== -1 || c.indexOf('Ngữ liệu trọng tâm:') !== -1 || c.indexOf('Khái quát tác phẩm:') !== -1;
    });
  }

  function migrateLocalDb(db, freshSeed) {
    if (!db || typeof db !== 'object') return db;
    const sourceSeed = (freshSeed && typeof freshSeed === 'object') ? freshSeed : DEFAULT_SEED_DATA;
    const needsV2 = !db._schemaV2;
    const needsWorksRefresh = !db._schemaV3 || hasLegacySyntheticContent(db);
    const needsV5 = !db._schemaV5;

    if (!needsV2 && !needsWorksRefresh && !needsV5) return db;

    if (needsWorksRefresh) {
      if (Array.isArray(sourceSeed.works) && sourceSeed.works.length) {
        db.works = cloneData(sourceSeed.works);
      }
      db._schemaV3 = true;
    } else if (needsV5 && Array.isArray(sourceSeed.works) && Array.isArray(db.works)) {
      const seedWorkMap = {};
      sourceSeed.works.forEach(function (sw) { if (sw && sw.id) seedWorkMap[sw.id] = sw; });
      db.works.forEach(function (w) {
        const sw = w && seedWorkMap[w.id];
        if (!sw) return;
        if (sw.interactiveLab && (!w.interactiveLab || !Array.isArray(w.interactiveLab.scenes) || sw.interactiveLab.scenes.length > w.interactiveLab.scenes.length)) {
          w.interactiveLab = cloneData(sw.interactiveLab);
        }
        if (w.fullTextUrl === undefined) w.fullTextUrl = sw.fullTextUrl || '';
        if (!w.updatedAt) w.updatedAt = sw.updatedAt || new Date().toISOString();
      });
      sourceSeed.works.forEach(function (sw) {
        if (!db.works.some(function (w) { return w.id === sw.id; })) {
          db.works.push(cloneData(sw));
        }
      });
    }

    if (needsV2 || needsV5) {
      if (Array.isArray(sourceSeed.workNodes)) {
        if (!Array.isArray(db.workNodes) || db.workNodes.length < sourceSeed.workNodes.length) {
          db.workNodes = cloneData(sourceSeed.workNodes);
        }
      }
      if (Array.isArray(sourceSeed.characters)) {
        if (!Array.isArray(db.characters)) db.characters = [];
        sourceSeed.characters.forEach(function (sc) {
          if (!db.characters.some(function (c) { return c.id === sc.id; })) {
            db.characters.push(cloneData(sc));
          }
        });
      }
      if (Array.isArray(sourceSeed.systemUpdates)) {
        db.systemUpdates = cloneData(sourceSeed.systemUpdates);
      }
      if (Array.isArray(db.classes)) {
        const seedClassMap = {};
        (sourceSeed.classes || []).forEach(function (sc) { if (sc && sc.id) seedClassMap[sc.id] = sc; });
        db.classes = db.classes.map(function (c) {
          const copy = Object.assign({}, c);
          copy.code = normalizeClassText(copy.code);
          if (seedClassMap[copy.id] && /VH10/.test(String(c.name || ''))) {
            copy.name = seedClassMap[copy.id].name;
          } else {
            copy.name = normalizeClassText(copy.name);
          }
          return copy;
        });
      }
      if (Array.isArray(db.users)) {
        db.users = db.users.map(function (u) {
          const copy = Object.assign({}, u);
          if (!Array.isArray(copy.classCodes)) copy.classCodes = [];
          copy.classCodes = copy.classCodes.map(normalizeClassText);
          copy.class = normalizeClassText(copy.class);
          if (copy.role !== 'admin' && copy.classCodes.length === 0) {
            copy.class = 'Chưa có';
          }
          return copy;
        });
      }
      if (!Array.isArray(db.writingTasks)) db.writingTasks = [];
      db.writingTasks = db.writingTasks.map(function (t) {
        const copy = Object.assign({ type: 'assignment', examCode: null, status: 'open' }, t);
        copy.classTarget = normalizeClassText(copy.classTarget);
        copy.classCode = normalizeClassText(copy.classCode);
        copy.examCode = normalizeClassText(copy.examCode);
        return copy;
      });
      (sourceSeed.writingTasks || []).forEach(function (seedTask) {
        if (!db.writingTasks.some(function (t) { return t.id === seedTask.id; })) {
          db.writingTasks.push(cloneData(seedTask));
        }
      });
      const validTaskIds = new Set(db.writingTasks.map(function (t) { return t.id; }));
      const fallbackTaskId = db.writingTasks[0] ? db.writingTasks[0].id : 'tsk-1';
      if (Array.isArray(db.essaySubmissions)) {
        db.essaySubmissions = db.essaySubmissions.map(function (s) {
          const copy = Object.assign({}, s);
          if (!validTaskIds.has(copy.taskId)) copy.taskId = fallbackTaskId;
          copy.classCode = normalizeClassText(copy.classCode);
          return copy;
        });
      }
      if (Array.isArray(db.notifications)) {
        db.notifications = db.notifications.map(function (n) {
          const copy = Object.assign({}, n);
          copy.title = normalizeClassText(copy.title);
          copy.message = normalizeClassText(copy.message);
          return copy;
        });
      }
      db._schemaV2 = true;
      db._schemaV5 = true;
    }

    saveLocalDb(db);
    return db;
  }

  async function ensureLocalSeed() {
    try {
      const existing = global.localStorage.getItem(STORAGE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing);
        if (
          parsed &&
          typeof parsed === 'object' &&
          Array.isArray(parsed.works) &&
          Array.isArray(parsed.workNodes)
        ) {
          let fetchedSeed = null;
          if (!parsed._schemaV3 || !parsed._schemaV5 || hasLegacySyntheticContent(parsed)) {
            fetchedSeed = await trySeedFromDbJson();
          }
          return migrateLocalDb(parsed, fetchedSeed);
        }
      }
    } catch (_) {}
    const fetched = await trySeedFromDbJson();
    if (fetched) return migrateLocalDb(fetched, fetched);
    const seed = cloneData(DEFAULT_SEED_DATA);
    seed._schemaV2 = true;
    seed._schemaV3 = true;
    seed._schemaV5 = true;
    saveLocalDb(seed);
    return seed;
  }

  function isLocalhostOrigin() {
    if (!global.location) return false;
    const host = String(global.location.hostname || '').toLowerCase();
    const proto = String(global.location.protocol || '').toLowerCase();
    return (proto === 'http:' || proto === 'https:') && (host === 'localhost' || host === '127.0.0.1');
  }

  async function detectServer(forceRefresh) {
    if (detectedMode && !forceRefresh) return detectedMode;
    if (modeCheckPromise && !forceRefresh) return modeCheckPromise;

    modeCheckPromise = (async function () {
      if (isLocalhostOrigin()) {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(function () { controller.abort(); }, SERVER_TIMEOUT_MS) : null;
        try {
          const response = await fetch(API_BASE_URL + '/genres?_limit=1', {
            method: 'GET',
            signal: controller ? controller.signal : undefined
          });
          if (timer) clearTimeout(timer);
          if (response.ok) {
            detectedMode = 'json-server';
            return detectedMode;
          }
        } catch (_) {
          if (timer) clearTimeout(timer);
        }
      }

      await ensureLocalSeed();
      detectedMode = 'local-storage';
      return detectedMode;
    })();

    try {
      return await modeCheckPromise;
    } finally {
      modeCheckPromise = null;
    }
  }

  function buildQueryString(filters) {
    if (!filters || typeof filters !== 'object') return '';
    const params = new URLSearchParams();
    Object.keys(filters).forEach(function (key) {
      const val = filters[key];
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, String(val));
      }
    });
    const qs = params.toString();
    return qs ? '?' + qs : '';
  }

  function matchesFilters(item, filters) {
    if (!filters || typeof filters !== 'object') return true;
    return Object.keys(filters).every(function (key) {
      const expected = filters[key];
      if (expected === undefined || expected === null || expected === '') return true;
      if (key === 'q') {
        const needle = String(expected).toLowerCase();
        const plainValues = Object.values(item)
          .map(function (val) {
            if (val === null || val === undefined) return '';
            if (typeof val === 'string') return val.replace(/<[^>]*>/g, ' ');
            return JSON.stringify(val);
          })
          .join(' ')
          .toLowerCase();
        return plainValues.indexOf(needle) !== -1;
      }
      return String(item[key]) === String(expected);
    });
  }

  function generateId(resource) {
    const prefix = String(resource || 'item').slice(0, 3).toLowerCase();
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  async function requestServer(path, options) {
    const res = await fetch(API_BASE_URL + path, Object.assign({
      headers: { 'Content-Type': 'application/json' }
    }, options));
    if (!res.ok) {
      const err = new Error('HTTP ' + res.status + ' khi gọi ' + path);
      err.status = res.status;
      throw err;
    }
    if (res.status === 204) return null;
    return res.json();
  }

  async function getAll(resource, filters) {
    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        return await requestServer('/' + resource + buildQueryString(filters), { method: 'GET' });
      } catch (err) {
        console.warn('[VanFlowAPI] Fallback to localStorage on getAll:', err.message);
        detectedMode = 'local-storage';
      }
    }
    const db = getLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    return cloneData(list.filter(function (item) {
      return matchesFilters(item, filters);
    }));
  }

  async function getById(resource, id) {
    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        return await requestServer('/' + resource + '/' + encodeURIComponent(id), { method: 'GET' });
      } catch (err) {
        if (err && err.status === 404) throw err;
        console.warn('[VanFlowAPI] Fallback to localStorage on getById:', err.message);
        detectedMode = 'local-storage';
      }
    }
    const db = getLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    const found = list.find(function (item) { return String(item.id) === String(id); });
    if (!found) throw new Error('Không tìm thấy bản ghi ' + id + ' trong ' + resource);
    return cloneData(found);
  }

  async function create(resource, payload) {
    const nowIso = new Date().toISOString();
    const record = Object.assign({}, payload);
    if (!record.id) record.id = generateId(resource);
    if (!record.createdAt) record.createdAt = nowIso;
    record.updatedAt = nowIso;

    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        return await requestServer('/' + resource, { method: 'POST', body: JSON.stringify(record) });
      } catch (err) {
        console.warn('[VanFlowAPI] Fallback to localStorage on create:', err.message);
        detectedMode = 'local-storage';
      }
    }

    const db = getLocalDb();
    if (!Array.isArray(db[resource])) db[resource] = [];
    db[resource].push(record);
    saveLocalDb(db);
    return cloneData(record);
  }

  async function update(resource, id, patch) {
    const patchWithTs = Object.assign({}, patch, { updatedAt: new Date().toISOString() });
    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        return await requestServer('/' + resource + '/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify(patchWithTs) });
      } catch (err) {
        if (err && err.status === 404) throw err;
        console.warn('[VanFlowAPI] Fallback to localStorage on update:', err.message);
        detectedMode = 'local-storage';
      }
    }

    const db = getLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    const idx = list.findIndex(function (item) { return String(item.id) === String(id); });
    if (idx === -1) throw new Error('Không tìm thấy bản ghi để cập nhật: ' + id);
    list[idx] = Object.assign({}, list[idx], patchWithTs, { id: list[idx].id });
    saveLocalDb(db);
    return cloneData(list[idx]);
  }

  async function remove(resource, id) {
    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        await requestServer('/' + resource + '/' + encodeURIComponent(id), { method: 'DELETE' });
        return { deleted: true, id: id };
      } catch (err) {
        if (err && err.status === 404) throw err;
        console.warn('[VanFlowAPI] Fallback to localStorage on remove:', err.message);
        detectedMode = 'local-storage';
      }
    }

    const db = getLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    db[resource] = list.filter(function (item) { return String(item.id) !== String(id); });
    saveLocalDb(db);
    return { deleted: true, id: id };
  }

  async function archive(resource, id, statusValue) {
    const nextStatus = statusValue || (resource === 'users' ? 'disabled' : resource === 'writingTasks' ? 'closed' : 'archived');
    return update(resource, id, { status: nextStatus });
  }

  async function resetDemoData() {
    const fetched = await trySeedFromDbJson();
    const fresh = cloneData(fetched || DEFAULT_SEED_DATA);
    fresh._schemaV2 = true;
    fresh._schemaV3 = true;
    fresh._schemaV5 = true;
    saveLocalDb(fresh);
    return cloneData(fresh);
  }

  function getMode() {
    return detectedMode || 'local-storage';
  }

  global.VanFlowAPI = {
    API_BASE_URL: API_BASE_URL,
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_SEED_DATA: DEFAULT_SEED_DATA,
    normalizeClassText: normalizeClassText,
    detectServer: detectServer,
    getMode: getMode,
    getAll: getAll,
    getById: getById,
    create: create,
    update: update,
    remove: remove,
    archive: archive,
    resetDemoData: resetDemoData
  };
})(window);