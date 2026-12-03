# Changelog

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
