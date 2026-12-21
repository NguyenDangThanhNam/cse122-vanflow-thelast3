/**
 * VănFlow Data Layer (js/api.js)
 * Dual-Mode CRUD wrapper:
 *   1. Tries JSON Server at http://localhost:3000 with short timeout.
 *   2. Falls back seamlessly to localStorage seeded from db.json / embedded seed
 *      so opening HTML files directly (file://) works 100% offline.
 */
(function (global) {
  'use strict';

  const API_BASE_URL = 'http://localhost:3000';
  const STORAGE_KEY = 'vanflow_db_v1';
  const SERVER_TIMEOUT_MS = 750;

  /**
   * Embedded mirror of db.json so file:// execution never fails due to CORS.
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
                      "bio":  "Quản trị viên kỹ thuật và điều phối kho học liệu Văn học & Nghị luận.",
                      "essayAvg":  null,
                      "studyMinutes":  420,
                      "streakDays":  15,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-08-15T08:00:00Z",
                      "lastLoginAt":  "2026-12-05T14:00:00Z",
                      "classCodes":  [

                                     ]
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
                      "bio":  "Tổ trưởng chuyên môn Văn học khối 12. Đam mê khơi gợi tư duy phản biện văn học.",
                      "essayAvg":  null,
                      "studyMinutes":  960,
                      "streakDays":  22,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-08-20T08:30:00Z",
                      "lastLoginAt":  "2026-12-05T13:30:00Z"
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
                      "bio":  "Giảng viên Văn học & Nghị luận. Chuyên đề Văn học hiện đại và Nghị luận xã hội.",
                      "essayAvg":  null,
                      "studyMinutes":  740,
                      "streakDays":  9,
                      "savedQuotes":  [

                                      ],
                      "createdAt":  "2026-08-22T09:15:00Z",
                      "lastLoginAt":  "2026-12-04T21:15:00Z"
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
                      "lastLoginAt":  "2026-12-05T14:10:00Z"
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
                      "lastLoginAt":  "2026-12-05T12:40:00Z"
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
                      "lastLoginAt":  "2026-12-05T14:05:00Z"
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
                      "lastLoginAt":  "2026-12-03T18:50:00Z"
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
                      "lastLoginAt":  "2026-11-15T09:00:00Z"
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
                        "name":  "Lớp 12A3 - Văn học Cơ bản",
                        "teacherId":  "usr-teacher-2",
                        "teacherName":  "Thầy Lê Hoàng Nam",
                        "description":  "Hệ thống hóa kiến thức tác phẩm và luyện đề trắc nghiệm.",
                        "status":  "active",
                        "createdAt":  "2026-08-27T08:00:00Z"
                    },
                    {
                        "id":  "cls-4",
                        "code":  "VF-11A1",
                        "name":  "Lớp 11A1 - Nền tảng Văn học",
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
                              "title":  "Sinh viên Đặng Đức Huy vừa nộp bài",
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
                              "title":  "Nâng cấp Trợ lý AI lai (Hybrid 0ms + Puter đa model) & Hiệu ứng chạy chữ mượt",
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
                                                 "Cô lập dữ liệu chặt chẽ theo từng tài khoản và mã lớp mời; chặn truy cập chéo trang giảng viên."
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
                                                 "Quản lý lớp học khép kín theo mã mời (VD: VF-12A1); giảng viên chỉ quản lý sinh viên thuộc lớp mình tạo.",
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
                                                 "Bổ sung 14 tác phẩm trọng tâm thuộc 6 thể loại Văn học & Nghị luận.",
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
                       "status":  "active"
                   },
                   {
                       "id":  "gen-2",
                       "name":  "Thơ trữ tình",
                       "description":  "Tác phẩm thơ giàu nhịp điệu, hình ảnh biểu cảm, thể hiện trực tiếp thế giới nội tâm và cảm xúc thẩm mỹ của chủ thể trữ tình.",
                       "status":  "active"
                   },
                   {
                       "id":  "gen-3",
                       "name":  "Ký - Tùy bút",
                       "description":  "Thể văn xuôi kết hợp giữa tính xác thực của đời sống hiện thực với cái tôi phóng khoáng, uyên bác và giàu chất thơ.",
                       "status":  "active"
                   },
                   {
                       "id":  "gen-4",
                       "name":  "Kịch",
                       "description":  "Tác phẩm văn học viết cho sân khấu, xây dựng xung đột kịch tính thông qua hệ thống đối thoại và hành động nhân vật.",
                       "status":  "active"
                   },
                   {
                       "id":  "gen-5",
                       "name":  "Nghị luận văn học",
                       "description":  "Hệ thống văn bản chính luận và bình luận văn chương sử dụng lý lẽ sắc bén kết hợp dẫn chứng nghệ thuật để làm sáng tỏ luận điểm.",
                       "status":  "active"
                   },
                   {
                       "id":  "gen-6",
                       "name":  "Văn học trung đại",
                       "description":  "Kho tàng tác phẩm chữ Hán và chữ Nôm mang đậm tinh thần yêu nước, nhân đạo và niêm luật ước lệ tượng trưng cổ điển.",
                       "status":  "active"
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
                      "content":  "\u003cp\u003eĐêm xuân trên bản Hồng Ngài, \u003cspan class=\"literary-anchor\" data-node-id=\"node-1\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Tai Mị văng vẳng tiếng sáo gọi bạn đầu làng\u0026rdquo;\u003c/span\u003e. Tiếng sáo thiết tha từ sườn núi vọng lại như đánh thức cả quãng đời thanh xuân tươi đẹp từng bị vùi lấp trong căn buồng tối tăm nơi nhà thống lý Pá Tra.\u003c/p\u003e\n\u003cp\u003eThế nhưng, khi Mị vừa toan bước ra đi chơi xuân, \u003cspan class=\"literary-anchor\" data-node-id=\"node-1a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;A Sử bước lại, nắm lấy thắt lưng, trói đứng Mị vào cột nhà bằng cả một thúng sợi đay\u0026rdquo;\u003c/span\u003e. Bóng tối dày đặc quấn quanh thân thể, nhưng tâm hồn Mị vẫn hướng theo tiếng sáo dập dìu bên ngoài vách nứa.\u003c/p\u003e\n\u003cp\u003eNhững đêm đông giá rét sau đó, khi ngồi sưởi bên bếp lửa, nhìn thấy dòng nước mắt lấp lánh bò xuống hai hõm má xám đen của A Phủ đang bị trói ngoài sân, lòng thương người cùng nỗi tủi hờn bỗng trỗi dậy mãnh liệt. \u003cspan class=\"literary-anchor\" data-node-id=\"node-2\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Mị rút con dao nhỏ cắt lúa, cắt nút dây mây\u0026rdquo;\u003c/span\u003e, giải thoát cho A Phủ giữa đêm khuya tĩnh mịch.\u003c/p\u003e\n\u003cp\u003eThoạt đầu Mị còn đứng lặng trong bóng tối, rồi chợt bừng tỉnh trước nguy cơ cái chết đang rình rập: \u003cspan class=\"literary-anchor\" data-node-id=\"node-1b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Ở đây thì chết mất\u0026rdquo;\u003c/span\u003e. Mị vùng chạy theo A Phủ xuống dốc núi, cùng nhau vượt khỏi đồn bốt thực dân để tìm về vùng căn cứ Phiềng Sa.\u003c/p\u003e",
                      "theme":  "Sức sống tiềm tàng, tinh thần phản kháng và khát vọng tự do của người dân Tây Bắc.",
                      "status":  "published",
                      "createdAt":  "2026-09-01T09:00:00Z"
                  },
                  {
                      "id":  "wk-2",
                      "genreId":  "gen-1",
                      "title":  "Chiếc thuyền ngoài xa",
                      "author":  "Nguyễn Minh Châu",
                      "period":  "Văn học thời kỳ đổi mới (1983)",
                      "summary":  "Qua chuyến đi thực tế của nghệ sĩ nhiếp ảnh Phùng, truyện ngắn gửi gắm chiêm nghiệm sâu sắc về mối quan hệ đa chiều giữa nghệ thuật và cuộc đời.",
                      "content":  "\u003cp\u003eSau nhiều ngày phục kích trong sương mù ven biển miền Trung, người nghệ sĩ nhiếp ảnh Phùng bỗng bắt gặp một khung cảnh hiếm có trước ống kính: \u003cspan class=\"literary-anchor\" data-node-id=\"node-3\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Một bức tranh mực tàu của một danh họa thời cổ\u0026rdquo;\u003c/span\u003e với mũi thuyền in một nét mơ hồ lòe nhòe vào bầu sương mù trắng như sữa.\u003c/p\u003e\n\u003cp\u003eThế nhưng, khi chiếc thuyền ngư phủ vừa tiến vào bờ, bức màn sương tan đi cũng là lúc hiện thực phũ phàng lộ diện ngay trước mắt Phùng: \u003cspan class=\"literary-anchor\" data-node-id=\"node-3b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Lão đàn ông lập tức trở nên hùng hổ, mặt đỏ gay, rút trong người ra một chiếc thắt lưng của lính ngụy ngày xưa\u0026rdquo;\u003c/span\u003e và trút những trận đòn tàn nhẫn lên lưng người vợ.\u003c/p\u003e\n\u003cp\u003eChứng kiến cảnh tượng ấy, \u003cspan class=\"literary-anchor\" data-node-id=\"node-3a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;lòng anh bỗng thấy chật chội và ngột ngạt\u0026rdquo;\u003c/span\u003e; Phùng cùng người bạn là chánh án Đẩu tìm cách mời người đàn bà hàng chài lên tòa án huyện với mong muốn khuyên chị ly hôn để thoát khỏi cảnh bạo hành.\u003c/p\u003e\n\u003cp\u003eTrước sự nhiệt thành nhưng có phần giản đơn của hai người trí thức, người đàn bà khốn khổ chỉ nghẹn ngào giải bày nỗi niềm của người mẹ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-4\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Đàn bà ở thuyền chúng tôi cần phải có người đàn ông để chèo chống khi phong ba, để cùng làm ăn nuôi nấng đặng một sắp con\u0026rdquo;\u003c/span\u003e. Câu chuyện ấy khiến Phùng và Đẩu lặng đi trong những chiêm nghiệm sâu xa về cuộc đời.\u003c/p\u003e",
                      "theme":  "Cái nhìn đa diện, thấu cảm trước bi kịch con người và bản chất chân thực của nghệ thuật.",
                      "status":  "published",
                      "createdAt":  "2026-09-02T10:00:00Z"
                  },
                  {
                      "id":  "wk-3",
                      "genreId":  "gen-2",
                      "title":  "Tây Tiến",
                      "author":  "Quang Dũng",
                      "period":  "Thơ ca kháng chiến chống Pháp (1948)",
                      "summary":  "Nỗi nhớ da diết của nhà thơ về đoàn quân Tây Tiến và thiên nhiên miền Tây Bắc vừa hùng vĩ dữ dội, vừa mỹ lệ thơ mộng.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003eSông Mã xa rồi Tây Tiến ơi!\u003cbr\u003e\nNhớ về rừng núi nhớ chơi vơi\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-5\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eDốc lên khúc khuỷu dốc thăm thẳm\u003cbr\u003e\nHeo hút cồn mây súng ngửi trời\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-5b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eDoanh trại bừng lên hội đuốc hoa\u003cbr\u003e\nKìa em xiêm áo tự bao giờ\u003c/span\u003e\u003cbr\u003e\nKhèn lên man điệu nàng e ấp\u003cbr\u003e\nNhạc về Viên Chăn xây hồn thơ\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-5a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTây Tiến đoàn binh không mọc tóc\u003cbr\u003e\nQuân xanh màu lá dữ oai hùm\u003c/span\u003e\u003cbr\u003e\nMắt trừng gửi mộng qua biên giới\u003cbr\u003e\nĐêm mơ Hà Nội dáng kiều thơm\u003c/p\u003e\n\u003cp\u003eRải rác biên cương mồ viễn xứ\u003cbr\u003e\nChiến trường đi chẳng tiếc đời xanh\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-5c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eÁo bào thay chiếu anh về đất\u003cbr\u003e\nSông Mã gầm lên khúc độc hành\u003c/span\u003e\u003c/p\u003e\n\u003c/blockquote\u003e",
                      "theme":  "Vẻ đẹp lãng mạn và cảm hứng bi tráng của người lính Vệ quốc trong buổi đầu kháng chiến.",
                      "status":  "published",
                      "createdAt":  "2026-09-03T11:00:00Z"
                  },
                  {
                      "id":  "wk-4",
                      "genreId":  "gen-2",
                      "title":  "Sóng",
                      "author":  "Xuân Quỳnh",
                      "period":  "Thơ ca chống Mỹ (1967)",
                      "summary":  "Bài thơ mượn hình tượng sóng biển để giãi bày khát vọng tình yêu thủy chung, nồng nàn và ước muốn vượt lên giới hạn hữu hạn của đời người.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003eDữ dội và dịu êm\u003cbr\u003e\nỒn ào và lặng lẽ\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-6\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eSông không hiểu nổi mình\u003cbr\u003e\nSóng tìm ra tận bể\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-6a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCon sóng dưới lòng sâu\u003cbr\u003e\nCon sóng trên mặt nước\u003c/span\u003e\u003cbr\u003e\nÔi con sóng nhớ bờ\u003cbr\u003e\nNgày đêm không ngủ được\u003cbr\u003e\nLòng em nhớ đến anh\u003cbr\u003e\nCả trong mơ còn thức\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-6b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCuộc đời tuy dài thế\u003cbr\u003e\nNăm tháng vẫn đi qua\u003c/span\u003e\u003cbr\u003e\nNhư biển kia dẫu rộng\u003cbr\u003e\nMây vẫn bay về xa\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-6c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eLàm sao được tan ra\u003cbr\u003e\nThành trăm con sóng nhỏ\u003c/span\u003e\u003cbr\u003e\nGiữa biển lớn tình yêu\u003cbr\u003e\nĐể ngàn năm còn vỗ\u003c/p\u003e\n\u003c/blockquote\u003e",
                      "theme":  "Tình yêu mãnh liệt, thủy chung gắn liền với nỗi trăn trở về sự vĩnh cửu của người phụ nữ.",
                      "status":  "published",
                      "createdAt":  "2026-09-04T13:30:00Z"
                  },
                  {
                      "id":  "wk-5",
                      "genreId":  "gen-1",
                      "title":  "Vợ nhặt",
                      "author":  "Kim Lân",
                      "period":  "Văn học hiện thực sau 1945 (1955)",
                      "summary":  "Tình huống Tràng nhặt được vợ giữa nạn đói khủng khiếp năm Ất Dậu 1945 làm bừng sáng tình người và niềm tin vào sự đổi đời.",
                      "content":  "\u003cp\u003eChiều chiều giữa năm đói Ất Dậu 1945, xóm ngụ cư chìm trong không khí thê lương, \u003cspan class=\"literary-anchor\" data-node-id=\"node-7c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;người chết như ngả rạ\u0026rdquo;\u003c/span\u003e, mùi ẩm thối của rác rưởi và mùi gây của xác người thoang thoảng trong gió.\u003c/p\u003e\n\u003cp\u003eGiữa cảnh khốn cùng ấy, anh cu Tràng đẩy xe bò thóc đi qua dốc tỉnh, cất tiếng hò vu vơ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-7a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Muốn ăn cơm trắng mấy giò này, lại đây mà đẩy xe bò với anh\u0026rdquo;\u003c/span\u003e. Chỉ qua vài câu đùa tưởng chừng bâng quơ cùng bốn bát bánh đúc, người đàn bà rách rưới đã theo Tràng về làm vợ.\u003c/p\u003e\n\u003cp\u003eVề đến căn lều vẹo vọ, bà cụ Tứ ban đầu sững sờ rồi nén tiếng thở dài thương xót cho cả hai đứa con. Bà nhẹ nhàng khuyên nhủ đôi vợ chồng trẻ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-7b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Ai giàu ba họ, ai khó ba đời\u0026rdquo;\u003c/span\u003e, thắp lên ngọn lửa hy vọng giữa buổi tối tăm.\u003c/p\u003e\n\u003cp\u003eSáng hôm sau, trong bữa cơm đón nàng dâu mới, \u003cspan class=\"literary-anchor\" data-node-id=\"node-7\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;trên mâm cơm ngày đói chỉ có một lùm rau chuối thái rối, và một đĩa muối ăn với cháo\u0026rdquo;\u003c/span\u003e cùng nồi cháo cám đắng chát. Đúng lúc ấy, tiếng trống thúc thuế dồn dập ngoài đê hòa với hình ảnh lá cờ đỏ sao vàng rực rỡ hiện lên trong tâm trí Tràng.\u003c/p\u003e",
                      "theme":  "Giá trị nhân đạo sâu sắc: dù bên bờ vực cái chết, con người vẫn hướng về sự sống và tổ ấm.",
                      "status":  "published",
                      "createdAt":  "2026-09-05T15:00:00Z"
                  },
                  {
                      "id":  "wk-6",
                      "genreId":  "gen-3",
                      "title":  "Người lái đò Sông Đà",
                      "author":  "Nguyễn Tuân",
                      "period":  "Văn học xây dựng CNXH miền Bắc (1960)",
                      "summary":  "Tùy bút ca ngợi vẻ đẹp hung bạo nhưng trữ tình của sông Đà và tôn vinh chất vàng mười của người lao động bình dị nơi Tây Bắc.",
                      "content":  "\u003cp\u003eTrên hành trình ngược dòng sông Đà hùng vĩ, \u003cspan class=\"literary-anchor\" data-node-id=\"node-8a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;đá ở đây từ ngàn năm vẫn mai phục hết trong lòng sông\u0026rdquo;\u003c/span\u003e, dựng vách thành hai bên bờ và bày ra ba trùng vi thạch trận hiểm ác chực nuốt chửng con thuyền.\u003c/p\u003e\n\u003cp\u003eGiữa tiếng nước gầm réo điên cuồng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-8\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;ông lái đò hai tay giữ mái chèo, mắt luôn nhớ mặt từng con thác đá\u0026rdquo;\u003c/span\u003e, bình tĩnh ghì cương lái con thuyền lướt qua cửa sinh cuối cùng như một người nghệ sĩ tài hoa trên sông nước.\u003c/p\u003e\n\u003cp\u003eQua khỏi ghềnh thác dữ dội, dòng sông hiện ra với vẻ đẹp hoàn toàn khác biệt: \u003cspan class=\"literary-anchor\" data-node-id=\"node-8b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Con sông Đà tuôn dài tuôn dài như một áng tóc trữ tình\u0026rdquo;\u003c/span\u003e, đầu tóc chân tóc ẩn hiện trong mây trời Tây Bắc bung nở hoa ban hoa gạo tháng hai.\u003c/p\u003e\n\u003cp\u003eKhi con thuyền cập bến phẳng lặng, người anh hùng trên sông nước lại trở về với dáng vẻ bình dị, lặng lẽ: \u003cspan class=\"literary-anchor\" data-node-id=\"node-8c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Chẳng có tên tuổi gì ở trên đá\u0026rdquo;\u003c/span\u003e, tựa thứ vàng mười đã qua thử lửa của người lao động miền Tây Bắc.\u003c/p\u003e",
                      "theme":  "Ngợi ca thiên nhiên đất nước kỳ vĩ và chủ nghĩa anh hùng trong lao động sản xuất.",
                      "status":  "published",
                      "createdAt":  "2026-09-06T16:15:00Z"
                  },
                  {
                      "id":  "wk-7",
                      "genreId":  "gen-3",
                      "title":  "Ai đã đặt tên cho dòng sông?",
                      "author":  "Hoàng Phủ Ngọc Tường",
                      "period":  "Bút ký văn học sau 1975 (1981)",
                      "summary":  "Bút ký tài hoa khám phá vẻ đẹp của sông Hương từ thượng nguồn Trường Sơn hùng vĩ đến khi dịu dàng ôm lấy cố đô Huế.",
                      "content":  "\u003cp\u003eTrong những trang bút ký tài hoa, Hoàng Phủ Ngọc Tường lần theo thủy trình sông Hương từ đại ngàn Trường Sơn, nơi dòng sông mang vẻ đẹp \u003cspan class=\"literary-anchor\" data-node-id=\"node-9\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;như một cô gái Di-gan phóng khoáng và man dại\u0026rdquo;\u003c/span\u003e giữa lòng rừng già âm u.\u003c/p\u003e\n\u003cp\u003eRa khỏi vùng núi, dòng sông chuyển mình mềm mại qua những cánh đồng châu thổ, \u003cspan class=\"literary-anchor\" data-node-id=\"node-9a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;uốn những đường cong thật mềm như tìm kiếm người tình mong đợi\u0026rdquo;\u003c/span\u003e trước khi ôm trọn lấy kinh thành Huế cổ kính.\u003c/p\u003e\n\u003cp\u003eChảy giữa lòng cố đô, \u003cspan class=\"literary-anchor\" data-node-id=\"node-9b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;sông Hương trôi đi chậm, thực chậm, cơ hồ chỉ còn là một mặt hồ yên tĩnh\u0026rdquo;\u003c/span\u003e, mang theo điệu slow tình cảm dành riêng cho thành phố của thi ca và nhã nhạc.\u003c/p\u003e\n\u003cp\u003eTừ đó, dòng sông đi vào \u003cspan class=\"literary-anchor\" data-node-id=\"node-9c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003echiều sâu văn hóa, lịch sử và thi ca của xứ Huế trầm mặc\u003c/span\u003e, trở thành chứng nhân thủy chung của bao biến thiên dân tộc.\u003c/p\u003e",
                      "theme":  "Tình yêu quê hương đất nước tha thiết gắn với chiều sâu văn hóa – lịch sử cố đô Huế.",
                      "status":  "published",
                      "createdAt":  "2026-09-07T08:00:00Z"
                  },
                  {
                      "id":  "wk-8",
                      "genreId":  "gen-4",
                      "title":  "Hồn Trương Ba, da hàng thịt",
                      "author":  "Lưu Quang Vũ",
                      "period":  "Kịch hiện đại Việt Nam (1984)",
                      "summary":  "Bi kịch của Trương Ba khi phải sống nhờ trong thân xác anh hàng thịt thô lỗ, đặt ra triết lý sâu sắc về sự thống nhất giữa linh hồn và thể xác.",
                      "content":  "\u003cp\u003eSau cái chết oan uổng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-10\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eHồn Trương Ba thanh cao phải trú nhờ trong thân xác anh hàng thịt phàm tục\u003c/span\u003e để tiếp tục tồn tại trên cõi đời.\u003c/p\u003e\n\u003cp\u003eSự khập khiễng giữa phần hồn và phần xác nhanh chóng đẩy ông vào bi kịch gia đình: \u003cspan class=\"literary-anchor\" data-node-id=\"node-10a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003engười thân trong gia đình đau khổ, xa lánh vì nhận ra ông không còn vẹn nguyên\u003c/span\u003e như người cha, người ông hiền hậu thuở trước.\u003c/p\u003e\n\u003cp\u003eTrong màn đối thoại căng thẳng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-10b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003exác hàng thịt mỉa mai rằng linh hồn không thể tách rời sức mạnh vật chất\u003c/span\u003e và từng bước chi phối ham muốn tầm thường của Trương Ba.\u003c/p\u003e\n\u003cp\u003eKhông chấp nhận lối sống giả tạo, chắp vá, \u003cspan class=\"literary-anchor\" data-node-id=\"node-10c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTrương Ba kiên quyết trả lại thân xác để được sống là chính mình trọn vẹn\u003c/span\u003e, chọn cái chết thanh thản để hóa thân vào khu vườn sum suê.\u003c/p\u003e",
                      "theme":  "Khát vọng được sống đúng với bản chất cao đẹp, hài hòa giữa tâm hồn và thể xác.",
                      "status":  "published",
                      "createdAt":  "2026-09-08T09:00:00Z"
                  },
                  {
                      "id":  "wk-9",
                      "genreId":  "gen-4",
                      "title":  "Vũ Như Tô (Hồi V: Vĩnh biệt Cửu Trùng Đài)",
                      "author":  "Nguyễn Huy Tưởng",
                      "period":  "Bi kịch lịch sử (1941)",
                      "summary":  "Xung đột bi tráng giữa khát vọng sáng tạo cái đẹp vĩnh cửu của kiến trúc sư Vũ Như Tô và nỗi thống khổ của nhân dân dưới triều Lê Tương Dực.",
                      "content":  "\u003cp\u003eSay mê giấc mộng tạo nên kiệt tác để đời cho đất nước, \u003cspan class=\"literary-anchor\" data-node-id=\"node-11\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eVũ Như Tô dốc toàn bộ tâm huyết xây dựng Cửu Trùng Đài tráng lệ\u003c/span\u003e, tin rằng cái đẹp tuyệt đối sẽ trường tồn.\u003c/p\u003e\n\u003cp\u003eThế nhưng công trình vĩ đại ấy lại đặt trên \u003cspan class=\"literary-anchor\" data-node-id=\"node-11a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003emồ hôi, xương máu và sưu cao thuế nặng khiến nhân dân oán thán nổi dậy\u003c/span\u003e chống lại triều đình Lê Tương Dực.\u003c/p\u003e\n\u003cp\u003eKhi quân khởi nghĩa tràn vào kinh thành, \u003cspan class=\"literary-anchor\" data-node-id=\"node-11b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eĐan Thiềm hết lời khuyên Vũ Như Tô trốn đi để giữ lấy tài năng cho đời\u003c/span\u003e, nhưng người nghệ sĩ vẫn cố bám trụ cùng tòa đài.\u003c/p\u003e\n\u003cp\u003eCuối cùng, \u003cspan class=\"literary-anchor\" data-node-id=\"node-11c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCửu Trùng Đài bốc cháy ngùn ngụt kéo theo sự sụp đổ của một giấc mộng nghệ thuật\u003c/span\u003e tách rời khỏi nỗi thống khổ của nhân dân.\u003c/p\u003e",
                      "theme":  "Mâu thuẫn bi kịch giữa lý tưởng nghệ thuật thuần túy và lợi ích thiết thực của nhân dân.",
                      "status":  "published",
                      "createdAt":  "2026-09-09T10:00:00Z"
                  },
                  {
                      "id":  "wk-10",
                      "genreId":  "gen-5",
                      "title":  "Tuyên ngôn Độc lập",
                      "author":  "Hồ Chí Minh",
                      "period":  "Văn chính luận cách mạng (1945)",
                      "summary":  "Bản văn chính luận mẫu mực tuyên bố trước quốc dân đồng bào và thế giới về quyền tự do, độc lập thiêng liêng của dân tộc Việt Nam.",
                      "content":  "\u003cp\u003eMở đầu bản Tuyên ngôn lịch sử tại Quảng trường Ba Đình, Chủ tịch Hồ Chí Minh khẳng định chân lý bất hủ dựa trên \u003cspan class=\"literary-anchor\" data-node-id=\"node-12\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTuyên ngôn Độc lập năm 1776 của nước Mỹ và Tuyên ngôn Nhân quyền và Dân quyền năm 1791 của Cách mạng Pháp\u003c/span\u003e: \u0026ldquo;Tất cả mọi người đều sinh ra có quyền bình đẳng. Tạo hóa cho họ những quyền không ai có thể xâm phạm được; trong những quyền ấy, có quyền được sống, quyền tự do và quyền mưu cầu hạnh phúc.\u0026rdquo;\u003c/p\u003e\n\u003cp\u003eTừ cơ sở pháp lý ấy, Người vạch trần \u003cspan class=\"literary-anchor\" data-node-id=\"node-12a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003etội ác tàn bạo của thực dân Pháp về chính trị, kinh tế và hai lần bán nước ta cho Nhật\u003c/span\u003e, khiến hàng triệu đồng bào ta chết đói từ Quảng Trị đến Bắc Kỳ.\u003c/p\u003e\n\u003cp\u003eBởi vậy, \u003cspan class=\"literary-anchor\" data-node-id=\"node-12b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003enhân dân Việt Nam đã giành lại độc lập từ tay Nhật chứ không phải từ tay Pháp\u003c/span\u003e, kiên quyết xóa bỏ mọi hiệp ước mà Pháp đã ký về nước Việt Nam.\u003c/p\u003e\n\u003cp\u003eKhép lại bản văn chính luận mẫu mực là lời tuyên bố đanh thép trước toàn thế giới: \u003cspan class=\"literary-anchor\" data-node-id=\"node-12c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập. Toàn thể dân tộc Việt Nam quyết đem tất cả tinh thần và lực lượng, tính mạng và của cải để giữ vững quyền tự do, độc lập ấy.\u0026rdquo;\u003c/span\u003e\u003c/p\u003e",
                      "theme":  "Khẳng định chân lý độc lập chủ quyền dân tộc bằng tư duy chính luận sắc bén và hùng hồn.",
                      "status":  "published",
                      "createdAt":  "2026-09-10T11:00:00Z"
                  },
                  {
                      "id":  "wk-11",
                      "genreId":  "gen-5",
                      "title":  "Một thời đại trong thi ca",
                      "author":  "Hoài Thanh",
                      "period":  "Phê bình văn học hiện đại (1941)",
                      "summary":  "Tiểu luận phê bình xuất sắc tổng kết tinh thần cốt lõi của phong trào Thơ mới qua sự khám phá chữ \"Tôi\" đầy cảm thông và tinh tế.",
                      "content":  "\u003cp\u003eĐể nhận diện diện mạo tinh thần của phong trào Thơ mới, \u003cspan class=\"literary-anchor\" data-node-id=\"node-13\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eHoài Thanh đặt bài thơ xưa bên cạnh bài thơ nay để đối chiếu tinh thần\u003c/span\u003e, chỉ ra sự chuyển biến sâu sắc từ cái nhìn cộng đồng sang cảm thức cá nhân.\u003c/p\u003e\n\u003cp\u003eNhà phê bình khẳng định bước ngoặt lớn lao của thi ca hiện đại: \u003cspan class=\"literary-anchor\" data-node-id=\"node-13a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003e\u0026ldquo;Ngày trước là thời chữ Ta, bây giờ là thời chữ Tôi\u0026rdquo;\u003c/span\u003e với ý thức cá nhân trỗi dậy vừa kiêu hãnh vừa bơ vơ giữa cuộc đời.\u003c/p\u003e\n\u003cp\u003eMang theo nỗi buồn thế hệ ấy, \u003cspan class=\"literary-anchor\" data-node-id=\"node-13b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003ecác thi sĩ Thơ mới tìm cách thoát ly vào tình yêu, thiên nhiên, mộng ảo\u003c/span\u003e nhằm tìm một điểm tựa tinh thần.\u003c/p\u003e\n\u003cp\u003eSau cùng, Hoài Thanh trân trọng tôn vinh \u003cspan class=\"literary-anchor\" data-node-id=\"node-13c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003emột thời đại rực rỡ gửi trọn tình yêu quê hương vào tình yêu tiếng Việt\u003c/span\u003e, khẳng định mạch ngầm yêu nước kín đáo trong tiếng mẹ đẻ.\u003c/p\u003e",
                      "theme":  "Khám phá bản chất nhân văn và giá trị nghệ thuật của cái Tôi cá nhân trong phong trào Thơ mới.",
                      "status":  "published",
                      "createdAt":  "2026-09-11T12:00:00Z"
                  },
                  {
                      "id":  "wk-12",
                      "genreId":  "gen-6",
                      "title":  "Trao duyên (Trích Truyện Kiều)",
                      "author":  "Nguyễn Du",
                      "period":  "Văn học trung đại Việt Nam (Đầu thế kỷ XIX)",
                      "summary":  "Đoạn trích khắc họa bi kịch tình yêu tan vỡ và nỗi đau xé lòng của Thúy Kiều khi phải trao lại mối tình đầu với Kim Trọng cho em gái Thúy Vân.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-14\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eCậy em em có chịu lời\u003cbr\u003e\nNgồi lên cho chị lạy rồi sẽ thưa\u003c/span\u003e\u003cbr\u003e\nGiữa đường đứt gánh tương tư\u003cbr\u003e\nKeo loan chắp mối tơ thừa mặc em\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-14a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eChiếc vành với bức tờ mây\u003cbr\u003e\nDuyên này thì giữ vật này của chung\u003c/span\u003e\u003cbr\u003e\nDù em nên vợ nên chồng\u003cbr\u003e\nXót người mệnh bạc ắt lòng chẳng quên\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-14b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eMai sau dù có bao giờ\u003cbr\u003e\nĐốt lò hương ấy so tơ phím này\u003c/span\u003e\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-14c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eTrông ra ngọn cỏ lá cây\u003cbr\u003e\nThấy hiu hiu gió thì hay chị về\u003c/span\u003e\u003c/p\u003e\n\u003c/blockquote\u003e",
                      "theme":  "Bi kịch thân phận người phụ nữ tài sắc và tấm lòng vị tha, thủy chung sâu nặng.",
                      "status":  "published",
                      "createdAt":  "2026-09-12T13:00:00Z"
                  },
                  {
                      "id":  "wk-13",
                      "genreId":  "gen-6",
                      "title":  "Chí khí anh hùng (Trích Truyện Kiều)",
                      "author":  "Nguyễn Du",
                      "period":  "Văn học trung đại Việt Nam (Đầu thế kỷ XIX)",
                      "summary":  "Bức chân dung lý tưởng hóa về người anh hùng Từ Hải với khát vọng tung hoành bốn bể và mối tình tri kỷ cùng Thúy Kiều.",
                      "content":  "\u003cblockquote class=\"poem-excerpt\"\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-15\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eNửa năm hương lửa đương nồng\u003cbr\u003e\nTrượng phu thoắt đã động lòng bốn phương\u003c/span\u003e\u003cbr\u003e\nTrông vời trời bể mênh mang\u003cbr\u003e\n\u003cspan class=\"literary-anchor\" data-node-id=\"node-15a\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eThanh gươm yên ngựa lên đường thẳng rong\u003c/span\u003e\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-15b\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eNàng rằng phận gái chữ tòng\u003cbr\u003e\nChàng đi thiếp cũng một lòng xin đi\u003c/span\u003e\u003cbr\u003e\nTừ rằng tâm phúc tương tri\u003cbr\u003e\nSao chưa thoát khỏi nữ nhi thường tình\u003c/p\u003e\n\u003cp\u003e\u003cspan class=\"literary-anchor\" data-node-id=\"node-15c\" title=\"Nhấn để xem trên sơ đồ SVG\"\u003eBao giờ mười vạn tinh binh\u003cbr\u003e\nTiếng chiêng dậy đất bóng tinh rợp đường\u003c/span\u003e\u003cbr\u003e\nLàm cho rõ mặt phi thường\u003cbr\u003e\nBấy giờ ta sẽ rước nàng nghi gia\u003c/p\u003e\n\u003c/blockquote\u003e",
                      "theme":  "Khát vọng tự do, công danh sự nghiệp phi thường của bậc trượng phu thời phong kiến.",
                      "status":  "published",
                      "createdAt":  "2026-09-13T14:00:00Z"
                  }
              ],
    "characters":  [
                       {
                           "id":  "chr-1",
                           "workId":  "wk-1",
                           "name":  "Mị",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Xinh đẹp, hiếu thảo, cam chịu rồi trỗi dậy phản kháng mãnh liệt",
                           "description":  "Cô gái Mèo bị bắt về làm con dâu gạt nợ nhà thống lý Pá Tra; từ trạng thái tê liệt tinh thần dần hồi sinh qua tiếng sáo đêm tình và hành động cắt dây cởi trói cứu A Phủ."
                       },
                       {
                           "id":  "chr-2",
                           "workId":  "wk-1",
                           "name":  "A Phủ",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Gan góc, khỏe mạnh, thẳng thắn, yêu tự do",
                           "description":  "Chàng trai mồ côi nghèo khổ dám đánh con quan; bị phạt trói đứng chờ chết nhưng sau khi được Mị giải thoát đã giác ngộ và trở thành du kích ở Phiềng Sa."
                       },
                       {
                           "id":  "chr-3",
                           "workId":  "wk-2",
                           "name":  "Người đàn bà hàng chài",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Nhẫn nhục, sâu sắc, giàu đức hy sinh và tình mẫu tử",
                           "description":  "Ẩn sau vẻ ngoài thô kệch, cam chịu là sự thấu hiểu lẽ đời sâu xa; chị chấp nhận nỗi đau riêng để bảo vệ các con trên chiếc thuyền mưu sinh."
                       },
                       {
                           "id":  "chr-4",
                           "workId":  "wk-2",
                           "name":  "Nghệ sĩ Phùng",
                           "roleType":  "Nhân vật phụ",
                           "traits":  "Nhạy cảm trước cái đẹp, trung thực, giàu trăn trở",
                           "description":  "Người trực tiếp chứng kiến nghịch lý giữa bức ảnh cảnh đắt trời cho và bi kịch đằng sau màn sương, đại diện cho hành trình nhận thức lại về nghệ thuật."
                       },
                       {
                           "id":  "chr-5",
                           "workId":  "wk-3",
                           "name":  "Người lính Tây Tiến",
                           "roleType":  "Hình tượng nghệ thuật",
                           "traits":  "Hào hoa, lãng mạn, kiên cường, coi cái chết nhẹ tựa lông hồng",
                           "description":  "Tập thể thanh niên trí thức Hà Nội hành quân qua miền Tây Bắc khắc nghiệt nhưng vẫn giữ trọn tâm hồn mơ mộng và khí phách bi tráng."
                       },
                       {
                           "id":  "chr-6",
                           "workId":  "wk-4",
                           "name":  "Hình tượng Sóng",
                           "roleType":  "Hình tượng nghệ thuật",
                           "traits":  "Đối cực, vận động không ngừng, thủy chung",
                           "description":  "Ẩn dụ sóng đôi cùng cái tôi trữ tình \u0027em\u0027 để diễn tả những cung bậc phức tạp, mãnh liệt và khát khao bất tử hóa tình yêu."
                       },
                       {
                           "id":  "chr-7",
                           "workId":  "wk-5",
                           "name":  "Anh cu Tràng",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Nghèo khổ, chất phác, lạc quan, giàu lòng trắc ẩn",
                           "description":  "Dân xóm ngụ cư liều lĩnh cưu mang một người đàn bà giữa nạn đói, qua đó bộc lộ vẻ đẹp nhân hậu và tinh thần hướng về tương lai."
                       },
                       {
                           "id":  "chr-8",
                           "workId":  "wk-6",
                           "name":  "Ông lái đò Sông Đà",
                           "roleType":  "Nhân vật chính",
                           "traits":  "Từng trải, mưu trí, dũng cảm, phong thái nghệ sĩ",
                           "description":  "Người lao động suốt mười năm xuôi ngược trên dòng Đà giang, biến cuộc vượt thác sinh tử thành nghệ thuật chế ngự thiên nhiên."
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                          "mode":  "both"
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
                          "mode":  "character"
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
                          "mode":  "argument"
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
                          "mode":  "both"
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
                                      ]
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
                                      ]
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
                                      ]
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
                                      ]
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
                                      ]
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
                                      ]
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
                             "examCode":  null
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
                             "examCode":  null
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
                             "examCode":  null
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
                             "examCode":  null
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
                             "examCode":  null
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
                             "examCode":  null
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
                             "prompt":  "Phân tích sức sống tiềm tàng và khát vọng tự do của nhân vật Mị trong đêm tình mùa xuân ở Hồng Ngài."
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
                             "prompt":  "Cảm nhận về bức tranh thiên nhiên miền Tây Bắc hùng vĩ, dữ dội và hình tượng người lính Tây Tiến trong 14 câu thơ đầu."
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
                                 "classCode":  "VF-12A1"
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
                                 "classCode":  "VF-12A1"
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
                                 "classCode":  "VF-12A1"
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
                                 "classCode":  "VF-12A3"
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
                                 "classCode":  "VF-12A3"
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
                                 "classCode":  "VF-12A2"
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
                            "completedAt":  "2026-11-18T14:20:00Z"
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
                            "completedAt":  "2026-11-21T16:45:00Z"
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
                            "completedAt":  "2026-11-23T09:10:00Z"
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
                            "completedAt":  "2026-11-24T11:30:00Z"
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
                            "completedAt":  "2026-11-25T19:00:00Z"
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
                            "completedAt":  "2026-11-27T20:15:00Z"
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

  async function trySeedFromDbJson() {
    if (global.location && global.location.protocol === 'file:') {
      return null;
    }
    const basePath = (document.body && document.body.dataset && document.body.dataset.basePath) || '.';
    const cleanBase = basePath.replace(/\/+$/, '');
    try {
      const res = await fetch(cleanBase + '/db.json', { cache: 'no-store' });
      if (!res.ok) return null;
      const json = await res.json();
      if (json && typeof json === 'object') {
        saveLocalDb(json);
        return json;
      }
    } catch (_) {
      return null;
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

  function migrateLocalDb(db, freshWorks) {
    if (!db || typeof db !== 'object') return db;
    const needsV2 = !db._schemaV2;
    const needsWorksRefresh = !db._schemaV3 || hasLegacySyntheticContent(db);
    if (!needsV2 && !needsWorksRefresh) return db;

    // Refresh works if legacy synthetic content detected or schemaV3 not yet applied
    if (needsWorksRefresh) {
      if (Array.isArray(freshWorks) && freshWorks.length) {
        db.works = cloneData(freshWorks);
      } else if (Array.isArray(DEFAULT_SEED_DATA.works)) {
        db.works = cloneData(DEFAULT_SEED_DATA.works);
      }
      db._schemaV3 = true;
    }

    if (needsV2) {
      if (Array.isArray(DEFAULT_SEED_DATA.workNodes)) {
        db.workNodes = cloneData(DEFAULT_SEED_DATA.workNodes);
      }
      // Normalize users classCodes & class
      if (Array.isArray(db.users)) {
        db.users = db.users.map(function (u) {
          const copy = Object.assign({}, u);
          if (!Array.isArray(copy.classCodes)) copy.classCodes = [];
          if (copy.role !== 'admin' && copy.classCodes.length === 0) {
            copy.class = 'Chưa có';
          }
          return copy;
        });
      }
      // Normalize writingTasks & ensure exam tasks exist
      if (!Array.isArray(db.writingTasks)) db.writingTasks = [];
      db.writingTasks = db.writingTasks.map(function (t) {
        return Object.assign({ type: 'assignment', examCode: null, status: 'open' }, t);
      });
      DEFAULT_SEED_DATA.writingTasks.forEach(function (seedTask) {
        if (!db.writingTasks.some(function (t) { return t.id === seedTask.id; })) {
          db.writingTasks.push(cloneData(seedTask));
        }
      });
      // Fix orphaned submission taskIds
      const validTaskIds = new Set(db.writingTasks.map(function (t) { return t.id; }));
      const fallbackTaskId = db.writingTasks[0] ? db.writingTasks[0].id : 'tsk-1';
      if (Array.isArray(db.essaySubmissions)) {
        db.essaySubmissions = db.essaySubmissions.map(function (s) {
          const copy = Object.assign({}, s);
          if (!validTaskIds.has(copy.taskId)) copy.taskId = fallbackTaskId;
          return copy;
        });
      }
      db._schemaV2 = true;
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
          let freshWorks = null;
          if (!parsed._schemaV3 || hasLegacySyntheticContent(parsed)) {
            const fetched = await trySeedFromDbJson();
            if (fetched && Array.isArray(fetched.works)) {
              freshWorks = fetched.works;
            }
          }
          return migrateLocalDb(parsed, freshWorks);
        }
      }
    } catch (_) {
      // Ignore storage access errors and fall back
    }
    const fetched = await trySeedFromDbJson();
    if (fetched) return migrateLocalDb(fetched, fetched.works);
    const seed = cloneData(DEFAULT_SEED_DATA);
    seed._schemaV2 = true;
    seed._schemaV3 = true;
    saveLocalDb(seed);
    return seed;
  }

  async function detectServer(forceRefresh) {
    if (detectedMode && !forceRefresh) {
      return detectedMode;
    }
    if (modeCheckPromise && !forceRefresh) {
      return modeCheckPromise;
    }

    modeCheckPromise = (async function () {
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
    const found = list.find(function (item) {
      return String(item.id) === String(id);
    });
    if (!found) {
      throw new Error('Không tìm thấy bản ghi ' + id + ' trong ' + resource);
    }
    return cloneData(found);
  }

  async function create(resource, payload) {
    const record = Object.assign({}, payload);
    if (!record.id) {
      record.id = generateId(resource);
    }
    if (!record.createdAt && (resource === 'users' || resource === 'works')) {
      record.createdAt = new Date().toISOString();
    }

    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        return await requestServer('/' + resource, {
          method: 'POST',
          body: JSON.stringify(record)
        });
      } catch (err) {
        console.warn('[VanFlowAPI] Fallback to localStorage on create:', err.message);
        detectedMode = 'local-storage';
      }
    }

    const db = getLocalDb();
    if (!Array.isArray(db[resource])) {
      db[resource] = [];
    }
    db[resource].push(record);
    saveLocalDb(db);
    return cloneData(record);
  }

  async function update(resource, id, patch) {
    const mode = await detectServer();
    if (mode === 'json-server') {
      try {
        return await requestServer('/' + resource + '/' + encodeURIComponent(id), {
          method: 'PATCH',
          body: JSON.stringify(patch)
        });
      } catch (err) {
        if (err && err.status === 404) throw err;
        console.warn('[VanFlowAPI] Fallback to localStorage on update:', err.message);
        detectedMode = 'local-storage';
      }
    }

    const db = getLocalDb();
    const list = Array.isArray(db[resource]) ? db[resource] : [];
    const idx = list.findIndex(function (item) {
      return String(item.id) === String(id);
    });
    if (idx === -1) {
      throw new Error('Không tìm thấy bản ghi để cập nhật: ' + id);
    }
    list[idx] = Object.assign({}, list[idx], patch, { id: list[idx].id });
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
    const next = list.filter(function (item) {
      return String(item.id) !== String(id);
    });
    db[resource] = next;
    saveLocalDb(db);
    return { deleted: true, id: id };
  }

  async function archive(resource, id, statusValue) {
    const nextStatus = statusValue || (resource === 'users' ? 'disabled' : resource === 'writingTasks' ? 'closed' : 'archived');
    return update(resource, id, { status: nextStatus });
  }

  async function resetDemoData() {
    const fetched = await trySeedFromDbJson();
    const fresh = fetched || cloneData(DEFAULT_SEED_DATA);
    saveLocalDb(fresh);
    return cloneData(fresh);
  }

  function getMode() {
    return detectedMode || 'detecting';
  }

  global.VanFlowAPI = {
    API_BASE_URL: API_BASE_URL,
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_SEED_DATA: DEFAULT_SEED_DATA,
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
