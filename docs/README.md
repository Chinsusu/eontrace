# Tài liệu trong repo

Ba nhóm nội dung, phân biệt rõ **đang dùng** và **chỉ để lưu lịch sử**.

## Đang dùng hằng ngày

| File | Ý nghĩa |
| --- | --- |
| [EONTRACE_Tong_hop_va_ban_giao.md](EONTRACE_Tong_hop_va_ban_giao.md) · [PDF](EONTRACE_Tong_hop_va_ban_giao.pdf) · [Word](EONTRACE_Tong_hop_va_ban_giao.docx) | Tài liệu tổng hợp: bản sắc dự án, hai bản demo, điều khiển, công thức, giới hạn, hướng phát triển. |
| [GDD_goc_v0.1/](GDD_goc_v0.1/) | GDD thiết kế gốc, 31 mục + 4 phụ lục, vẫn mang tên làm việc DẤU VẾT. Đặc tả thiết kế, không phải danh sách tính năng đã có. |
| [assets/](assets/) | Ảnh chụp hai bản mẫu. |
| [bat_dau.html](bat_dau.html) | Trang mở cục bộ: chọn v0.1 hoặc v0.2 và trỏ tới tài liệu. |

## Lưu lịch sử của lần bàn giao 03.12.2026

| File | Ý nghĩa |
| --- | --- |
| [README_GOI_BAN_GIAO.md](README_GOI_BAN_GIAO.md) | README nguyên văn của gói bàn giao. Đường dẫn trong file này theo cấu trúc ZIP cũ (`01_Tai_lieu/`, `02_HTML_choi_ngay/`, ...), không còn khớp repo. |
| [qa/BAO_CAO_DONG_GOI.md](qa/BAO_CAO_DONG_GOI.md) | Những gì đã được kiểm trong lần đóng gói, và những gì chưa được kiểm. |
| [qa/PACKAGING_CHECKS.json](qa/PACKAGING_CHECKS.json) | Kết quả kiểm đóng gói dạng máy đọc. |
| [qa/MANIFEST.json](qa/MANIFEST.json) · [qa/SHA256SUMS.txt](qa/SHA256SUMS.txt) | Danh mục và hash của gói ZIP gốc. |
| [qa/verify_package.py](qa/verify_package.py) | Script kiểm hash — chạy trên cây thư mục của **ZIP gốc**, không chạy trên cấu trúc repo hiện tại. |

## Đường dẫn game

Hai file HTML độc lập đã bàn giao nằm ở `../release/v0.1/` và `../release/v0.2/`.
Bản deploy từ CI được build lại từ `../games/v0.2/src/`, không copy từ `release/`.

> Trang `bat_dau.html` mở bằng trình duyệt đầy đủ, từ thư mục `docs/`. Các link game trỏ sang `../release/`.
