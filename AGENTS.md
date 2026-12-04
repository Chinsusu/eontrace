# EONTRACE · instructions for contributors and coding agents

Repo này chứa game EONTRACE (JavaScript/WebGL 2 tự chứa) cùng tài liệu và pipeline deploy
Cloudflare Workers. Trước khi sửa game, đọc thêm file hướng dẫn của chính bản đó.

## Đọc trước khi sửa

| Việc sắp sửa | File bắt buộc đọc |
| --- | --- |
| Sửa game v0.3.1 (bản đang deploy) | `games/v0.3.1/CODING_STANDARD.md`, `games/v0.3.1/AGENTS.md`, `games/v0.3.1/docs/ARCHITECTURE.md` |
| Sửa luật vật liệu, kích thước gỗ, recipe | `games/v0.3.1/docs/MATERIAL_RULES.md` |
| Sửa cây/rừng (hình thái, LOD, cache, collider) | `games/v0.3.1/docs/ARCHITECTURE.md` mục rừng, `tests/trees.test.mjs` |
| Thay đổi dữ liệu lưu | `games/v0.3.1/docs/SAVE_MIGRATION.md` và fixture trong `games/v0.3.1/tests/fixtures/` |
| Sửa build, deploy, secret | `README.md` ở gốc repo, `games/v0.3.1/docs/DEPLOYMENT.md` |

## Quy ước thư mục của repo

- `games/<version>/` — mã nguồn của một bản. `games/v0.3.1/` là bản đang phát triển và đang deploy.
- `release/<version>/` — ảnh chụp HTML đã bàn giao, **chỉ để đối chiếu**, không sửa byte.
- `tools/` — dụng cụ của repo: `tai_thao_v031.py` (tái tạo + tự kiểm byte nguồn 0.3.1),
  `sinh_manifest.py` (sinh FILE_MANIFEST.json + SHA256SUMS.txt cho một gói).
- `public/` — thư mục deploy, do build sinh ra, không commit, không sửa tay.
- `docs/` — tài liệu tổng hợp, GDD gốc, báo cáo QA của lần bàn giao 03.12.2026.
  Tài liệu kỹ thuật của bản đang phát triển nằm cạnh nguồn trong `games/v0.3.1/docs/`.

## File sinh ra, không sửa bằng tay

`games/v0.3.1/index.html`, `games/v0.3.1/dist/index.html`, `games/v0.3.1/EONTRACE_v0.3.1.html`,
`games/v0.3/index.html`, `games/v0.3/dist/index.html`, `games/v0.3/EONTRACE_v0.3.html`,
`games/v0.2/index.html`, `games/v0.2/qa/game.js`, `games/v0.1/index.html`, `public/index.html`.
Sửa nguồn trong `src/` rồi build lại. Muốn kiểm bản phát hành: `npm run preview:v031`.

## Gói v0.3 là nguồn nguyên trạng

`games/v0.3/` giữ nguyên từng byte của gói bàn giao `EONTRACE_v0.3_Source.zip`, kể cả
`FILE_MANIFEST.json` và `SHA256SUMS.txt` (hash tính theo đường dẫn tương đối trong gói).
Không sửa, không đổi tên, không chuyển file ra khỏi `games/v0.3/`; nếu làm vậy là tự mất khả năng tự kiểm.
Muốn đổi hành vi của 0.3 thì sửa trong `games/v0.3.1/`.
`.gitattributes` tắt chuẩn hóa dòng kết thúc cho cả repo: trên Windows cũng không bật `core.autocrlf`, vì CRLF sẽ làm lệch toàn bộ hash.

```sh
npm run build:v03       # build 0.3 trong games/v0.3 (chưa chép sang public/)
npm run integrity:v03   # shasum -a 256 -c games/v0.3/SHA256SUMS.txt; phải build:v03 trước
```

## Gói v0.3.1: nguồn tái tạo và baseline byte

0.3.1 được bàn giao chỉ dưới dạng HTML một file, nên `games/v0.3.1/src/` là nguồn **tái tạo**
từ `release/v0.3.1/EONTRACE_v0.3.1.html` bằng `tools/tai_thao_v031.py`. Chuẩn chứng minh:
dựng lại 32 module 0.3.0 chỉ từ bundle của chính nó, build bằng packer thật, so byte (32/32 khớp),
rồi dựng 36 module 0.3.1 và so với cây nguồn đang commit; build phải trả đúng 246.338 byte của baseline.

Hai loại lệch duy nhất giữa nguồn tái tạo và nguồn viết tay được chấp nhận:
1. dòng trắng giữa khối `import` và code (bundle mất chúng, packer thêm lại);
2. `export` thêm cho khai báo `const|let|function|class` ở cột 0 mà module không dùng tới.

Cổng kiểm (ở gốc repo, chạy được trên Linux lẫn macOS, cả hai đều exit 0):

```sh
npm run repro:v031        # python3 tools/tai_thao_v031.py --verify
npm run integrity         # 88 hash của gói 0.3.1; phải build trước
npm run manifest:check    # manifest + sums của cả hai gói khớp nội dung trên đĩa
npm run verify:packages   # tất cả cổng trên, gồm build lại 0.3
```

`FILE_MANIFEST.json` và `SHA256SUMS.txt` sinh bằng `python3 tools/sinh_manifest.py games/v0.3.1`,
chạy **sau** build vì `dist/`, `index.html`, `EONTRACE_v0.3.1.html` và `qa/` nằm trong danh sách hash.

**Baseline là bất biến.** Muốn đổi nội dung nhìn thấy (ví dụ nón thông mức near quá to) thì build
sẽ lệch baseline: đó là nội dung của bản 0.3.2, kèm ảnh chụp HTML mới trong `release/v0.3.2/`.
Không sửa byte trong `release/`, không đổi nguồn "cho khớp" một baseline cũ.

## Lệnh thông dụng

| Lệnh | Tác dụng |
| --- | --- |
| `npm run verify` | check + 53 test Node + build bản 0.3.1 (không cần cài package npm) |
| `npm run test` / `npm run check` | một tầng kiểm của 0.3.1 |
| `npm run build` | build 0.3.1 rồi chép `dist/index.html` vào `public/` |
| `npm run repro:v031` | cổng byte: nguồn tái tạo 0.3.0 + 0.3.1 có dựng lại đúng HTML bàn giao |
| `npm run dev:v031` | máy chủ module cục bộ `http://127.0.0.1:8080` (bản ES modules) |
| `npm run qa:servers` | 7 nhóm kiểm dev server, preview, build lặp lại, so byte baseline |
| `npm run dev` | build rồi `wrangler dev` phục vụ `public/` |
| `npm run deploy` | verify + build + `wrangler deploy` (cần token local) |
| `npm run build:v02` | build lại bản 0.2 và kiểm cú pháp JS đã ghép |

Browser suite (`games/v0.3.1/tests/run_browser.py`, 54 ca) là QA tùy chọn, cần Playwright +
Chromium; bật `BROWSER_HEADLESS=1` khi máy không có display. Nó không phải dependency của build hay
của game. Ghi rõ giới hạn chưa kiểm chứng trong báo cáo — render phần mềm không phải benchmark GPU.

## Deploy

Push vào `main` (hoặc `workflow_dispatch`) chạy `.github/workflows/deploy.yml`: build 0.3.1 từ
`games/v0.3.1/src/`, chép vào `public/`, chạy cổng tái tạo byte, kiểm hash của cả hai gói, báo drift
với `release/v0.3.1/`, rồi `wrangler deploy`. Secret bắt buộc: `CLOUDFLARE_API_TOKEN`,
`CLOUDFLARE_ACCOUNT_ID`. Đổi bản deploy = đổi script `build` trong `package.json` ở gốc và tên
baseline trong `deploy.yml`, không đổi tay file trong `public/`.

Sau khi push, kiểm `gh run list --limit 3` xem GitHub đã tạo run cho commit chưa. Đẩy commit sửa file
trong `.github/workflows/` ngày 04.12.2026 phải chờ ~10 phút GitHub mới tạo run; nếu chưa có run thì
chạy thủ công `gh workflow run deploy.yml` (kiểm không deploy: `gh workflow run ci.yml`).

## Khi sửa game 0.3.1, làm đủ

1. Thêm module mới vào `games/v0.3.1/scripts/modules.json` đúng một lần.
2. Luật mới có test; `npm run verify` sạch trước khi bàn giao.
3. Chạm rừng: giữ hợp đồng "số bước RNG gameplay không đổi" và công thức collider cũ
   (`tests/trees.test.mjs` ghim cả hai), descriptor cây không đọc `Math.random`/DOM/GPU.
4. Dữ liệu lưu đổi → tăng schema, viết migration, thêm fixture schema cũ. Save hiện tại vẫn schema 4.
5. Cập nhật `games/v0.3.1/CHANGELOG.md`, `games/v0.3.1/qa/QA_REPORT.md` và tài liệu liên quan.
6. Chạy lại `npm run repro:v031`: nếu lệch baseline có chủ đích, ra bản mới + baseline mới.
7. `python3 tools/sinh_manifest.py games/v0.3.1` (sau build) rồi `npm run integrity`.
8. Không vá HTML đã sinh ở bước 1–2.
