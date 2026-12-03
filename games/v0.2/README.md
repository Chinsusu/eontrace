# EONTRACE · Đêm đầu tiên · v0.2

Bản mẫu webgame 3D góc nhìn thứ nhất, phát triển tiếp từ Thung lũng Trắng v0.1.
Một file HTML, không ảnh, không thư viện, không máy chủ, không yêu cầu kết nối mạng.
Toàn bộ hình học, vật liệu, tuyết, ánh sáng và âm thanh được tạo bằng code.

## Mở game

Mở `index.html` bằng trình duyệt có WebGL 2 và bấm **BƯỚC VÀO THẾ GIỚI**.
Bản phát hành một file được đặt tên `EONTRACE_Dem_Dau_Tien_v0.2.html`.
Nên tải về và mở trong trình duyệt đầy đủ, không phải khung xem trước tệp trong ứng dụng.
Nếu khóa chuột bị chặn, giữ chuột trái và kéo để nhìn quanh. Phím mũi tên trái/phải cũng xoay góc nhìn.
Điện thoại có cần di chuyển, thao tác vuốt và các nút cảm ứng; nên thử xoay ngang.

## Nội dung mới

- Thời gian bắt đầu lúc **15:30**, có chiều, đêm, bình minh; một ngày game tương ứng khoảng 30 phút thật khi không nghỉ.
- Gió và bão tuyết thay đổi theo chu kỳ thiết kế sẵn. Bão làm giảm tầm nhìn, tăng mất nhiệt, tăng tốc tiêu hao củi và che phủ dấu chân nhanh hơn.
- Hai vật liệu hữu dụng: **cành khô** và **sợi khô** từ bụi cỏ vàng. Túi mang tối đa 28 đơn vị vật liệu; vật liệu đã gom không tự xuất hiện lại.
- Đuốc cầm tay có nguồn sáng thật trong shader, nhiên liệu riêng, châm từ lửa trại và dập để giữ phần còn lại.
- Mái trú đặt tự do trên đất phù hợp, xoay hướng cửa, dựng theo ba bước. Khung cũ gần trại cũng có thể hoàn thiện.
- Hướng cửa ảnh hưởng mức che gió. Chỉ đứng bên trong mái đã lợp mới nhận bảo vệ và được ngủ.
- Nghỉ 2 giờ, 4 giờ hoặc tới 06:00. Màn hình chuẩn bị ước tính độ ấm bằng cùng luật mô phỏng. Trong khi ngủ, nhiên liệu, thời tiết và thời gian vẫn tiến triển.
- Quá lạnh sẽ tự thức dậy sớm. Sau khi nghỉ có báo cáo thay đổi, không chỉ đổi màu bầu trời.
- Cọc đánh dấu đường tồn tại sau bão, khác với dấu chân mờ dần.
- Nhật ký ghi các sự kiện đã xảy ra. Mái trú, cọc, tài nguyên, trạng thái đuốc và thời gian được lưu.
- Xuất/nhập bản lưu JSON để chuyển tiến trình hoặc giữ bản dự phòng.

## Điều khiển

| Phím | Tác dụng |
|---|---|
| WASD | Đi lại |
| Chuột, hoặc giữ chuột trái rồi kéo | Nhìn quanh |
| Shift | Chạy, tiêu hao thể lực |
| Space | Nhảy khi không đặt công trình |
| E | Nhặt, nhóm lửa, thêm củi, đặt bản thiết kế, bổ sung vật liệu |
| I / Tab | Mở hành trang; thời gian tạm dừng |
| 1 | Tay không / cất công cụ |
| 2 | Cầm đuốc đã chế tạo |
| T | Châm đuốc gần lửa đang cháy / dập đuốc |
| 3 / B | Bản thiết kế mái trú |
| R | Xoay bản thiết kế 22,5 độ |
| 4 | Đặt cọc đánh dấu đường |
| G | Chọn thời gian nghỉ khi đứng dưới mái trú |
| J | Nhật ký |
| Esc | Đóng bảng / cất bản thiết kế / tạm dừng |
| M / H / F | Âm thanh / ẩn hiện HUD / toàn màn hình |

Trên cảm ứng, thanh công cụ có các nút tương ứng. Nút **XOAY** xuất hiện khi đặt công trình, nút **CHÂM / T** khi cầm đuốc.

## Công thức

| Mục tiêu | Vật liệu |
|---|---|
| Nhóm lửa trại đã tắt | 3 cành |
| Thêm củi khi lửa đang cháy | 1 cành |
| Đuốc | 2 cành + 1 sợi |
| Mái trú, bước 1: khung | 3 cành |
| Mái trú, bước 2: lợp | 2 cành + 1 sợi |
| Mái trú, bước 3: vách | 1 cành + 2 sợi |
| Cọc đường | 1 cành |

Mái trú hoàn chỉnh tốn tổng **6 cành + 3 sợi**. Đặt bản thiết kế chưa tiêu vật liệu.
Đuốc là một công cụ mang riêng, không chiếm đơn vị vật liệu trong túi. Bản mẫu chỉ mang một đuốc; khi cháy hết có thể chế tạo lại.
Tắt đuốc trước khi cất hoặc ngủ được thực hiện tự động. Muốn châm lại, quay về lửa trại.

## Một cách thử vòng chơi mới

Gom khoảng 15 cành và 4 sợi quanh trại. Nhóm lửa bằng 3 cành. Hoàn thiện mái trú cũ bằng 6 cành và 3 sợi. Dùng 2 cành và 1 sợi làm đuốc; châm đuốc ở trại. Số củi còn lại có thể thêm vào lửa hoặc dùng làm cọc. Đi vào dưới mái và nhấn G để xem các lựa chọn ngủ, rồi so sánh ước tính với báo cáo sau khi thức dậy.

Đây chỉ là hướng thử, không phải chuỗi nhiệm vụ bắt buộc. Có thể đặt mái ở nơi khác, không làm đuốc hoặc chủ động thức qua đêm. Mục tiêu "đi qua đêm đầu tiên" được ghi nhận khi đồng hồ chạm 06:00 ngày 2, nhưng game không kết thúc tại đó.

## Lưu game

Bản v0.2 dùng khóa `eontrace.whitevalley.v2`, không ghi đè hay tự chuyển bản lưu v0.1.
Game tự lưu sau hành động quan trọng, khoảng mỗi 6 giây chơi và khi tạm dừng. Không mô phỏng thế giới trong lúc đóng file hoặc đóng trình duyệt.

Lưu cục bộ phụ thuộc trình duyệt, quyền riêng tư và cách mở file. Khung xem trước và một số môi trường `file://` có thể chặn hoặc tách vùng lưu theo đường dẫn. **Dùng nút Xuất bản lưu trong túi I trước khi đổi máy, đổi tên file hoặc xóa dữ liệu trình duyệt.** Nhập JSON cần xác nhận thay thế tiến trình hiện tại; phiên bản và dữ liệu được kiểm tra trước khi nạp.

## Phạm vi bản mẫu

Đây là mô phỏng vui chơi, không phải hướng dẫn sống sót trong thời tiết thật. Nhiệt độ, tốc độ đốt, tỷ lệ thời gian, che gió và hao thể lực là thông số gameplay.

Chưa có NPC, thú, đói/khát, săn bắt, vật lý kết cấu, chặt cây, chế tạo tự do hoặc multiplayer. Chưa có chết vĩnh viễn: rất lạnh làm chậm di chuyển và đánh thức khi ngủ. Có tối đa 6 mái trú và 16 cọc. Lửa trại vẫn ở vị trí định sẵn. Thời tiết là chu kỳ có luật, không phải dự báo thời tiết thực. Mặt trời và bóng định hướng được cách điệu, không mô phỏng thiên văn.

## Sửa mã nguồn

`index.html` là bản độc lập hoàn chỉnh, có thể sửa trực tiếp bằng trình soạn thảo.
Các phần nâng cấp được tách trong `src/` để dễ phát triển:

- `core.js`: trạng thái, vật liệu, công trình, nhiệt, thời tiết, giấc ngủ, lưu game.
- `controls.js`: giao diện, bàn phím, cảm ứng, xuất/nhập JSON.
- `render.js`: vòng render, đuốc, hạt tuyết, hiển thị ngày đêm.
- `ui.css` và `ui.html`: bố cục mới.
- `base_v01.html`: nền render và địa hình từ bản trước.
- `build.py`: ghép lại thành một file `index.html`, chỉ dùng Python chuẩn.

Chạy từ bất kỳ thư mục nào: `python đường/dẫn/src/build.py`.
Builder ghi `index.html` ở gốc gói, và `qa/game.js` để có thể kiểm tra cú pháp bằng `node --check qa/game.js`.

Để thử qua HTTP cục bộ, chạy `python -m http.server 8000` trong thư mục chứa `index.html`, rồi mở localhost cổng 8000. Việc chơi không bắt buộc phải có máy chủ này.

`window.EONTRACE.snapshot()` cung cấp trạng thái chỉ đọc qua bản sao. Các hàm đột biến dành cho QA chỉ được tạo khi URL có `?test=1`.
