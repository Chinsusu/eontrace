# Changelog

## 0.3.1 · 04/12/2026 · Rừng Tuyết

### Render

Rừng thông dựng lại từ đầu trong bốn module mới (`world/forest.js`, `world/tree-species.js`, `render/tree-geometry.js`, `render/tree-shapes.js` — tổng 36 module). Mỗi cây có hình thái cành riêng theo hạt giống suy từ vị trí, thân nghiêng nhẹ, rễ nổi sát đất, tán nhiều tầng với kim, nón và mũ tuyết; cây hero cao gấp 1,48 lần và nhiều tầng tán hơn. Hình thái không đọc RNG gameplay: `pineTree` vẫn tiêu thụ đúng 13 giá trị RNG cũ cho mỗi cây, thế giới sinh theo seed và bản lưu không đổi.

Chi tiết ba mức (xa/trung/gần) kèm quán tính ngưỡng để chống lật mức khi đi ngang ngưỡng, ngân sách theo cài đặt chất lượng (low/auto/high/mobile), chunk 32 m ghép mức xa thành mesh lặp, cache GPU chi tiết chặn 48 MB, tối đa một lượt upload geometry mỗi frame, giải phóng theo thời điểm dùng cuối và không đá entry đang vẽ trong frame. Bóng cây lấy từ mesh mức xa cố định nên đi xuyên ngưỡng LOD không làm giật bóng. Shader gỗ chiếu ba trục (thớ vỏ, đầu gãy, mask theo pháp tuyến) áp cho rừng trong 35 m; băng, tuyết, bầu trời và UI giữ nguyên. Rễ và tán không va chạm: collider thân giữ đúng công thức cũ.

### Gameplay

Không đổi luật. Trees là cảnh quan: không củi mới, không quota mới, không respawn. HUD chỉ đổi nhãn mở đầu (`03.1 / RỪNG TUYẾT`, "Dưới tán rừng."). Tên file xuất JSON thành `EONTRACE_v031_ngayN.json`.

### Chẩn đoán

`window.EONTRACE.version` là `0.3.1`; `snapshot().forest` báo cáo cây/chunk/cache/byte/upload/eviction và tam giác mỗi frame; hook kiểm thử mới `test.forestTrees()` và `test.warmForest(frames)` làm nóng LOD trước khi đo.

### Tương thích

Save schema vẫn 4, cùng vùng lưu `eontrace.whitevalley.v030`; chỉ `appVersion` đổi sang `0.3.1`. Nhận bản lưu 0.3.0 trực tiếp. Rừng dựng lại tất định từ seed + chiều cao + collider cũ, không có trường rừng nào trong save.

### Nguồn và tự kiểm

0.3.1 chỉ bàn giao dưới dạng HTML một file. Mã nguồn 36 module tái tạo bằng `tools/tai_thao_v031.py` ở gốc repo: tách theo dấu `// SOURCE:`, suy dòng import/export, đặt lại layout theo khuôn packer đã hiệu chuẩn trên 0.3.0. Bằng chứng: build từ nguồn tái tạo trả đúng 246.338 byte, sha256 `cd6712f3a2898ee03b3548d9992180d8cec16abe20545dfff3bfb5810e6b5ae6` — khớp từng byte với HTML bàn giao.

### Đã kiểm tra

53 test Node (42 của 0.3.0 cộng 11 ca mới trong `tests/trees.test.mjs`: morphology thuần không đụng runtime/DOM/RNG; hạt giống chỉ theo vị trí và chiều cao; `radiusM` khớp công thức collider cũ; quán tính ngưỡng LOD; ngân sách chất lượng đơn điệu và mobile chỉ đè `auto`; culling; `pineTree` tiêu đúng 13 bước RNG và collider không đổi; ngân sách near/medium cùng một lượt upload mỗi frame; cache không đá mesh đang vẽ và `trimForestCache` giải phóng hết; mức xa vẽ bằng span chunk; hợp đồng save vẫn schema 4 với cùng vùng lưu cũ). `npm run check` liên kết đủ 36 module. Build từ nguồn tái tạo khớp byte baseline; `tools/tai_thao_v031.py --verify` và `tools/sinh_manifest.py games/v0.3.1 --check` đều thoát 0.

Browser suite 54 ca — 49 ca của 0.3.0 cập nhật kỳ vọng sang 0.3.1, ba ca rừng chạy trong trang (seed tất định, cache trong trần 48 MB, simulation không dịch) và hai ca runner đo near-detail cùng batching — đạt 54/54 trên Chromium 159 headless với ANGLE/SwiftShader. Bảy nhóm kiểm dev server, preview, build lặp lại và so byte baseline đạt 7/7. Mười hai ảnh chụp lấy từ runtime thật. Môi trường, cách chạy lại và giới hạn: `qa/QA_REPORT.md`.

### Chưa có

Nón thông ở mức near trên cây hero quá to so với cành, và Quad kim lộ cạnh khi máy quay nằm trong tán — hai tham số hình thái chưa chỉnh vì HTML đã bàn giao là baseline bất biến; sửa được phải ra 0.3.2 kèm baseline mới. Chưa làm: nhặt/cắt cây trực tiếp từ rừng hero, gỗ rơi từ tán, tuyết rơi động, benchmark GPU thiết bị thật, chạy lại browser suite trên Linux/Mesa headful. Danh sách "chưa có" của 0.3.0 (cưa, gỗ ướt, sập công trình, NPC, mùa xuân, cloud save, multiplayer) vẫn nguyên.

## 0.3.0 · 04/12/2026 · Vật liệu & Ánh sáng

### Cấu trúc và tiêu chuẩn

Tách 32 module ES, template HTML, base CSS/material CSS. Thêm bộ build độc lập, kiểm tra cú pháp/import/manifest/domain boundary; Node test runner; local dev/preview server. Thêm coding standard, kiến trúc, luật vật liệu, migration, hướng dẫn bảo trì và QA. Bản HTML offline vẫn là sản phẩm phát hành từ cùng nguồn.

### Gameplay

Ba cỡ gỗ với kích thước và tải thật trong dữ liệu. Khung lều dùng cọc đúng ngưỡng, mái/vách dùng thanh vừa. Nhóm lửa bằng cành nhỏ; fuel chọn tường minh bằng Q/túi. Bẻ thanh vừa thành hai cành nhỏ, không tăng fuel. UI hiển thị vật liệu từng món và các bước thiếu/đủ.

Giữ quota ngẫu nhiên hữu hạn, drop từng ngày, cỏ mùa đông không mọc, sleep, weather, footprints, collision và save. Ván mới có hỗ trợ phân bổ loại ở các món gần điểm đầu, không thêm ngoài quota. Save cũ không được nhận gói này.

### Render

Tuyết procedural, normal địa hình mượt hơn, tán cây phủ tuyết nhiều lớp, gỗ đúng tỷ lệ theo dữ liệu, đầu gãy sáng, sky/cloud/aurora, băng rạn và phản xạ bầu trời gần đúng. Bóng2048 và PCF3×3, Low tắt bóng. Không ảnh, thư viện hoặc font tải ngoài.

### Tương thích

Schema4, save key riêng. Nhận v0.2/v0.2.1; generic wood→medium, không sinh thêm cọc. Bảo toàn đồ quá tải do đổi quy tắc. Bảo toàn công trình đã xây, seed sinh thái, lịch sử và tài nguyên đã nhặt. Giữ chính xác resource template coordinates qua fixture regression.

### Đã kiểm tra

42 test Node, 49 test integration/UI trong Chromium với WebGL2 thật qua Mesa phần mềm. Có test migration, recipe nguyên tử, save tamper, offline bundle, desktop/mobile viewport và native shader. Các adapter test không mock GPU. Xem QA_REPORT để biết giới hạn.

### Chưa có

Chặt cây/rìu, gỗ ướt, tải trọng/sập công trình, cầm cọc trên vai, thả gỗ riêng, NPC, động vật, mùa xuân, cloud save, multiplayer. Chưa benchmark GPU thiết bị thật; không cam kết FPS. Hình ảnh vẫn phong cách low-poly procedural.

## Nền tảng được kế thừa

v0.2.1: tài nguyên theo bình minh và cỏ ngủ đông. v0.2: ngày đêm, thời tiết, đuốc, mái trú, ngủ, cọc đường, export/import. v0.1: di chuyển trên tuyết/băng, nhặt củi, lửa trại và dấu chân. Gói này không chép lại toàn bộ các bản HTML cũ.
