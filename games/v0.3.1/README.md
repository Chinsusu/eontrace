# EONTRACE v0.3.1 · Rừng Tuyết

**Thế giới ghi nhớ. Kích thước có ý nghĩa.**  
Bản mẫu sinh tồn góc nhìn thứ nhất trong thung lũng băng tuyết. Ngày bàn giao: 04/12/2026.

## Chơi ngay

Mở `EONTRACE_v0.3.1.html` bằng trình duyệt có WebGL 2. File này đã gói mã và CSS, không tải thư viện, ảnh, font hoặc nội dung qua mạng. Bấm **BƯỚC VÀO THẾ GIỚI**. Đây là bản chơi đơn cục bộ, không cần tài khoản.

`index.html` ở gốc dự án là bản **phát triển dùng ES modules**, phải mở qua máy chủ cục bộ. Không nhầm với bản một file bên trên. `dist/index.html` là bản đóng gói để phát hành hoặc phục vụ như tài nguyên tĩnh.

## Đã thay đổi so với 0.3.0

- Rừng thông dựng lại toàn bộ: mỗi cây có hình thái cành riêng lấy hạt giống từ vị trí (không đụng RNG gameplay), thân nghiêng, rễ nổi, tán nhiều tầng có kim, nón và mũ tuyết; vài cây hero cao hơn một nửa.
- Chi tiết ba mức với quán tính ngưỡng, chunk 32 m ghép mesh cho cây xa, cache GPU 48 MB có trần upload và giải phóng không đá mesh đang vẽ. Bóng rừng lấy từ mesh xa cố định nên không giật khi đổi mức chi tiết.
- Shader vỏ gỗ chiếu theo pháp tuyến (thớ vỏ, đầu gãy) cho rừng trong 35 m.
- Luật sinh tồn, quota, recipe, điều khiển và save **giữ nguyên schema 4**; chỉ nhãn mở đầu đổi thành `03.1 / RỪNG TUYẾT`.

## Đã thay đổi so với v0.2.1

- 32 module JavaScript với import/export rõ ràng, hai file CSS, template HTML và bộ build không phụ thuộc gói ngoài.
- Ba loại gỗ có chiều dài, đường kính, tải mang và nhiên liệu riêng. Giao diện hiện kích thước từng món; hình 3D dùng cùng dữ liệu.
- Lều có ba công đoạn và kiểm tra cả loại lẫn kích thước gỗ. Thừa cành nhỏ không thay thế được cọc dài.
- Chọn loại gỗ thêm vào lửa bằng Q hoặc trong túi. Mặc định dùng cành nhỏ, không tự đốt gỗ dựng lều khi hết.
- Bẻ một thanh vừa thành hai cành nhỏ; không ghép ngược, không tăng nhiên liệu.
- Tuyết có vân, ánh lấp lánh tiết chế; bóng đổ mềm hơn; băng có vết rạn và phản xạ bầu trời xấp xỉ; cây có thêm tầng tán phủ tuyết. Tất cả dựng bằng code.
- Nhập bản lưu v0.2 và v0.2.1; giữ công trình, thời gian, các vật đã nhặt và lịch sinh thái.

## Điều khiển

| Phím | Hành động |
| --- | --- |
| WASD / chuột | Đi / nhìn; giữ chuột trái kéo khi khóa chuột không khả dụng. |
| Shift / Space | Chạy / nhảy. |
| E | Nhặt, thêm nhiên liệu, đặt bản thiết kế hoặc bổ sung vật liệu cho lều. |
| I hoặc Tab | Túi, công thức, danh sách gỗ, bẻ gỗ, chọn nhiên liệu, xuất/nhập bản lưu. |
| Q | Đổi loại củi dùng khi thêm vào lửa: cành nhỏ → thanh vừa → cọc dài. |
| 1 / 2 / T | Tay không / cầm đuốc / châm gần lửa hoặc dập đuốc. |
| B hoặc 3 / R | Đặt mái trú / xoay hướng. |
| 4 / G / J | Cọc đường / nghỉ dưới mái đủ điều kiện / nhật ký. |
| Esc / M / H | Tạm dừng / âm thanh / ẩn hiện HUD. |

Cảm ứng: cần di chuyển bên trái, vuốt nhìn bên phải và các nút thao tác. Đổi nhiên liệu, bẻ gỗ trong túi. Kiểm thử viewport cảm ứng không thay cho thử điện thoại thật.

## Tài nguyên và công thức

| Loại | Chiều dài | Đường kính | Ô mang | Vai trò |
| --- | --- | --- | --- | --- |
| Cành nhỏ | 0,35–0,85 m | 1,2–3,7 cm | 1 | Nhóm lửa, nhiên liệu. |
| Thanh vừa | 1,05–1,65 m | 3,5–5,5 cm | 2 | Mái, vách, đuốc, cọc đường; có thể bẻ. |
| Cọc dài | 2,50–3,20 m | 7,5–10,5 cm | 4 | Khung lều; chỉ đốt khi chủ động chọn. |

Túi có 28 ô tải; một sợi khô chiếm 1 ô. Đây là đơn vị gameplay, không phải kilôgam.

**Dựng lều:** khung = 4 cọc dài ≥ 2,5 m và đường kính ≥ 7,5 cm; mái = 3 thanh vừa + 1 sợi; vách = 2 thanh vừa + 2 sợi. Gỗ mái/vách phải ≥ 1,05 m và ≥ 3,5 cm. Tổng 4 cọc + 5 thanh + 3 sợi, cần nhiều chuyến nếu mang cả bộ một lúc. Đặt bản thiết kế không tiêu tài nguyên; E từng công đoạn mới sử dụng vật liệu.

**Lửa/đồ dùng:** nhóm lửa dùng 3 cành nhỏ. Đuốc dùng 1 thanh vừa + 1 sợi. Cọc đường dùng 1 thanh vừa. Lửa đang cháy tiêu đúng loại đang chọn, không tự thay bằng loại khác.

Một hướng thử: nhặt ba cành nhỏ để nhóm lửa, dành cọc dài cho khung, hoàn thiện mái bằng thanh vừa và sợi, rồi chuẩn bị nhiên liệu để ngủ. Túi I hiển thị thiếu gì cho từng công đoạn.

## Quy luật mùa đông được giữ nguyên

Ván mới có 26–34 món gỗ, 14–20 bụi sợi có thể hái. Ngày 2 trở đi, 06:00 bổ sung 4–9 món gỗ gần cây; trần 48 món trên đất và vị trí hợp lệ có thể giảm số thực xuất hiện. Gỗ đã nhặt biến mất, vật mới có mã mới. Cỏ đã hái để lại gốc và không mọc trong mùa đông. Tải bản lưu không quay lại kích thước hoặc lịch rơi đã xác định.

Trong 12 món gỗ gần điểm đầu của **ván mới**, game bảo đảm 3 cành nhỏ, 5 thanh vừa và 4 cọc dài. Đây là cân bằng mở đầu, không cộng thêm ngoài tổng 26–34. Những đợt sau không được bảo đảm đủ loại. Các con số là thiết kế gameplay, không phải số liệu sinh thái.

## Phát triển và build

Cần Node.js từ 18.17 theo `package.json`; Node chỉ dùng cho công cụ phát triển, không cần để chơi HTML. Dự án không có dependencies nên **không cần `npm install`** cho các lệnh sau:

```sh
npm run dev       # localhost:8080, bản module
npm run check     # cú pháp, liên kết, manifest và ranh giới domain
npm test          # 53 kiểm thử Node
npm run build     # tạo HTML một file và dist/index.html
npm run verify    # check + test + build
npm run preview   # localhost:8080, phục vụ dist đã build
```

Dừng server bằng Ctrl+C trước khi chạy server khác cùng cổng. Có thể đặt biến môi trường `PORT` để đổi cổng. Server chỉ nghe trên 127.0.0.1, không phải backend sản phẩm.

Sửa `src/`, không sửa file HTML đã build. Đọc `CODING_STANDARD.md`, `docs/ARCHITECTURE.md` và `docs/MAINTENANCE.md` trước khi thêm tính năng. Khi thêm file JavaScript, cập nhật `scripts/modules.json`.

## Chuyển bản lưu

Ở bản cũ: I → Xuất bản lưu. Trong v0.3: I → Nhập bản lưu. Mỗi củi chung cũ trở thành một thanh vừa, dài 1,25 m, đường kính 4,5 cm. Không phát thêm cọc dài; công trình đã xây giữ nguyên. Nếu đồ cũ vượt 28 ô mới, giữ toàn bộ và khóa nhặt thêm cho tới khi dùng bớt.

Vùng lưu mới: `eontrace.whitevalley.v030`. Không ghi đè vùng v0.2/v0.2.1. Việc tự nhận bản lưu cũ chỉ có thể xảy ra nếu trình duyệt cho phép cùng vùng lưu; xuất/nhập JSON là cách chủ động, không dựa vào hành vi `file://`. Đừng chỉ giữ tiến trình trong bộ nhớ trình duyệt.

**0.3.1 không đổi schema.** Vẫn dùng vùng `eontrace.whitevalley.v030` và schema 4, chỉ `appVersion` tăng; bản lưu 0.3.0 tiếp tục chạy trực tiếp trên 0.3.1 và ngược lại trong cùng origin. Rừng không có trường nào trong file lưu — nó dựng lại tất định từ seed thế giới.

## Nguồn của gói 0.3.1

0.3.1 được bàn giao chỉ dưới dạng HTML một file. Cây nguồn `src/` trong gói này do `tools/tai_thao_v031.py` (thư mục gốc repo) tái tạo từ HTML đó: tách theo dấu `// SOURCE:`, khôi phục import/export theo khuôn packer đã hiệu chuẩn trên 0.3.0. Bằng chứng tự kiểm: `npm run build` từ nguồn này trả đúng 246.338 byte, sha256 khớp từng byte với HTML bàn giao (`cd6712f3a2898ee03b3548d9992180d8cec16abe20545dfff3bfb5810e6b5ae6`).

## Tài liệu trong gói

- `CODING_STANDARD.md`: quy ước code, review, test, quản lý seed và bản lưu.
- `docs/ARCHITECTURE.md`: nhiệm vụ 36 module và quyền sở hữu trạng thái.
- `docs/MATERIAL_RULES.md`: kích thước, công thức, tài nguyên, nhiên liệu, giới hạn mô phỏng.
- `docs/SAVE_MIGRATION.md`: schema 4 và chuyển đổi bản lưu.
- `docs/MAINTENANCE.md`: các tình huống sửa/nâng cấp thường gặp.
- `docs/DEPLOYMENT.md`: phục vụ bản build và cấu hình Cloudflare mẫu.
- `qa/QA_REPORT.md`: kết quả và giới hạn kiểm thử; ảnh chụp thật trong `qa/`.
- `CHANGELOG.md`: thay đổi và phần chưa làm.

## Ranh giới hiện tại

Đây vẫn là bản mẫu low-poly, chưa phải mô phỏng vật lý xây dựng. Kiểm tra kích thước là quy tắc chế tạo, chưa tính uốn, tải trọng hay sập lều. Chưa có rìu, chặt cây, hạ cây, gỗ ướt, NPC, săn bắt, nhiều mùa hoặc thế giới mở nhiều vùng. Phản xạ băng là gần đúng theo bầu trời, không phản chiếu chính xác mọi vật thể. Không có cam kết FPS trên thiết bị thật. Chọn chất lượng thấp trong màn hình tạm dừng nếu máy yếu.
