# EONTRACE

**Thế giới ghi nhớ.** Game nhập vai sinh tồn 3D góc nhìn thứ nhất trên web, xuyên không làm tiền đề.

Bản đang triển khai: **v0.2 · Đêm đầu tiên**. Trang game được build từ mã nguồn và deploy tự động lên Cloudflare mỗi khi có commit vào `main`.

**Chơi online:** https://eontrace.chinsu.workers.dev — build từ `main`, deploy tự động bằng GitHub Actions.

| Bản | Trạng thái | Nơi ở |
| --- | --- | --- |
| v0.2 · Đêm đầu tiên | **Đang deploy** từ `main` | `games/v0.2/` |
| v0.1 · Thung lũng Trắng | Nền lịch sử, giữ mã để đối chiếu | `games/v0.1/` |

Chưa có: NPC, động vật, đói/khát, chặt cây, chế tạo tự do, kinh tế, multiplayer, chọn thời kỳ. Bản mẫu là mô phỏng vui chơi, không phải hướng dẫn sinh tồn thật. Chi tiết trong [tài liệu tổng hợp](docs/EONTRACE_Tong_hop_va_ban_giao.md) và [GDD gốc](docs/GDD_goc_v0.1/).

## Cấu trúc

```text
.github/workflows/deploy.yml   Build + deploy khi push main
games/v0.2/src/                Mã đang phát triển: core.js, controls.js, render.js,
                               ui.css, ui.html, base_v01.html, build.py
games/v0.1/                    Bản nền v0.1, giữ nguyên
release/                       Hai HTML đã bàn giao 03.12.2026 (ảnh chụp nguyên trạng)
docs/                          Tài liệu tổng hợp, GDD gốc, ảnh, báo cáo QA
public/                        Thư mục deploy — do build sinh ra, không commit
wrangler.jsonc                 Cấu hình Cloudflare (assets-only Worker, tên: eontrace)
```

## Chạy local

Không cần gì để *chơi*: mở một file trong `release/` bằng trình duyệt có WebGL 2, bấm **BƯỚC VÀO THẾ GIỚI**.

Để làm việc với mã nguồn và Cloudflare:

```sh
npm install          # chỉ cần wrangler cho việc dev/deploy local
npm run build        # python3 games/v0.2/src/build.py -> games/v0.2/index.html -> public/index.html
npm run check        # node --check games/v0.2/qa/game.js
npm run dev          # wrangler dev, phục vụ public/ tại localhost
```

Builder chỉ dùng Python 3 chuẩn, không thư viện ngoài. Nó ghi `games/v0.2/index.html` và `games/v0.2/qa/game.js`; `npm run build` chép tiếp sang `public/index.html`.

## Deploy qua GitHub Actions

`.github/workflows/deploy.yml` chạy trên push vào `main` (hoặc bấm Run workflow thủ tục):

1. `python3 games/v0.2/src/build.py`
2. Chép kết quả vào `public/`
3. Báo nếu output khác file bàn giao trong `release/v0.2/` (không chặn quy trình)
4. `node --check` phần JavaScript đã ghép
5. `cloudflare/wrangler-action@v4` → `wrangler deploy` theo `wrangler.jsonc`

### Secret cần tạo trong repo

| Secret | Lấy ở đâu |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → **Manage Account → Access (API Tokens)** → tạo token theo template *Edit Cloudflare Workers* (cần *Workers Scripts: Edit* và *Account: Read*) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → cột trái, hiển thị ngay dưới tên tài khoản |

### Sau deploy

URL đang chạy: `https://eontrace.chinsu.workers.dev` (dev subdomain của tài khoản là `chinsu`). Nếu một URL `*.workers.dev` không mở được, nhiều khả năng tài khoản chưa bật *Dev Subdomain*: vào dashboard → **Workers & Pages → Settings → miền/dev subdomain**, bật một lần, rồi deploy lại.

Request vào file tĩnh trên Workers **miễn phí và không giới hạn**; không có Worker script nên không phát sinh tính giờ xử lý. Custom domain thêm sau này qua *Workers → eontrace → Settings → Domains*.

## Bản lưu game

Game lưu bằng `localStorage` theo từng origin. Nghĩa là:

- Chơi ở `localhost`, chơi bằng `file://`, và chơi trên URL Cloudflare là **ba vùng lưu khác nhau**.
- v0.1 và v0.2 dùng khóa riêng (`eontrace.whitevalley.v1` / `.v2`), không tự chuyển đổi.
- Muốn mang tiến trình qua lại: trong game mở túi **I → Xuất bản lưu** (JSON), rồi **Nhập JSON** ở nơi khác. Nhập sẽ thay tiến trình hiện tại sau khi xác nhận.

## Quy tắc chỉnh sửa

- Sửa nguồn trong `games/v0.2/src/` rồi build lại; đừng sửa tay `games/v0.2/index.html` hay `public/index.html` (bị ghi đè).
- Không sửa `games/v0.1/` khi đang phát triển v0.2; `release/` là ảnh chụp nguyên trạng, để đối chiếu.
- Một hệ thống mới chỉ thêm khi tạo quyết định có ý nghĩa, tương tác hệ thống cũ, có tín hiệu cho người đọc, và có cách kiểm thử. Xem mục 02 của GDD.
