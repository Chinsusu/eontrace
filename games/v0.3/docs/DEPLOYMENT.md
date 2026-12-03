# Chạy và triển khai

## Offline

Bản phát hành `EONTRACE_v0.3.html` và `dist/index.html` tự chứa code/CSS. Mở bằng trình duyệt hỗ trợ WebGL2. Khi khóa chuột bị từ chối, giữ chuột trái và kéo. Khi bộ nhớ cục bộ bị chặn, dùng xuất/nhập JSON.

## Phát triển

`npm run dev` phục vụ gốc dự án trên http://127.0.0.1:8080. Bản gốc `index.html` sử dụng ES modules, không dùng đường file:// để phát triển. Server là tiện ích localhost, không triển khai nó lên Worker.

`npm run preview` phục vụ thư mục dist sau khi build. Mỗi lệnh chiếm cổng tới khi Ctrl+C.

## Cloudflare

Có `wrangler.jsonc` mẫu, chỉ phục vụ `./dist`, không Worker script, D1, tài khoản hoặc logic server. Trước khi dùng, đổi `name` khi cần; chạy `npm run verify`. Build output phải là dist, không phải src.

Việc deploy cần Wrangler thích hợp và quyền tài khoản Cloudflare của chủ dự án. Wrangler không được cài kèm và các thao tác xác thực/triển khai chưa được thực hiện trong gói này. Không đặt token hoặc mật khẩu vào repository/ZIP. Cấu hình có thể dùng cho quy trình repo→Workers Builds sau khi chủ tài khoản kết nối.

Hướng dẫn kỹ thuật tham chiếu, kiểm tra 04/12/2026:

- Cloudflare Workers Static Assets: https://developers.cloudflare.com/workers/static-assets/
- Cloudflare cấu hình assets directory: https://developers.cloudflare.com/workers/static-assets/binding/
- MDN JavaScript modules: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
- MDN WebGL best practices: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices

Bản lưu hiện ở trình duyệt, không tự đồng bộ giữa thiết bị. Đưa file lên Cloudflare không biến game thành multiplayer hoặc biến local save thành cloud save.
