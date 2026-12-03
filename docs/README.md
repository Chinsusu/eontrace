# Tài liệu trong repo

Ba nhóm nội dung, phân biệt rõ **đang dùng** và **chỉ để lưu lịch sử**.

## Đang dùng hằng ngày

| File | Ý nghĩa |
| --- | --- |
| [`../AGENTS.md`](../AGENTS.md) | Việc phải làm và việc cấm, cho người và coding agent. |
| [`../games/v0.3/CODING_STANDARD.md`](../games/v0.3/CODING_STANDARD.md) | Chuẩn code v1.0: module, đơn vị, RNG có seed, command nguyên tử, bản lưu, render, UI, build, Definition of Done. Áp dụng từ bản 0.3. |
| [`../games/v0.3/docs/ARCHITECTURE.md`](../games/v0.3/docs/ARCHITECTURE.md) | Bản đồ 32 module, quyền sở hữu state, luồng nhặt và dựng, giới hạn packer. |
| [`../games/v0.3/docs/MATERIAL_RULES.md`](../games/v0.3/docs/MATERIAL_RULES.md) | Luật gỗ: ba cỡ, tải, nhiên liệu, recipe lều, bẻ gỗ. |
| [`../games/v0.3/docs/SAVE_MIGRATION.md`](../games/v0.3/docs/SAVE_MIGRATION.md) | Schema 4, cách nhận bản lưu v0.2/v0.2.1, quy tắc không mất tiến trình. |
| [`../games/v0.3/docs/MAINTENANCE.md`](../games/v0.3/docs/MAINTENANCE.md) | Bảng "muốn sửa gì mở file nào", cách thêm vật liệu, checklist PR. |
| [`../games/v0.3/docs/DEPLOYMENT.md`](../games/v0.3/docs/DEPLOYMENT.md) | Offline, dev server, preview, Cloudflare (bản mô tả của gói bàn giao). |
| [`../games/v0.3/qa/QA_REPORT.md`](../games/v0.3/qa/QA_REPORT.md) | 91 ca kiểm đã đạt và giới hạn chưa xác minh. Ảnh trong [`../games/v0.3/qa/`](../games/v0.3/qa/). |
| [EONTRACE_Tong_hop_va_ban_giao.md](EONTRACE_Tong_hop_va_ban_giao.md) · [PDF](EONTRACE_Tong_hop_va_ban_giao.pdf) · [Word](EONTRACE_Tong_hop_va_ban_giao.docx) | Tài liệu tổng hợp lần bàn giao 03.12.2026: bản sắc dự án, hai bản demo, điều khiển, công thức, giới hạn, hướng phát triển. Viết trước khi có v0.3. |
| [GDD_goc_v0.1/](GDD_goc_v0.1/) | GDD thiết kế gốc, 31 mục + 4 phụ lục, vẫn mang tên làm việc DẤU VẾT. Đặc tả thiết kế, không phải danh sách tính năng đã có. |
| [assets/](assets/) | Ảnh chụp bản mẫu v0.1 và v0.2. Ảnh của v0.3 ở [`../games/v0.3/qa/`](../games/v0.3/qa/). |
| [bat_dau.html](bat_dau.html) | Trang mở cục bộ: chọn chơi bản nào và mở tài liệu nào. |

## Lưu lịch sử của lần bàn giao 03.12.2026

| File | Ý nghĩa |
| --- | --- |
| [README_GOI_BAN_GIAO.md](README_GOI_BAN_GIAO.md) | README nguyên văn của gói bàn giao. Đường dẫn trong file này theo cấu trúc ZIP cũ (`01_Tai_lieu/`, `02_HTML_choi_ngay/`, ...), không còn khớp repo. |
| [qa/BAO_CAO_DONG_GOI.md](qa/BAO_CAO_DONG_GOI.md) | Những gì đã được kiểm trong lần đóng gói, và những gì chưa được kiểm. |
| [qa/PACKAGING_CHECKS.json](qa/PACKAGING_CHECKS.json) | Kết quả kiểm đóng gói dạng máy đọc. |
| [qa/MANIFEST.json](qa/MANIFEST.json) · [qa/SHA256SUMS.txt](qa/SHA256SUMS.txt) | Danh mục và hash của gói ZIP gốc (v0.1 + v0.2). |
| [qa/verify_package.py](qa/verify_package.py) | Script kiểm hash — chạy trên cây thư mục của **ZIP gốc**, không chạy trên cấu trúc repo hiện tại. |

Gói bàn giao 03.12.2026 vẫn nằm trên đĩa (`EONTRACE_Tai_Lieu_va_2_Ban_HTML.zip`, không commit). Gói 0.3 là `EONTRACE_v0.3_Source.zip`; bản đã giải nén và nguyên trạng là [`../games/v0.3/`](../games/v0.3/), tự kiểm bằng `npm run build` rồi `npm run integrity`.

## Đường dẫn game

Ba file HTML độc lập đã bàn giao: `../release/v0.1/EONTRACE_Bang_Ha_v0.1.html`, `../release/v0.2/EONTRACE_Dem_Dau_Tien_v0.2.html`, `../release/v0.3/EONTRACE_v0.3.html`.

Bản deploy từ CI được build lại từ nguồn trong `../games/`, không copy từ `release/`. `release/` chỉ dùng để trả lời câu hỏi "bản bàn giao hôm đó là byte nào".

> Trang `bat_dau.html` mở bằng trình duyệt đầy đủ, từ thư mục `docs/`. Các link game trỏ sang `../release/`.
