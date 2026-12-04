# EONTRACE · instructions for contributors and coding agents

Repo này chứa game EONTRACE (JavaScript/WebGL 2 tự chứa) cùng tài liệu và pipeline deploy
Cloudflare Workers. Trước khi sửa game, đọc thêm file hướng dẫn của chính bản đó.

## Đọc trước khi sửa

| Việc sắp sửa | File bắt buộc đọc |
| --- | --- |
| Sửa game v0.3 (bản đang deploy) | `games/v0.3/CODING_STANDARD.md`, `games/v0.3/AGENTS.md`, `games/v0.3/docs/ARCHITECTURE.md` |
| Sửa luật vật liệu, kích thước gỗ, recipe | `games/v0.3/docs/MATERIAL_RULES.md` |
| Thay đổi dữ liệu lưu | `games/v0.3/docs/SAVE_MIGRATION.md` và fixture trong `games/v0.3/tests/fixtures/` |
| Sửa build, deploy, secret | `README.md` ở gốc repo, `games/v0.3/docs/DEPLOYMENT.md` |

## Quy ước thư mục của repo

- `games/<version>/` — mã nguồn của một bản. `games/v0.3/` là bản đang phát triển và đang deploy.
- `release/<version>/` — ảnh chụp HTML đã bàn giao, **chỉ để đối chiếu**, không sửa byte.
- `public/` — thư mục deploy, do build sinh ra, không commit, không sửa tay.
- `docs/` — tài liệu tổng hợp, GDD gốc, báo cáo QA của lần bàn giao 03.12.2026.
  Tài liệu kỹ thuật của v0.3 nằm cạnh nguồn trong `games/v0.3/docs/`.

## File sinh ra, không sửa bằng tay

`games/v0.3/index.html`, `games/v0.3/dist/index.html`, `games/v0.3/EONTRACE_v0.3.html`,
`games/v0.2/index.html`, `games/v0.2/qa/game.js`, `games/v0.1/index.html`, `public/index.html`.
Sửa nguồn trong `src/` rồi build lại. Muốn kiểm bản phát hành: `npm run preview:v03`.

## Gói v0.3 là nguồn nguyên trạng

`games/v0.3/` giữ nguyên từng byte của gói bàn giao `EONTRACE_v0.3_Source.zip`, kể cả
`FILE_MANIFEST.json` và `SHA256SUMS.txt` (hash tính theo đường dẫn tương đối trong gói).
Không sửa, không đổi tên, không chuyển file ra khỏi `games/v0.3/`; nếu làm vậy là tự mất khả năng tự kiểm.
`.gitattributes` tắt chuẩn hóa dòng kết thúc cho cả repo: trên Windows cũng không bật `core.autocrlf`, vì CRLF sẽ làm lệch toàn bộ hash.

```sh
npm run build:v03    # build 0.3 trong games/v0.3 (chưa chép sang public/)
npm run integrity    # shasum -a 256 -c SHA256SUMS.txt; phải build trước rồi mới kiểm
```

## Lệnh thông dụng

| Lệnh | Tác dụng |
| --- | --- |
| `npm run verify` | check + 42 test Node + build bản 0.3 (không cần cài package npm) |
| `npm run test` / `npm run check` | một tầng kiểm của 0.3 |
| `npm run build` | build 0.3 rồi chép `dist/index.html` vào `public/` |
| `npm run dev:v03` | máy chủ module cục bộ `http://127.0.0.1:8080` (bản ES modules) |
| `npm run dev` | build rồi `wrangler dev` phục vụ `public/` |
| `npm run deploy` | verify + build + `wrangler deploy` (cần token local) |
| `npm run build:v02` | build lại bản 0.2 và kiểm cú pháp JS đã ghép |

Browser suite (`games/v0.3/tests/run_browser.py`) là QA tùy chọn, cần Playwright + Chromium +
display; nó không phải dependency của build hay của game. Ghi rõ giới hạn chưa kiểm chứng trong báo cáo.

## Deploy

Push vào `main` (hoặc `workflow_dispatch`) chạy `.github/workflows/deploy.yml`: build 0.3 từ
`games/v0.3/src/`, chép vào `public/`, báo drift với `release/v0.3/`, rồi `wrangler deploy`.
Secret bắt buộc: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Đổi bản deploy = đổi script
`build` trong `package.json` ở gốc và tên baseline trong `deploy.yml`, không đổi tay file trong `public/`.

Sau khi push, kiểm `gh run list --limit 3` xem GitHub đã tạo run cho commit chưa. Đẩy commit sửa file
trong `.github/workflows/` ngày 04.12.2026 phải chờ ~10 phút GitHub mới tạo run; nếu chưa có run thì
chạy thủ công `gh workflow run deploy.yml` (kiểm không deploy: `gh workflow run ci.yml`).

## Khi sửa game 0.3, làm đủ

1. Thêm module mới vào `games/v0.3/scripts/modules.json` đúng một lần.
2. Luật mới có test; `npm run verify` sạch trước khi bàn giao.
3. Dữ liệu lưu đổi → tăng schema, viết migration, thêm fixture schema cũ.
4. Cập nhật `games/v0.3/CHANGELOG.md` và tài liệu liên quan.
5. Không vá HTML đã sinh ở bước 2.
