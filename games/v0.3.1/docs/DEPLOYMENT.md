# Chạy và triển khai

## Offline

Bản phát hành `EONTRACE_v0.3.1.html` và `dist/index.html` tự chứa code/CSS. Mở bằng trình duyệt hỗ trợ WebGL2. Khi khóa chuột bị từ chối, giữ chuột trái và kéo. Khi bộ nhớ cục bộ bị chặn, dùng xuất/nhập JSON.

## Phát triển

`npm run dev` phục vụ gốc dự án trên http://127.0.0.1:8080. Bản gốc `index.html` sử dụng ES modules, không dùng đường file:// để phát triển. Server là tiện ích localhost, không triển khai nó lên Worker.

`npm run preview` phục vụ thư mục dist sau khi build. Mỗi lệnh chiếm cổng tới khi Ctrl+C.

## Cloudflare

Repo gốc đã deploy thật cho cả 0.3.0 và 0.3.1. `wrangler.jsonc` ở gốc repo là assets-only Worker (tên `eontrace`), chỉ phục vụ `public/index.html` do build chép từ `dist/index.html`; không Worker script, không D1, không logic server. Push vào `main` chạy `.github/workflows/deploy.yml`: `npm run verify` → build → kiểm hash của cả hai gói bàn giao → `tools/tai_thao_v031.py --verify` → `wrangler deploy` qua `cloudflare/wrangler-action`. Bản live đọc được ở https://eontrace.chinsu.workers.dev và luôn là build của `main`.

Secret bắt buộc chỉ nằm trong GitHub Actions: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Wrangler không cài kèm trong gói này; các thao tác đăng nhập/triển khai chạy ở CI hoặc trên máy có token. Không đặt token hoặc mật khẩu vào repository hay ZIP. Muốn đổi bản sẽ deploy: sửa script `build` trong `package.json` ở gốc repo và tên baseline trong `deploy.yml`; không sửa tay `public/`.

Hướng dẫn kỹ thuật tham chiếu, kiểm tra 04/12/2026:

- Cloudflare Workers Static Assets: https://developers.cloudflare.com/workers/static-assets/
- Cloudflare cấu hình assets directory: https://developers.cloudflare.com/workers/static-assets/binding/
- MDN JavaScript modules: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
- MDN WebGL best practices: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices

Bản lưu hiện ở trình duyệt, không tự đồng bộ giữa thiết bị. Đưa file lên Cloudflare không biến game thành multiplayer hoặc biến local save thành cloud save.
