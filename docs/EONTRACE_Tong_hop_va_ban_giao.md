# EONTRACE
## Thế giới ghi nhớ.

# Tổng hợp & bàn giao dự án
Bộ tài liệu ngày 03.12.2026 | Hai demo: v0.1 + v0.2

Tài liệu này nối tầm nhìn thiết kế với mã mẫu hiện có. Tên EONTRACE đã được chọn sau khi GDD gốc được viết dưới tên làm việc DẤU VẾT. Đây là lần đóng gói và tổng hợp, không phải bản nâng cấp gameplay mới.

Mở `../BAT_DAU.html` sau khi giải nén để chọn game và tài liệu.

# 01 / Bản sắc và quyết định sản phẩm

EONTRACE là game nhập vai sinh tồn góc nhìn thứ nhất, lấy xuyên không làm tiền đề. Người chơi mang hiểu biết của mình đến một thời đại khác, tìm cách sống, xây dựng quan hệ và có thể hình thành một cộng đồng. Câu định vị đã chọn: “Thế giới ghi nhớ.”

## Những yêu cầu đã thống nhất

| Trục thiết kế | Quyết định |
| --- | --- |
| Trải nghiệm | 3D trên web; góc nhìn thứ nhất; đồ họa chủ yếu dựng bằng code, ít ảnh. |
| Thế giới và câu chuyện | Thế giới mở, nhiều cách giải quyết; hành động có thay đổi trước mắt và hệ quả về sau. |
| Thời kỳ | Có thể chọn thời kỳ khi mở chiến dịch. Băng Hà là bối cảnh mẫu đầu tiên; các thời kỳ khác chưa có trong HTML. |
| Khởi đầu lại | Chiến dịch mới không kế thừa kho đồ, công trình hoặc quyền lực. Kiến thức của chính người chơi vẫn hữu ích. |
| Vai trò | Có thể sống độc lập, làm thợ, du hành, thương lượng hoặc xây bộ lạc. Không bắt buộc làm thủ lĩnh. |
| Kiến thức | Hiểu nguyên lý giúp tìm lời giải; không tự cấp vật liệu, kỹ năng thao tác hay năng lực sản xuất. |

## Định hướng, không phải chức năng đã hoàn thành

NPC có ký ức, hệ xã hội, nhân quả dài hạn, phát minh theo thuộc tính vật liệu và nhiều thời kỳ thuộc thiết kế dài hạn. Hai bản HTML chỉ là bản mẫu nhỏ để thử di chuyển, môi trường và một phần sinh tồn.

## Tên gọi và quyền ưu tiên

EONTRACE thay thế tên làm việc DẤU VẾT. GDD v0.1 trong gói được giữ nguyên để bảo toàn lịch sử thiết kế, không sửa âm thầm. Khi đọc GDD, dùng tên EONTRACE và trạng thái triển khai trong tài liệu tổng hợp này. Babylon.js + TypeScript vẫn là phương án kiến trúc dài hạn đã đề xuất; mã mẫu hiện tại dùng JavaScript/WebGL 2 viết riêng.

> Gói bàn giao này tổng hợp nội dung đã trao đổi, không bổ sung một lần nâng cấp gameplay mới. Hai HTML chơi ngay giữ nguyên byte của các bản đã gửi.

# 02 / Cách game tạo chiều sâu

## Vòng chơi cốt lõi

Quan sát → chọn vấn đề → tìm vật liệu → thử phương án → nhận kết quả → thích nghi hoặc truyền dạy. Sự tiến bộ được đo bằng những việc người chơi và cộng đồng làm được, không chỉ bằng cấp độ hay số vật phẩm.

## Kiến thức phải đi qua điều kiện thực tế

Thiết kế dài hạn phân biệt biết nguyên lý, làm được một mẫu và tổ chức sản xuất lặp lại. Công thức là bản ghi của phương án đã biết, không phải giấy phép để được sáng tạo. Một phát minh chỉ được công nhận khi thỏa các quy tắc mô phỏng tương ứng. AI hội thoại, nếu có sau này, không được tự tuyên bố kết quả vật lý.

## Nhân quả không phải thanh thưởng phạt

| Lớp tác động | Cách vận hành mong muốn |
| --- | --- |
| Vật chất | Hành động thay đổi tài nguyên, địa hình, công trình, nguồn cung hoặc đường đi. |
| Xã hội | Người bị ảnh hưởng thay đổi lợi ích, quan hệ, niềm tin và quyết định. |
| Thông tin | NPC biết qua quan sát, người khác kể hoặc dấu vết. Không tự biết thủ phạm khi không có bằng chứng. |

Một hậu quả muộn phải có điều kiện kích hoạt, dấu hiệu có thể đọc hiểu và cơ hội can thiệp. Không bắt mọi hành động nhỏ gây biến cố lớn; không mặc định một việc tốt luôn phải bị trả giá.

## Ví dụ đã có trong bản v0.2

Dùng gỗ cho lửa có thể khiến người chơi thiếu vật liệu hoàn thiện mái trú. Khi ngủ, lửa vẫn hao nhiên liệu, thời tiết thay đổi và độ ấm được tính tiếp; quá lạnh làm thức dậy sớm. Đây là liên kết nguồn lực và sinh tồn, chưa phải hệ nhân quả xã hội đầy đủ.

## Ví dụ thuộc thiết kế tương lai

Một tuyến dẫn nước giúp khu định cư phát triển nhưng có thể thay đổi nguồn cung ở nơi khác. Tranh chấp chỉ phát sinh nếu điều kiện thật sự tạo ra thiếu hụt và người liên quan nhận biết vấn đề. Người chơi có thể thương lượng, sửa công trình hoặc điều chỉnh phân phối thay vì nhận một kết cục định sẵn.

> GDD gốc mô tả chi tiết kiến thức và phát minh ở mục 09–10, NPC ở mục 13–14, nhân quả và câu chuyện mở ở mục 15–18. Các mục ấy là đặc tả thiết kế, không phải danh sách tính năng đã có trong demo.

# 03 / Hai bản HTML có gì?

Thư mục 02_HTML_choi_ngay chứa đúng hai bản phát hành độc lập. Mỗi file đã gói HTML, CSS và JavaScript; không cần tải ảnh, thư viện hoặc CDN để chơi.

| Nội dung | v0.1 · Thung lũng Trắng | v0.2 · Đêm đầu tiên |
| --- | --- | --- |
| Góc nhìn và di chuyển | Góc nhìn thứ nhất; đi, chạy, nhảy, va chạm. | Giữ nền di chuyển và địa hình của v0.1. |
| Băng và tuyết | Trượt trên băng, dấu chân trên tuyết. | Giữ tính năng; bão làm mờ dấu chân nhanh hơn. |
| Tài nguyên | Cành khô; nhặt xong biến mất. | Cành và sợi khô; túi tối đa 28 đơn vị. |
| Lửa trại | Nhóm lửa, thêm củi, hồi độ ấm. | Thời tiết tác động thêm đến tiêu hao và nhiệt. |
| Ngày đêm / thời tiết | Khung cảnh tuyết, ánh sáng nền. | Bắt đầu 15:30; chiều, đêm, bình minh; chu kỳ gió và bão. |
| Đuốc cầm tay | Chưa có. | Chế tạo, châm gần lửa, dập; nhiên liệu riêng. |
| Mái trú | Lều / cảnh trại dựng sẵn. | Đặt, xoay và xây ba giai đoạn; hướng ảnh hưởng che gió. |
| Cọc / nhật ký | Chưa có. | Cọc đánh dấu; nhật ký sự kiện. |
| Nghỉ qua đêm | Chưa có. | Nghỉ 2 giờ, 4 giờ hoặc tới 06:00; dự tính và báo cáo. |
| Bản lưu | Lưu cục bộ v1 khi trình duyệt cho phép. | Lưu v2 riêng; xuất / nhập JSON. |
| Điều khiển cảm ứng | Có. | Có, bổ sung thanh công cụ và nút theo ngữ cảnh. |

## Giới hạn hiện tại

Cả hai chưa có NPC, động vật, đói/khát, săn bắt, chặt cây, chế tạo tự do, vật lý kết cấu, kinh tế, multiplayer hay chọn thời kỳ. Bản đồ là một vùng hữu hạn, không phải thế giới streaming. Lửa trại đặt sẵn; v0.2 tối đa 6 mái trú và 16 cọc. Rét gây bất lợi, chưa có chết vĩnh viễn.

> Thời tiết, nhiệt, tỷ lệ thời gian và công thức là luật gameplay cách điệu. Demo không phải hướng dẫn sinh tồn ngoài đời và không tự nhận tái dựng chính xác một mốc địa chất.

# 04 / Mở và điều khiển game

Giải nén toàn bộ ZIP trước, rồi mở BAT_DAU.html để chọn phiên bản. Cũng có thể mở trực tiếp một file trong 02_HTML_choi_ngay. Bấm “BƯỚC VÀO THẾ GIỚI” trong game. Không cần build hoặc cài npm để chơi.

| Phím / thao tác | Tác dụng |
| --- | --- |
| W A S D / Chuột | Di chuyển / nhìn quanh. Nếu khóa chuột không được, giữ chuột trái và kéo. |
| Shift / Space | Chạy / nhảy. |
| E | Nhặt tài nguyên, nhóm lửa hoặc thêm củi; v0.2 còn đặt và xây công trình. |
| Esc / M / H / F | Tạm dừng / âm thanh / giao diện / yêu cầu toàn màn hình. |
| I hoặc Tab · v0.2 | Mở túi và chế tạo; thế giới tạm dừng khi mở túi. |
| 1 / 2 / T · v0.2 | Tay không / cầm đuốc / châm gần lửa hoặc dập đuốc. |
| 3 hoặc B / R · v0.2 | Bản thiết kế mái trú / xoay hướng. Dùng E để đặt và bổ sung vật liệu. |
| 4 / G / J · v0.2 | Cọc đường / nghỉ dưới mái đã lợp / nhật ký. |

## Công thức trong v0.2

| Hạng mục | Chi phí |
| --- | --- |
| Nhóm lửa / thêm nhiên liệu | 3 cành / 1 cành mỗi lần thêm. |
| Đuốc | 2 cành + 1 sợi. |
| Mái trú: khung → mái → vách | 3 cành → 2 cành + 1 sợi → 1 cành + 2 sợi. |
| Mái trú hoàn chỉnh / cọc đường | 6 cành + 3 sợi / 1 cành. |

## Một lượt chơi gợi ý

Gom cành và sợi, nhóm lửa, hoàn thiện khung trú gần trại. Làm đuốc nếu cần đi xa. Đứng dưới mái và nhấn G để xem các phương án ngủ; so sánh dự tính với báo cáo khi thức dậy. Đây là hướng thử, không phải nhiệm vụ bắt buộc.

> Dùng trình duyệt đầy đủ có WebGL 2, không dùng khung xem trước tệp. Nếu chậm, thử mức đồ họa Nhẹ. Điều khiển cảm ứng có trong hai bản; kết quả trên điện thoại thật vẫn cần kiểm tra.

# 05 / Bản lưu và bàn giao mã nguồn

## Giữ tiến trình

v0.1 và v0.2 dùng khóa lưu riêng; v0.2 không tự chuyển tiến trình v0.1. Lưu cục bộ có thể bị chặn hoặc thay đổi khi đổi trình duyệt, đổi đường dẫn file, dùng chế độ riêng tư hay xóa dữ liệu. Trước khi chuyển vị trí hoặc đổi file v0.2, mở túi I và xuất bản lưu JSON. Chọn nhập JSON sẽ thay tiến trình hiện tại sau xác nhận.

Khi đóng hoặc tạm dừng game, thế giới không tự chạy ngoài phiên chơi. Chưa có tài khoản, đồng bộ cloud hoặc máy chủ giữ trạng thái. ZIP không kèm tiến trình cá nhân đang nằm trong trình duyệt của người chơi.

## Cấu trúc nguồn v0.1

03_Ma_nguon/v0.1 giữ bộ nguồn nguyên gốc: src/game.js, src/style.css, src/body.html, build.py, index.html, public/index.html, wrangler.jsonc, README.md và TEST_REPORT.json.

```sh
cd 03_Ma_nguon/v0.1
python build.py
```

Lệnh tạo lại index.html và public/index.html. Cấu hình Cloudflare đi kèm là mẫu của v0.1, chưa xác nhận triển khai trên tài khoản của bạn.

## Cấu trúc nguồn v0.2

03_Ma_nguon/v0.2 giữ src/base_v01.html cùng core.js, controls.js, render.js, ui.css, ui.html và src/build.py. Các ghi chú phát hành và báo cáo QA gốc được giữ kèm theo.

```sh
cd 03_Ma_nguon/v0.2
python src/build.py
```

Lệnh tạo index.html và qa/game.js để kiểm tra cú pháp. Bộ nguồn v0.2 gốc không có public/ hoặc wrangler.jsonc riêng; không coi nó là bộ triển khai Cloudflare đã sẵn sàng.

## Quy tắc chỉnh sửa

Chỉnh nguồn của đúng phiên bản rồi build lại. Build không tự cập nhật bản sao trong 02_HTML_choi_ngay; cần sao chép index.html mới sang vị trí phát hành sau khi kiểm tra. Không sửa v0.1 khi đang phát triển v0.2 và không đánh đồng số phiên bản GDD với phiên bản demo.

> Hai bộ nguồn đã được build lại trong thư mục kiểm tra riêng. Kết quả trùng từng byte với các HTML phát hành. Các bản nguồn được đưa vào ZIP vẫn giữ nguyên nội dung gốc.

# 06 / Kiến trúc, Cloudflare và hướng phát triển

## Hiện trạng khác với kiến trúc đích

Bản mẫu hiện tại dùng JavaScript, WebGL 2 và Web Audio viết trực tiếp trong một file HTML tự chứa. Đây không phải dự án Babylon.js hoặc TypeScript. Đề xuất Babylon.js + TypeScript trong GDD dành cho giai đoạn phát triển dài hạn, chưa phải quyết định chuyển đổi đã thực thi.

## Phân tách nên giữ khi mở rộng

Tách dựng hình, mô phỏng, tương tác và lưu trữ; dùng ID ổn định cho vật thể; kiểm tra phiên bản và tính hợp lệ khi nạp bản lưu. Thêm một hệ thống cần kèm ảnh hưởng tới nguồn lực, tín hiệu cho người chơi và phép kiểm thử, không chỉ thêm hình ảnh hoặc một thanh chỉ số.

## Trạng thái Cloudflare

Đã thảo luận hướng GitHub → Cloudflare để triển khai sau khi mã được cập nhật. Gói này không chứa repository liên kết, tên miền, tài khoản hay API token; chưa có bằng chứng game đã được deploy lên Cloudflare. Cấu hình và hướng dẫn mẫu của v0.1 được lưu nguyên trong thư mục nguồn.

Khi triển khai thật, cần chuẩn bị đúng đầu ra v0.2, xác nhận quyền repository / tài khoản và thử URL sau triển khai. Không đưa mật khẩu hoặc token vào HTML, ZIP hay mã nguồn công khai. Việc tải gói này không tự cấp quyền triển khai.

## Backlog sau v0.2: đề xuất, chưa phải cam kết phát hành

| Hướng | Giá trị và điều kiện trước khi làm |
| --- | --- |
| Tài nguyên có trạng thái | Thả đồ, kho tạm, tháo dỡ hoặc chặt cây; bảo đảm không mất/nhân đôi vật liệu và lưu đúng ID. |
| Một loài động vật | Đi tìm ăn, cảnh giác, tránh vật cản; cần hành vi đáng quan sát trước khi thêm săn bắt. |
| Một NPC sống sót | Nhu cầu, đi theo, hỗ trợ đơn giản và ký ức; không tự biết các hành động chưa chứng kiến. |
| Công cụ và phát minh | Bổ sung thuộc tính vật liệu và thử nghiệm hữu hạn; không tuyên bố đã mô phỏng mọi kiến thức. |
| Băng yếu / ướt | Chỉ làm khi có dấu hiệu cảnh báo, cách thoát và hậu quả có thể khắc phục. |

> “Thung lũng Hai Bờ” trong GDD là lát cắt mục tiêu về xã hội và nhân quả. “Thung lũng Trắng” và “Đêm đầu tiên” là hai demo hiện có. Không gọi chúng là cùng một phạm vi đã hoàn thành.

# 07 / Kiểm chứng và chỉ dẫn tài liệu

## Kiểm tra mới trong lần đóng gói

Đã đối chiếu hai HTML chơi ngay với file đã gửi, kiểm tra cú pháp JavaScript nhúng và build lại từ hai bộ nguồn. Kết quả build trùng nội dung gốc. Các bản GDD PDF, Word và Markdown được sao chép nguyên vẹn. Báo cáo đóng gói, danh mục file và SHA-256 nằm trong gói để kiểm tra toàn vẹn.

## Báo cáo cũ được lưu, không tính là lần chạy mới

Nguồn v0.1 kèm 23 phép kiểm tra đạt; nguồn v0.2 kèm 37 phép kiểm tra đạt. Đó là kết quả lịch sử của các lần tạo demo, chạy trong Chromium với WebGL phần mềm và một số bộ thay thế lưu trữ. Chúng không chứng nhận FPS, Safari, Firefox hoặc mọi thiết bị di động.

Lần đóng gói này không tuyên bố đã chạy lại toàn bộ kịch bản gameplay. Kiểm tra file, build và cú pháp không thay cho kiểm thử chơi thực tế. Trước phát hành công khai vẫn cần kiểm tra lưu/tải, tương tác, WebGL và cảm ứng trên thiết bị mục tiêu.

## Đọc theo nhu cầu

| Bạn muốn | Mở |
| --- | --- |
| Chơi ngay | BAT_DAU.html → chọn v0.1 hoặc v0.2. |
| Hiểu dự án nhanh | Tài liệu tổng hợp này (PDF, Word hoặc Markdown). |
| Xem thiết kế sâu | 01_Tai_lieu/GDD_goc_v0.1: 31 mục và 4 phụ lục. |
| Xem điều khiển / giới hạn chi tiết | README.md trong thư mục nguồn của từng phiên bản. |
| Sửa và build | 03_Ma_nguon/v0.1 hoặc 03_Ma_nguon/v0.2. |
| Kiểm tra dữ liệu bàn giao | 05_Kiem_tra, MANIFEST.json và SHA256SUMS.txt. |

## Nguồn nội bộ dùng để tổng hợp

[D1] GDD gốc v0.1, ngày 02.12.2026, giữ nguyên trong 01_Tai_lieu/GDD_goc_v0.1. [D2] README và mã nguồn v0.1. [D3] README, CHANGELOG, QA_REPORT và mã nguồn v0.2. [D4] Các quyết định của chủ dự án trong cuộc trao đổi: tên EONTRACE, game góc nhìn thứ nhất và lựa chọn bối cảnh Băng Hà cho demo.

> Tên thương hiệu được chủ dự án lựa chọn trong cuộc trao đổi; gói này không xác nhận nhãn hiệu hay tên miền. Gói tổng hợp không phải bản sao nguyên văn toàn bộ cuộc hội thoại. Tài liệu gốc và giới hạn kiểm chứng được giữ để người tiếp nhận không nhầm tầm nhìn với sản phẩm đã có.
