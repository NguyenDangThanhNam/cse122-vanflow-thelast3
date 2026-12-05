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
    users: [
      {
        id: 'usr-admin-1',
        name: 'Nguyễn Minh Quân',
        email: 'admin@vanflow.edu.vn',
        password: '123456',
        role: 'admin',
        class: 'Ban Quản Trị',
        status: 'active',
        essayAvg: null,
        createdAt: '2026-08-15T08:00:00Z'
      },
      {
        id: 'usr-teacher-1',
        name: 'Cô Trần Thị Thanh Mai',
        email: 'mai.tran@vanflow.edu.vn',
        password: '123456',
        role: 'teacher',
        class: '12A1, 12A2',
        status: 'active',
        essayAvg: null,
        createdAt: '2026-08-20T08:30:00Z'
      },
      {
        id: 'usr-teacher-2',
        name: 'Thầy Lê Hoàng Nam',
        email: 'nam.le@vanflow.edu.vn',
        password: '123456',
        role: 'teacher',
        class: '12A3, 11A1',
        status: 'active',
        essayAvg: null,
        createdAt: '2026-08-22T09:15:00Z'
      },
      {
        id: 'usr-student-1',
        name: 'Phạm Ngọc Bảo Anh',
        email: 'anh.pham@vanflow.edu.vn',
        password: '123456',
        role: 'student',
        class: '12A1',
        status: 'active',
        essayAvg: 8.75,
        createdAt: '2026-09-01T07:45:00Z'
      },
      {
        id: 'usr-student-2',
        name: 'Đặng Đức Huy',
        email: 'huy.dang@vanflow.edu.vn',
        password: '123456',
        role: 'student',
        class: '12A1',
        status: 'active',
        essayAvg: 7.5,
        createdAt: '2026-09-01T08:00:00Z'
      },
      {
        id: 'usr-student-3',
        name: 'Vũ Khánh Linh',
        email: 'linh.vu@vanflow.edu.vn',
        password: '123456',
        role: 'student',
        class: '12A2',
        status: 'active',
        essayAvg: 9.0,
        createdAt: '2026-09-02T10:10:00Z'
      },
      {
        id: 'usr-student-4',
        name: 'Hoàng Gia Bảo',
        email: 'bao.hoang@vanflow.edu.vn',
        password: '123456',
        role: 'student',
        class: '12A3',
        status: 'active',
        essayAvg: 6.8,
        createdAt: '2026-09-03T14:20:00Z'
      },
      {
        id: 'usr-student-5',
        name: 'Ngô Tuấn Kiệt',
        email: 'kiet.ngo@vanflow.edu.vn',
        password: '123456',
        role: 'student',
        class: '12A3',
        status: 'disabled',
        essayAvg: 5.5,
        createdAt: '2026-09-05T11:00:00Z'
      }
    ],
    genres: [
      {
        id: 'gen-1',
        name: 'Truyện ngắn',
        description: 'Thể loại tự sự cỡ nhỏ phản ánh lát cắt đời sống, tập trung khắc họa tình huống truyện và chiều sâu tâm lý nhân vật.',
        status: 'active'
      },
      {
        id: 'gen-2',
        name: 'Thơ trữ tình',
        description: 'Tác phẩm thơ giàu nhịp điệu, hình ảnh biểu cảm, thể hiện trực tiếp thế giới nội tâm và cảm xúc thẩm mỹ của chủ thể trữ tình.',
        status: 'active'
      },
      {
        id: 'gen-3',
        name: 'Ký - Tùy bút',
        description: 'Thể văn xuôi kết hợp giữa tính xác thực của đời sống hiện thực với cái tôi phóng khoáng, uyên bác và giàu chất thơ.',
        status: 'active'
      },
      {
        id: 'gen-4',
        name: 'Kịch',
        description: 'Tác phẩm văn học viết cho sân khấu, xây dựng xung đột kịch tính thông qua hệ thống đối thoại và hành động nhân vật.',
        status: 'active'
      },
      {
        id: 'gen-5',
        name: 'Nghị luận văn học',
        description: 'Hệ thống văn bản chính luận và bình luận văn chương sử dụng lý lẽ sắc bén kết hợp dẫn chứng nghệ thuật để làm sáng tỏ luận điểm.',
        status: 'active'
      },
      {
        id: 'gen-6',
        name: 'Văn học trung đại',
        description: 'Kho tàng tác phẩm chữ Hán và chữ Nôm mang đậm tinh thần yêu nước, nhân đạo và niêm luật ước lệ tượng trưng cổ điển.',
        status: 'active'
      }
    ],
    works: [
      {
        id: 'wk-1',
        genreId: 'gen-1',
        title: 'Vợ chồng A Phủ',
        author: 'Tô Hoài',
        period: 'Văn học kháng chiến chống Pháp (1952)',
        summary: 'Tác phẩm tái hiện cuộc đời tủi nhục của người dân lao động miền núi Tây Bắc dưới ách thống trị của thực dân phong kiến, đồng thời ca ngợi sức sống tiềm tàng và con đường giác ngộ cách mạng.',
        content: '<p>Ở nhà thống lý Pá Tra, <span class="literary-anchor" data-node-id="node-1a">Mị bị trói đứng vào cột nhà bằng cả một thúng sợi đay</span>, ngày ngày lùi lũi như con rùa nuôi trong xó cửa.</p><p>Đến ngày Tết, <span class="literary-anchor" data-node-id="node-1">Mị nghe tiếng sáo gọi bạn đầu làng thiết tha bổi hổi</span>. Mị ngồi nhẩm thầm bài hát của người đang thổi, rồi lén lấy hũ rượu uống ực từng bát. Lòng Mị đang sống về ngày trước, trẻ trung và khao khát tự do.</p><p>Đêm mùa đông trên núi cao, nhìn thấy dòng nước mắt lấp lánh bò xuống hai hõm má đã xám đen lại của A Phủ, <span class="literary-anchor" data-node-id="node-2">Mị rút con dao nhỏ cắt lúa, cắt nút dây mây cởi trói cho A Phủ</span>. Rồi Mị vụt chạy theo A Phủ, <span class="literary-anchor" data-node-id="node-1b">cùng nhau trốn khỏi Hồng Ngài tìm đến khu du kích Phiềng Sa</span>.</p>',
        theme: 'Sức sống tiềm tàng, tinh thần phản kháng và khát vọng tự do của người dân Tây Bắc.',
        status: 'published',
        createdAt: '2026-09-01T09:00:00Z'
      },
      {
        id: 'wk-2',
        genreId: 'gen-1',
        title: 'Chiếc thuyền ngoài xa',
        author: 'Nguyễn Minh Châu',
        period: 'Văn học thời kỳ đổi mới (1983)',
        summary: 'Qua chuyến đi thực tế của nghệ sĩ nhiếp ảnh Phùng, truyện ngắn gửi gắm chiêm nghiệm sâu sắc về mối quan hệ đa chiều giữa nghệ thuật và cuộc đời.',
        content: '<p>Trước mắt Phùng là <span class="literary-anchor" data-node-id="node-3">một bức tranh mực tàu của một danh họa thời cổ: mũi thuyền in một nét mơ hồ lòe nhòe vào bầu sương mù trắng như sữa</span>. Một vẻ đẹp toàn bích khiến trái tim người nghệ sĩ bỗng thấy bối rối.</p><p>Nhưng khi chiếc thuyền tiến sát vào bờ, Phùng sững sờ chứng kiến <span class="literary-anchor" data-node-id="node-3b">lão đàn ông hùng hổ rút chiếc thắt lưng quật tới tấp vào lưng người vợ</span> ngay trước mặt đứa con trai. Câu chuyện đầy nghịch lý của <span class="literary-anchor" data-node-id="node-4">người đàn bà hàng chài tại tòa án huyện</span> đã giúp <span class="literary-anchor" data-node-id="node-3a">nghệ sĩ Phùng và chánh án Đẩu thức tỉnh nhận thức</span>, hiểu rằng không thể nhìn đời một cách đơn giản, phiến diện.</p>',
        theme: 'Cái nhìn đa diện, thấu cảm trước bi kịch con người và bản chất chân thực của nghệ thuật.',
        status: 'published',
        createdAt: '2026-09-02T10:00:00Z'
      },
      {
        id: 'wk-3',
        genreId: 'gen-2',
        title: 'Tây Tiến',
        author: 'Quang Dũng',
        period: 'Thơ ca kháng chiến chống Pháp (1948)',
        summary: 'Nỗi nhớ da diết của nhà thơ về đoàn quân Tây Tiến và thiên nhiên miền Tây Bắc vừa hùng vĩ dữ dội, vừa mỹ lệ thơ mộng.',
        content: '<p style="line-height:1.9;">Sông Mã xa rồi Tây Tiến ơi!<br>Nhớ về rừng núi nhớ chơi vơi<br><span class="literary-anchor" data-node-id="node-5">Dốc lên khúc khuỷu dốc thăm thẳm<br>Heo hút cồn mây súng ngửi trời</span></p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-5b">Doanh trại bừng lên hội đuốc hoa<br>Kìa em xiêm áo tự bao giờ</span><br><span class="literary-anchor" data-node-id="node-5a">Tây Tiến đoàn binh không mọc tóc<br>Quân xanh màu lá dữ oai hùm</span></p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-5c">Áo bào thay chiếu anh về đất<br>Sông Mã gầm lên khúc độc hành</span></p>',
        theme: 'Vẻ đẹp lãng mạn và cảm hứng bi tráng của người lính Vệ quốc trong buổi đầu kháng chiến.',
        status: 'published',
        createdAt: '2026-09-03T11:00:00Z'
      },
      {
        id: 'wk-4',
        genreId: 'gen-2',
        title: 'Sóng',
        author: 'Xuân Quỳnh',
        period: 'Thơ ca chống Mỹ (1967)',
        summary: 'Bài thơ mượn hình tượng sóng biển để giãi bày khát vọng tình yêu thủy chung, nồng nàn và ước muốn vượt lên giới hạn hữu hạn của đời người.',
        content: '<p style="line-height:1.9;">Dữ dội và dịu êm<br>Ồn ào và lặng lẽ<br><span class="literary-anchor" data-node-id="node-6">Sông không hiểu nổi mình<br>Sóng tìm ra tận bể</span></p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-6a">Con sóng dưới lòng sâu<br>Con sóng trên mặt nước<br>Ôi con sóng nhớ bờ<br>Ngày đêm không ngủ được</span></p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-6b">Cuộc đời tuy dài thế<br>Năm tháng vẫn đi qua<br>Như biển kia dẫu rộng<br>Mây vẫn bay về xa</span></p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-6c">Làm sao được tan ra<br>Thành trăm con sóng nhỏ<br>Giữa biển lớn tình yêu<br>Để ngàn năm còn vỗ</span></p>',
        theme: 'Tình yêu mãnh liệt, thủy chung gắn liền với nỗi trăn trở về sự vĩnh cửu của người phụ nữ.',
        status: 'published',
        createdAt: '2026-09-04T13:30:00Z'
      },
      {
        id: 'wk-5',
        genreId: 'gen-1',
        title: 'Vợ nhặt',
        author: 'Kim Lân',
        period: 'Văn học hiện thực sau 1945 (1955)',
        summary: 'Tình huống Tràng nhặt được vợ giữa nạn đói khủng khiếp năm Ất Dậu 1945 làm bừng sáng tình người và niềm tin vào sự đổi đời.',
        content: '<p>Năm đói 1945 tràn đến xóm ngụ cư, <span class="literary-anchor" data-node-id="node-7c">người chết như ngả rạ, không khí vẩn lên mùi ẩm thối của rác rưởi và mùi gây của xác người</span>. Giữa buổi chiều chạng vạng, <span class="literary-anchor" data-node-id="node-7a">anh cu Tràng chỉ qua mấy câu hò và bốn bát bánh đúc đã đưa thị về làm vợ</span>.</p><p>Thấy con trai đưa vợ về, <span class="literary-anchor" data-node-id="node-7b">bà cụ Tứ nén tiếng thở dài, giang tay đón nhận nàng dâu mới bằng lời động viên ấm áp</span>. Sáng hôm sau, <span class="literary-anchor" data-node-id="node-7">trên mâm cơm ngày đói với niêu cháo cám đắng chát</span>, trong óc Tràng vẫn hiện lên hình ảnh đám người đói phá kho thóc Nhật và lá cờ đỏ bay phấp phới.</p>',
        theme: 'Giá trị nhân đạo sâu sắc: dù bên bờ vực cái chết, con người vẫn hướng về sự sống và tổ ấm.',
        status: 'published',
        createdAt: '2026-09-05T15:00:00Z'
      },
      {
        id: 'wk-6',
        genreId: 'gen-3',
        title: 'Người lái đò Sông Đà',
        author: 'Nguyễn Tuân',
        period: 'Văn học xây dựng CNXH miền Bắc (1960)',
        summary: 'Tùy bút ca ngợi vẻ đẹp hung bạo nhưng trữ tình của sông Đà và tôn vinh chất vàng mười của người lao động bình dị nơi Tây Bắc.',
        content: '<p>Dòng sông Đà hiện lên với diện mạo hung bạo: <span class="literary-anchor" data-node-id="node-8a">đá ở đây từ ngàn năm vẫn mai phục hết trong lòng sông, bày ra trùng vây thạch trận đầy hiểm ác</span>. Nhưng <span class="literary-anchor" data-node-id="node-8">ông lái đò hai tay giữ mái chèo, mắt luôn nhớ mặt từng con thác đá</span>, bình tĩnh cưỡi lên ngọn thác như một nghệ sĩ tài hoa.</p><p>Qua khỏi ghềnh thác, <span class="literary-anchor" data-node-id="node-8b">con sông Đà tuôn dài tuôn dài như một áng tóc trữ tình</span> êm đềm giữa núi rừng, làm nổi bật <span class="literary-anchor" data-node-id="node-8c">thứ vàng mười của tâm hồn những người lao động Tây Bắc bình dị mà phi thường</span>.</p>',
        theme: 'Ngợi ca thiên nhiên đất nước kỳ vĩ và chủ nghĩa anh hùng trong lao động sản xuất.',
        status: 'published',
        createdAt: '2026-09-06T16:15:00Z'
      },
      {
        id: 'wk-7',
        genreId: 'gen-3',
        title: 'Ai đã đặt tên cho dòng sông?',
        author: 'Hoàng Phủ Ngọc Tường',
        period: 'Bút ký văn học sau 1975 (1981)',
        summary: 'Bút ký tài hoa khám phá vẻ đẹp của sông Hương từ thượng nguồn Trường Sơn hùng vĩ đến khi dịu dàng ôm lấy cố đô Huế.',
        content: '<p>Giữa lòng Trường Sơn, <span class="literary-anchor" data-node-id="node-9">sông Hương như một cô gái Di-gan phóng khoáng và man dại</span> với bản lĩnh gan dạ và tâm hồn tự do trong sáng. Ra khỏi vùng núi, <span class="literary-anchor" data-node-id="node-9a">dòng sông chuyển dòng liên tục, uốn những đường cong thật mềm như tìm kiếm người tình mong đợi</span>.</p><p>Khi gặp thành phố Huế, <span class="literary-anchor" data-node-id="node-9b">sông Hương trôi đi chậm, thực chậm, cơ hồ chỉ còn là một mặt hồ yên tĩnh</span> trong điệu slow tình cảm dành riêng cho cố đô, mang theo <span class="literary-anchor" data-node-id="node-9c">chiều sâu văn hóa, lịch sử và thi ca của xứ Huế trầm mặc</span>.</p>',
        theme: 'Tình yêu quê hương đất nước tha thiết gắn với chiều sâu văn hóa – lịch sử cố đô Huế.',
        status: 'published',
        createdAt: '2026-09-07T08:00:00Z'
      },
      {
        id: 'wk-8',
        genreId: 'gen-4',
        title: 'Hồn Trương Ba, da hàng thịt',
        author: 'Lưu Quang Vũ',
        period: 'Kịch hiện đại Việt Nam (1984)',
        summary: 'Bi kịch của Trương Ba khi phải sống nhờ trong thân xác anh hàng thịt thô lỗ, đặt ra triết lý sâu sắc về sự thống nhất giữa linh hồn và thể xác.',
        content: '<p>Sau sai lầm của Nam Tào, <span class="literary-anchor" data-node-id="node-10">hồn Trương Ba thanh cao phải trú nhờ trong thân xác anh hàng thịt phàm tục</span>. Dần dần, những thói quen tầm thường của thể xác lấn át khiến <span class="literary-anchor" data-node-id="node-10a">người thân trong gia đình đau khổ, xa lánh vì nhận ra ông không còn vẹn nguyên như xưa</span>.</p><p>Trong cuộc đối thoại quyết liệt, <span class="literary-anchor" data-node-id="node-10b">xác hàng thịt mỉa mai rằng linh hồn không thể tách rời sức mạnh của bản năng vật chất</span>. Cuối cùng, <span class="literary-anchor" data-node-id="node-10c">Trương Ba kiên quyết trả lại thân xác để được sống là chính mình trọn vẹn trong tâm tưởng người thân</span>.</p>',
        theme: 'Khát vọng được sống đúng với bản chất cao đẹp, hài hòa giữa tâm hồn và thể xác.',
        status: 'published',
        createdAt: '2026-09-08T09:00:00Z'
      },
      {
        id: 'wk-9',
        genreId: 'gen-4',
        title: 'Vũ Như Tô (Hồi V: Vĩnh biệt Cửu Trùng Đài)',
        author: 'Nguyễn Huy Tưởng',
        period: 'Bi kịch lịch sử (1941)',
        summary: 'Xung đột bi tráng giữa khát vọng sáng tạo cái đẹp vĩnh cửu của kiến trúc sư Vũ Như Tô và nỗi thống khổ của nhân dân dưới triều Lê Tương Dực.',
        content: '<p>Dưới bạo chúa Lê Tương Dực, <span class="literary-anchor" data-node-id="node-11">Vũ Như Tô dốc toàn bộ tâm huyết xây dựng Cửu Trùng Đài tráng lệ</span> với mộng ước tô điểm cho đất nước ngàn thu. Thế nhưng, công trình vĩ đại ấy lại được dựng nên bằng <span class="literary-anchor" data-node-id="node-11a">mồ hôi, xương máu và sưu cao thuế nặng khiến nhân dân oán thán nổi dậy</span>.</p><p>Khi quân khởi loạn tràn vào kinh thành, <span class="literary-anchor" data-node-id="node-11b">Đan Thiềm hết lời khuyên Vũ Như Tô trốn đi để giữ lấy tài năng cho đời</span>, nhưng ông vẫn khăng khăng ở lại, đau đớn chứng kiến <span class="literary-anchor" data-node-id="node-11c">Cửu Trùng Đài bốc cháy ngùn ngụt kéo theo sự sụp đổ của một giấc mộng nghệ thuật</span>.</p>',
        theme: 'Mâu thuẫn bi kịch giữa lý tưởng nghệ thuật thuần túy và lợi ích thiết thực của nhân dân.',
        status: 'published',
        createdAt: '2026-09-09T10:00:00Z'
      },
      {
        id: 'wk-10',
        genreId: 'gen-5',
        title: 'Tuyên ngôn Độc lập',
        author: 'Hồ Chí Minh',
        period: 'Văn chính luận cách mạng (1945)',
        summary: 'Bản văn chính luận mẫu mực tuyên bố trước quốc dân đồng bào và thế giới về quyền tự do, độc lập thiêng liêng của dân tộc Việt Nam.',
        content: '<p>Mở đầu bản Tuyên ngôn, <span class="literary-anchor" data-node-id="node-12">Hồ Chí Minh trích dẫn Tuyên ngôn Độc lập Mỹ 1776 và Tuyên ngôn Nhân quyền Pháp 1791</span> để khẳng định quyền bình đẳng, quyền sống và mưu cầu hạnh phúc của mọi dân tộc. Tiếp đó, Người vạch trần <span class="literary-anchor" data-node-id="node-12a">tội ác tàn bạo của thực dân Pháp về chính trị, kinh tế và hai lần bán nước ta cho Nhật</span>.</p><p>Bằng lập luận đanh thép, Người khẳng định <span class="literary-anchor" data-node-id="node-12b">nhân dân Việt Nam đã giành lại độc lập từ tay Nhật chứ không phải từ tay Pháp</span>, đi tới lời tuyên bố bất hủ: <span class="literary-anchor" data-node-id="node-12c">nước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập</span>.</p>',
        theme: 'Khẳng định chân lý độc lập chủ quyền dân tộc bằng tư duy chính luận sắc bén và hùng hồn.',
        status: 'published',
        createdAt: '2026-09-10T11:00:00Z'
      },
      {
        id: 'wk-11',
        genreId: 'gen-5',
        title: 'Một thời đại trong thi ca',
        author: 'Hoài Thanh',
        period: 'Phê bình văn học hiện đại (1941)',
        summary: 'Tiểu luận phê bình xuất sắc tổng kết tinh thần cốt lõi của phong trào Thơ mới qua sự khám phá chữ "Tôi" đầy cảm thông và tinh tế.',
        content: '<p>Để nhận diện diện mạo Thơ mới, <span class="literary-anchor" data-node-id="node-13">Hoài Thanh đặt bài thơ xưa bên cạnh bài thơ nay để đối chiếu tinh thần</span>, chỉ ra rằng cái khó nhất là nắm bắt được thần thái chung của cả một thời đại. Tác giả khẳng định: <span class="literary-anchor" data-node-id="node-13a">ngày trước là thời chữ Ta, bây giờ là thời chữ Tôi với ý thức cá nhân trỗi dậy</span>.</p><p>Khi chữ Tôi mới xuất hiện còn bỡ ngỡ và lạc loài, <span class="literary-anchor" data-node-id="node-13b">các thi sĩ Thơ mới tìm cách thoát ly vào tình yêu, thiên nhiên, mộng ảo và tiếng Việt</span>, tạo nên <span class="literary-anchor" data-node-id="node-13c">một thời đại rực rỡ gửi trọn tình yêu quê hương vào tình yêu tiếng Việt</span>.</p>',
        theme: 'Khám phá bản chất nhân văn và giá trị nghệ thuật của cái Tôi cá nhân trong phong trào Thơ mới.',
        status: 'published',
        createdAt: '2026-09-11T12:00:00Z'
      },
      {
        id: 'wk-12',
        genreId: 'gen-6',
        title: 'Trao duyên (Trích Truyện Kiều)',
        author: 'Nguyễn Du',
        period: 'Văn học trung đại Việt Nam (Đầu thế kỷ XIX)',
        summary: 'Đoạn trích khắc họa bi kịch tình yêu tan vỡ và nỗi đau xé lòng của Thúy Kiều khi phải trao lại mối tình đầu với Kim Trọng cho em gái Thúy Vân.',
        content: '<p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-14">Cậy em em có chịu lời<br>Ngồi lên cho chị lạy rồi sẽ thưa</span><br>Giữa đường đứt gánh tương tư<br>Keo loan chắp mối tơ thừa mặc em</p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-14a">Chiếc vành với bức tờ mây<br>Duyên này thì giữ vật này của chung</span><br><span class="literary-anchor" data-node-id="node-14b">Mai sau dù có bao giờ<br>Đốt lò hương ấy so tơ phím này</span><br><span class="literary-anchor" data-node-id="node-14c">Trông ra ngọn cỏ lá cây<br>Thấy hiu hiu gió thì hay chị về</span></p>',
        theme: 'Bi kịch thân phận người phụ nữ tài sắc và tấm lòng vị tha, thủy chung sâu nặng.',
        status: 'published',
        createdAt: '2026-09-12T13:00:00Z'
      },
      {
        id: 'wk-13',
        genreId: 'gen-6',
        title: 'Chí khí anh hùng (Trích Truyện Kiều)',
        author: 'Nguyễn Du',
        period: 'Văn học trung đại Việt Nam (Đầu thế kỷ XIX)',
        summary: 'Bức chân dung lý tưởng hóa về người anh hùng Từ Hải với khát vọng tung hoành bốn bể và mối tình tri kỷ cùng Thúy Kiều.',
        content: '<p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-15">Nửa năm hương lửa đương nồng<br>Trượng phu thoắt đã động lòng bốn phương</span><br>Trông vời trời bể mênh mang<br><span class="literary-anchor" data-node-id="node-15a">Thanh gươm yên ngựa lên đường thẳng rong</span></p><p style="line-height:1.9;"><span class="literary-anchor" data-node-id="node-15b">Nàng rằng phận gái chữ tòng<br>Chàng đi thiếp cũng một lòng xin đi</span><br>Từ rằng tâm phúc tương tri<br><span class="literary-anchor" data-node-id="node-15c">Sao chưa thoát khỏi nữ nhi thường tình<br>Bao giờ mười vạn tinh binh<br>Tiếng chiêng dậy đất bóng tinh rợp đường</span></p>',
        theme: 'Khát vọng tự do, công danh sự nghiệp phi thường của bậc trượng phu thời phong kiến.',
        status: 'published',
        createdAt: '2026-09-13T14:00:00Z'
      }
    ],
    characters: [
      {
        id: 'chr-1',
        workId: 'wk-1',
        name: 'Mị',
        roleType: 'Nhân vật chính',
        traits: 'Xinh đẹp, hiếu thảo, cam chịu rồi trỗi dậy phản kháng mãnh liệt',
        description: 'Cô gái Mèo bị bắt về làm con dâu gạt nợ nhà thống lý Pá Tra; từ trạng thái tê liệt tinh thần dần hồi sinh qua tiếng sáo đêm tình và hành động cắt dây cởi trói cứu A Phủ.'
      },
      {
        id: 'chr-2',
        workId: 'wk-1',
        name: 'A Phủ',
        roleType: 'Nhân vật chính',
        traits: 'Gan góc, khỏe mạnh, thẳng thắn, yêu tự do',
        description: 'Chàng trai mồ côi nghèo khổ dám đánh con quan; bị phạt trói đứng chờ chết nhưng sau khi được Mị giải thoát đã giác ngộ và trở thành du kích ở Phiềng Sa.'
      },
      {
        id: 'chr-3',
        workId: 'wk-2',
        name: 'Người đàn bà hàng chài',
        roleType: 'Nhân vật chính',
        traits: 'Nhẫn nhục, sâu sắc, giàu đức hy sinh và tình mẫu tử',
        description: 'Ẩn sau vẻ ngoài thô kệch, cam chịu là sự thấu hiểu lẽ đời sâu xa; chị chấp nhận nỗi đau riêng để bảo vệ các con trên chiếc thuyền mưu sinh.'
      },
      {
        id: 'chr-4',
        workId: 'wk-2',
        name: 'Nghệ sĩ Phùng',
        roleType: 'Nhân vật phụ',
        traits: 'Nhạy cảm trước cái đẹp, trung thực, giàu trăn trở',
        description: 'Người trực tiếp chứng kiến nghịch lý giữa bức ảnh cảnh đắt trời cho và bi kịch đằng sau màn sương, đại diện cho hành trình nhận thức lại về nghệ thuật.'
      },
      {
        id: 'chr-5',
        workId: 'wk-3',
        name: 'Người lính Tây Tiến',
        roleType: 'Hình tượng nghệ thuật',
        traits: 'Hào hoa, lãng mạn, kiên cường, coi cái chết nhẹ tựa lông hồng',
        description: 'Tập thể thanh niên trí thức Hà Nội hành quân qua miền Tây Bắc khắc nghiệt nhưng vẫn giữ trọn tâm hồn mơ mộng và khí phách bi tráng.'
      },
      {
        id: 'chr-6',
        workId: 'wk-4',
        name: 'Hình tượng Sóng',
        roleType: 'Hình tượng nghệ thuật',
        traits: 'Đối cực, vận động không ngừng, thủy chung',
        description: "Ẩn dụ sóng đôi cùng cái tôi trữ tình 'em' để diễn tả những cung bậc phức tạp, mãnh liệt và khát khao bất tử hóa tình yêu."
      },
      {
        id: 'chr-7',
        workId: 'wk-5',
        name: 'Anh cu Tràng',
        roleType: 'Nhân vật chính',
        traits: 'Nghèo khổ, chất phác, lạc quan, giàu lòng trắc ẩn',
        description: 'Dân xóm ngụ cư liều lĩnh cưu mang một người đàn bà giữa nạn đói, qua đó bộc lộ vẻ đẹp nhân hậu và tinh thần hướng về tương lai.'
      },
      {
        id: 'chr-8',
        workId: 'wk-6',
        name: 'Ông lái đò Sông Đà',
        roleType: 'Nhân vật chính',
        traits: 'Từng trải, mưu trí, dũng cảm, phong thái nghệ sĩ',
        description: 'Người lao động suốt mười năm xuôi ngược trên dòng Đà giang, biến cuộc vượt thác sinh tử thành nghệ thuật chế ngự thiên nhiên.'
      }
    ],
    workNodes: [
      {
        "id": "node-1",
        "workId": "wk-1",
        "type": "character",
        "label": "Mị \u0026 Tiếng sáo đêm tình",
        "detail": "Tiếng sáo đầu làng đánh thức ký ức thanh xuân, kéo Mị ra khỏi trạng thái \u0027lùi lũi như con rùa nuôi trong xó cửa\u0027.",
        "quoteRef": "Tai Mị văng vẳng tiếng sáo gọi bạn đầu làng...",
        "x": 180,
        "y": 140,
        "connections": [
          {
            "targetId": "node-2",
            "relationLabel": "Thức tỉnh -\u003e Hành động"
          },
          {
            "targetId": "node-1a",
            "relationLabel": "Xung đột"
          }
        ]
      },
      {
        "id": "node-2",
        "workId": "wk-1",
        "type": "event",
        "label": "Đêm cắt dây cởi trói A Phủ",
        "detail": "Giọt nước mắt của A Phủ đánh thức lòng đồng cảm giai cấp, khiến Mị quyết định giải thoát cho A Phủ và tự giải phóng chính mình.",
        "quoteRef": "Mị rút con dao nhỏ cắt lúa, cắt nút dây mây...",
        "x": 600,
        "y": 140,
        "connections": [
          {
            "targetId": "node-1",
            "relationLabel": "Đỉnh điểm sức sống"
          },
          {
            "targetId": "node-1b",
            "relationLabel": "Kết quả"
          }
        ]
      },
      {
        "id": "node-1a",
        "workId": "wk-1",
        "type": "character",
        "label": "A Sử \u0026 Nhà thống lý Pá Tra",
        "detail": "Đại diện cho thế lực cường quyền và thần quyền tàn bạo giam cầm tuổi trẻ của Mị bằng món nợ truyền kiếp.",
        "quoteRef": "Mị bị trói đứng vào cột nhà bằng cả một thúng sợi đay...",
        "x": 180,
        "y": 350,
        "connections": [
          {
            "targetId": "node-2",
            "relationLabel": "Áp bức -\u003e Phản kháng"
          }
        ]
      },
      {
        "id": "node-1b",
        "workId": "wk-1",
        "type": "theme",
        "label": "Giải phóng \u0026 Giác ngộ cách mạng",
        "detail": "Từ hành động tự phát cắt dây trói, Mị và A Phủ chạy đến Phiềng Sa, tìm thấy ánh sáng cách mạng.",
        "quoteRef": "Ở đây thì chết mất...",
        "x": 600,
        "y": 350,
        "connections": [

        ]
      },
      {
        "id": "node-3",
        "workId": "wk-2",
        "type": "theme",
        "label": "Bức ảnh cảnh đắt trời cho",
        "detail": "Khoảnh khắc thẩm mỹ tuyệt đối khi chiếc thuyền ẩn hiện trong sương sớm — biểu tượng của vẻ đẹp bề mặt nghệ thuật.",
        "quoteRef": "Một bức tranh mực tàu của một danh họa thời cổ...",
        "x": 180,
        "y": 140,
        "connections": [
          {
            "targetId": "node-4",
            "relationLabel": "Tương phản hiện thực"
          },
          {
            "targetId": "node-3a",
            "relationLabel": "Góc nhìn"
          }
        ]
      },
      {
        "id": "node-4",
        "workId": "wk-2",
        "type": "character",
        "label": "Câu chuyện tại tòa án huyện",
        "detail": "Người đàn bà hàng chài lý giải nỗi khổ và tình thương con, mở ra cái nhìn đa chiều cho Phùng và chánh án Đẩu.",
        "quoteRef": "Đàn bà ở thuyền chúng tôi cần phải có người đàn ông để chèo chống...",
        "x": 610,
        "y": 140,
        "connections": [
          {
            "targetId": "node-3",
            "relationLabel": "Giải mã chiều sâu"
          },
          {
            "targetId": "node-3b",
            "relationLabel": "Chứng kiến"
          }
        ]
      },
      {
        "id": "node-3a",
        "workId": "wk-2",
        "type": "character",
        "label": "Nghệ sĩ Phùng \u0026 Chánh án Đẩu",
        "detail": "Hai người trí thức đại diện cho cái nhìn nghệ thuật và pháp lý ban đầu còn đơn giản trước hiện thực đời sống phức tạp.",
        "quoteRef": "Lòng anh bỗng thấy chật chội và ngột ngạt...",
        "x": 180,
        "y": 350,
        "connections": [
          {
            "targetId": "node-4",
            "relationLabel": "Thức tỉnh nhận thức"
          }
        ]
      },
      {
        "id": "node-3b",
        "workId": "wk-2",
        "type": "event",
        "label": "Cảnh bạo lực trên bãi biển",
        "detail": "Hiện thực phũ phàng ngay sau bức ảnh đẹp: gã chồng đánh vợ tàn nhẫn và đứa con thằng Phác phản ứng dữ dội.",
        "quoteRef": "Lão đàn ông lập tức trở nên hùng hổ, mặt đỏ gay...",
        "x": 610,
        "y": 350,
        "connections": [
          {
            "targetId": "node-3a",
            "relationLabel": "Tác động tâm lý"
          }
        ]
      },
      {
        "id": "node-5",
        "workId": "wk-3",
        "type": "theme",
        "label": "Thiên nhiên Tây Bắc \u0026 Bi tráng",
        "detail": "Những con dốc dựng đứng kết hợp cùng hình ảnh \u0027súng ngửi trời\u0027 tạo nên bút pháp vừa dữ dội vừa lãng mạn hào hùng.",
        "quoteRef": "Dốc lên khúc khuỷu dốc thăm thẳm, Heo hút cồn mây súng ngửi trời",
        "x": 190,
        "y": 140,
        "connections": [
          {
            "targetId": "node-5a",
            "relationLabel": "Thử thách"
          }
        ]
      },
      {
        "id": "node-5a",
        "workId": "wk-3",
        "type": "character",
        "label": "Đoàn binh Tây Tiến hào hoa",
        "detail": "Người lính trí thức Hà Nội mang vẻ đẹp oai phong lẫm liệt nhưng tâm hồn vẫn mộng mơ, nhớ dáng kiều thơm.",
        "quoteRef": "Tây Tiến đoàn binh không mọc tóc, Quân xanh màu lá dữ oai hùm",
        "x": 600,
        "y": 140,
        "connections": [
          {
            "targetId": "node-5b",
            "relationLabel": "Ký ức"
          }
        ]
      },
      {
        "id": "node-5b",
        "workId": "wk-3",
        "type": "event",
        "label": "Đêm liên hoan \u0026 Sông nước",
        "detail": "Kỷ niệm ấm áp bên ánh đuốc hoa miền sơn cước và vẻ đẹp thơ mộng của dòng sông Mã mùa nước lũ.",
        "quoteRef": "Doanh trại bừng lên hội đuốc hoa...",
        "x": 190,
        "y": 350,
        "connections": [
          {
            "targetId": "node-5c",
            "relationLabel": "Hòa quyện"
          }
        ]
      },
      {
        "id": "node-5c",
        "workId": "wk-3",
        "type": "theme",
        "label": "Sự hy sinh \u0026 Khúc độc hành",
        "detail": "Cái chết của người lính được nâng lên tầm bi tráng với hình ảnh áo bào thay chiếu và tiếng gầm sông Mã.",
        "quoteRef": "Áo bào thay chiếu anh về đất, Sông Mã gầm lên khúc độc hành",
        "x": 600,
        "y": 350,
        "connections": [

        ]
      },
      {
        "id": "node-6",
        "workId": "wk-4",
        "type": "character",
        "label": "Sóng \u0026 Cái tôi \u0027Em\u0027",
        "detail": "Hành trình sóng từ sông tìm ra bể là ẩn dụ cho người phụ nữ chủ động rời bỏ chật chội để tìm kiếm tình yêu đích thực.",
        "quoteRef": "Sông không hiểu nổi mình, Sóng tìm ra tận bể",
        "x": 190,
        "y": 140,
        "connections": [
          {
            "targetId": "node-6a",
            "relationLabel": "Khởi nguồn"
          }
        ]
      },
      {
        "id": "node-6a",
        "workId": "wk-4",
        "type": "theme",
        "label": "Nỗi nhớ \u0026 Lòng thủy chung",
        "detail": "Nỗi nhớ bao trùm cả không gian và thời gian, khẳng định sự son sắt hướng về phương Bắc, phương Nam.",
        "quoteRef": "Con sóng dưới lòng sâu, Con sóng trên mặt nước...",
        "x": 600,
        "y": 140,
        "connections": [
          {
            "targetId": "node-6b",
            "relationLabel": "Trăn trở"
          }
        ]
      },
      {
        "id": "node-6b",
        "workId": "wk-4",
        "type": "event",
        "label": "Lo âu trước hữu hạn đời người",
        "detail": "Cảm nhận sâu sắc về sự trôi chảy của thời gian và khát khao giữ mãi tình yêu trước biển lớn cuộc đời.",
        "quoteRef": "Cuộc đời tuy dài thế, Năm tháng vẫn đi qua...",
        "x": 190,
        "y": 350,
        "connections": [
          {
            "targetId": "node-6c",
            "relationLabel": "Thăng hoa"
          }
        ]
      },
      {
        "id": "node-6c",
        "workId": "wk-4",
        "type": "theme",
        "label": "Khát vọng hóa thân vĩnh cửu",
        "detail": "Ước muốn tan ra thành trăm con sóng nhỏ để tình yêu trường tồn bất tử cùng đại dương.",
        "quoteRef": "Làm sao được tan ra, Thành trăm con sóng nhỏ...",
        "x": 600,
        "y": 350,
        "connections": [

        ]
      },
      {
        "id": "node-7",
        "workId": "wk-5",
        "type": "event",
        "label": "Bữa cơm ngày đói \u0026 Lá cờ đỏ",
        "detail": "Nồi cháo cám đắng chát đối lập với niềm vui sum họp gia đình và tín hiệu cách mạng đang đến gần.",
        "quoteRef": "Trên mâm cơm ngày đói chỉ có một lùm rau chuối thái rối...",
        "x": 600,
        "y": 350,
        "connections": [

        ]
      },
      {
        "id": "node-7a",
        "workId": "wk-5",
        "type": "character",
        "label": "Anh cu Tràng \u0026 Thị",
        "detail": "Cuộc gặp gỡ trớ trêu giữa nạn đói 1945 nhưng lấp lánh tình người và khát vọng mái ấm.",
        "quoteRef": "Muốn ăn cơm trắng mấy giò này, Lại đây mà đẩy xe bò với anh...",
        "x": 190,
        "y": 140,
        "connections": [
          {
            "targetId": "node-7b",
            "relationLabel": "Đón nhận"
          }
        ]
      },
      {
        "id": "node-7b",
        "workId": "wk-5",
        "type": "character",
        "label": "Bà cụ Tứ",
        "detail": "Người mẹ nghèo giàu lòng nhân ái, vừa xót thương cho số phận con vừa gieo niềm tin vào tương lai.",
        "quoteRef": "Ai giàu ba họ, ai khó ba đời...",
        "x": 600,
        "y": 140,
        "connections": [
          {
            "targetId": "node-7",
            "relationLabel": "Thắp sáng"
          }
        ]
      },
      {
        "id": "node-7c",
        "workId": "wk-5",
        "type": "theme",
        "label": "Bức tranh xóm ngụ cư 1945",
        "detail": "Không khí ảm đạm của cái đói bao trùm làm nền nổi bật sức sống mãnh liệt của tình người.",
        "quoteRef": "Người chết như ngả rạ...",
        "x": 190,
        "y": 350,
        "connections": [
          {
            "targetId": "node-7a",
            "relationLabel": "Bối cảnh"
          }
        ]
      },
      {
        "id": "node-8",
        "workId": "wk-6",
        "type": "character",
        "label": "Nghệ sĩ trên thác dữ",
        "detail": "Hình ảnh ông lái đò bình tĩnh vượt qua ba trùng vi thạch trận bằng trí nhớ, lòng dũng cảm và tay lái điêu luyện.",
        "quoteRef": "Ông lái đò hai tay giữ mái chèo, mắt luôn nhớ mặt từng con thác đá",
        "x": 190,
        "y": 140,
        "connections": [
          {
            "targetId": "node-8a",
            "relationLabel": "Chinh phục"
          }
        ]
      },
      {
        "id": "node-8a",
        "workId": "wk-6",
        "type": "theme",
        "label": "Sông Đà hung bạo",
        "detail": "Thiên nhiên Tây Bắc với đá bờ sông dựng vách thành, hút nước xoáy và ba trùng vi thạch trận hiểm ác.",
        "quoteRef": "Đá ở đây từ ngàn năm vẫn mai phục hết trong lòng sông...",
        "x": 600,
        "y": 140,
        "connections": [
          {
            "targetId": "node-8b",
            "relationLabel": "Tương phản"
          }
        ]
      },
      {
        "id": "node-8b",
        "workId": "wk-6",
        "type": "theme",
        "label": "Sông Đà trữ tình",
        "detail": "Dòng sông tuôn dài như áng tóc trữ tình, đổi màu theo mùa và gợi cảm giác cổ kính, êm đềm.",
        "quoteRef": "Con sông Đà tuôn dài tuôn dài như một áng tóc trữ tình...",
        "x": 190,
        "y": 350,
        "connections": [
          {
            "targetId": "node-8c",
            "relationLabel": "Tôn vinh"
          }
        ]
      },
      {
        "id": "node-8c",
        "workId": "wk-6",
        "type": "event",
        "label": "Chất vàng mười Tây Bắc",
        "detail": "Khúc ca ngợi vẻ đẹp của người lao động bình dị, vô danh nhưng mang tầm vóc anh hùng.",
        "quoteRef": "Chẳng có tên tuổi gì ở trên đá...",
        "x": 600,
        "y": 350,
        "connections": [

        ]
      },
      {
        id: 'node-9',
        workId: 'wk-7',
        type: 'character',
        label: 'Sông Hương vùng thượng nguồn',
        detail: 'Mang vẻ đẹp phóng khoáng, man dại như cô gái Di-gan giữa đại ngàn Trường Sơn.',
        quoteRef: 'Sông Hương như một cô gái Di-gan phóng khoáng và man dại...',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-9a', relationLabel: 'Hành trình' }]
      },
      {
        id: 'node-9a',
        workId: 'wk-7',
        type: 'event',
        label: 'Chuyển dòng qua ngoại vi Huế',
        detail: 'Sông Hương uốn những đường cong mềm mại, thay đổi sắc nước liên tục như hành trình tìm người tình.',
        quoteRef: 'Uốn những đường cong thật mềm như tìm kiếm người tình mong đợi...',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-9b', relationLabel: 'Hội ngộ' }]
      },
      {
        id: 'node-9b',
        workId: 'wk-7',
        type: 'character',
        label: 'Điệu slow giữa lòng cố đô',
        detail: 'Dòng sông trôi thật chậm qua thành phố Huế như mặt hồ yên tĩnh đầy lưu luyến.',
        quoteRef: 'Sông Hương trôi đi chậm, thực chậm, cơ hồ chỉ còn là một mặt hồ yên tĩnh...',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-9c', relationLabel: 'Lắng đọng' }]
      },
      {
        id: 'node-9c',
        workId: 'wk-7',
        type: 'theme',
        label: 'Chiều sâu văn hóa & lịch sử',
        detail: 'Sông Hương trở thành chứng nhân lịch sử và nguồn cảm hứng bất tận của thi ca, âm nhạc xứ Huế.',
        quoteRef: 'Chiều sâu văn hóa, lịch sử và thi ca của xứ Huế trầm mặc...',
        x: 600,
        y: 350,
        connections: []
      },
      {
        id: 'node-10',
        workId: 'wk-8',
        type: 'character',
        label: 'Hồn Trương Ba trong xác hàng thịt',
        detail: 'Sự cư ngụ trớ trêu giữa linh hồn thanh cao và thể xác thô lỗ tạo nên bi kịch tha hóa.',
        quoteRef: 'Hồn Trương Ba thanh cao phải trú nhờ trong thân xác anh hàng thịt phàm tục...',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-10a', relationLabel: 'Hệ quả' }]
      },
      {
        id: 'node-10a',
        workId: 'wk-8',
        type: 'event',
        label: 'Bi kịch với người thân',
        detail: 'Vợ, con dâu và cháu gái lần lượt đau khổ vì nhận ra sự thay đổi phũ phàng ở Trương Ba.',
        quoteRef: 'Người thân trong gia đình đau khổ, xa lánh vì nhận ra ông không còn vẹn nguyên...',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-10b', relationLabel: 'Xung đột' }]
      },
      {
        id: 'node-10b',
        workId: 'wk-8',
        type: 'character',
        label: 'Đối thoại Hồn và Xác',
        detail: 'Cuộc tranh luận triết học giữa lý tưởng tinh thần và sức mạnh chi phối của bản năng thể xác.',
        quoteRef: 'Xác hàng thịt mỉa mai rằng linh hồn không thể tách rời sức mạnh vật chất...',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-10c', relationLabel: 'Giải thoát' }]
      },
      {
        id: 'node-10c',
        workId: 'wk-8',
        type: 'theme',
        label: 'Khát vọng sống là chính mình',
        detail: 'Trương Ba chọn cái chết để trả lại thân xác, bảo toàn sự trong sạch và thống nhất nhân cách.',
        quoteRef: 'Trương Ba kiên quyết trả lại thân xác để được sống là chính mình trọn vẹn...',
        x: 600,
        y: 350,
        connections: []
      },
      {
        id: 'node-11',
        workId: 'wk-9',
        type: 'character',
        label: 'Vũ Như Tô & Cửu Trùng Đài',
        detail: 'Người nghệ sĩ thiên tài mang khát vọng dựng nên kiệt tác kiến trúc ngàn năm cho đất nước.',
        quoteRef: 'Vũ Như Tô dốc toàn bộ tâm huyết xây dựng Cửu Trùng Đài tráng lệ...',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-11a', relationLabel: 'Mâu thuẫn' }]
      },
      {
        id: 'node-11a',
        workId: 'wk-9',
        type: 'event',
        label: 'Nỗi thống khổ của nhân dân',
        detail: 'Việc xây đài tốn kém xương máu khiến dân chúng lầm than, biến kiệt tác thành đối tượng bị căm thù.',
        quoteRef: 'Mồ hôi, xương máu và sưu cao thuế nặng khiến nhân dân oán thán nổi dậy...',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-11b', relationLabel: 'Biến cố' }]
      },
      {
        id: 'node-11b',
        workId: 'wk-9',
        type: 'character',
        label: 'Đan Thiềm & Lời khuyên thoát thân',
        detail: 'Người tri kỷ tỉnh táo nhận ra thời thế, thiết tha khuyên Vũ Như Tô trốn đi để giữ tài năng.',
        quoteRef: 'Đan Thiềm hết lời khuyên Vũ Như Tô trốn đi để giữ lấy tài năng cho đời...',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-11c', relationLabel: 'Kết cục' }]
      },
      {
        id: 'node-11c',
        workId: 'wk-9',
        type: 'theme',
        label: 'Sự sụp đổ của giấc mộng nghệ thuật',
        detail: 'Cửu Trùng Đài bị thiêu rụi đặt ra câu hỏi nhức nhối: xây đài là đúng hay sai?',
        quoteRef: 'Cửu Trùng Đài bốc cháy ngùn ngụt kéo theo sự sụp đổ của một giấc mộng nghệ thuật...',
        x: 600,
        y: 350,
        connections: []
      },
      {
        id: 'node-12',
        workId: 'wk-10',
        type: 'theme',
        label: 'Cơ sở pháp lý bình đẳng',
        detail: 'Trích dẫn hai bản Tuyên ngôn lớn của Mỹ và Pháp để khẳng định quyền tự do tất yếu của dân tộc.',
        quoteRef: 'Hồ Chí Minh trích dẫn Tuyên ngôn Độc lập Mỹ 1776 và Tuyên ngôn Nhân quyền Pháp 1791...',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-12a', relationLabel: 'Đối chiếu' }]
      },
      {
        id: 'node-12a',
        workId: 'wk-10',
        type: 'event',
        label: 'Bản cáo trạng tội ác thực dân',
        detail: 'Vạch trần bộ mặt giả nhân giả nghĩa của thực dân Pháp suốt hơn 80 năm đô hộ.',
        quoteRef: 'Tội ác tàn bạo của thực dân Pháp về chính trị, kinh tế và hai lần bán nước ta...',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-12b', relationLabel: 'Phủ định' }]
      },
      {
        id: 'node-12b',
        workId: 'wk-10',
        type: 'event',
        label: 'Khẳng định chính nghĩa giành độc lập',
        detail: 'Chứng minh Việt Nam đứng về phía Đồng minh đánh Nhật, xóa bỏ mọi hiệp ước của Pháp.',
        quoteRef: 'Nhân dân Việt Nam đã giành lại độc lập từ tay Nhật chứ không phải từ tay Pháp...',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-12c', relationLabel: 'Tuyên bố' }]
      },
      {
        id: 'node-12c',
        workId: 'wk-10',
        type: 'theme',
        label: 'Lời thề giữ vững độc lập tự do',
        detail: 'Khép lại bằng lời tuyên bố đanh thép về quyền hưởng tự do và quyết tâm bảo vệ Tổ quốc.',
        quoteRef: 'Nước Việt Nam có quyền hưởng tự do và độc lập...',
        x: 600,
        y: 350,
        connections: []
      },
      {
        id: 'node-13',
        workId: 'wk-11',
        type: 'theme',
        label: 'Phương pháp nhận diện Thơ mới',
        detail: 'So sánh tổng thể tinh thần thơ xưa và thơ nay thay vì tách rời từng câu chữ vụn vặt.',
        quoteRef: 'Hoài Thanh đặt bài thơ xưa bên cạnh bài thơ nay để đối chiếu tinh thần...',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-13a', relationLabel: 'Phát hiện' }]
      },
      {
        id: 'node-13a',
        workId: 'wk-11',
        type: 'character',
        label: 'Sự trỗi dậy của chữ Tôi',
        detail: 'Bước ngoặt từ ý thức cộng đồng chữ Ta sang cá tính sáng tạo độc lập của chữ Tôi.',
        quoteRef: 'Ngày trước là thời chữ Ta, bây giờ là thời chữ Tôi với ý thức cá nhân trỗi dậy...',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-13b', relationLabel: 'Bi kịch' }]
      },
      {
        id: 'node-13b',
        workId: 'wk-11',
        type: 'event',
        label: 'Hành trình thoát ly tìm điểm tựa',
        detail: 'Các nhà thơ gửi gắm nỗi buồn thế hệ vào tình yêu, thiên nhiên, mộng ảo và nghệ thuật.',
        quoteRef: 'Các thi sĩ Thơ mới tìm cách thoát ly vào tình yêu, thiên nhiên, mộng ảo...',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-13c', relationLabel: 'Kết tinh' }]
      },
      {
        id: 'node-13c',
        workId: 'wk-11',
        type: 'theme',
        label: 'Tình yêu tiếng Việt & quê hương',
        detail: 'Khẳng định mạch ngầm yêu nước kín đáo trong việc trau dồi vẻ đẹp tiếng mẹ đẻ.',
        quoteRef: 'Một thời đại rực rỡ gửi trọn tình yêu quê hương vào tình yêu tiếng Việt...',
        x: 600,
        y: 350,
        connections: []
      },
      {
        id: 'node-14',
        workId: 'wk-12',
        type: 'character',
        label: 'Lời nhờ cậy khẩn thiết',
        detail: 'Thúy Kiều dùng hành động lạy và thưa trang trọng để đặt Thúy Vân vào thế không thể chối từ.',
        quoteRef: 'Cậy em em có chịu lời / Ngồi lên cho chị lạy rồi sẽ thưa',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-14a', relationLabel: 'Trao kỷ vật' }]
      },
      {
        id: 'node-14a',
        workId: 'wk-12',
        type: 'event',
        label: 'Trao kỷ vật & giằng xé nội tâm',
        detail: 'Cụm từ "của chung" bộc lộ nỗi đau đớn tột cùng: trao duyên nhưng không thể trao trọn tình.',
        quoteRef: 'Chiếc vành với bức tờ mây / Duyên này thì giữ vật này của chung',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-14b', relationLabel: 'Dự cảm' }]
      },
      {
        id: 'node-14b',
        workId: 'wk-12',
        type: 'theme',
        label: 'Nỗi đau hướng về cõi âm',
        detail: 'Kiều tự coi mình như người đã chết, linh hồn vất vưởng theo tiếng đàn và ngọn gió.',
        quoteRef: 'Mai sau dù có bao giờ / Đốt lò hương ấy so tơ phím này',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-14c', relationLabel: 'Tuyệt vọng' }]
      },
      {
        id: 'node-14c',
        workId: 'wk-12',
        type: 'character',
        label: 'Tiếng khóc thương thân & Kim Trọng',
        detail: 'Từ đối thoại với em chuyển sang độc thoại nội tâm bi thương, hướng trọn tình yêu về chàng Kim.',
        quoteRef: 'Trông ra ngọn cỏ lá cây / Thấy hiu hiu gió thì hay chị về',
        x: 600,
        y: 350,
        connections: []
      },
      {
        id: 'node-15',
        workId: 'wk-13',
        type: 'character',
        label: 'Khát vọng bốn phương của Từ Hải',
        detail: 'Không đắm chìm trong hạnh phúc êm ấm, bậc trượng phu luôn khao khát sự nghiệp lớn.',
        quoteRef: 'Nửa năm hương lửa đương nồng / Trượng phu thoắt đã động lòng bốn phương',
        x: 190,
        y: 140,
        connections: [{ targetId: 'node-15a', relationLabel: 'Hành động' }]
      },
      {
        id: 'node-15a',
        workId: 'wk-13',
        type: 'event',
        label: 'Tư thế lên đường dứt khoát',
        detail: 'Hình ảnh thanh gươm yên ngựa giữa trời bể mênh mang khắc họa tầm vóc vũ trụ của người anh hùng.',
        quoteRef: 'Thanh gươm yên ngựa lên đường thẳng rong',
        x: 600,
        y: 140,
        connections: [{ targetId: 'node-15b', relationLabel: 'Đối thoại' }]
      },
      {
        id: 'node-15b',
        workId: 'wk-13',
        type: 'character',
        label: 'Thúy Kiều xin đi theo',
        detail: 'Thúy Kiều muốn làm tròn đạo vợ chồng, chia sẻ gian nan cùng người tri kỷ.',
        quoteRef: 'Nàng rằng phận gái chữ tòng / Chàng đi thiếp cũng một lòng xin đi',
        x: 190,
        y: 350,
        connections: [{ targetId: 'node-15c', relationLabel: 'Lời hẹn ước' }]
      },
      {
        id: 'node-15c',
        workId: 'wk-13',
        type: 'theme',
        label: 'Lời hẹn mười vạn tinh binh',
        detail: 'Từ Hải vượt lên tình cảm thường tình, hẹn ngày rước Kiều bằng uy danh hiển hách.',
        quoteRef: 'Bao giờ mười vạn tinh binh / Tiếng chiêng dậy đất bóng tinh rợp đường',
        x: 600,
        y: 350,
        connections: []
      }
    ],
    outlines: [
      {
        id: 'out-1',
        workId: 'wk-1',
        createdBy: 'usr-teacher-1',
        title: 'Phân tích sức sống tiềm tàng của Mị trong đêm cởi trói A Phủ',
        promptTopic: 'Cảm nhận diễn biến tâm lý nhân vật Mị trong đêm mùa đông trên núi cao (Vợ chồng A Phủ - Tô Hoài).',
        sections: [
          {
            id: 'sec-101',
            part: 'intro',
            point: 'Giới thiệu nhà văn Tô Hoài, hoàn cảnh sáng tác tập Truyện Tây Bắc và vị trí đoạn trích đêm đông cứu A Phủ.',
            subPoints: [
              'Tô Hoài là cây bút văn xuôi xuất sắc viết về miền núi Tây Bắc.',
              'Đoạn trích đánh dấu bước ngoặt từ tự phát sang tự giác của nhân vật Mị.'
            ],
            evidenceQuote: 'Tập Truyện Tây Bắc (1953) là kết quả chuyến đi thực tế cùng bộ đội giải phóng.'
          },
          {
            id: 'sec-102',
            part: 'body',
            point: 'Diễn biến tâm lý từ vô cảm trước nỗi đau của A Phủ đến bừng tỉnh vì giọt nước mắt.',
            subPoints: [
              'Ban đầu Mị thản nhiên thổi lửa hơ tay vì bản thân cũng từng bị trói.',
              'Ánh lửa bập bùng soi rõ dòng nước mắt lấp lánh của A Phủ khơi dậy nỗi xót thương và phẫn uất.'
            ],
            evidenceQuote: 'Trời ơi, nó bắt trói đứng người ta đến chết...'
          },
          {
            id: 'sec-103',
            part: 'conclusion',
            point: 'Khẳng định giá trị nhân đạo mới mẻ và nghệ thuật miêu tả tâm lý tinh tế của Tô Hoài.',
            subPoints: [
              'Mị tự cứu mình khi cứu người.',
              'Tấm gương về khát vọng tự do bất diệt của người lao động.'
            ],
            evidenceQuote: 'A Phủ cho tôi đi! Ở đây thì chết mất.'
          }
        ]
      },
      {
        id: 'out-2',
        workId: 'wk-2',
        createdBy: 'usr-teacher-1',
        title: 'Nghịch lý nghệ thuật và cuộc đời trong Chiếc thuyền ngoài xa',
        promptTopic: 'Phân tích hai phát hiện của nghệ sĩ nhiếp ảnh Phùng và thông điệp nghệ thuật của Nguyễn Minh Châu.',
        sections: [
          {
            id: 'sec-201',
            part: 'intro',
            point: 'Giới thiệu Nguyễn Minh Châu — người mở đường tinh anh cho văn học Việt Nam thời kỳ đổi mới.',
            subPoints: ['Truyện ngắn viết năm 1983 mang đậm cảm hứng thế sự - đời tư.'],
            evidenceQuote: 'Nguyễn Minh Châu là nhà văn đi tìm hạt ngọc ẩn giấu bên trong tâm hồn con người.'
          },
          {
            id: 'sec-202',
            part: 'body',
            point: 'Đối chiếu phát hiện thứ nhất (bức tranh toàn bích) và phát hiện thứ hai (cảnh bạo lực).',
            subPoints: [
              'Vẻ đẹp lãng mạn của chiếc thuyền trong màn sương khiến Phùng ngỡ ngàng.',
              'Sự thật phũ phàng khi con thuyền tiến vào bờ bộc lộ khoảng cách giữa mỹ cảm và hiện thực.'
            ],
            evidenceQuote: 'Bản thân cái đẹp chính là đạo đức.'
          },
          {
            id: 'sec-203',
            part: 'conclusion',
            point: 'Tổng kết bài học về cái nhìn đa chiều dành cho người nghệ sĩ và độc giả.',
            subPoints: ['Nghệ thuật chân chính không thể tách rời nỗi đau của con người.'],
            evidenceQuote: 'Không thể nhìn đời một cách đơn giản, xuôi chiều.'
          }
        ]
      },
      {
        id: 'out-3',
        workId: 'wk-3',
        createdBy: 'usr-teacher-2',
        title: 'Cảm hứng lãng mạn và bi tráng qua hình tượng người lính Tây Tiến',
        promptTopic: 'Phân tích đoạn thơ khắc họa chân dung người lính Tây Tiến (Tây Tiến đoàn binh không mọc tóc...).',
        sections: [
          {
            id: 'sec-301',
            part: 'intro',
            point: 'Giới thiệu Quang Dũng và hoàn cảnh ra đời bài thơ Tây Tiến tại Phù Lưu Chanh (1948).',
            subPoints: ['Nỗi nhớ chơi vơi xuyên suốt tác phẩm.'],
            evidenceQuote: 'Sông Mã xa rồi Tây Tiến ơi!'
          },
          {
            id: 'sec-302',
            part: 'body',
            point: 'Vẻ đẹp ngoại hình dị thường hòa quyện cùng tâm hồn hào hoa, lý tưởng cao đẹp.',
            subPoints: [
              "Diện mạo 'không mọc tóc', 'xanh màu lá' do sốt rét rừng nhưng vẫn toát lên khí thế 'dữ oai hùm'.",
              "Trái tim hướng về Hà Nội và sự hy sinh thanh thản 'Áo bào thay chiếu anh về đất'."
            ],
            evidenceQuote: 'Chiến trường đi chẳng tiếc đời xanh.'
          },
          {
            id: 'sec-303',
            part: 'conclusion',
            point: 'Đánh giá thành công của bút pháp lãng mạn kết hợp âm hưởng bi tráng sử thi.',
            subPoints: ['Khắc tạc tượng đài bất tử về anh bộ đội Cụ Hồ thời chống Pháp.'],
            evidenceQuote: 'Tây Tiến người đi không hẹn ước.'
          }
        ]
      },
      {
        id: 'out-4',
        workId: 'wk-4',
        createdBy: 'usr-student-1',
        title: 'Vẻ đẹp tâm hồn người phụ nữ đang yêu trong bài thơ Sóng',
        promptTopic: 'Cảm nhận vẻ đẹp nữ tính, truyền thống và hiện đại của cái tôi trữ tình qua bốn khổ đầu bài thơ Sóng.',
        sections: [
          {
            id: 'sec-401',
            part: 'intro',
            point: 'Giới thiệu nữ sĩ Xuân Quỳnh và thi phẩm tiêu biểu viết tại vùng biển Diêm Điền (1967).',
            subPoints: ['Âm điệu năm chữ mô phỏng nhịp sóng vỗ dạt dào.'],
            evidenceQuote: 'Dữ dội và dịu êm / Ồn ào và lặng lẽ.'
          },
          {
            id: 'sec-402',
            part: 'body',
            point: 'Phân tích trạng thái tâm lý đối cực và hành trình chủ động đi tìm tình yêu lớn.',
            subPoints: [
              'Sóng vượt khỏi dòng sông chật hẹp để ra biển khơi bao la.',
              'Tình yêu gắn liền với khát vọng tuổi trẻ và câu hỏi muôn thuở về cội nguồn cảm xúc.'
            ],
            evidenceQuote: 'Em cũng không biết nữa / Khi nào ta yêu nhau.'
          },
          {
            id: 'sec-403',
            part: 'conclusion',
            point: 'Khái quát sức sống bền bỉ của bài thơ trong nền thơ ca hiện đại Việt Nam.',
            subPoints: ['Sự hòa quyện giữa nét dịu dàng truyền thống và bản lĩnh tự chủ hiện đại.'],
            evidenceQuote: 'Làm sao được tan ra thành trăm con sóng nhỏ.'
          }
        ]
      },
      {
        id: 'out-5',
        workId: 'wk-5',
        createdBy: 'usr-teacher-2',
        title: 'Tình huống truyện độc đáo và giá trị nhân đạo trong Vợ nhặt',
        promptTopic: 'Phân tích ý nghĩa nhân văn của chi tiết bữa cơm ngày đói trong truyện ngắn Vợ nhặt.',
        sections: [
          {
            id: 'sec-501',
            part: 'intro',
            point: 'Giới thiệu nhà văn Kim Lân và bối cảnh nạn đói khủng khiếp năm 1945.',
            subPoints: ["Tình huống Tràng 'nhặt' được vợ vừa bi hài vừa cảm động."],
            evidenceQuote: 'Người chết như ngả rạ...'
          },
          {
            id: 'sec-502',
            part: 'body',
            point: 'Tình mẫu tử của bà cụ Tứ và không khí ấm áp đối lập với sự tàn khốc của miếng cháo cám.',
            subPoints: [
              'Lời động viên đầy lạc quan của bà cụ Tứ dành cho đôi vợ chồng trẻ.',
              'Hình ảnh lá cờ đỏ mở ra hướng đi mới thoát khỏi cảnh tối tăm.'
            ],
            evidenceQuote: 'Chè khoán đây, ngon đáo để cơ.'
          },
          {
            id: 'sec-503',
            part: 'conclusion',
            point: 'Khẳng định tài năng kể chuyện tự nhiên, ngôn ngữ mộc mạc giàu sức gợi của Kim Lân.',
            subPoints: ['Niềm tin vào phẩm chất tốt đẹp của người nông dân.'],
            evidenceQuote: 'Trong óc Tràng vẫn thấy đám người đói và lá cờ đỏ bay phấp phới.'
          }
        ]
      },
      {
        id: 'out-6',
        workId: 'wk-6',
        createdBy: 'usr-student-3',
        title: 'Chất tài hoa nghệ sĩ của ông lái đò Sông Đà',
        promptTopic: 'Phân tích hình tượng người lái đò trong cuộc vượt thạch trận trên sông Đà (Nguyễn Tuân).',
        sections: [
          {
            id: 'sec-601',
            part: 'intro',
            point: 'Giới thiệu phong cách nghệ thuật độc đáo, uyên bác của Nguyễn Tuân sau Cách mạng tháng Tám.',
            subPoints: ['Chuyển hướng đi tìm cái đẹp từ lớp người vang bóng sang người lao động mới.'],
            evidenceQuote: 'Tập tùy bút Sông Đà (1960).'
          },
          {
            id: 'sec-602',
            part: 'body',
            point: 'Trí dũng tuyệt vời của ông lái đò trước ba trùng vi thạch trận hung bạo.',
            subPoints: [
              'Nắm chắc binh pháp của thần sông thần đá.',
              'Cưỡi lên thác Sông Đà như cưỡi hổ, giữ nhịp chèo điêu luyện dù mang thương tích.'
            ],
            evidenceQuote: 'Nắm chặt được cái bờm sóng đúng luồng rồi, ông đò ghì cương lái...'
          },
          {
            id: 'sec-603',
            part: 'conclusion',
            point: 'Khẳng định đóng góp của Nguyễn Tuân trong việc tôn vinh vẻ đẹp bình dị nhưng phi thường.',
            subPoints: ['Vốn từ vựng phong phú kết hợp kiến thức quân sự, điện ảnh, thể thao.'],
            evidenceQuote: 'Thứ vàng mười của tâm hồn Tây Bắc.'
          }
        ]
      }
    ],
    writingTasks: [
      {
        id: 'tsk-1',
        workId: 'wk-1',
        teacherId: 'usr-teacher-1',
        title: 'Nghị luận: Sức sống tiềm tàng của nhân vật Mị trong đêm mùa xuân',
        promptDetail: 'Anh/chị hãy viết bài văn khoảng 600–800 chữ phân tích diễn biến tâm trạng và hành động của Mị trong đêm tình mùa xuân ở Hồng Ngài (Vợ chồng A Phủ - Tô Hoài).',
        classTarget: '12A1',
        deadline: '2026-12-15T23:59:00Z',
        maxScore: 10,
        status: 'open'
      },
      {
        id: 'tsk-2',
        workId: 'wk-2',
        teacherId: 'usr-teacher-1',
        title: 'Phân tích lời tự bạch của người đàn bà hàng chài tại tòa án huyện',
        promptDetail: 'Làm rõ vẻ đẹp khuất lấp của người đàn bà hàng chài và thông điệp nghệ thuật Nguyễn Minh Châu gửi gắm qua đoạn đối thoại tại tòa án huyện.',
        classTarget: '12A1, 12A2',
        deadline: '2026-12-20T23:59:00Z',
        maxScore: 10,
        status: 'open'
      },
      {
        id: 'tsk-3',
        workId: 'wk-3',
        teacherId: 'usr-teacher-2',
        title: 'Cảm nhận bức tranh thiên nhiên Tây Bắc trong 14 câu thơ đầu Tây Tiến',
        promptDetail: 'Phân tích sự kết hợp hài hòa giữa nét vẽ gân guốc, dữ dội và nét bút mềm mại, thơ mộng trong đoạn mở đầu bài thơ Tây Tiến.',
        classTarget: '12A3',
        deadline: '2026-12-18T23:59:00Z',
        maxScore: 10,
        status: 'open'
      },
      {
        id: 'tsk-4',
        workId: 'wk-4',
        teacherId: 'usr-teacher-1',
        title: 'Nghị luận về khát vọng tình yêu vĩnh cửu trong 3 khổ cuối bài Sóng',
        promptDetail: "Từ hình tượng 'sóng' và 'biển lớn tình yêu', hãy bình luận quan niệm sống và yêu tích cực của nhà thơ Xuân Quỳnh.",
        classTarget: '12A2',
        deadline: '2026-12-22T23:59:00Z',
        maxScore: 10,
        status: 'open'
      },
      {
        id: 'tsk-5',
        workId: 'wk-5',
        teacherId: 'usr-teacher-2',
        title: "Phân tích tình huống 'nhặt vợ' đầy nghịch lý trong truyện ngắn Vợ nhặt",
        promptDetail: "Giải thích vì sao tác giả Kim Lân đặt tên tác phẩm là 'Vợ nhặt' và nêu ý nghĩa nhân đạo toát ra từ tình huống ấy.",
        classTarget: '12A3',
        deadline: '2026-11-28T23:59:00Z',
        maxScore: 10,
        status: 'closed'
      },
      {
        id: 'tsk-6',
        workId: 'wk-6',
        teacherId: 'usr-teacher-2',
        title: 'Vẻ đẹp trữ tình của dòng sông Đà qua góc nhìn tài hoa Nguyễn Tuân',
        promptDetail: 'Viết đoạn văn nghị luận (400 chữ) phân tích hình ảnh Sông Đà như một cố nhân đầy chất thơ ở phần cuối thiên tùy bút.',
        classTarget: '11A1',
        deadline: '2026-11-25T23:59:00Z',
        maxScore: 10,
        status: 'closed'
      }
    ],
    essaySubmissions: [
      {
        id: 'sub-1',
        taskId: 'tsk-1',
        studentId: 'usr-student-1',
        content: 'Trong bức tranh hiện thực miền núi Tây Bắc của Tô Hoài, đêm tình mùa xuân ở Hồng Ngài là khoảnh khắc bùng cháy rực rỡ nhất của sức sống tiềm tàng nơi cô Mị. Ban đầu, Mị dường như đã tê liệt mọi giác quan sau những năm tháng làm con dâu gạt nợ, sống lùi lũi bên ô cửa sổ mờ mờ trăng trắng. Thế nhưng, tiếng sáo gọi bạn thiết tha vọng lại từ đầu làng đã len lỏi vào tâm thức, đánh thức một cô Mị từng thổi lá hay như thổi sáo. Hành động lén lấy hũ rượu uống ực từng bát không chỉ là men say thể xác mà là men phản kháng nuốt trọn đắng cay để tìm lại tuổi trẻ. Khi Mị sửa soạn váy áo chuẩn bị đi chơi, dù bị A Sử trói đứng bằng cả thúng sợi đay, hồn Mị vẫn bay theo những cuộc chơi rộn rã tiếng sáo. Chính sự đối lập giữa thể xác bị giam cầm và tâm hồn tự do đã khẳng định sức mạnh nhân bản bất khuất mà không cường quyền nào dập tắt nổi.',
        wordCount: 182,
        status: 'graded',
        submittedAt: '2026-11-20T19:45:00Z',
        scores: { content: 3.5, structure: 2.75, expression: 2.75, total: 9.0 },
        teacherFeedback: 'Bài viết nắm chắc diễn biến tâm lý, dẫn chứng tinh tế và diễn đạt giàu cảm xúc. Cần mở rộng thêm phần đánh giá nghệ thuật miêu tả nội tâm của Tô Hoài ở kết bài.',
        quickTags: ['Dẫn chứng chuẩn', 'Lập luận chặt chẽ', 'Giàu chất văn']
      },
      {
        id: 'sub-2',
        taskId: 'tsk-1',
        studentId: 'usr-student-2',
        content: 'Nhân vật Mị trong Vợ chồng A Phủ ban đầu chịu nhiều áp bức từ gia đình thống lý Pá Tra. Vào mùa xuân, khi nghe thấy tiếng sáo, Mị nhớ lại ngày xưa và uống rượu rất nhiều. Sau đó Mị muốn đi chơi Tết nhưng bị A Sử trói lại trong buồng tối. Tuy vậy trong lòng Mị vẫn hướng về tiếng sáo và những ngày tháng tự do.',
        wordCount: 68,
        status: 'submitted',
        submittedAt: '2026-11-29T21:10:00Z',
        scores: null,
        teacherFeedback: '',
        quickTags: []
      },
      {
        id: 'sub-3',
        taskId: 'tsk-2',
        studentId: 'usr-student-3',
        content: 'Tại tòa án huyện, hình ảnh người đàn bà hàng chài đã tạo nên một cuộc đảo chiều nhận thức mạnh mẽ cho nghệ sĩ Phùng và chánh án Đẩu. Khác với vẻ lam lũ, cam chịu khi bị chồng đánh trên bãi biển, trước công đường chị hiện lên với sự từng trải và bao dung sâu sắc. Chị từ chối ly hôn không phải vì ngu muội mà bởi tình mẫu tử thiêng liêng: trên chiếc thuyền chài giữa biển động, gia đình cần có bàn tay người đàn ông chèo chống lúc phong ba. Lời bộc bạch mộc mạc ấy chứng minh cuộc đời phức tạp hơn mọi giáo điều lý thuyết, buộc người nghệ sĩ phải bước ra khỏi khung hình hoàn mỹ để chạm tới nỗi đau thật của nhân sinh.',
        wordCount: 141,
        status: 'graded',
        submittedAt: '2026-11-22T15:30:00Z',
        scores: { content: 3.75, structure: 2.5, expression: 2.75, total: 9.0 },
        teacherFeedback: 'Phân tích rất trúng trọng tâm nghịch lý nhận thức. Bố cục rõ ràng, câu văn sáng.',
        quickTags: ['Sâu sắc', 'Đúng trọng tâm']
      },
      {
        id: 'sub-4',
        taskId: 'tsk-3',
        studentId: 'usr-student-4',
        content: 'Quang Dũng mở đầu bài thơ Tây Tiến bằng nỗi nhớ chơi vơi gắn với dòng sông Mã và địa danh miền Tây Bắc. Các câu thơ sử dụng nhiều thanh trắc gợi cảm giác hiểm trở của dốc núi dựng đứng...',
        wordCount: 42,
        status: 'draft',
        submittedAt: null,
        scores: null,
        teacherFeedback: '',
        quickTags: []
      },
      {
        id: 'sub-5',
        taskId: 'tsk-5',
        studentId: 'usr-student-4',
        content: 'Tình huống Tràng nhặt được vợ giữa nạn đói năm 1945 tưởng chừng phi lý nhưng lại rất hợp lý trong hoàn cảnh cùng cực lúc bấy giờ. Khi cái đói đẩy giá trị con người xuống rẻ mạt như rơm rác, hành động cưu mang một người đàn bà xa lạ thể hiện lòng nhân hậu mộc mạc của Tràng và khát vọng bám víu sự sống của người phụ nữ không tên.',
        wordCount: 76,
        status: 'graded',
        submittedAt: '2026-11-26T20:00:00Z',
        scores: { content: 2.75, structure: 2.0, expression: 2.25, total: 7.0 },
        teacherFeedback: 'Hiểu đúng ý nghĩa nhân đạo của tình huống truyện nhưng phân tích còn ngắn, cần trích dẫn thêm chi tiết đối thoại và phản ứng của bà cụ Tứ.',
        quickTags: ['Đúng hướng', 'Cần mở rộng dẫn chứng']
      },
      {
        id: 'sub-6',
        taskId: 'tsk-4',
        studentId: 'usr-student-1',
        content: "Ở ba khổ cuối bài thơ Sóng, Xuân Quỳnh chuyển từ nỗi nhớ không gian sang sự chiêm nghiệm sâu sắc về quy luật thời gian và hữu hạn của kiếp người. Trước biển rộng trời cao, nữ sĩ bộc lộ khát vọng được 'tan ra thành trăm con sóng nhỏ' để hòa nhập tình yêu cá nhân vào tình yêu vĩnh cửu của nhân loại.",
        wordCount: 65,
        status: 'submitted',
        submittedAt: '2026-11-30T10:15:00Z',
        scores: null,
        teacherFeedback: '',
        quickTags: []
      }
    ],
    quizResults: [
      {
        id: 'qz-1',
        workId: 'wk-1',
        studentId: 'usr-student-1',
        score: 9,
        totalQuestions: 10,
        skillBreakdown: { reading: 95, character: 90, artDevice: 85 },
        completedAt: '2026-11-18T14:20:00Z'
      },
      {
        id: 'qz-2',
        workId: 'wk-2',
        studentId: 'usr-student-1',
        score: 8,
        totalQuestions: 10,
        skillBreakdown: { reading: 85, character: 80, artDevice: 75 },
        completedAt: '2026-11-21T16:45:00Z'
      },
      {
        id: 'qz-3',
        workId: 'wk-3',
        studentId: 'usr-student-2',
        score: 7,
        totalQuestions: 10,
        skillBreakdown: { reading: 75, character: 70, artDevice: 65 },
        completedAt: '2026-11-23T09:10:00Z'
      },
      {
        id: 'qz-4',
        workId: 'wk-4',
        studentId: 'usr-student-3',
        score: 10,
        totalQuestions: 10,
        skillBreakdown: { reading: 100, character: 100, artDevice: 100 },
        completedAt: '2026-11-24T11:30:00Z'
      },
      {
        id: 'qz-5',
        workId: 'wk-5',
        studentId: 'usr-student-4',
        score: 6,
        totalQuestions: 10,
        skillBreakdown: { reading: 70, character: 60, artDevice: 50 },
        completedAt: '2026-11-25T19:00:00Z'
      },
      {
        id: 'qz-6',
        workId: 'wk-6',
        studentId: 'usr-student-3',
        score: 9,
        totalQuestions: 10,
        skillBreakdown: { reading: 90, character: 88, artDevice: 92 },
        completedAt: '2026-11-27T20:15:00Z'
      }
    ]
  };

  let detectedMode = null; // 'json-server' | 'local-storage'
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
          return parsed;
        }
      }
    } catch (_) {
      // Ignore storage access errors and fall back
    }
    const fetched = await trySeedFromDbJson();
    if (fetched) return fetched;
    const seed = cloneData(DEFAULT_SEED_DATA);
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
