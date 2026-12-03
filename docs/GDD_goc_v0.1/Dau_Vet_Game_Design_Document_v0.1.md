<!-- PAGE: cover -->
# DẤU VẾT
## THẾ GIỚI GHI NHỚ NHỮNG GÌ BẠN LÀM
TÀI LIỆU MÔ TẢ & THIẾT KẾ GAME
Game Design Document | Phiên bản 0.1 | 02.12.2026

**Tên dự án tạm thời.** Chưa phải tên thương mại được phê duyệt.

Nhập vai xuyên không • Sinh tồn góc nhìn thứ nhất • Thế giới mở có nhân quả

Bạn mang hiểu biết của tương lai đến một thời đại khác. Bạn có thể dựng một nơi trú, xây một cộng đồng hoặc thay đổi cách cả vùng sinh sống. Nhưng thế giới không ngừng vận động khi bạn quay lưng.

> Kiến thức giúp bạn thay đổi thế giới. Nhân quả khiến thay đổi ấy trở thành câu chuyện.

NỀN TẢNG ĐỊNH HƯỚNG
Web 3D • Babylon.js + TypeScript • Cloudflare • Đồ họa chủ yếu tạo bằng code

TRẠNG THÁI TÀI LIỆU
Đặc tả tiền sản xuất. Bao gồm tầm nhìn dài hạn, quy tắc thiết kế, phạm vi bản thử nghiệm và tiêu chí nghiệm thu. Chưa phải sản phẩm đã triển khai hoặc thông số đã đo kiểm.

<!-- PAGE: control -->
# Thông tin tài liệu & cách sử dụng
## Mục đích
Tài liệu thống nhất trải nghiệm cần tạo ra và chuyển ý tưởng thành các hệ thống có thể triển khai, kiểm thử và mở rộng. Đối tượng sử dụng: chủ dự án, game designer, lập trình gameplay, nghệ sĩ 3D, người viết nội dung và QA.

## Những yêu cầu đã xác lập từ trao đổi
Game 3D trên web, ưu tiên ít ảnh và dựng hình bằng code; góc nhìn thứ nhất; nhập vai hoặc xuyên không; thế giới mở và câu chuyện mở; người chơi có thể xây cộng đồng từ số không; lựa chọn thời kỳ khởi đầu; mỗi chiến dịch mới không kế thừa tài sản; hành động có hệ quả trước mắt và về sau; hiểu biết ngoài đời phải có giá trị trong gameplay.

## Quy ước về mức độ chắc chắn
| Nhãn | Ý nghĩa trong tài liệu |
| --- | --- |
| Yêu cầu | Định hướng đã được người dùng nêu; thay đổi cần quyết định sản phẩm. |
| Đề xuất | Cách triển khai do tài liệu lựa chọn để biến định hướng thành game. |
| Mục tiêu thử nghiệm | Con số hoặc ngưỡng dùng để kiểm chứng; không phải cam kết hiệu năng. |
| Mở rộng | Thuộc tầm nhìn, chưa nằm trong bản thử nghiệm đầu. |

**Mặc định đề xuất:** chơi đơn; máy tính và chuột/bàn phím trước; bối cảnh Trái Đất phân nhánh; Babylon.js; bản thử nghiệm ở một thung lũng có khí hậu chuyển lạnh. Multiplayer, di truyền sâu, nhiều thế hệ và kịch bản tiền sinh học để sau.

## Thứ tự ưu tiên khi có xung đột
Tính nhất quán của quy luật → quyền lựa chọn của người chơi → khả năng đọc hiểu hệ quả → độ thú vị → độ chân thực chi tiết → độ rộng nội dung. Không dùng quy tắc này để bỏ qua yêu cầu kỹ thuật bảo toàn bản lưu hoặc quyền riêng tư.

Các tên địa danh, NPC, sự kiện và chỉ số trong ví dụ là nội dung thiết kế hư cấu. Các xác nhận về công nghệ và ranh giới lịch sử có ký hiệu nguồn [Sxx], tập hợp ở cuối tài liệu.

<!-- PAGE: contents -->
# Mục lục điều hướng
## PHẦN I · BẢN SẮC & THẾ GIỚI
01. Tuyên ngôn sản phẩm và trải nghiệm trung tâm
02. Trụ cột thiết kế và các giới hạn chủ động
03. Tiền đề xuyên không và vai trò người chơi
04. Thời kỳ, dòng thời gian và nguyên tắc khởi đầu lại
05. Thế giới mở và cấu trúc khám phá
06. Vòng chơi, tiến trình và động lực dài hạn
07. Góc nhìn thứ nhất và ngôn ngữ tương tác

## PHẦN II · CÁC HỆ THỐNG VẬN HÀNH
08. Sinh tồn, nguồn lực và nhịp chơi
09. Kiến thức, vật liệu và chế tạo theo nguyên lý
10. Phát minh, kiểm chứng và truyền dạy
11. Xây dựng, vận chuyển và tổ chức lao động
12. Sinh thái, động vật và quan hệ với môi trường
13. NPC tự chủ và ký ức cá nhân
14. Xã hội, niềm tin và quyền lực
15. Hệ nhân quả: trạng thái, sự kiện và điều kiện
16. Tình huống mẫu: dòng nước và hai cộng đồng
17. Câu chuyện mở và bộ điều phối tình huống
18. Thư viện tình huống có nhiều lời giải
19. Kinh tế, trao đổi và phân phối
20. Xung đột, thất bại, cái chết và bản lưu
21. Giao diện, sổ tay và khả năng tiếp cận

## PHẦN III · TRẢI NGHIỆM & TRIỂN KHAI
22. Hành trình chơi đầu tiên
23. Một câu chuyện phát sinh qua nhiều ngày
24. Mỹ thuật, âm thanh và nội dung procedural
25. Kiến trúc kỹ thuật và Cloudflare
26. Dữ liệu, bản lưu và ranh giới quyền quyết định
27. Mô phỏng nhiều mức chi tiết và ngân sách hiệu năng
28. Phạm vi bản thử nghiệm hoàn chỉnh
29. Lộ trình theo cổng nghiệm thu
30. Kế hoạch kiểm thử và thước đo chất lượng
31. Rủi ro, quyết định mở và định hướng kinh doanh

## PHỤ LỤC
A. Danh mục nội dung khởi tạo • B. Thẻ tính năng & mẫu dữ liệu
C. Nguồn kiểm chứng • D. Thuật ngữ & checklist bàn giao

<!-- PAGE: 01 -->
# 01 / Tuyên ngôn sản phẩm
## Một câu mô tả
**Game nhập vai sinh tồn góc nhìn thứ nhất, nơi người xuyên không dùng hiểu biết của mình để sống, xây cộng đồng và thay đổi một thế giới có khả năng ghi nhớ, phản ứng và phát triển ngoài ý muốn của họ.**

## Người chơi thực sự làm gì?
Quan sát môi trường; thử ý tưởng; tìm vật liệu; trực tiếp chế tạo; thương lượng với người bản địa; xây nơi ở; tổ chức công việc; khám phá vùng mới; đối mặt với kết quả của những quyết định trước đó. Trở thành thủ lĩnh là một con đường có thể đạt được, không phải chức danh được cấp ngay khi bắt đầu.

## Trải nghiệm trung tâm
Người chơi bắt đầu yếu về công cụ và quan hệ, nhưng có lợi thế về suy luận. Tiến bộ không chỉ là tăng sát thương. Tiến bộ là biến một điều từng không thể thành việc có thể lặp lại: vượt sông, giữ nguồn cung ổn định, dạy người khác làm công cụ hoặc duy trì một cộng đồng khi mình đi xa.

Một thành tựu được ghi nhận qua ba lớp: **tôi đã làm được; người khác cũng làm được; thế giới đã thay đổi vì điều đó.** Tài sản có thể mất, nhưng sự kiện và hệ quả không tự biến mất khi nhân vật rời khu vực.

## Điểm khác biệt cần bảo vệ
| Thiết kế quen thuộc | Hướng của dự án |
| --- | --- |
| Có công thức thì chế tạo được | Có phương án hợp lệ, vật liệu và năng lực thì thử được. |
| NPC giao nhiệm vụ rồi đứng chờ | NPC có nhu cầu, thông tin và cách tự ứng phó. |
| Quyết định chỉ đổi đoạn hội thoại | Quyết định thay đổi nguồn lực, quan hệ và lựa chọn tương lai. |
| Căn cứ là nơi tích đồ | Cộng đồng là mạng lưới con người, công việc và phụ thuộc. |
| Qua màn là tăng cấp thời đại | Chọn thời kỳ là chọn bộ điều kiện sống cho chiến dịch mới. |

## Đối tượng và nhịp trải nghiệm đề xuất
Dành cho người thích khám phá, thử nghiệm, nhập vai và xây dựng hệ thống; không yêu cầu kiến thức chuyên môn sẵn có. Phiên chơi ngắn vẫn hoàn thành được một mục tiêu nhỏ; phiên dài có thể triển khai một dự án hoặc chuyến đi. Không tạo nghĩa vụ phải đăng nhập để cứu làng khỏi thảm họa ngoại tuyến.

**Câu hỏi đánh giá cao nhất:** sau một phiên chơi, người chơi có kể được một chuyện do lựa chọn của họ tạo ra, và giải thích được vì sao nó xảy ra không?

<!-- PAGE: 02 -->
# 02 / Trụ cột thiết kế
| Trụ cột | Quy tắc triển khai | Dấu hiệu đạt |
| --- | --- | --- |
| Sống bên trong thế giới | Camera và thông tin xuất phát từ nhân vật, không từ góc nhìn thần toàn tri. | Người chơi quan sát được hậu quả tại nơi xảy ra. |
| Kiến thức tạo năng lực | Công thức là lối tắt; điều kiện vật chất mới quyết định tính hợp lệ. | Một bài toán có ít nhất ba cách giải hợp lý trong mẫu kiểm thử. |
| Nhân quả có bằng chứng | Sự kiện thay đổi trạng thái; hậu quả phải có điều kiện và dấu vết. | Có thể truy vết nguyên nhân trong công cụ QA. |
| NPC có cuộc sống riêng | Hành động theo nhu cầu, quan hệ, năng lực và điều họ biết. | Người không chứng kiến không lập tức biết thủ phạm. |
| Thế giới mở cả vai trò | Có thể sống độc lập, gia nhập, xây làng, làm thợ hoặc du hành. | Tiến trình không bắt buộc phải làm thủ lĩnh. |
| Khởi đầu mới, bài toán mới | Mỗi thời kỳ thay đổi cách sống, không chỉ đổi ngoại hình. | Chiến thuật mạnh ở thời kỳ này có đánh đổi ở thời kỳ khác. |

## Những điều cố ý không làm
Không tuyên bố mô phỏng toàn bộ hiện thực. Không mặc định mọi hành động nhỏ gây biến cố toàn cầu. Không dùng thanh đạo đức bí mật để thưởng phạt. Không tăng độ khó bằng cách cho thế giới biết điều NPC không thể biết. Không yêu cầu công việc lặp tay mãi khi cộng đồng đã có chuyên môn.

Không khóa kiến thức của người chơi sau cấp độ tùy tiện. Ngược lại, biết nguyên lý không tự cấp vật liệu, tay nghề hay độ chính xác. Không cho một câu nhập vào AI thay thế việc tạo ra và kiểm chứng một cấu trúc thực sự trong game.

## Quy tắc “đủ sâu trước khi đủ rộng”
Một hệ thống mới chỉ được duyệt khi tạo thêm quyết định có ý nghĩa, tương tác với ít nhất một hệ thống hiện hữu, có tín hiệu để người chơi hiểu và có cách kiểm thử. Thêm loài, công trình hoặc công nghệ chỉ để tăng số lượng không phải ưu tiên.

**Bản đầu phải chứng minh:** người chơi được sáng tạo; thế giới phản ứng nhất quán; hậu quả muộn không cần kịch bản cố định. Bản đồ lớn và nhiều thời kỳ chỉ được mở rộng sau khi ba điều này vận hành được.

<!-- PAGE: 03 -->
# 03 / Tiền đề xuyên không
## Quy ước thế giới đề xuất
Bối cảnh là **Trái Đất phân nhánh**, không tự nhận tái dựng lịch sử tuyệt đối. Một biến cố đưa nhân vật từ thời hiện đại đến một thời kỳ đã chọn. Nhân vật mang trí nhớ và cách suy nghĩ, không mang kho đồ hiện đại hoặc trợ lý toàn tri.

Mở đầu có cơ thể, đồ mặc tối thiểu và trí nhớ; không có công cụ sản xuất, công trình, tài nguyên dự trữ hoặc quyền lực xã hội. “Xây từ đầu” được hiểu theo năng lực và tài sản của người chơi, không có nghĩa cả thế giới trống không hoặc không có cộng đồng bản địa.

## Người bản địa là đối tác có năng lực
Họ hiểu địa hình, tập tính sinh vật, vật liệu và quan hệ địa phương. Kiến thức hiện đại của người chơi bổ sung cho hiểu biết ấy, không khiến toàn bộ cư dân trở thành người chờ được khai sáng. Một phát minh tốt vẫn cần sự tin tưởng, nguyên liệu và cách đưa vào đời sống.

Để tránh giả định sai lịch sử, các cộng đồng người trong kịch bản Jura được giải thích là một nhánh giả tưởng hoặc hậu duệ của những người dịch chuyển khác. Người và khủng long không thuộc nhóm chim không cùng tồn tại trong lịch sử tự nhiên thông thường. [S08]

## Các vai trò có thể hình thành
Người sống sót độc lập; thợ chế tạo; người vận chuyển; nhà thám hiểm; người hòa giải; người truyền dạy; người sáng lập hoặc người lãnh đạo cộng đồng. Vai trò đến từ hành vi, kỹ năng và sự thừa nhận, không phải lớp nhân vật khóa cứng.

Xuất thân chỉ tạo khác biệt nhỏ về tay nghề ban đầu và cách hướng dẫn. Không chặn người chơi thử một nguyên lý vì họ đã chọn “sai nghề”. Quan hệ và kỹ năng thao tác phát triển qua thực hành, hợp tác và phản hồi.

## Bí ẩn dài hạn
Nguyên nhân xuyên không là tuyến khám phá tùy chọn. Những dấu vết hoặc hiện tượng lạ có thể tạo mục tiêu xa, nhưng không được can thiệp tùy tiện để cứu nhân vật, phạt người chơi hoặc giải thích mọi lỗi logic.

**Quyết định mở cần duyệt:** nhân vật gốc tự tạo hay có tiểu sử; mức độ biểu hiện yếu tố siêu nhiên; cơ chế hiện thân trong kịch bản tiền sinh học. Mặc định bản thử nghiệm không có phép thuật và không có năng lực chiến đấu siêu nhiên.

<!-- PAGE: 04 -->
# 04 / Thời kỳ & khởi đầu lại
## Chọn thời gian không đồng nghĩa đổi bản đồ trang trí
Mỗi chiến dịch được tạo bởi: **hồ sơ thời kỳ + vùng sinh thái + seed + luật độ khó + điều kiện nhân vật**. Seed là mã đầu vào để tạo lại cùng cấu trúc bản đồ trong cùng phiên bản bộ sinh.

Giao diện dài hạn cho phép chọn mốc trên dòng thời gian. Mỗi mốc phải ánh xạ sang hồ sơ có dữ liệu đã hỗ trợ. Mốc chưa có nội dung phải được báo rõ, không giả vờ mô phỏng chính xác mọi năm. Ngày, mùa và thế hệ là thời gian trong ván; không tự nhảy hàng triệu năm để đổi kỷ.

| Hồ sơ | Bài toán đặc trưng đề xuất | Giới hạn nội dung |
| --- | --- | --- |
| Khí hậu lạnh, cảm hứng băng hà | Giữ nơi trú, dự trữ, nhiên liệu, di cư và hỗ trợ người yếu. | Bản thử nghiệm. Không khẳng định mọi vùng băng hà giống nhau. |
| Jura phân nhánh | Không gian sống chia sẻ với động vật lớn; hành lang di chuyển, vận chuyển và phòng vệ. | Mở rộng; duyệt danh mục loài theo vùng và mốc chọn. |
| Khí hậu thuận lợi cho định cư | Nguồn lực gần làng suy giảm, dân số, quyền tiếp cận đất và phân phối. | Mở rộng kinh tế và thể chế. |
| Trái Đất sơ khai | Nhiệt, vật liệu, năng lượng và vùng cư trú phù hợp với cơ thể đặc biệt. | Gói giả tưởng riêng; không dùng nguyên hệ gỗ, thức ăn và người thường. |

Trái Đất ngay sau hình thành không phải môi trường có rừng và khí quyển phù hợp cho người sống bình thường. Hồ sơ sơ khai phải công bố phần giả tưởng và kiểm tra điều kiện sống; không được chỉ thay mặt đất thành dung nham. [S09]

## Luật reset chiến dịch
Tạo chiến dịch mới đồng nghĩa tạo trạng thái thế giới, nhân vật, quan hệ và tài sản mới. Không chuyển đồ, công trình, kỹ năng nhân vật hoặc năng lực sản xuất. Chiến dịch cũ được giữ riêng để tiếp tục chơi.

Kiến thức thật của người chơi không bị xóa. Thành tựu và ghi chép cá nhân có thể tồn tại ngoài chiến dịch, nhưng không tự mở công nghệ, chép công trình vào bản đồ hoặc cung cấp tài nguyên. Bản mẫu được nhập phải được kiểm tra lại bằng vật liệu và luật của chiến dịch mới.

**Không chuyển thời kỳ giữa một ván trong bản đầu.** Đây là ranh giới sản phẩm để mỗi lần khởi đầu vẫn có ý nghĩa và bản lưu không phải hợp nhất hai thế giới khác luật.

<!-- PAGE: 05 -->
# 05 / Cấu trúc thế giới mở
## Thế giới hữu hạn nhưng có chiều sâu
Bản đầu là một vùng liền mạch, đi lại tự do, không xếp thành hành lang nhiệm vụ. Kích thước là tham số kiểm thử, không phải lời quảng cáo về một hành tinh vô hạn. Mở rộng về sau bằng các vùng có kết nối và quy tắc chuyển tiếp nhất quán.

Mỗi vùng có địa hình, điều kiện khí hậu, nguồn nước, cụm tài nguyên, hành lang động vật, tuyến đi lại, nhóm cư dân và lịch sử ban đầu. Tài nguyên, khu định cư và tuyến đường phải có quan hệ chức năng; không rải ngẫu nhiên chỉ để lấp chỗ trống.

## Quy trình sinh thế giới đề xuất
**Địa hình → lưu vực và đường đi → sinh cảnh → tài nguyên → vị trí cộng đồng → quan hệ và nhu cầu → điểm khám phá.** Bộ kiểm tra sau sinh xác nhận khả năng sống sót, kết nối đường đi và sự tồn tại của nhiều phương án giải quyết nhu cầu mở đầu.

Trộn khuôn mẫu do designer tạo với biến thể từ seed. Những vị trí quan trọng có điều kiện bố trí, không cần cùng một tọa độ giữa các ván. Cùng một nguyên tắc cơ học hoặc xã hội được dùng ở mọi khu vực.

## Các lớp khám phá
Khám phá địa lý mở đường và nguồn lực. Khám phá sinh thái cho biết điều gì thay đổi theo mùa. Khám phá xã hội làm rõ ai có thể hợp tác và đang bất đồng với ai. Khám phá tri thức cho phép giải quyết vấn đề theo cách mới. Bí ẩn xuyên không là lớp tùy chọn, không lấn át cuộc sống thường nhật.

Một nơi xa phải có lý do để tới ngoài phần thưởng số lớn hơn: vật liệu có thuộc tính khác, kỹ thuật địa phương, lối vượt địa hình hoặc cơ hội liên minh. Không tự nâng cấp kẻ địch theo người chơi đến mức mọi vùng có cảm giác giống nhau.

## Vùng ngoài tầm nhìn vẫn tồn tại
Thế giới không xóa trạng thái khi nhân vật đi xa. Tuy nhiên, vùng xa được mô phỏng bằng số liệu tổng hợp và sự kiện, không chạy từng bước chân. Khi quay lại, trạng thái dựng lại phải khớp với lượng vật tư, nhân sự và sự kiện đã ghi.

**Nguyên tắc công bằng:** người chơi không cần đứng nhìn để tác động được tính; đồng thời game không bịa biến cố riêng chỉ vì họ vừa rời khu vực. Những gì thay đổi phải do quy tắc hoặc hành động có thật trong mô phỏng.

<!-- PAGE: 06 -->
# 06 / Vòng chơi & tiến trình
## Ba vòng chơi đan xen
| Nhịp | Vòng hành động | Thành quả |
| --- | --- | --- |
| Tức thời | Quan sát → thao tác → nhận phản hồi → điều chỉnh. | Một vật được làm, một đường đi được mở, một nguy cơ được tránh. |
| Phiên chơi | Nhận nhu cầu → lập phương án → chuẩn bị → thực hiện → xử lý phát sinh. | Dự án, chuyến đi, thỏa thuận hoặc năng lực mới. |
| Chiến dịch | Tạo thay đổi → thế giới thích nghi → xuất hiện cơ hội và trách nhiệm mới. | Cộng đồng, mạng lưới hoặc di sản mang dấu ấn cá nhân. |

## Các nấc tiến trình không khóa cứng
**Tồn tại:** bảo vệ bản thân, đọc môi trường, kiếm nguồn sống. **Đứng vững:** có nơi trú, quan hệ ban đầu và một vài cách sản xuất lặp lại. **Tạo năng lực:** biến hiểu biết thành công cụ hoặc quy trình. **Tổ chức:** truyền dạy, phân công và thiết lập dự phòng. **Để lại di sản:** các hệ thống tiếp tục vận hành khi người chơi đi xa.

Người chơi không bắt buộc hoàn thành theo thứ tự hoặc phải lập làng. Một người du hành vẫn tiến bộ bằng hiểu biết, tuyến đường, sự tin cậy và khả năng giải quyết vấn đề cho nhiều nơi.

## Phần thưởng cốt lõi
Khả năng mới, sự tự chủ, quan hệ, giảm công việc lặp lại và thay đổi nhìn thấy được trong thế giới. Vật phẩm hiếm và chỉ số chỉ hỗ trợ các mục tiêu này. Kỹ năng tăng độ ổn định, độ chính xác hoặc hiệu suất trong giới hạn, không biến một nguyên lý sai thành đúng.

## Giữ khó khăn sau khi thành công
Cộng đồng lớn hơn tạo nhu cầu điều phối; nguồn cung tốt hơn cho phép nhiều người tới; đường mới mở thêm cơ hội và dòng di chuyển. Không mặc định mọi thành công sinh tai họa. Người chuẩn bị dự phòng, bảo trì và phân phối hợp lý phải được hưởng kết quả bền vững.

## Đích đến của chiến dịch
Không có một ending bắt buộc. Người chơi có thể tự kết thúc bằng việc rời vùng, trao quyền hoặc hoàn thành một mục tiêu do mình chọn. Bản tổng kết mô tả thay đổi có bằng chứng: ai học được gì, tuyến nào hình thành, quan hệ nào đổi và hệ thống nào còn hoạt động. Sau tổng kết vẫn có thể tiếp tục chơi.

<!-- PAGE: 07 -->
# 07 / Góc nhìn thứ nhất & tương tác
## Nhân vật là điểm tiếp xúc với thế giới
Di chuyển, nhìn, nhặt, đặt, kéo, sử dụng dụng cụ, quan sát, trò chuyện và thử kết cấu đều bắt đầu từ vị trí cơ thể. Dùng hoạt ảnh tay và phản hồi âm thanh đủ rõ; không hy sinh độ chính xác thao tác để theo đuổi hoạt ảnh dài.

| Thao tác mặc định đề xuất | Chức năng |
| --- | --- |
| WASD / chuột | Di chuyển / quan sát. |
| E | Tương tác chính theo ngữ cảnh. |
| Giữ E | Hiện lựa chọn hợp lệ với vật hoặc người đang nhìn. |
| Chuột trái / phải | Dùng dụng cụ / thao tác phụ hoặc phòng thủ theo công cụ. |
| Tab / J / M | Túi đồ / sổ tay / bản đồ đã biết. |
| Chế độ xây dựng | Xem khung thử, xoay, căn vị trí và kiểm tra liên kết. |

Tất cả phím có thể đổi. Không dùng cùng thao tác ngắn cho hành động khó đảo ngược và hành động hàng ngày mà không có xác nhận phù hợp.

## Động từ dùng lại giữa các hệ thống
Nhấc, đặt, nối, tách, gia cố, đo, thử, sửa, đánh dấu, trao đổi, giao việc và truyền dạy. Cùng một động từ phải có ý nghĩa nhất quán: “nối” tạo quan hệ giữa bộ phận, không tự biến hai vật bất kỳ thành đồ vật được game ưu ái.

Khi không thực hiện được, giao diện cho biết lý do nhân vật có thể nhận biết: quá nặng, thiếu điểm tựa, không tới được hoặc người kia không đồng ý. Không công bố bí mật vật liệu hay động cơ chưa được khám phá.

## Xây dựng thuận tiện nhưng không toàn tri
Cho xem khung công trình trong tầm khảo sát, căn theo mặt đất và nối bộ phận. Có chế độ đặt chính xác, thu hồi thao tác chưa thi công và kiểm tra vật liệu thiếu. Không có camera bay tự do để khám phá bản đồ hoặc giao lệnh xuyên vùng chưa biết.

Quản lý cộng đồng thông qua hội thoại, bảng việc, bản đồ và người phụ trách. Giao diện tổng hợp được phép giúp giảm việc đi lại lặp, nhưng chỉ hiển thị thông tin đã được quan sát hoặc báo cáo, kèm thời điểm cập nhật.

**Tiêu chí:** người chơi có thể hoàn thành tương tác thiết yếu mà không nhớ chuỗi phím dài; một lỗi đặt nhầm dễ sửa hơn một quyết định đã gây tác động trong thế giới.

<!-- PAGE: 08 -->
# 08 / Sinh tồn & nhịp nguồn lực
## Các nhu cầu tối thiểu
Bản thử nghiệm theo dõi năng lượng, nước, mệt mỏi, mức chịu môi trường và thương tích ở mức khái quát. Đây là mô hình gameplay, không phải mô hình y học. Không mô phỏng chi tiết bệnh, dinh dưỡng hoặc điều trị ngoài phạm vi đã kiểm chứng.

Nhu cầu tạo lý do lập kế hoạch, không bắt người chơi dừng việc mỗi vài phút để bấm ăn. Một nơi trú và nguồn cung tốt phải giảm công việc thường nhật. Khi có người phụ trách, công việc tiêu dùng và bảo trì lặp lại được tự động hóa trong giới hạn tài nguyên.

## Dòng vào, dòng ra và dự phòng
Tài nguyên thuộc về vật thể, kho hoặc người cụ thể. Một đống vật liệu ở rừng chưa là vật liệu trong xưởng. Hao hụt, sử dụng và vận chuyển phải qua giao dịch trạng thái để tránh nhân đôi.

**Dự trữ cuối kỳ = dự trữ đầu kỳ + lượng nhận hợp lệ - lượng dùng - hao hụt.** Tất cả số hạng có cùng đơn vị và cùng khoảng thời gian. Nguồn lực không tự xuất hiện vì một sự kiện kể chuyện cần nó.

## Độ khó dựa vào sức ép, không dựa vào giấu luật
| Tùy chỉnh | Làm thay đổi | Không được thay đổi |
| --- | --- | --- |
| Nguồn lực | Mật độ, khả năng tiếp cận và tốc độ phục hồi. | Quy tắc vật liệu hoặc logic chế tạo. |
| Môi trường | Biên độ, thời gian chuẩn bị và mức dự phòng cần thiết. | Khả năng NPC biết chuyện không có nguồn tin. |
| Hỗ trợ | Độ rõ gợi ý, thông báo và mức hỗ trợ thao tác. | Quyền thử một phương án hợp lệ. |
| Thất bại | Chế độ tải lại, cứu hộ và mất tài sản. | Tự xóa lịch sử mà không giải thích. |

## Nhịp thời gian đề xuất để kiểm thử
Một ngày trong game tương ứng 24 phút thực ở cấu hình ban đầu; đây là giả thuyết cần thử, không cố định cho sản phẩm. Ngủ hoặc chờ tăng tốc thời gian bằng mô phỏng sự kiện, có thể bị ngắt khi nhân vật nhận biết nguy cơ. Hội thoại quan trọng được phép tạm dừng trong chơi đơn.

Thời gian thế giới ngừng khi thoát hoặc tạm dừng. Khi tab bị ẩn, mặc định tạm dừng và lưu ở điểm an toàn; không để trình duyệt giảm nhịp cập nhật làm làng chết hoặc nhân vật tụt xuyên địa hình.

**Dấu hiệu cần cân bằng lại:** người chơi dành phần lớn phiên cho thao tác tiêu dùng lặp, hoặc bỏ qua toàn bộ hệ sinh tồn ngay sau công cụ đầu tiên.

<!-- PAGE: 09 -->
# 09 / Kiến thức & chế tạo theo nguyên lý
## Ba lớp dữ liệu
**Vật liệu:** các thuộc tính phục vụ gameplay như khối lượng, độ cứng tương đối, sức chịu lực, độ ẩm và khả năng gia công. **Bộ phận:** hình dạng, kích thước, khớp nối và trạng thái. **Cấu trúc:** cách các bộ phận liên kết và chức năng hình thành từ liên kết đó.

Mọi thuộc tính đều có đơn vị hoặc thang quy ước được tài liệu hóa. Thuộc tính chưa mô phỏng không được dùng để phán quyết kết quả. Không có vật liệu “tốt nhất cho mọi việc”; giá trị phụ thuộc nhiệm vụ, điều kiện và khả năng chế tác.

## Ngữ pháp chế tạo hữu hạn nhưng kết hợp được
| Nhóm thao tác | Đầu vào và đầu ra | Ràng buộc |
| --- | --- | --- |
| Tạo hình | Vật liệu thành bộ phận có hình dạng đã hỗ trợ. | Dụng cụ, thời gian và hao hụt. |
| Liên kết | Bộ phận cùng điểm nối thành một cấu trúc. | Kiểu nối, tiếp xúc và sức bền. |
| Bố trí | Cấu trúc được đặt trong môi trường. | Địa hình, đường đi, quyền tiếp cận. |
| Thử nghiệm | Cấu trúc chịu một tải hoặc điều kiện mẫu. | Không vượt mô hình đã hỗ trợ. |
| Sửa đổi | Gia cố, thay bộ phận hoặc tháo dỡ. | Bảo toàn vật tư và trạng thái hư hỏng. |

Các nhóm chức năng ban đầu: chứa, che, đỡ, nối lối đi, hỗ trợ di chuyển và dẫn tài nguyên trong mạng đơn giản. Không tuyên bố đây là trình mô phỏng kỹ thuật tổng quát.

## Quy tắc xác nhận chức năng
Một cấu trúc chỉ được công nhận khi thỏa điều kiện cần của chức năng: kết nối hợp lệ, vị trí phù hợp, vật liệu đủ khả năng, lối sử dụng tồn tại và phép thử thành công. Tên do người chơi đặt không thay đổi tính chất vật thể.

Người biết trước có thể bỏ bước được NPC giới thiệu công thức. Họ vẫn phải tạo cấu trúc bằng thao tác được hỗ trợ. Người chưa biết có thể học từ quan sát, mẫu dựng hoặc thử quy mô nhỏ.

## Ranh giới minh bạch
Hệ thống hiển thị “chưa hỗ trợ kiểu liên kết này” khi cần, không giải thích sai bằng ngôn ngữ khoa học. Công thức chuẩn là bản mẫu tiện lợi, không phải giấy phép sáng tạo. Nội dung cơ khí, hóa học và chăm sóc sức khỏe ngoài phạm vi game chỉ được thể hiện trừu tượng, không biến tài liệu thành hướng dẫn thao tác nguy hiểm ngoài đời.

<!-- PAGE: 10 -->
# 10 / Phát minh, kiểm chứng & truyền dạy
## Chu trình phát minh
**Nhu cầu → giả thuyết → mẫu thử → quan sát → cải tiến → bản mẫu → truyền dạy.** Mỗi bước có thể rút ngắn bằng kiến thức có sẵn, nhưng không bỏ điều kiện vật lý hoặc xã hội thực sự cần thiết.

Mẫu thất bại phải cung cấp thông tin: bộ phận yếu, liên kết thiếu, đường dùng bị chặn hoặc phương án không phù hợp với tải. Không chỉ hiện “thất bại” và trừ nguyên liệu mà không có tín hiệu học được.

## Ví dụ: đưa vật liệu lên một nền cao
Người chơi cần đưa vật liệu nặng lên khu xây dựng. Ba phương án được bản thử nghiệm công nhận: tạo đường dốc phù hợp; chia vật liệu thành đơn vị nhỏ; tổ chức nhiều người và dụng cụ vận chuyển đã hỗ trợ. Mỗi cách có chi phí diện tích, công sức, vật tư hoặc điều phối khác nhau.

Với đường dốc, game kiểm tra nối được hai vị trí, chiều rộng đủ cho tác nhân, bề mặt và tải nằm trong mô hình đơn giản. Không yêu cầu người chơi bấm nghiên cứu “công nghệ đường dốc”. Một cấu trúc vượt kiểm tra thực sự trở thành lối di chuyển trong tìm đường.

## Bản mẫu không phải phép nhân đồ
Bản mẫu lưu chức năng, cấu trúc, nhóm vật liệu có thể thay thế và điều kiện sử dụng. Khi đặt ở nơi khác phải kiểm tra lại địa hình, nguyên liệu và kỹ năng. Bản mẫu hỏng không được quảng bá thành “đã kiểm chứng” chỉ vì được đặt tên hoặc chia sẻ nhiều lần.

## Truyền dạy tạo năng lực độc lập
| Giai đoạn | Điều kiện | Kết quả |
| --- | --- | --- |
| Quan sát | Có người làm mẫu và được tiếp cận. | Hiểu sơ bộ; chưa tự đảm nhiệm việc quan trọng. |
| Thực hành | Có vật liệu và thời gian. | Tay nghề tăng theo bài tập phù hợp. |
| Tự thực hiện | Qua bài kiểm tra chức năng. | Nhận việc độc lập trong phạm vi đã học. |
| Truyền tiếp | Đủ hiểu biết và có người học. | Kiến thức lan mà không cần nhân vật chính có mặt. |

Giữ bí quyết có thể bảo vệ lợi thế nhưng tạo phụ thuộc. Chia sẻ giảm độc quyền nhưng tăng khả năng cộng đồng tồn tại khi người chơi đi xa. Không có lựa chọn đúng tuyệt đối; kết quả đi qua quan hệ, nhu cầu và quyền tiếp cận thật sự.

**Nghiệm thu:** NPC đã học có thể tự tạo sản phẩm khi đủ điều kiện; thiếu một điều kiện phải báo hoặc chọn phương án khác, không đứng chờ vô hạn.

<!-- PAGE: 11 -->
# 11 / Xây dựng & hậu cần
## Công trình là tổ hợp có chức năng
Nơi trú, kho, xưởng, đường đi và điểm trao đổi hình thành từ bộ phận mô-đun. Người chơi được xây theo bản mẫu hoặc biến thể hợp lệ. Bản đầu không hỗ trợ phá hủy địa hình voxel vô hạn; ưu tiên nền đất, điểm neo và kết cấu có giới hạn rõ.

Đồ thị kết cấu xác định bộ phận nào đỡ bộ phận nào. Một phép tính giản lược đánh giá khả năng sử dụng; không mô phỏng kết cấu kỹ thuật thật. Công trình có thể hư từng phần, được sửa và bảo trì. Cảnh báo bằng biến dạng nhẹ, âm thanh hoặc kiểm tra trước khi sập nếu diễn biến đủ chậm để quan sát.

## Công việc có điều kiện, không chỉ có phần trăm
Một việc xây gồm vật liệu đã được giữ chỗ, người có thể thực hiện, đường tiếp cận, công cụ và thời gian. Người lấy nhiệm vụ phải giữ chỗ đầu vào để hai người không cùng tiêu một vật. Nếu bị gián đoạn, ghi trạng thái dở dang và giải phóng giữ chỗ theo quy tắc.

Mỗi nhiệm vụ có các trạng thái: chờ điều kiện, đã nhận, đang làm, tạm dừng, hoàn tất hoặc hủy. Giao diện hiển thị nguyên nhân chờ có thể biết được, như thiếu vật liệu hoặc không có tuyến đi an toàn.

## Vận chuyển tạo ý nghĩa cho quy hoạch
Kho gần nơi tiêu dùng giảm quãng đường, nhưng dồn nguồn lực vào một điểm làm tăng mức tập trung rủi ro. Trạm trung chuyển và đường mới tạo lợi ích có thể nhìn thấy qua số chuyến, thời gian và lượng hàng tới nơi.

Vật tư đi theo kiện hàng có danh tính hoặc theo giao dịch tổng hợp ở vùng xa. Chuyển mức mô phỏng không được làm hàng tới sớm hơn, biến mất hoặc xuất hiện hai lần.

## Quyền sử dụng và sự đồng thuận
Đất và công trình có chủ thể quyền: cá nhân, hộ hoặc cộng đồng. Dựng công trình ở nơi đang có người sử dụng có thể bị từ chối hoặc dẫn tới thương lượng. Giao diện không mặc định thế giới vô chủ chỉ vì người chơi chưa thấy hàng rào.

**Tự động hóa có trách nhiệm:** giao mục tiêu và nguồn lực cho người phụ trách, không nhập lệnh buộc họ bỏ qua nhu cầu sống. Họ có thể điều chỉnh kế hoạch trong giới hạn được giao và báo việc vượt thẩm quyền. Hệ thống quản lý phục vụ nhập vai, không đổi game thành trình điều khiển từ trên cao.

<!-- PAGE: 12 -->
# 12 / Sinh thái & động vật
## Mô hình chức năng trước số lượng loài
Bản đầu dùng một số nhóm có vai trò rõ: nguồn thức ăn, động vật di chuyển theo vùng và tác nhân gây rủi ro. Mỗi nhóm có nhu cầu sinh cảnh, mật độ hoặc số lượng, mức nhiễu động và cách phản ứng. Danh mục khoa học chi tiết thuộc từng gói thời kỳ, cần kiểm chứng riêng trước phát hành.

Vùng gần mô phỏng các cá thể cần tương tác. Vùng xa cập nhật quần thể tổng hợp. Khi chuyển giữa hai mức, tổng số và trạng thái phải nhất quán. Không dùng cơ chế xuất hiện vô hạn cạnh người chơi để thay thế hệ sinh thái.

## Khai thác và phục hồi
Tốc độ lấy tài nguyên, khả năng phục hồi và điều kiện địa phương tạo kết quả tích lũy. Một lần lấy ít có thể không đáng kể; khai thác liên tục mới vượt ngưỡng. Người chơi nhận tín hiệu dần: phải đi xa hơn, thấy ít dấu vết hơn hoặc nghe báo cáo từ người kiếm ăn.

Thiên nhiên có biến động độc lập với người chơi. Mưa ít không mặc định là “hình phạt” cho việc chặt cây. Một hệ quả chỉ được gán cho hành động khi mô hình có quan hệ nhân quả phù hợp và độ đóng góp đủ rõ.

## Quan hệ với động vật
Quan sát tập tính, tránh, xua đuổi, bảo vệ tuyến đi hoặc chăm sóc là những lựa chọn hợp lệ. Thuần hóa không áp dụng cho mọi loài. Các loài và cơ chế hư cấu phải được đánh dấu là quy ước của thế giới.

Mở rộng về sau cho phép động vật hỗ trợ vận chuyển hoặc sản xuất. Có được con vật mới chỉ giải quyết một phần; phải có thức ăn, chỗ ở, người chăm và điều kiện hoạt động. Không để một thú cưỡi xóa toàn bộ bài toán địa hình mà không có đánh đổi.

## Tình huống kiểm thử
Một tuyến vận chuyển mới đi qua khu động vật thường sử dụng. Người chơi có thể đổi tuyến, điều chỉnh thời gian, tổ chức bảo vệ hoặc chấp nhận rủi ro. Mô phỏng đánh giá tương tác theo khoảng cách, lịch hoạt động và tác động thực tế, không tự sinh một cuộc tấn công có hẹn giờ.

**Không làm ở bản thử nghiệm:** di truyền chi tiết, hàng trăm loài, sinh sản theo từng cá thể toàn bản đồ hoặc mô phỏng chuỗi thức ăn đầy đủ. Làm ít nhóm nhưng hành vi nhất quán và có tác động rõ đến lựa chọn của người chơi.

<!-- PAGE: 13 -->
# 13 / NPC tự chủ & ký ức
## Trạng thái tối thiểu của một người
Danh tính; nhu cầu; kỹ năng; tài sản và quyền tiếp cận; nơi ở; quan hệ; cam kết; mục tiêu hiện tại; thông tin đã biết; ký ức nổi bật. Không lưu mọi bước chân thành ký ức xã hội.

NPC lựa chọn từ những hành động họ có khả năng thực hiện và có lý do để biết tới. Điểm ưu tiên có thể tính từ mức cấp bách, lợi ích dự kiến, chi phí, rủi ro và cam kết. Các trọng số là tham số thiết kế; không được diễn giải như mô hình tâm lý người thật.

## Tránh hành vi máy móc
Có ngưỡng đổi mục tiêu và thời gian giữ lựa chọn để tránh liên tục đổi việc. Khi thiếu điều kiện, NPC thử phương án dự phòng hoặc báo vấn đề. Họ được quyền từ chối một việc vượt khả năng hoặc đe dọa nhu cầu sống căn bản.

Một người được giao chặt cây có thể dừng để nghỉ, tìm đường tránh nguy hiểm hoặc đề nghị hỗ trợ. Giao diện giải thích “đang chờ đường an toàn”, không chỉ hiện biểu tượng lười biếng.

## Sự thật thế giới khác với điều NPC tin
| Lớp dữ liệu | Nội dung |
| --- | --- |
| Sự kiện thực | Điều đã xảy ra trong mô phỏng; dùng cho hệ thống và QA. |
| Quan sát | Điều một nhân vật trực tiếp thấy hoặc kiểm tra được. |
| Thông tin truyền | Lời kể, nguồn, độ tin cậy và thời điểm nhận. |
| Niềm tin | Nhận định hiện tại, có thể chưa đầy đủ hoặc sai. |

Không có nhân chứng, dấu vết hoặc lời truyền thì NPC không được biết người gây ra sự việc. Một người tìm ra dấu vết có thể nghi ngờ; nghi ngờ không lập tức trở thành bằng chứng chắc chắn cho cả vùng.

## Ký ức có trọng số và quyền sửa nhận định
Ký ức lưu ai, việc gì, kết quả, nguồn biết và mức quan trọng. Lời hứa thất bại, cứu giúp hoặc tranh chấp lớn tồn tại lâu hơn giao dịch nhỏ. Thông tin mới có thể làm họ thay đổi đánh giá. Lời đồn không tự lan tới mọi người cùng lúc.

**Tiêu chí nghiệm thu:** cùng một sự kiện có thể tạo phản ứng khác nhau ở những người có lợi ích hoặc thông tin khác nhau; người không biết chưa phản ứng; một bằng chứng mới có thể sửa nhận định cũ theo luật rõ ràng.

<!-- PAGE: 14 -->
# 14 / Xã hội, niềm tin & quyền lực
## Quan hệ không phải một thanh thiện cảm
Theo dõi riêng sự tin cậy, tình cảm, nỗi sợ, món nợ và mức phụ thuộc. Người biết ơn bạn vẫn có thể phản đối quyết định của bạn. Người làm theo vì sợ có thể đổi hành vi khi bạn vắng mặt. Không dùng một điểm tổng để trả lời mọi lựa chọn xã hội.

Đối thoại hỗ trợ hỏi thông tin, đề nghị, trao đổi, giải thích, hứa hẹn và từ chối. Lời nói quan trọng tạo một cam kết có chủ thể, điều kiện, thời hạn và cách xác nhận hoàn thành; không chỉ đổi một dòng thoại.

## Quyền lãnh đạo đến từ quan hệ và thể chế
Người chơi có thể lập trại riêng, được cộng đồng tiếp nhận hoặc dần được giao trách nhiệm. Không tự trở thành chủ tài sản của mọi NPC khi xây căn nhà đầu tiên. Thành viên có lý do tham gia và có thể rời đi theo điều kiện đã công bố.

Mỗi nhóm có vài quy tắc nền như quyền dùng kho, cách chia sản phẩm, quy trình đồng ý công trình chung và giải quyết tranh chấp. Bản đầu chỉ mô phỏng một số quy tắc đơn giản, không mô phỏng toàn bộ luật pháp hoặc chính trị hiện đại.

## Ba cấp quyết định
**Cá nhân:** tự dùng vật thuộc quyền mình. **Ủy quyền:** người phụ trách được đổi kế hoạch trong ngân sách và phạm vi cho phép. **Cộng đồng:** thay đổi tài sản hoặc nguồn lực chung cần mức đồng thuận phù hợp.

Mệnh lệnh không bảo đảm tuân thủ. Hành động của NPC xét sự tin cậy, rủi ro, trách nhiệm và điều kiện thực tế. Cưỡng ép có thể tạo phục tùng trước mắt nhưng không tự được cộng điểm năng lực tổ chức.

## Văn hóa và tên gọi
Tên làng, phong tục và nghi thức nên hình thành từ lịch sử cục bộ hoặc được người chơi đề xuất. Không gán một nền văn hóa thật với đặc điểm đạo đức cố định. Danh tính nhóm trong bản thử nghiệm là hư cấu, tránh biến “nguyên thủy” thành đồng nghĩa với thiếu trí tuệ.

## Quyền sở hữu tri thức
Giữ bí quyết, trao đổi bản mẫu hoặc dạy công khai tạo các quan hệ phụ thuộc khác nhau. Một nhóm có thể phát triển kỹ thuật riêng khi đủ điều kiện; người chơi không phải nguồn tiến bộ duy nhất. Không giả định mọi kiến thức chia sẻ sẽ quay lại hại người dạy.

<!-- PAGE: 15 -->
# 15 / Hệ nhân quả
## Nguyên tắc nền
Một hành động tạo thay đổi trực tiếp. Thay đổi ấy có thể ảnh hưởng các hệ thống có liên kết. Một hệ quả muộn chỉ xảy ra nếu điều kiện hiện tại vẫn hợp lệ. Game lưu nguồn gốc để giải thích, không dựng sẵn một hình phạt cho từng lựa chọn.

**Trạng thái kế tiếp = trạng thái hiện tại + tác động hợp lệ của hành động + diễn biến tự chủ của thế giới.** Đây là mô tả kiến trúc, không phải một phương trình vật lý duy nhất cho mọi hệ thống.

## Ba kênh lan truyền
| Kênh | Ví dụ | Điều kiện cần |
| --- | --- | --- |
| Vật chất | Một lối đi mới giảm chi phí vận chuyển. | Lối thực sự thông và tác nhân dùng được. |
| Sinh thái / nguồn lực | Khai thác làm giảm lượng có thể lấy ở vùng. | Cùng nguồn hữu hạn, trừ phục hồi và nguồn bổ sung. |
| Xã hội / thông tin | Người bị ảnh hưởng đề nghị thay đổi thỏa thuận. | Có ảnh hưởng hoặc thông tin khiến họ tin rằng có ảnh hưởng. |

## Dữ liệu một sự kiện có ý nghĩa
Mã sự kiện; thời gian mô phỏng; chủ thể; đối tượng; vùng; loại hành động; thay đổi trạng thái; nguồn nguyên nhân; người chứng kiến hoặc bằng chứng; mức độ quan trọng; phiên bản luật. Một sự kiện có thể có nhiều nguyên nhân, không ép mọi việc chỉ có một thủ phạm.

Các tác động nhỏ cùng loại được cộng dồn theo vùng và thời gian. Không ghi vô hạn sự kiện nhặt từng cành cây. Lưu chi tiết khi có tranh chấp, giao dịch, cam kết hoặc thay đổi quan trọng cần truy vết.

## Hệ quả trễ là điều kiện cần đánh giá lại
Một dự báo “nguồn cung có thể thiếu” không đồng nghĩa tạo sẵn sự kiện “làng nổi giận sau ba ngày”. Đến thời điểm kiểm tra phải xét dự trữ, nhu cầu, thời tiết, nguồn thay thế và điều người dân biết. Nếu vấn đề đã được giải quyết, hệ quả được hủy hoặc thay đổi.

## Công bằng và khả năng can thiệp
Tác động nghiêm trọng nhưng diễn biến chậm phải có dấu hiệu trước khi khóa lựa chọn. Người chơi được sửa, bồi thường, thay phương án hoặc thương lượng. Một việc tốt có thể thành công bền vững. Một sự cố tự nhiên có thể không liên quan người chơi.

**Không phải tất cả ảnh hưởng mọi thứ ngay lập tức.** Chỉ những quan hệ được mô hình hóa mới truyền tác động; quy mô và độ trễ phải tương xứng với hành động.

<!-- PAGE: 16 -->
# 16 / Tình huống nhân quả mẫu
## Bài toán: dòng nước và hai cộng đồng
Hai cộng đồng hư cấu dùng chung mạng nước đơn giản. Người chơi có thể xây một nhánh dẫn về nơi ở mới. Mạng được mô phỏng bằng nút, kết nối và lưu lượng quy ước, không phải mô phỏng chất lỏng đầy đủ.

Nguồn cấp được phân bổ cho các nhánh hợp lệ. Lượng tới nơi không vượt nguồn có sẵn sau phần hao hụt đã định nghĩa. Nhu cầu và dự trữ của từng bên được cập nhật cùng nhịp. Thuộc tính kết cấu và quyền sử dụng được kiểm tra trước khi vận hành.

| Thời điểm | Diễn biến có điều kiện | Dấu hiệu cho người chơi |
| --- | --- | --- |
| Ngay khi nối | Nguồn được chia lại theo cấu hình mạng. | Dòng chảy và số liệu đo đã biết thay đổi. |
| Sau vài chu kỳ | Một bên có thể dư hoặc thiếu nếu nguồn không đáp ứng nhu cầu. | Kho giảm, thêm chuyến vận chuyển, báo cáo. |
| Khi thông tin tới | Người bị ảnh hưởng tìm nguyên nhân hoặc thương lượng. | Người đưa tin, cuộc gặp, dấu vết khảo sát. |
| Sau lựa chọn tiếp | Cấu hình mới, thỏa thuận hoặc tranh chấp đổi nguồn cung và quan hệ. | Công trình, hành vi và cam kết thay đổi. |

## Bốn hướng kết quả, không phải bốn đoạn kết bắt buộc
**Thỏa thuận từ đầu:** hai bên thống nhất chia nguồn và lịch kiểm tra. Công trình có thể vận hành ổn định, quan hệ tăng nhờ giao dịch đã thực hiện đúng.

**Sửa khi thấy dấu hiệu:** người chơi giảm lấy, tăng dự trữ hoặc hỗ trợ tuyến thay thế. Thiệt hại trước đó vẫn được ghi nhận, nhưng xung đột có thể được ngăn.

**Phớt lờ vấn đề đã biết:** người bị ảnh hưởng có thể giảm hợp tác, đòi bồi thường hoặc tìm cách bảo vệ nguồn. Phản ứng tùy năng lực, thông tin và quan hệ, không tự động thành chiến tranh.

**Không thiếu nguồn:** không ép phát sinh hậu quả xấu. Các bên hưởng lợi hoặc không bị ảnh hưởng; câu chuyện có thể là một thành công.

## Điều kiện kỹ thuật bắt buộc
Sự kiện thực hiện chỉ một lần; lưu và tải không lặp thiệt hại. Phá hoặc khóa nhánh dẫn phải hủy tác động tương lai không còn hợp lệ. NPC chỉ quy trách nhiệm khi có cơ sở biết. Những người chưa được thông tin không đổi thái độ đồng loạt.

**Kiểm tra phản thực:** cùng seed và đầu vào mô phỏng, chạy một lần không xây nhánh dẫn để xác định phần thiếu hụt thực sự do hành động gây ra. So sánh ở lớp gameplay, không đòi vật lý 3D lặp bit tuyệt đối.

<!-- PAGE: 17 -->
# 17 / Câu chuyện mở
## Tạo vấn đề, không ấn định lời giải
Một tình huống được định nghĩa bằng nhu cầu, chủ thể, nguồn lực, giới hạn và điều kiện kết thúc. Người chơi có thể đáp ứng, thương lượng lại, tìm cách khác hoặc bỏ qua. NPC vẫn có phương án tự ứng phó nếu đủ điều kiện.

Không dùng chuỗi nhiệm vụ bắt buộc để mở mọi khả năng cơ bản. Nhiệm vụ là lời đề nghị hoặc thỏa thuận phát sinh trong thế giới. Hoàn thành được đánh giá theo mục tiêu thật, không chỉ kiểm tra người chơi đã bấm đúng vật theo thứ tự.

## Vai trò của bộ điều phối tình huống
Bộ điều phối theo dõi sức ép, thời gian yên tĩnh, cơ hội chưa được nhận biết và các tình huống có điều kiện. Nó lựa chọn thời điểm trình bày hoặc kích hoạt nội dung hợp lệ. Nó không tự tạo tài nguyên, biết hộ NPC hoặc biến thiên tai thành hình phạt đạo đức.

Những sự kiện tự nhiên do lịch khí hậu hoặc mô hình vùng quyết định. Những quyết định xã hội do tác nhân và thể chế quyết định. Bộ điều phối chỉ tạo nhịp trong giới hạn, không thay quyền quyết định của các hệ thống ấy.

## Đầu vào và đầu ra một thẻ tình huống
Đầu vào: ai cần gì; vì sao cần; nguồn nào có thể đáp ứng; ai biết chuyện; mức cấp bách; phạm vi ảnh hưởng. Đầu ra: mục tiêu hợp lệ; kết quả trạng thái; cam kết; thông tin được truyền; điều kiện kết thúc hoặc chuyển trạng thái.

Tình huống phải chấp nhận ít nhất một cách giải không liên quan chiến đấu khi hợp lý. Bỏ qua không mặc định bị phạt; thế giới xử lý theo nguồn lực còn lại. Có thể lỡ cơ hội, nhưng không buộc mọi người chơi làm mọi việc.

## Nhật ký như người ghi chép, không phải thẩm phán
Nhật ký tách điều nhân vật trực tiếp thấy, điều được kể và suy đoán. Tổng kết câu chuyện dùng sự kiện đã ghi, không sáng tác thành tích. Khi chưa đủ chứng cứ, câu chữ phải phản ánh sự chưa chắc chắn.

## AI hội thoại là lựa chọn mở rộng
AI ngôn ngữ có thể diễn đạt hội thoại từ hồ sơ và thông tin mà NPC được phép biết. Mọi giao dịch, lời hứa, chế tạo và thay đổi thế giới vẫn do API hành động kiểm tra. Không có AI vẫn phải chơi được bằng hội thoại có cấu trúc; mất mạng không được làm hỏng trạng thái hoặc khóa cơ chế cốt lõi.

<!-- PAGE: 18 -->
# 18 / Thư viện tình huống mở
Các thẻ sau là nội dung đề xuất. “Hệ quả” là khả năng có điều kiện, không phải kết quả bắt buộc. Tên và chủ thể được gắn vào thế giới cụ thể khi các tiền đề tồn tại.

| Mã / tình huống | Vấn đề thật | Các hướng giải có thể công nhận |
| --- | --- | --- |
| E01 · Hai bờ cách trở | Một nhóm khó tiếp cận nguồn cung. | Tạo lối vượt; mở đường vòng; tổ chức trung chuyển; đổi nguồn hoặc di chuyển chỗ ở. |
| E02 · Kho sắp thiếu | Dự trữ giảm nhanh hơn lượng nhận. | Giảm hao hụt; điều chỉnh phân phối; đổi hàng; tăng sản lượng; giảm quy mô hoạt động. |
| E03 · Người giữ nghề vắng mặt | Một công việc phụ thuộc vào duy nhất một người. | Tìm người thay; đào tạo; dùng thiết kế ít chuyên môn; thương lượng để người đó quay lại. |
| E04 · Tuyến đi bị tranh chấp | Hai nhóm có quyền hoặc nhu cầu chồng lấn. | Thỏa thuận lịch dùng; chia chi phí; mở tuyến khác; chấp nhận hạn chế. |
| E05 · Lời đồn sai | Một người bị quy trách nhiệm từ thông tin thiếu. | Tìm bằng chứng; đối thoại với nguồn tin; công khai thông tin; để cơ chế cộng đồng xử lý. |
| E06 · Đàn vật đổi đường | Hoạt động mới giao cắt đường di chuyển. | Đổi tuyến; thay lịch; giảm nhiễu; phòng vệ; chấp nhận thêm chi phí. |
| E07 · Mẫu công cụ lan rộng | Một kỹ thuật được người khác học và sử dụng. | Hợp tác sản xuất; chia sẻ cải tiến; cạnh tranh bằng chất lượng; chuyển sang vai trò mới. |
| E08 · Công trình hao mòn | Hạng mục thiết yếu xuống cấp dần. | Bảo trì; gia cố; phân luồng sử dụng; thay bằng phương án khác; di dời. |

## Cấu trúc nội dung chuẩn
Mỗi thẻ có: tiền đề; sự kiện khởi phát; những người biết; điều kiện cấp bách; mục tiêu; quy tắc hoàn tất; điều kiện hủy; các hệ thống được phép thay đổi; văn bản phản hồi; dấu vết trong nhật ký; bài kiểm thử lưu và tải.

Các hướng giải trong bảng không phải danh sách đóng. Một phương án khác được chấp nhận nếu đạt mục tiêu bằng hành động hợp lệ. Người viết nội dung không được tạo ngoại lệ riêng khiến một cấu trúc hoạt động trong nhiệm vụ này nhưng thất bại ở nơi khác có cùng điều kiện.

## Tránh lặp và dồn ép
Có khoảng nghỉ theo nhóm tình huống; không mở liên tiếp nhiều khủng hoảng dùng cùng nguồn lực chỉ để kéo dài thời gian chơi. Một sự kiện kết thúc khi vấn đề thật đã giải quyết, kể cả người chơi chưa quay lại nói chuyện với người đề nghị.

**Ưu tiên bản thử nghiệm:** E01, E02, E03 và E08; E05 là bài kiểm tra bắt buộc về ranh giới thông tin, dù không cần một tuyến truyện dài.

<!-- PAGE: 19 -->
# 19 / Kinh tế, trao đổi & phân phối
## Nền kinh tế phục vụ đời sống
Bản đầu dùng trao đổi và cam kết cung ứng, không cần tiền tệ chung. Giá trị phụ thuộc nhu cầu, lượng đang có, thời gian tiếp cận, chất lượng và quan hệ. Không dùng cửa hàng vô hạn mua mọi thứ với giá cố định.

Sản phẩm có nguồn gốc, chủ sở hữu và vị trí. Nguồn lực chung chỉ được lấy theo quyền hoặc sự đồng ý. Một giao dịch hoàn tất khi cả hai phía chuyển phần đã cam kết; việc hứa giao sau tạo nghĩa vụ, không tự cộng đồ vào kho.

## Chuỗi cung ứng tối thiểu
**Nguồn → thu gom → vận chuyển → xử lý → lưu trữ → sử dụng.** Mỗi khâu có giới hạn công suất và đầu vào. Công cụ tốt không tự tăng thành phẩm nếu khâu vận chuyển bị nghẽn. Người chơi có thể đo thời gian và tồn kho để tìm nút thắt.

Giá trị một cải tiến được thấy qua khả năng hoàn thành nhu cầu, giảm công sức hoặc tăng độ tin cậy. Không chỉ thưởng vì sản xuất thật nhiều thứ không ai dùng.

## Bảng trao đổi dễ hiểu
Đối tác cho biết lý do chính của đề nghị trong phạm vi họ muốn tiết lộ: đang cần, đã đủ, khó vận chuyển hoặc chưa tin khả năng giao hàng. Không hiển thị một công thức định giá toàn tri. Lịch sử thực hiện cam kết ảnh hưởng khả năng giao dịch trả sau.

Bản đầu tránh mô phỏng lạm phát, thị trường tài chính và nhiều loại tiền. Đây không phải điều kiện để có một nền kinh tế thú vị; ưu tiên nguồn lực hữu hạn và quan hệ giao dịch có hệ quả.

## Phân phối là lựa chọn nhập vai
Một kho đầy không bảo đảm mọi người được đáp ứng. Quy tắc chia theo nhu cầu, đóng góp hoặc quyền đã thỏa thuận sẽ tạo khác biệt về mức hỗ trợ và sự tham gia. Không gán sẵn một thể chế luôn đúng; đánh giá bằng điều kiện và hành động cụ thể.

Người chơi được thay quy tắc thông qua quy trình cộng đồng đã có. Thay đổi phải được truyền thông, có hiệu lực rõ và không hồi tố tùy tiện các giao dịch đã hoàn thành.

## Chống vòng lặp khai thác
Trao đổi lòng vòng không tạo tài nguyên. Phần thưởng hoàn thành chỉ cấp một lần. Tách, ghép hoặc sửa chất lượng không được nhân đôi giá trị ngoài quy tắc. NPC không tiếp tục mua thứ đã dư chỉ để người chơi tích lũy vô hạn.

**Nghiệm thu:** công cụ QA theo dõi được tài sản chuyển từ đâu tới đâu và xác định lý do biến động, kể cả khi giao dịch diễn ra ở vùng xa.

<!-- PAGE: 20 -->
# 20 / Xung đột, thất bại & cái chết
## Chiến đấu là một lựa chọn có giá
Chiến đấu góc nhìn thứ nhất dựa trên vị trí, tầm với, sức bền, độ rõ động tác và môi trường. Bản đầu chỉ cần vài thao tác dễ đọc; không làm hệ combo phức tạp trước khi tương tác, xây dựng và nhân quả vận hành tốt.

Tránh, rút lui, thương lượng, thay lộ trình hoặc thiết kế phòng vệ phải có giá trị. Một xung đột không nhất thiết kết thúc bằng tiêu diệt. NPC có thể bỏ chạy, xin hỗ trợ hoặc chấp nhận dừng khi mục tiêu không còn đáng giá.

## Thương tích như sức ép gameplay
Thương tích có thể làm chậm, giảm khả năng mang và thay đổi nhu cầu hỗ trợ. Phục hồi dùng mô hình trừu tượng, không cung cấp hướng dẫn điều trị đời thực. Không để một lỗi nhỏ gây mất khả năng chơi kéo dài mà không có phương án cứu vãn.

Hậu quả xã hội của xung đột đi qua người bị ảnh hưởng, bằng chứng và thông tin. Không có hệ truy nã toàn tri. Phòng vệ, gây hấn và tai nạn được phân biệt bởi sự kiện thực và điều từng bên biết, không chỉ bởi ai đánh trước trong một khung hình.

## Chế độ mặc định: phiêu lưu có tải lại
Bất tỉnh có thể dẫn tới cứu hộ hoặc mất một phần hành trang nếu điều kiện thực tế cho phép. Không có người cứu thì không tự xuất hiện cứu hộ. Chết dẫn tới lựa chọn tải checkpoint hoặc bản lưu trước đó; không âm thầm làm sống lại nhân vật giữa một lịch sử đang tiếp diễn.

Tải lại tạo một nhánh trải nghiệm từ bản lưu. Game không tuyên bố đang giữ nguyên mọi hậu quả của một dòng thời gian đã bị người chơi quay lại. Chế độ một mạng có thể thêm sau và phải được chọn rõ ngay khi tạo chiến dịch.

## NPC và cộng đồng sau mất mát
NPC quan trọng không được bất tử chỉ vì giữ nhiệm vụ. Kiến thức, quan hệ và công việc có thể được chuyển cho người khác nếu đã có cơ chế. Nếu một người chết, những việc họ đang giữ phải được xử lý, không tồn tại nhiệm vụ yêu cầu họ trả lời mãi mãi.

## Lưu và phục hồi
Có lưu thủ công, tự lưu theo mốc an toàn và nhiều thế hệ bản lưu. Tạm dừng, đóng tab hoặc mất mạng không bị coi là hành động trong cốt truyện. Lưu đám mây là đồng bộ tùy chọn; thất bại đồng bộ phải được thông báo và vẫn giữ bản cục bộ.

<!-- PAGE: 21 -->
# 21 / Giao diện, sổ tay & tiếp cận
## Thông tin đủ dùng, không toàn tri
HUD mặc định gọn: trạng thái cơ thể cần chú ý, thao tác ngữ cảnh và vật đang dùng. Chi tiết kỹ thuật nằm trong quan sát, công cụ đo hoặc sổ tay. Không biến toàn màn hình thành bảng thống kê; cũng không giấu nguyên nhân thất bại thiết yếu dưới danh nghĩa nhập vai.

## Bốn ngăn sổ tay
| Ngăn | Nội dung | Quy tắc |
| --- | --- | --- |
| Quan sát | Điều nhân vật đã thấy hoặc đo. | Ghi vị trí, thời điểm và điều kiện. |
| Giả thuyết | Ý tưởng người chơi hoặc nhân vật đang thử. | Không gắn nhãn đã đúng. |
| Bản mẫu | Thiết kế, nguyên liệu thay thế và kết quả kiểm tra. | Đánh dấu phiên bản và giới hạn sử dụng. |
| Quan hệ / cam kết | Thông tin được kể, lời hứa, việc được giao. | Có nguồn tin và hạn thực hiện khi có. |

Bản đồ chỉ hiển thị địa hình đã khám phá hoặc nhận thông tin. Dữ liệu được báo từ xa mang dấu thời gian; không tự cập nhật chính xác vị trí của mọi người.

## Giải thích hệ quả mà không phá khám phá
Nhật ký thường chỉ nêu điều nhân vật có cơ sở biết. Chế độ hỗ trợ có thể làm rõ các dấu hiệu đã phát hiện. Công cụ QA có đồ thị nhân quả toàn phần nhưng không đưa nguyên trạng cho người chơi.

Ví dụ thông báo tốt: “Kho A chưa nhận chuyến hàng đã hẹn; người vận chuyển báo đường phía bắc đang bị chặn.” Tránh: “Hiệu suất giảm 17%” mà không có bối cảnh hoặc cách hành động.

## Khả năng tiếp cận bắt buộc trong bản đầu
Đổi phím; điều chỉnh độ nhạy và FOV; tắt rung camera, nhòe chuyển động và lắc đầu; lựa chọn giữ hoặc bật/tắt thao tác; phụ đề có tên người nói; chữ có thể phóng to; tín hiệu quan trọng không chỉ dựa vào màu hoặc âm thanh.

Có chế độ đặt bộ phận hỗ trợ căn chỉnh cho người không quen điều khiển 3D. Hỗ trợ thao tác không thay luật tải trọng hoặc chi phí. Tùy chọn hướng dẫn chia theo mức, không ép người hiểu nguyên lý phải xem lại toàn bộ hướng dẫn.

**Mục tiêu sử dụng:** người chơi mới thực hiện được tương tác nền mà không phải tra cứu ngoài game; người có kinh nghiệm có thể giảm hướng dẫn và tự thử phương án.

<!-- PAGE: 22 -->
# 22 / Hành trình chơi đầu tiên
Kịch bản dưới đây là hướng dẫn theo điều kiện, không phải chuỗi khóa bắt buộc. Các mốc phút chỉ là mục tiêu playtest; người chơi được đi đường khác và học qua kết quả.

| Khoảng trải nghiệm | Tình huống và quyền lựa chọn | Điều cần chứng minh |
| --- | --- | --- |
| 0–5 phút | Tỉnh dậy ở nơi an toàn tương đối; quan sát cơ thể, địa hình và dấu vết người. Có thể theo dấu hoặc tự tìm nơi trú. | Điều khiển rõ; không chết vì chưa biết phím. |
| 5–15 phút | Nhận một nhu cầu sinh tồn dễ hiểu. Thử lấy, mang, đặt vật và sử dụng chỗ trú sẵn có hoặc tự làm. | Động từ nhất quán; có nhiều cách đáp ứng nhu cầu. |
| 15–30 phút | Gặp cộng đồng hoặc phát hiện công trình có vấn đề. Được đề nghị giúp, không bị ép gia nhập. | NPC có mục đích riêng; kiến thức có ích. |
| 30–45 phút | Thực hiện một phương án: sửa lối, tổ chức vận chuyển hoặc trao đổi nguồn lực. | Không chỉ có một lời giải theo kịch bản. |
| 45–60 phút | Nhìn thấy thay đổi: người dùng tuyến mới, công việc đổi nhịp, một đề nghị hợp tác xuất hiện. | Thế giới ghi nhận và phản ứng bằng hành vi. |

## Tình huống mở đầu cụ thể
Một kho nằm cao hơn lối vận chuyển. Người chơi có thể tự nhận ra đường dốc, chia kiện hàng, hoặc nhờ người địa phương chỉ cách họ đang làm. Không yêu cầu đối thoại “mở khóa công nghệ”. Nếu từ chối giúp, người dân tiếp tục phương án cũ hoặc tìm người khác.

Một phương án hoạt động giúp người chơi được tin cậy ở phạm vi phù hợp. Không lập tức phong họ làm thủ lĩnh. Người được giúp có thể giới thiệu chỗ trú, đề nghị trao đổi hoặc đồng ý thử một dự án khác.

## Gieo hệ quả muộn từ sớm
Sau cải tiến, nhu cầu hoặc tuyến đi có thể thay đổi. Dấu hiệu đầu tiên phải xuất hiện trước khi thành khủng hoảng: thêm người sử dụng, nguồn cung tăng, người phụ trách hỏi cách bảo trì. Người chơi được quyết định có chịu trách nhiệm tiếp hay chỉ bàn giao.

## Hướng dẫn có thể bỏ qua
Hướng dẫn chỉ gợi ý khi người chơi lặp lỗi hoặc chủ động mở trợ giúp. Không giữ nhân vật trong phòng học kéo dài. Bản thử nghiệm phải chấp nhận hoàn thành bài toán bằng một cấu hình hợp lệ chưa được nêu trong gợi ý.

<!-- PAGE: 23 -->
# 23 / Câu chuyện phát sinh mẫu
## “Con đường vẫn còn khi người mở đường đã đi xa”
Đây là một diễn biến có thể xuất hiện, không phải kịch bản buộc mọi ván phải đi qua. Số ngày chỉ minh họa trình tự, không hẹn giờ phát biến cố.

**Ngày đầu:** người chơi nhận chỗ trú từ cộng đồng Bờ Đá. Họ thấy nhiều công sức bị tiêu vào việc đưa vật liệu qua sườn dốc. Một thợ địa phương biết vật liệu và vị trí nền ổn định; người chơi đề xuất cách bố trí mới. Hai bên cùng tạo mẫu thử.

**Sau khi công trình hoạt động:** các chuyến hàng đi nhanh hơn. Người chơi ghi bản mẫu, dạy một người bảo trì rồi đi thăm cộng đồng Bến Cạn. Thỏa thuận ban đầu nói rõ tuyến là tài sản dùng chung, không phải tài sản độc quyền của người xây.

**Khi có thêm người dùng:** một nhóm muốn tận dụng tuyến để trao đổi. Lợi ích tăng, đồng thời nhu cầu bảo trì tăng. Người giữ việc có thể tự điều chỉnh trong phạm vi được giao; vượt phạm vi thì gửi tin nhờ quyết định. Công trình chưa hỏng chỉ vì game muốn tạo xung đột.

**Nếu đã đào tạo và dự phòng:** vật tư được bổ sung, chi phí được chia, tuyến vẫn hoạt động. Khi trở lại, người chơi thấy một cải tiến do người địa phương tự làm. Thành công nằm ở sự độc lập của cộng đồng.

**Nếu chỉ dựng rồi bỏ đi:** một mối nối xuống cấp. Tín hiệu xuất hiện, nhưng người ở lại không đủ tay nghề hoặc quyền sử dụng vật tư. Họ có thể hạn chế tải, đóng tuyến hoặc tìm hỗ trợ. Mức thiệt hại phụ thuộc lựa chọn tiếp theo, không tự động dẫn đến chết người.

**Nếu giữ bí quyết và thu phí:** người chơi có lợi thế trước mắt. Một số người có thể chấp nhận, người khác tìm đường thay thế hoặc học một phương án mới. Hành vi không bị chấm “xấu”; thế giới phản ứng với chi phí và sự phụ thuộc.

## Những hệ thống cùng tham gia
Địa hình và tìm đường; thuộc tính kết cấu; nguồn lực; giao việc; kiến thức; quyền sở hữu; cam kết; tin nhắn; hao mòn; ký ức. Không cần viết một nhiệm vụ riêng cho mọi kết hợp.

## Phép thử chất lượng câu chuyện
Người chơi phải trả lời được: tôi đã quyết định gì; ai bị ảnh hưởng; họ biết chuyện bằng cách nào; điều gì khiến kết quả đổi; tôi có thể làm khác ở đâu. Nếu câu trả lời chỉ là “game chọn ngẫu nhiên”, thiết kế chưa đạt.

<!-- PAGE: 24 -->
# 24 / Mỹ thuật & âm thanh
## Phong cách đề xuất
3D low-poly có chủ đích nghệ thuật, hình khối rõ, màu vật liệu dễ phân biệt, ánh sáng và không khí theo vùng. Không dùng “ít ảnh” làm lý do để cảnh vật sơ sài. Chất lượng đến từ tỷ lệ, bố cục, chuyển động, phản hồi và sự nhất quán.

Góc nhìn thứ nhất khiến vật gần camera đặc biệt quan trọng. Bàn tay, công cụ, mặt vật liệu và điểm liên kết cần đọc được. Không tối ưu bằng cách giảm mọi mô hình xuống cùng mức chi tiết.

## Phân loại tài sản
| Nhóm | Cách tạo ưu tiên | Ngoại lệ hợp lý |
| --- | --- | --- |
| Địa hình, đá, cây | Mesh sinh từ tham số, biến thể từ seed và màu đỉnh. | Mẫu thủ công cho địa danh quan trọng. |
| Công trình, công cụ | Bộ phận mô-đun và vật liệu sinh bằng code. | Một số mẫu được nghệ sĩ tinh chỉnh. |
| NPC và động vật | Bộ khung và mô hình low-poly dùng lại có biến thể. | glTF dựng sẵn; không buộc sinh giải phẫu bằng code. |
| Hiệu ứng | Hạt, shader và hình học đơn giản. | Texture nhỏ khi giá trị thị giác xứng đáng. |
| Giao diện | HTML/CSS, icon vector đơn giản và kiểu chữ. | Ảnh minh họa không nằm trong lõi bản thử nghiệm. |

“Không ảnh” không có nghĩa cấm texture tạo trong bộ nhớ hoặc cấm mô hình 3D dựng sẵn. Mục tiêu là giảm phụ thuộc bộ ảnh lớn, giữ chất lượng và chi phí phát triển hợp lý.

## Dấu vết làm thế giới có lịch sử
Công trình đang xây xuất hiện từng phần; hạng mục sửa có biến thể trạng thái; tài nguyên bị lấy để lại dấu; đường được dùng nhiều có thể thay đổi diện mạo trong giới hạn. Những dấu này bám dữ liệu thật, không chỉ là hiệu ứng ngẫu nhiên.

## Âm thanh chức năng
Âm môi trường tạo thông tin về hướng và khoảng cách. Công cụ, kết cấu và sinh vật có tín hiệu phân biệt được. Âm cảnh báo không thay thế phụ đề hoặc dấu hiệu thị giác. Nhạc không liên tục báo trước mọi mối nguy chưa được nhân vật phát hiện.

**Quy tắc tài sản:** mỗi mẫu cần nguồn, giấy phép, người tạo và phiên bản. Không sao chép bản đồ, nhân vật, âm thanh hoặc nhận diện riêng của ARK. Tham khảo nguyên lý thiết kế, không sao chép tài sản.

<!-- PAGE: 25 -->
# 25 / Kiến trúc kỹ thuật
## Tách hiển thị, mô phỏng và lưu trữ
**Client:** TypeScript, Babylon.js, giao diện, input, mô phỏng chơi đơn và lưu cục bộ. **Cloudflare:** phân phối file, tài khoản và đồng bộ. Render không chạy trên Worker rồi truyền từng khung hình về trình duyệt.

Babylon.js cung cấp scene graph, camera, mesh, vật liệu, animation và hỗ trợ WebGL/WebGPU. Đây là nền dựng hình; hệ nhân quả, NPC và luật cộng đồng vẫn cần được phát triển riêng. [S01]

| Lớp đề xuất | Vai trò | Giới hạn trách nhiệm |
| --- | --- | --- |
| Render + input | Vẽ và chuyển thao tác thành ý định. | Không tự cấp vật tư hoặc quyết định thành công. |
| Gameplay simulation | Kiểm tra hành động, cập nhật tài nguyên, NPC và sự kiện. | Không phụ thuộc trực tiếp giao diện hoặc dịch vụ AI. |
| World data | Hồ sơ thời kỳ, vật liệu, luật và tình huống. | Có phiên bản và kiểm tra schema. |
| Persistence | Snapshot, log quan trọng và đồng bộ. | Không là nơi tính mọi khung hình. |

## Phân vai dịch vụ Cloudflare
Workers Static Assets phục vụ các file frontend. Worker API xử lý tài khoản, quyền sở hữu bản lưu và điều phối đồng bộ. D1 phù hợp cho metadata chiến dịch và dữ liệu quan hệ; R2 cho snapshot hoặc nội dung nhị phân lớn. Đây là cách phân vai đề xuất dựa trên loại dịch vụ, không phải cấu hình bắt buộc cho một nguyên mẫu. [S02][S03][S04]

Bản offline trước có thể chỉ cần static assets và lưu cục bộ. Thêm backend khi có nhu cầu thật. Cloud save không đồng nghĩa thế giới phải chạy khi người chơi đã thoát.

## Multiplayer là nhánh mở rộng riêng
Durable Objects có thể phối hợp kết nối WebSocket theo phòng. Hibernation hữu ích khi nhàn rỗi, nhưng timer hoặc hoạt động liên tục có thể ngăn ngủ. Không dự toán một thế giới đang tick liên tục như file tĩnh miễn phí. [S05]

Chơi chung cần xác định máy chủ có quyền quyết định, đồng bộ vật lý, khôi phục phiên và chống gian lận. Chỉ chọn mô hình host hoặc máy chủ chuyên dụng sau đo tải; không hứa một Durable Object mô phỏng cả thế giới 3D. Workers có giới hạn tài nguyên theo nền tảng. [S07]

<!-- PAGE: 26 -->
# 26 / Dữ liệu & bảo toàn bản lưu
## Các thực thể trung tâm
World, Region, Entity, Material, Structure, Inventory, Task, Agent, Relationship, Knowledge, Commitment, Event và DeferredEffect. Mỗi thực thể có ID ổn định; tham chiếu không dùng vị trí trong mảng hoặc chỉ dùng tên hiển thị.

Snapshot phải chứa phiên bản schema, phiên bản bộ sinh, phiên bản luật, seed, đồng hồ mô phỏng, trạng thái bộ sinh ngẫu nhiên, vùng đã thay đổi, nhân vật, cộng đồng, tri thức, cam kết và sự kiện trễ. **Chỉ lưu seed là không đủ.**

## Event log có giới hạn
Lưu chi tiết sự kiện cần truy vết: giao dịch, thay đổi công trình lớn, quan sát quan trọng, truyền tri thức và cam kết. Gộp tác động nhỏ theo vùng. Sau snapshot có thể rút gọn log đã được áp dụng, nhưng vẫn giữ nguyên nhân còn được ký ức, tranh chấp hoặc sự kiện tương lai tham chiếu.

Mỗi thay đổi có mã thao tác chống lặp. Tải lại hoặc gửi lại request không được cấp thưởng hai lần. Bộ chuyển phiên bản phải chạy trên bản sao trước và giữ bản cũ để phục hồi khi lỗi.

## Quy trình lưu an toàn đề xuất
Tạo snapshot nhất quán ở ranh giới tick; kiểm tra schema và checksum; ghi thành bản mới; chỉ cập nhật con trỏ “bản hiện hành” sau khi hoàn tất. Không ghi đè bản duy nhất trong lúc tạo dữ liệu. Checksum dùng phát hiện hỏng dữ liệu, không chứng minh client trung thực.

Đồng bộ cloud có revision hoặc ETag để phát hiện xung đột. Hai thiết bị cùng chỉnh một chiến dịch thì tạo hai nhánh có thời điểm rõ, không tự trộn túi đồ, NPC và lịch sử. Lưu cục bộ có xuất/nhập file và cảnh báo về khả năng mất dữ liệu trình duyệt.

## Ranh giới tin cậy
Bản chơi đơn chấp nhận rằng người dùng kiểm soát client. Bản lưu từ client không được dùng làm bằng chứng cho kinh tế cạnh tranh hoặc bảng thành tích có giá trị. Nếu có chế độ cạnh tranh, kết quả quan trọng phải được xác thực bởi máy chủ theo kiến trúc riêng.

API phải kiểm tra chủ sở hữu chiến dịch, kích thước tải lên, schema, giới hạn tần suất và quyền truy cập R2. Bí mật server không nằm trong JavaScript gửi xuống trình duyệt. Văn bản do người chơi nhập được xử lý như dữ liệu, không chạy thành code hoặc câu lệnh có quyền.

<!-- PAGE: 27 -->
# 27 / Ngân sách mô phỏng & hiệu năng
## Ba mức mô phỏng đề xuất
| Mức | Phạm vi và nhịp thử nghiệm | Dữ liệu phải bảo toàn |
| --- | --- | --- |
| Gần | Chuyển động và tương tác; gameplay tick 10 Hz, hiển thị nội suy. Vật lý cục bộ có bước riêng. | Vị trí, tài nguyên, nhiệm vụ và trạng thái liên quan. |
| Lân cận | Quyết định NPC theo nhóm, khoảng 1–2 lần mỗi giây thực tùy tải. | Ý định, lộ trình và tiến độ công việc. |
| Xa | Cập nhật tổng hợp theo mốc thời gian game hoặc sự kiện tới hạn. | Nguồn lực, nhân sự, cam kết, thông tin và hệ quả. |

Nhịp trên là giả thuyết đo thử. Không buộc tất cả NPC suy nghĩ mỗi frame. Chuyển mức không được làm việc hoàn thành miễn phí hoặc tạo lại tài nguyên đã khai thác. Hàng đợi sự kiện phải xử lý hữu hạn mỗi lượt và có cơ chế tiếp tục.

## Dựng hình theo vùng
Chia cảnh thành vùng để tải, ẩn và giải phóng. Đồ vật tương tác có collider phù hợp; vật trang trí xa không cần vật lý đầy đủ. Dùng LOD, gộp vật liệu và instancing theo khu vực. Thin instances của Babylon.js có đánh đổi về culling theo nhóm và chi phí thêm/xóa, nên không gom mọi cây có thể chặt trên toàn bản đồ vào một nhóm. [S06]

## Mục tiêu kỹ thuật ban đầu, chưa benchmark
Máy kiểm thử mốc đề xuất: laptop 16 GB RAM, GPU tích hợp tương đương Iris Xe, trình duyệt có WebGL 2; khóa cấu hình và phiên bản khi lập baseline. Đích thấp: 30 FPS ở 720p; đích tốt: 60 FPS ở 1080p trên máy mạnh hơn. Đánh giá p95 frame time, không chỉ FPS trung bình.

Ngân sách thử nghiệm: gói tải đầu nén không quá 20 MB; dữ liệu chiến dịch mẫu không quá 25 MB; tiết kiệm log để không tăng vô hạn. Đây là ngân sách thiết kế, không phải hạn mức dịch vụ hoặc kết quả đo. Nếu vượt, giảm phạm vi và tối ưu trước khi nâng mục tiêu thiết bị.

## Nguyên tắc xác định và kiểm thử
Luật tài nguyên và sự kiện dùng thứ tự cập nhật rõ, PRNG có seed và đơn vị chuẩn. Vật lý 3D không mặc định lặp bit tuyệt đối giữa trình duyệt; snapshot lưu kết quả có thẩm quyền thay vì trông chờ replay hoàn toàn từ input.

**Không mặc định hỗ trợ điện thoại ở bản đầu.** Mở rộng thiết bị chỉ sau thử điều khiển cảm ứng, ngân sách GPU, nhiệt, bộ nhớ và thời gian tải thực tế.

<!-- PAGE: 28 -->
# 28 / Phạm vi bản thử nghiệm hoàn chỉnh
## “Thung lũng Hai Bờ”
Một lát cắt trải nghiệm hoàn chỉnh, còn gọi là vertical slice, nhằm kiểm chứng bản sắc game trước khi mở rộng. Người chơi xuyên tới một vùng chuyển lạnh, gặp hai cộng đồng đang dùng nguồn lực và tuyến vận chuyển liên quan nhau. Có thể gia nhập, giúp đỡ, giữ độc lập hoặc gây dựng trại riêng.

| Hạng mục | Phạm vi đề xuất để kiểm thử |
| --- | --- |
| Không gian | Một vùng khoảng 600 × 600 m; có hai điểm cư trú, một tuyến trở ngại và vài nguồn lực. |
| Nhân vật | 12 NPC trưởng thành có danh tính, chia ban đầu cho hai cộng đồng; nhóm đi theo là chuyển từ roster này. |
| Động vật | 3 nhóm hành vi đơn giản; cá thể gần và quần thể xa có giới hạn. |
| Vật liệu / xây dựng | 6 nhóm vật liệu, 8 họ bộ phận và 6 chức năng công trình. |
| Kiến thức | 3 bài toán: lối vận chuyển, kho có chức năng, mạng cấp nước đơn giản. |
| Xã hội | Trao đổi, giao việc, một lời hứa, truyền dạy, ký ức và thông tin có nguồn. |
| Nhân quả | Tối thiểu 3 chuỗi kiểm thử có hệ quả trễ; trong đó có một chuỗi có thể ngăn được. |
| Nội dung | 4 tình huống mở chính; hướng dẫn theo ngữ cảnh; nhật ký và bản tổng kết. |
| Hạ tầng | Chơi đơn; lưu/tải cục bộ; deploy static trên Cloudflare. Cloud save là phần bổ sung. |

## Điều không làm trong lát cắt này
Không nhiều thời kỳ có thể chơi; không MMO/PvP; không bản đồ vô hạn; không mô phỏng đầy đủ chất lỏng; không voxel phá hủy toàn địa hình; không hệ di truyền; không nhiều thế hệ; không công nghiệp hiện đại; không đối thoại AI bắt buộc; không kinh tế trả tiền thật.

Danh sách thời kỳ trong giao diện chỉ hiển thị hồ sơ đã chơi được; mục mở rộng phải có nhãn rõ. Không để demo hứa tính năng chưa có.

## Điều kiện gọi là thành công
Người chơi giải một vấn đề bằng hơn một cách; NPC dùng thành quả đó; điều kiện về sau làm xuất hiện hệ quả; người chơi nhận ra nguyên nhân và có thể can thiệp. Lưu/tải giữ nguyên trạng thái. Trải nghiệm chạy được trên máy kiểm thử mà không cần server mô phỏng luôn bật.

**Nếu nhân quả và kiến thức chưa thuyết phục, chưa mở rộng bản đồ.** Độ rộng không thay thế được lõi gameplay.

<!-- PAGE: 29 -->
# 29 / Lộ trình theo cổng nghiệm thu
Không ấn định thời gian hoặc ngân sách khi chưa có đội ngũ và benchmark. Mỗi giai đoạn chỉ qua cổng khi có kết quả chơi và kiểm thử, không chỉ có danh sách tính năng đã lập trình.

| Cổng | Sản phẩm cần có | Điều kiện đi tiếp |
| --- | --- | --- |
| M0 · Sandbox nguyên lý | Góc nhìn thứ nhất, nhặt/đặt, vật liệu, lắp ghép và phép thử chức năng. | Một bài toán nhận nhiều cấu hình hợp lệ; có phản hồi thất bại rõ. |
| M1 · Một nhóm biết sống | Nhu cầu, việc làm, nguồn lực, đường đi và lưu/tải. | NPC không kẹt vô hạn; tài nguyên không nhân đôi; bản lưu khôi phục đúng. |
| M2 · Nhân quả có bằng chứng | Sự kiện, quan sát, ký ức, hệ quả trễ và công cụ truy vết. | Sửa điều kiện có thể ngăn hậu quả; tin tức không lan toàn tri. |
| M3 · Hai cộng đồng | Trao đổi, quyền dùng chung, dạy nghề và tình huống mở. | Người chơi tạo được câu chuyện khác nhau từ lựa chọn có lý do. |
| M4 · Lát cắt phát hành thử | Hướng dẫn, âm thanh, hình ảnh, hiệu năng, bảo toàn dữ liệu và triển khai web. | Qua bộ tiêu chí mục 30; có playtest thực tế. |
| M5 · Kiểm tra mở rộng | Hồ sơ thời kỳ thứ hai, trước hết là luật và danh mục khác. | Thay đổi cách chơi mà không viết lại hệ lõi hoặc phá save cũ. |

## Thứ tự phụ thuộc
Luật vật liệu và hành động có trước bản mẫu; bản mẫu có trước truyền dạy; nguồn lực và nhiệm vụ có trước kinh tế; sự kiện và tri thức NPC có trước lời đồn; snapshot có trước đồng bộ cloud; chơi đơn ổn định có trước lựa chọn kiến trúc multiplayer.

## Nhóm trách nhiệm tối thiểu
Chủ sản phẩm duyệt bản sắc và phạm vi; gameplay designer duyệt luật và cân bằng; kỹ sư mô phỏng chịu trách nhiệm trạng thái và NPC; kỹ sư client phụ trách render/input; nghệ sĩ kỹ thuật phụ trách bộ mô-đun; người viết nội dung phụ trách tình huống; QA kiểm tra nhân quả và save. Một người có thể giữ nhiều vai trò, nhưng không bỏ trách nhiệm nào.

## Backlog phải có đường kiểm chứng
Mỗi hạng mục có mã, hành vi người chơi, dữ liệu thay đổi, phụ thuộc, trường hợp thất bại và test. Không đưa vào ưu tiên cao chỉ vì gây ấn tượng trong video. Phân nhóm: bắt buộc để chứng minh lõi; cải thiện sau lõi; nội dung mở rộng; ngoài phạm vi.

<!-- PAGE: 30 -->
# 30 / Kiểm thử & thước đo chất lượng
## Kiểm thử chức năng và bất biến
| Mã | Ca kiểm thử bắt buộc | Điều kiện đạt |
| --- | --- | --- |
| T01 | Giải bài toán vận chuyển bằng ba phương án. | Công nhận mục tiêu theo kết quả, không theo tên công thức. |
| T02 | Sửa nguyên nhân trước khi hệ quả trễ tới hạn. | Hủy hoặc đổi hệ quả đúng trạng thái mới. |
| T03 | Một NPC không có nguồn biết sự kiện. | Không tự đổi niềm tin hoặc quy trách nhiệm. |
| T04 | Lưu/tải ở giữa giao dịch và công việc dở. | Không nhân đôi vật tư; quyền giữ chỗ được phục hồi hợp lệ. |
| T05 | Rời vùng rồi quay lại sau cập nhật tổng hợp. | Nguồn lực, người và kết quả khớp với sổ trạng thái. |
| T06 | Dạy một NPC, sau đó rời đi. | Họ tiếp tục làm khi đủ đầu vào và có nhu cầu. |
| T07 | Tạo chiến dịch mới bằng hồ sơ kiểm thử khác. | Không mang tài sản, kỹ năng nhân vật hoặc quan hệ sang. |
| T08 | Đóng tab, mất mạng, lỗi đồng bộ. | Có thông báo và bản phục hồi; không âm thầm mất dữ liệu. |

T07 dùng hồ sơ dữ liệu nội bộ, không yêu cầu phát hành thời kỳ thứ hai trong lát cắt.

## Bất biến nền
Tài nguyên không âm ngoài trạng thái được thiết kế rõ; vật tư không được tiêu hai lần; không có phần thưởng lặp cùng mã; công trình đã tháo không tiếp tục cấp chức năng; người chết không nhận việc mới; một tin đồn không biến thành quan sát trực tiếp; quyết định truy cập bản lưu luôn kiểm tra chủ sở hữu.

## Playtest định tính trước, chỉ số sau
Thử với người mới và người có kinh nghiệm, ghi lại cách họ hiểu vấn đề và chọn giải pháp. Mục tiêu ban đầu: ít nhất 8/10 người thực hiện được tương tác nền không cần người quan sát chỉ dẫn; ít nhất 7/10 giải thích được một hệ quả muộn; tìm thấy ít nhất ba lối giải thực sự được sử dụng qua các phiên.

Đây là ngưỡng quyết định nội bộ cho vòng nhỏ, không phải kết luận thống kê về thị trường. Nếu không đạt, tìm nguyên nhân ở tín hiệu, luật hoặc thao tác trước khi tăng hướng dẫn dài.

## Đo hiệu năng và chất lượng câu chuyện
Ghi p50/p95 frame time, thời gian mô phỏng, độ dài hàng đợi sự kiện, bộ nhớ, thời gian tải và độ lớn save. Ghi số quyết định có ý nghĩa, thời gian làm việc lặp và số lần người chơi không hiểu vì sao thất bại. Chỉ thu telemetry cần thiết, xin đồng ý phù hợp và không mặc định lưu nguyên văn hội thoại cá nhân.

<!-- PAGE: 31 -->
# 31 / Rủi ro & quyết định còn mở
| Rủi ro | Dấu hiệu sớm | Cách xử lý ưu tiên |
| --- | --- | --- |
| Tham vọng mô phỏng quá rộng | Mỗi tính năng cần viết ngoại lệ mới. | Giới hạn miền mô phỏng; chuẩn hóa thuộc tính và động từ. |
| Nhân quả khó hiểu | Người chơi coi hậu quả là ngẫu nhiên. | Thêm dấu vết, nguồn tin và khoảng can thiệp; sửa luật mơ hồ. |
| Quá nhiều việc lặp | Dành phần lớn thời gian bấm thu thập và ăn. | Giao việc, tự động hóa và giảm tần suất nhu cầu. |
| NPC toàn tri hoặc ngu ngơ | Biết ngay thủ phạm, hoặc kẹt việc không lý do. | Tách tri thức khỏi sự thật; phương án dự phòng và công cụ debug. |
| Game đẹp nhưng chậm | Mô phỏng hoặc draw call tăng theo toàn bản đồ. | Phân vùng, LOD mô phỏng và ngân sách từ đầu. |
| Tri thức trở thành “nhập lệnh thắng” | Mô tả bằng lời tự tạo công trình hoặc đồ. | Bắt mọi ý định qua hành động có kiểm tra và chi phí thật. |
| Bản lưu hỏng khi cập nhật | Seed cũ tạo địa hình mới dưới công trình. | Ghim phiên bản bộ sinh; migration; giữ bản dự phòng. |

## Các mặc định cần chủ dự án duyệt
Tên làm việc; mức độ hư cấu của xuyên không; diện mạo nhân vật; độ khắc nghiệt mặc định; máy mục tiêu; phạm vi chiến đấu; cơ chế hiện thân ở Trái Đất sơ khai; thời điểm mở multiplayer. Những mặc định trong tài liệu đủ để làm nguyên mẫu, chưa thay thế phê duyệt sản phẩm.

## Định hướng kinh doanh đề xuất, chưa có nghiên cứu thị trường
Ưu tiên giá trị chơi đơn và khả năng chơi không phụ thuộc AI trả phí. Có thể kiểm chứng mô hình mua quyền chơi hoặc mở rộng nội dung theo thời kỳ sau khi lõi có người dùng. Không bán tri thức, nguồn lực, quyền tránh hậu quả hoặc vật phẩm làm suy yếu nguyên tắc khởi đầu từ số không.

Không dự toán “game chỉ tốn một mức phí cloud cố định”. Chi phí phụ thuộc phân phối, đồng bộ, lưu trữ, backend và AI tùy chọn. Lập mô hình chi phí theo lượt chơi, dữ liệu và request sau khi đo nguyên mẫu; giá dịch vụ phải kiểm tra tại thời điểm mua.

## Cổng quyết định cuối cùng
Tiếp tục mở rộng khi người chơi tự tạo phương án, hiểu hệ quả và muốn thử lại một lựa chọn khác. Thu hẹp khi chiều rộng làm giảm tính nhất quán. Dừng thêm nội dung để sửa lõi nếu việc kể chuyện chỉ đến từ lời thoại chứ không xuất hiện trong trạng thái thế giới.

<!-- PAGE: appendix_a -->
# Phụ lục A / Nội dung khởi tạo
Các mã là ví dụ cấu trúc dữ liệu, không phải danh sách vật phẩm cuối. Giá trị thuộc tính cụ thể được cân bằng bằng playtest, không sao chép thẳng số liệu vật liệu thực.

## Sáu nhóm vật liệu
| Mã | Nhóm | Vai trò trong bản thử nghiệm |
| --- | --- | --- |
| MAT_WOOD | Gỗ thô | Bộ phận chịu lực giản lược, sàn và khung. |
| MAT_STONE | Đá | Nền, vật nặng và bộ phận phù hợp với công cụ hỗ trợ. |
| MAT_FIBER | Sợi | Liên kết mềm và vật liệu gia công. |
| MAT_CLAY | Đất dẻo | Vật chứa hoặc lớp phủ theo miền chức năng được hỗ trợ. |
| MAT_HIDE | Vật liệu mềm | Che phủ, mang chứa và nhu cầu đời sống. |
| MAT_BRANCH | Cành / vật liệu nhẹ | Mẫu thử, lớp che và kết cấu nhẹ. |

## Bộ phận và chức năng
Tám họ bộ phận: thanh, tấm, trụ, lớp che, mối nối mềm, điểm neo, lòng chứa và đoạn dẫn. Mỗi họ có giới hạn kích thước, kiểu gắn và thuật toán kiểm tra. Một vật thể có thể thuộc nhiều chức năng nếu thỏa điều kiện, nhưng không nhân đôi sản lượng hoặc sức chứa.

Sáu chức năng công trình: nơi trú, điểm lưu trữ, bàn thao tác, lối vận chuyển, điểm trung chuyển và điểm cấp nước. Công trình được tạo từ bộ phận; tên chức năng dùng giúp UI và AI hiểu cách sử dụng.

## Nhân vật chức năng trong roster 12 người
Người hiểu vật liệu; người vận chuyển; người chăm nguồn cung; người giữ kho; người có kỹ năng sửa; người đại diện trao đổi. Các vai trò có thể chồng lấn và được học lại, không gắn một NPC bất tử với từng chức năng.

Mỗi NPC có một nhu cầu hiện tại, hai quan hệ đáng kể, một cam kết hoặc ưu tiên và một thông tin địa phương. Không cần tiểu sử dài trước khi có hành vi thể hiện các đặc điểm ấy.

## Kiến thức và điều kiện thử nghiệm
K01: bố trí một lối vận chuyển hợp lệ. K02: thiết lập nơi lưu trữ có quyền truy cập và đường vận chuyển. K03: phân phối nguồn trong mạng cấp nước đơn giản. Mỗi miền có ít nhất hai biến thể vật liệu hoặc bố trí và một trường hợp thất bại giải thích được.

<!-- PAGE: appendix_b -->
# Phụ lục B / Thẻ tính năng & dữ liệu
## Mẫu thẻ giao cho đội phát triển
**Mã:** SYS_CAUSE_01. **Mục tiêu:** một hệ quả trễ được đánh giá lại theo trạng thái hiện tại. **Người dùng:** người chơi sửa nguyên nhân để tránh ảnh hưởng về sau. **Phụ thuộc:** đồng hồ mô phỏng, event log, kho trạng thái, snapshot.

**Luồng chính:** hành động hợp lệ cập nhật trạng thái; hệ đăng ký điều kiện cần kiểm tra; tới hạn đọc trạng thái mới; áp dụng tác động hợp lệ hoặc hủy; ghi kết quả và nguồn nguyên nhân; thông tin tới các tác nhân có khả năng nhận biết.

**Ngoại lệ:** đối tượng đã mất; điều kiện được sửa; luật đổi phiên bản; tác động đã áp dụng; người chơi tải lại; vùng chưa được render. Tất cả phải có hành vi xác định và test.

**Hoàn tất khi:** T02, T04 và T05 đạt; có ví dụ trong gameplay; có công cụ xem quan hệ nguyên nhân; không phụ thuộc vào việc camera đang nhìn đối tượng.

## Các bản ghi cốt lõi, dạng mô tả schema
| Bản ghi | Trường tối thiểu |
| --- | --- |
| WorldSnapshot | schemaVersion, generatorVersion, rulesVersion, seed, simulationTime, rngState, regions, entities, pendingEffects. |
| ActionRequest | actionId, actorId, verb, targets, parameters, expectedStateRevision. |
| WorldEvent | eventId, simTime, actorId, targets, regionId, eventType, stateDelta, causeIds, evidenceIds. |
| DeferredEffect | effectId, sourceEventIds, dueTime, targetIds, predicateId, outcomeRuleId, status. |
| Observation | observerId, eventId, sourceId, observedAt, channel, confidence. |
| Commitment | parties, objective, acceptanceRule, deadline, status, evidenceOfCompletion. |

Đây là schema logic, chưa là hợp đồng API đã triển khai. Mọi trường thời gian phải dùng cùng hệ quy chiếu; không trộn giờ máy người chơi với thời gian thế giới.

## Quy trình xử lý hành động
Kiểm tra danh tính và quyền → kiểm tra phiên bản trạng thái → kiểm tra điều kiện và nguồn lực → thực hiện cập nhật nguyên tử phù hợp → ghi event → thông báo các hệ phụ thuộc → xếp tác động trễ → đưa kết quả sang UI. Không ghi event “thành công” trước khi cập nhật trạng thái thất bại.

## Chuẩn một bộ luật nội dung
Có mã và phiên bản; miền áp dụng; đầu vào; điều kiện; thay đổi trạng thái; dấu hiệu quan sát; trường hợp không áp dụng; quy tắc chống lặp; dữ liệu ví dụ; test. Mọi ngoại lệ phải hiện rõ, không nằm trong hội thoại do AI tự sáng tác.

<!-- PAGE: sources -->
# Phụ lục C / Nguồn kiểm chứng
Kiểm tra ngày 02.12.2026. Nguồn dưới đây hỗ trợ các xác nhận công nghệ và ranh giới lịch sử; không xác nhận các cơ chế game đã tồn tại. Các luật, phạm vi, chỉ số và tình huống trong tài liệu là đề xuất thiết kế của dự án.

**[S01] Babylon.js · Engine Specifications.** Khả năng nền: scene graph, camera, mesh, animation, WebGL và WebGPU. Không hàm ý có sẵn hệ NPC hoặc nhân quả của dự án.
[Đọc tài liệu chính thức](https://www.babylonjs.com/specifications/)

**[S02] Cloudflare · Workers Static Assets.** Phục vụ và cache tài nguyên frontend cùng dự án Worker.
[Đọc tài liệu chính thức](https://developers.cloudflare.com/workers/static-assets/)

**[S03] Cloudflare · D1 Overview.** Cơ sở dữ liệu SQL serverless với ngữ nghĩa SQLite, truy cập từ Workers.
[Đọc tài liệu chính thức](https://developers.cloudflare.com/d1/)

**[S04] Cloudflare · R2 Overview.** Lưu trữ đối tượng cho dữ liệu phi cấu trúc; làm cơ sở đề xuất nơi lưu snapshot lớn.
[Đọc tài liệu chính thức](https://developers.cloudflare.com/r2/)

**[S05] Cloudflare · WebSockets và vòng đời Durable Objects.** Phối hợp kết nối và điều kiện hibernation; timer đang hoạt động là một trở ngại cho việc ngủ.
[WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) · [Vòng đời](https://developers.cloudflare.com/durable-objects/concepts/durable-object-lifecycle/)

**[S06] Babylon.js · Thin Instances.** Khả năng dựng nhiều đối tượng lặp và đánh đổi về culling, thay đổi instance.
[Đọc tài liệu chính thức](https://doc.babylonjs.com/features/featuresDeepDive/mesh/copies/thinInstances/)

**[S07] Cloudflare · Workers Limits.** Giới hạn tài nguyên cần kiểm tra khi chốt thiết kế backend và triển khai.
[Đọc tài liệu chính thức](https://developers.cloudflare.com/workers/platform/limits/)

**[S08] U.S. Geological Survey · Did people and dinosaurs live at the same time?** Ranh giới giữa lịch sử tự nhiên và tiền đề người sống trong kịch bản Jura.
[Đọc nguồn](https://pubs.usgs.gov/gip/dinosaurs/people.html)

**[S09] NASA Science · What was the Earth like right after it formed?** Điều kiện Trái Đất sơ khai không tương đương môi trường sinh tồn của người bình thường.
[Đọc nguồn](https://science.nasa.gov/astrobiology/learning-resources/alp/earth-right-after-it-formed/)

<!-- PAGE: glossary -->
# Phụ lục D / Thuật ngữ & bàn giao
| Thuật ngữ | Cách hiểu trong dự án |
| --- | --- |
| GDD | Tài liệu mô tả trải nghiệm, quy tắc, hệ thống và phạm vi game. |
| Procedural | Nội dung được tạo từ quy tắc và tham số, thường kết hợp mẫu do người làm. |
| Seed | Mã đầu vào bộ sinh; chỉ tái tạo đúng khi phiên bản và dữ liệu tương thích. |
| Emergent narrative | Câu chuyện xuất hiện từ tương tác hệ thống và lựa chọn, không phải mọi diễn biến đều viết sẵn. |
| Nhân quả | Quan hệ giữa hành động, thay đổi trạng thái và những hệ quả có điều kiện. |
| LOD mô phỏng | Giảm chi tiết tính toán ở xa nhưng giữ các đại lượng và kết quả cần thiết. |
| Snapshot / event log | Bản chụp trạng thái / nhật ký các thay đổi quan trọng. |
| Vertical slice | Một lát cắt nhỏ nhưng đủ chiều sâu để thể hiện trải nghiệm sản phẩm. |
| Authority | Thành phần có quyền quyết định trạng thái hợp lệ, không chỉ vẽ nó. |
| Acceptance test | Ca kiểm thử cụ thể xác định tính năng đã đáp ứng yêu cầu. |

## Checklist trước khi lập trình lát cắt
Chốt các mặc định ở mục 31; chọn miền chế tạo đầu tiên; thống nhất đơn vị và thời gian; tạo registry ID; viết T01–T05; dựng công cụ xem trạng thái; xác định máy benchmark; lập danh mục tài sản và nguồn; tạo schema snapshot từ đầu.

## Checklist trước khi cho người ngoài chơi
Không có đường mất bản lưu đã biết mà không cảnh báo; có hướng dẫn thao tác; có ít nhất ba phương án giải đã kiểm thử; có một hệ quả muộn và cách can thiệp; NPC không toàn tri; có thông báo phạm vi demo; không quảng bá hồ sơ thời kỳ chưa hoạt động; nội dung và tài sản có quyền sử dụng.

## Bước bàn giao thiết kế tiếp theo
Tách mục 28 thành backlog có mã; chuyển phụ lục B thành schema và test; làm M0 trước. Chưa lập lịch phát hành hoặc cam kết số người chơi đồng thời trước khi có prototype và đo tải.

> Đích đến không phải một thế giới biết mọi thứ. Đó là một thế giới giữ lời với những quy luật mà người chơi đã học được.

PHIÊN BẢN 0.1 · HẾT TÀI LIỆU
