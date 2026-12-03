# EONTRACE · Bộ tài liệu & hai bản mẫu HTML

**Thế giới ghi nhớ.**  
Đóng gói ngày 03.12.2026. Bản mẫu mới nhất trong gói: **v0.2 · Đêm đầu tiên**.

## Mở nhanh

1. Giải nén toàn bộ ZIP vào một thư mục.
2. Mở **BAT_DAU.html** bằng trình duyệt đầy đủ.
3. Chọn v0.1 hoặc v0.2 rồi bấm **BƯỚC VÀO THẾ GIỚI** trong game.

Có thể mở trực tiếp HTML trong `02_HTML_choi_ngay`. Chơi không cần npm, build, tài khoản, backend hay kết nối mạng. Thiết bị/trình duyệt phải hỗ trợ WebGL 2. Đừng mở ngay bên trong cửa sổ xem nội dung ZIP.

## Cấu trúc

```text
EONTRACE_Ban_Giao_v0.2/
  BAT_DAU.html                  Trang mở game và tài liệu
  README.md                     Hướng dẫn này
  01_Tai_lieu/
    EONTRACE_Tong_hop_va_ban_giao.pdf
    EONTRACE_Tong_hop_va_ban_giao.docx
    EONTRACE_Tong_hop_va_ban_giao.md
    GDD_goc_v0.1/                GDD nguyên gốc: PDF, Word, Markdown
  02_HTML_choi_ngay/             Hai bản game một file độc lập
  03_Ma_nguon/
    v0.1/                       Nguồn, builder, cấu hình Cloudflare mẫu, QA
    v0.2/                       Nguồn, builder, changelog, QA
  04_Anh_minh_hoa/               Hai ảnh chụp bản mẫu đã gửi
  05_Kiem_tra/                  Báo cáo kiểm tra lần đóng gói
  MANIFEST.json                 Danh mục, dung lượng và mã SHA-256
  SHA256SUMS.txt                Kiểm tra toàn vẹn các file nội dung
```

## Phân biệt hai bản

**v0.1 · Thung lũng Trắng:** di chuyển trên băng tuyết, va chạm, dấu chân, nhặt cành, nhóm lửa, độ ấm/thể lực, âm thanh tạo bằng code và lưu cục bộ.

**v0.2 · Đêm đầu tiên:** giữ nền v0.1, thêm ngày đêm, gió/bão, sợi khô, túi đồ, đuốc cầm tay, mái trú ba giai đoạn, cọc đường, ngủ có diễn biến, nhật ký và xuất/nhập bản lưu JSON.

Chưa có NPC, thú, chặt cây, săn bắt, đói/khát, chế tạo tự do, hệ nhân quả xã hội, nhiều thời kỳ hay multiplayer. Các tính năng đó thuộc định hướng thiết kế, không phải tính năng đã triển khai.

## Các lưu ý quan trọng

- **Tên chính thức trong dự án là EONTRACE.** GDD cũ vẫn dùng tên làm việc DẤU VẾT và được giữ nguyên để bảo toàn nguồn gốc. Đây không phải xác nhận tình trạng đăng ký thương hiệu.
- **Mẫu HTML dùng JavaScript/WebGL 2 trực tiếp.** Babylon.js + TypeScript trong GDD là kiến trúc dài hạn đã đề xuất, chưa phải công nghệ của hai file HTML.
- **Bản lưu v0.1 và v0.2 tách riêng.** Trước khi đổi tên/đường dẫn file v0.2, dùng túi I → Xuất bản lưu; việc đổi vị trí có thể làm trình duyệt không thấy dữ liệu cũ. ZIP không lấy được bản lưu cá nhân đang nằm trong trình duyệt của bạn.
- **Chưa deploy lên Cloudflare trong lần bàn giao này.** v0.1 có cấu hình mẫu sẵn; v0.2 chưa có cấu hình triển khai riêng. Không có API token, mật khẩu hoặc thông tin đăng nhập trong gói.
- **Mã game được giữ nguyên.** Không có lần nâng cấp gameplay mới trong gói này.
- **Nguồn đã được giải nén sẵn.** Không cần tải thêm hai ZIP mã nguồn trước đó.

## Dành cho lập trình viên

Từ thư mục gói:

```sh
cd 03_Ma_nguon/v0.1
python build.py
```

Hoặc, bắt đầu lại từ thư mục gói:

```sh
cd 03_Ma_nguon/v0.2
python src/build.py
```

Builder chỉ dùng Python chuẩn. Đọc README của từng phiên bản trước khi chỉnh sửa. Sau build, kiểm tra rồi tự sao chép `index.html` sang thư mục phát hành nếu cần; builder không cập nhật `02_HTML_choi_ngay`.

## Kiểm chứng

Xem `05_Kiem_tra/BAO_CAO_DONG_GOI.md` để phân biệt kiểm tra mới của gói và báo cáo QA lịch sử. MANIFEST cùng SHA256SUMS dùng để kiểm tra file bị thay đổi/hỏng, không phải chữ ký số chứng nhận nguồn.
