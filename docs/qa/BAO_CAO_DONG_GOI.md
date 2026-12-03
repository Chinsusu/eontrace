# Báo cáo đóng gói EONTRACE

Ngày: **03.12.2026**. Phạm vi: tổng hợp tài liệu và bảo toàn hai demo, không nâng cấp gameplay.

## Kiểm tra thực hiện trong lần bàn giao này

- Hai HTML trong `02_HTML_choi_ngay` trùng từng byte với các bản đã gửi trước đó.
- Cả hai bộ nguồn được giải nén an toàn và từng file được đối chiếu với ZIP nguồn gốc.
- Chạy lại builder của v0.1 và v0.2 trong thư mục kiểm tra riêng; kết quả trùng từng byte với HTML gốc.
- JavaScript nhúng của cả hai HTML vượt qua `node --check`.
- HTML game không khai báo tài nguyên tải ngoài qua thuộc tính `src` hoặc stylesheet ngoài. Đây là kiểm tra tĩnh; không thay thế việc giám sát mạng khi chơi.
- GDD gốc ở PDF, DOCX và Markdown được sao chép nguyên vẹn, không đổi nội dung hoặc thương hiệu bên trong.
- Tài liệu tổng hợp mới có 8 trang; đã render Word sang PDF và xem từng trang để kiểm tra bố cục.
- Trang `BAT_DAU.html` được kiểm tra bố cục ở 1440 × 1050 và 390 × 844 bằng Chromium; ảnh hiển thị, có hai nút game, không tràn ngang, không phát sinh lỗi JavaScript.
- Mọi liên kết tệp và ảnh nội bộ của trang BẮT ĐẦU được kiểm tra tồn tại trong gói.
- ZIP cuối được mở lại để kiểm tra CRC và đối chiếu nội dung với manifest.

## Giới hạn của kiểm tra trang BẮT ĐẦU

Môi trường không cho điều hướng trực tiếp tới `file://`. Kiểm tra bố cục dùng nội dung HTML nạp vào trang kiểm thử với ảnh cục bộ được thay bằng dữ liệu trong bộ nhớ. File giao cho người dùng vẫn dùng đường dẫn tương đối nguyên bản. Chưa kiểm tra thao tác bấm mở tệp trong mọi trình duyệt của người dùng. Kiểm tra đường dẫn được thực hiện trên hệ thống file riêng biệt.

## Báo cáo QA lịch sử

- v0.1: 23/23 kiểm tra đạt theo `03_Ma_nguon/v0.1/TEST_REPORT.json`.
- v0.2: 37/37 kiểm tra đạt theo `03_Ma_nguon/v0.2/qa/functional_results.json` và `QA_REPORT.md`.

Đó là các kết quả kèm gói nguồn đã có, không phải toàn bộ phép kiểm được chạy lại trong lần đóng gói. Chưa chứng nhận FPS hoặc độ tương thích trên điện thoại thật, Safari, Firefox và mọi GPU. Các kiểm thử lưu trữ lịch sử dùng bộ thay thế trong một số trường hợp; không chứng nhận mọi cách xử lý localStorage của `file://`.

## Kiểm tra toàn vẹn sau khi giải nén

Từ thư mục gốc của gói, chạy tùy chọn:

```sh
python 05_Kiem_tra/verify_package.py
```

Hoặc dùng công cụ kiểm SHA-256 với `SHA256SUMS.txt`.

`MANIFEST.json` liệt kê từng file nội dung với số byte và SHA-256, không liệt kê chính manifest hoặc SHA256SUMS để tránh vòng tự tham chiếu. `SHA256SUMS.txt` bao gồm cả manifest nhưng không bao gồm chính nó. Sau khi bạn sửa mã, checksum thay đổi là bình thường. Các hash này không phải chữ ký số chứng nhận danh tính.

## Không có trong gói

Không có tài khoản, API token, bản lưu cá nhân trong trình duyệt, kết nối Cloudflare thực hoặc URL game đã deploy. Không có tính năng mới ngoài hai demo đã bàn giao. Hình xem trước là ảnh chụp của các bản mẫu cũ, không phải ảnh chứng minh gameplay mới.
