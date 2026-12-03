# EONTRACE · Thung lũng Trắng
## Bản mẫu 0.1: sinh tồn góc nhìn thứ nhất trong băng tuyết

Một file HTML tự chứa. Đồ họa được tạo bằng JavaScript/WebGL 2; giao diện bằng HTML/CSS; âm thanh được tổng hợp bằng Web Audio. Không dùng ảnh, texture tải từ mạng, mô hình 3D tải ngoài, font ngoài, CDN hay thư viện bên thứ ba. Không cần tài khoản hoặc backend để chơi.

Đây là môi trường giả lập lấy cảm hứng từ kỷ băng hà, không phải tái dựng khoa học một địa điểm hoặc mốc thời gian cụ thể.

## Chơi ngay

Tải file `EONTRACE_Bang_Ha.html` được gửi riêng, hoặc mở `index.html` trong thư mục này bằng trình duyệt có WebGL 2. Bấm **BƯỚC VÀO THẾ GIỚI**. Không cần chạy build, npm hay máy chủ để sử dụng bản HTML.

Nên mở file đã tải bằng một trình duyệt đầy đủ. Khung xem trước tệp trong một ứng dụng có thể không cho chạy WebGL hoặc khóa chuột. Nếu không khóa được chuột, giữ nút chuột trái và kéo trên cảnh để nhìn quanh.

| Điều khiển | Tác dụng |
|---|---|
| W, A, S, D | Đi tới, sang trái, lùi, sang phải |
| Chuột | Nhìn quanh |
| Mũi tên lên/xuống | Đi tới/lùi |
| Mũi tên trái/phải | Quay góc nhìn |
| Shift | Chạy nhanh, tiêu hao thể lực |
| Space | Nhảy |
| E | Nhặt cành khô, nhóm lửa, thêm củi |
| Esc | Thả chuột và tạm dừng thế giới |
| M | Bật/tắt âm thanh |
| H | Ẩn/hiện phần lớn giao diện để ngắm cảnh |
| F | Yêu cầu toàn màn hình, nếu trình duyệt cho phép |

Màn hình cảm ứng có cần di chuyển bên trái, vuốt trên cảnh để nhìn, các nút nhảy, chạy, tương tác và tạm dừng. Nút CHẠY bật/tắt chạy nhanh. Phần cảm ứng đã được kiểm tra bằng mô phỏng trình duyệt, chưa được xác nhận trên tất cả điện thoại thực tế.

## Vòng chơi ngắn

Có cành khô ngay gần nơi bắt đầu. Đi lại gần, nhấn E để nhặt. Thu thập đủ 3 cành, trở về vòng đá ở khu trại và nhấn E để nhóm lửa. Đứng gần lửa để phục hồi độ ấm. Khi còn củi, E sẽ thêm nhiên liệu cho lửa.

Đi qua hồ băng để cảm nhận độ trượt. Quay lại nhìn những dấu chân để lại trên tuyết. Khám phá địa hình và khu rừng xung quanh trại.

## Những gì được mô phỏng

- Địa hình 3D có độ cao, rừng thông phủ tuyết, đá, núi xa, hồ băng và khu trú nhỏ.
- Di chuyển góc nhìn thứ nhất, quán tính, trọng lực, nhảy, va chạm với thân cây/đá/lều và giới hạn bản đồ.
- Độ trượt khác nhau giữa băng và tuyết. Không có vỡ băng hoặc bơi trong bản này.
- Dấu chân xuất hiện khi đi trên tuyết, lưu tối đa 180 dấu và mờ dần theo thời gian mô phỏng.
- 20 cành khô có ID cố định; cành đã nhặt biến mất và được ghi vào bản lưu.
- Nhóm lửa tiêu hao 3 cành. Mỗi cành tương ứng 75 giây nhiên liệu; có thể thêm củi khi lửa còn cháy.
- Độ ấm giảm khi ở ngoài trời, hồi lại gần lửa; thể lực giảm khi chạy/nhảy và hồi khi nghỉ/đi bộ.
- Tuyết rơi, bóng đổ, ánh lửa, khói, tàn lửa, tiếng gió và tiếng bước chân được tạo bằng code.
- Bản đồ có seed cố định. Vùng đi lại có bán kính khoảng 101 mét; núi xa chỉ là phông cảnh không thể tới.

Độ ấm là chỉ số gameplay, không phải mô hình nhiệt sinh lý. Bản này không có chết vì lạnh: độ ấm thấp sẽ làm đi chậm, nhưng được giữ ở mức tối thiểu để người chơi tiếp tục thử nghiệm. Chưa có đói, săn bắt, NPC, chế tạo tự do, xây nhà, AI xã hội hoặc hệ nhân quả đầy đủ.

## Lưu tiến trình và tạm dừng

Game cố lưu mỗi 6 giây thời gian mô phỏng, khi nhặt củi/nhóm lửa và khi tạm dừng. Dữ liệu gồm vị trí, hướng nhìn, chỉ số, củi, nhiên liệu lửa, cành đã nhặt và dấu chân gần đây.

Dữ liệu chỉ lưu bằng localStorage của trình duyệt; không được gửi lên mạng. Việc lưu có thể bị hạn chế khi mở file trực tiếp, dùng chế độ riêng tư hoặc khi trình duyệt chặn lưu trữ. Game vẫn hoạt động nếu việc lưu bị từ chối. Chuyển trình duyệt, đổi vị trí/tên file hoặc xóa dữ liệu trình duyệt có thể làm không còn truy cập được bản lưu cũ. Không có đồng bộ cloud.

Khi tạm dừng, đóng tab hoặc rời game, thế giới không tiếp tục chạy trong nền. Nút **Bắt đầu lại từ đầu** yêu cầu bấm lần thứ hai để xác nhận xóa bản lưu này.

## Mã nguồn

```text
eontrace/
  index.html          Bản chơi trực tiếp, tự chứa mọi thứ
  src/
    game.js           Mô phỏng, dựng hình, điều khiển và âm thanh
    style.css         Giao diện desktop/cảm ứng
    body.html         Cấu trúc giao diện
  build.py            Ghép nguồn thành index.html và public/index.html
  public/
    index.html        Bản sẵn để phục vụ như static asset
  wrangler.jsonc      Cấu hình Cloudflare tùy chọn
  TEST_REPORT.json    Kết quả và giới hạn kiểm thử
  README.md           Tài liệu này
```

Có thể sửa trực tiếp HTML để thử nhanh. Khi làm việc với các file nguồn tách riêng, chạy `python build.py` để ghép lại; script chỉ cần Python 3, không dùng thư viện bổ sung.

Đầu `src/game.js` có `CONFIG`: tốc độ đi/chạy, độ cao mắt, trọng lực, tốc độ mất độ ấm, nhiên liệu, số dấu chân. Phần địa hình dùng lưới cố định theo kích thước hiện tại; thay `worldHalf` hoặc `terrainStep` cần chỉnh đồng bộ các phép nội suy và tọa độ lưới, không chỉ đổi một hằng số.

Các khối chính trong `game.js`:

1. Toán học, lưới địa hình và tạo hình học.
2. Shader WebGL, bóng đổ, bầu trời và hạt.
3. Người chơi, bản lưu, nhiệt và lửa.
4. Âm thanh tổng hợp.
5. Điều khiển và giao diện.
6. Vòng mô phỏng và dựng hình.

Bản mẫu này dùng một bộ dựng WebGL tối giản viết riêng để giao một file ngoại tuyến. Nó không phải bộ khung Babylon.js hoàn chỉnh cho sản phẩm dài hạn. Địa hình chỉ gồm một vùng, va chạm là các vùng tròn theo phương ngang, dấu chân là lớp hình học trên bề mặt; không có vật lý vật thể tổng quát hoặc hệ thống streaming thế giới.

## Chất lượng và xử lý sự cố

Trong màn hình tạm dừng, nút **Đồ họa** đổi giữa Tự động, Cao và Nhẹ. Tự động chọn giới hạn độ phân giải theo loại màn hình; không phải hệ thống tự đo rồi cân bằng FPS liên tục. Mức Nhẹ giảm độ phân giải và tuyết, đồng thời tắt bóng đổ.

Nếu màn hình báo không khởi tạo được WebGL 2, kiểm tra tăng tốc đồ họa của trình duyệt/thiết bị. Nếu game chậm, chọn Nhẹ và giảm kích thước cửa sổ. Không có cam kết FPS cho thiết bị chưa được đo. Âm thanh chỉ bắt đầu sau thao tác người dùng.

Nếu bấm E chưa nhặt được cành, hãy tiến sát hơn và nhìn về phía cành. Cự ly tương tác khoảng 2,7 mét.

## Cloudflare tùy chọn

Chơi local không cần mục này. Gói có cấu hình một site tĩnh qua Workers Static Assets. Sau khi đã có Node.js/npm, quyền truy cập Cloudflare và Wrangler, chạy trong thư mục dự án:

```sh
npx wrangler deploy
```

Wrangler có thể yêu cầu đăng nhập; kết nối mạng chỉ cần khi cài công cụ/triển khai. Tài nguyên được phục vụ từ `public/`. File cấu hình này chưa được triển khai hoặc kiểm chứng trên tài khoản của bạn. Bản chơi đơn không cần Worker API, D1 hoặc Durable Objects.

Tài liệu tham khảo chính thức:

```text
https://developers.cloudflare.com/workers/static-assets/get-started/
https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API
```

## Kiểm thử và giới hạn xác minh

Đã chạy kiểm thử trên Chromium 144 với WebGL 2 qua bộ dựng phần mềm SwiftShader: khởi tạo, khóa chuột, di chuyển, chạy, nhảy/hạ đất, dấu chân, thu thập củi, nhóm lửa, phục hồi độ ấm, tiêu hao nhiên liệu, trượt trên băng, dừng trên tuyết, va chạm, ranh giới và giao diện cảm ứng.

Môi trường kiểm thử chặn điều hướng tới URL và file local, nên HTML được nạp trực tiếp vào một trang about:blank. Các kiểm thử logic dùng nhịp mô phỏng xác định; vòng dựng chạy thực cũng được kiểm tra riêng. Không có yêu cầu mạng phát sinh từ mã game. LocalStorage bị chặn trên about:blank: đường xử lý khi không lưu được đã được chạy; việc tuần tự hóa/phục hồi bản lưu được kiểm tra qua một bộ lưu trữ thử thay thế. Chưa xác minh việc lưu localStorage thật trên mọi trình duyệt khi mở file://.

Không diễn giải các kiểm thử này thành chứng nhận hiệu năng trên GPU/điện thoại thật hoặc hoàn thành hệ thống thiết kế game đầy đủ.
