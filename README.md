# EONTRACE

**Thế giới ghi nhớ. Kích thước có ý nghĩa.** Game sinh tồn 3D góc nhìn thứ nhất trên web, một file HTML tự chứa, không thư viện, không font, không tải gì qua mạng.

Bản đang phát triển và đang là mục tiêu deploy: **v0.3.1 · Rừng Tuyết**. Mỗi commit vào `main` được build từ mã nguồn và deploy tự động lên Cloudflare Workers.

**Chơi online:** https://eontrace.chinsu.workers.dev — luôn là build mới nhất của `main`.

| Bản | Trạng thái | Nơi ở |
| --- | --- | --- |
| v0.3.1 · Rừng Tuyết | **Đang phát triển, đang deploy** · 36 module ES, save schema 4 | `games/v0.3.1/` |
| v0.3 · Vật liệu & Ánh sáng | Đã bàn giao 03.12.2026 · gói **nguyên trạng từng byte**, không sửa | `games/v0.3/` |
| v0.2 · Đêm đầu tiên | Đã bàn giao 03.12.2026, giữ nguồn để đối chiếu | `games/v0.2/` |
| v0.1 · Thung lũng Trắng | Nền lịch sử, giữ nguyên | `games/v0.1/` |

Chưa có: NPC, động vật, đói/khát, chặt cây, gỗ ướt, tải trọng lều, kinh tế, multiplayer, chọn thời kỳ. Đồ họa vẫn low-poly procedural. Chi tiết thiết kế trong [tài liệu tổng hợp](docs/EONTRACE_Tong_hop_va_ban_giao.md) và [GDD gốc](docs/GDD_goc_v0.1/); trạng thái kiểm thử của 0.3.1 trong [QA_REPORT](games/v0.3.1/qa/QA_REPORT.md), của 0.3 trong [QA_REPORT cũ](games/v0.3/qa/QA_REPORT.md).

## Cấu trúc

```text
AGENTS.md                    Hướng dẫn cho người và coding agent làm việc trong repo
games/v0.3.1/                Bản đang phát triển: src/ (36 module), scripts/, tests/,
                             qa/, docs/, CODING_STANDARD.md, package.json riêng
games/v0.3/                  Bản "Vật liệu & Ánh sáng" — gói bàn giao nguyên trạng
games/v0.2/                  Bản "Đêm đầu tiên" — builder Python ghép một file
games/v0.1/                  Bản nền "Thung lũng Trắng" — builder Python
release/                     Bốn HTML đã bàn giao, ảnh chụp nguyên trạng để so byte
tools/tai_thao_v031.py       Dụng cụ tái tạo + tự kiểm byte nguồn 0.3.1
tools/sinh_manifest.py       Sinh FILE_MANIFEST.json + SHA256SUMS.txt cho một gói
docs/                        Tài liệu tổng hợp, GDD gốc, ảnh, báo cáo QA lần bàn giao 03.12
public/                      Thư mục deploy — do build sinh ra, không commit
wrangler.jsonc               Cấu hình Cloudflare (assets-only Worker, tên: eontrace)
.github/workflows/deploy.yml Build + kiểm tra + deploy khi push main
.github/workflows/ci.yml     Kiểm tra source khi có pull request (không deploy)
```

Chuẩn code của dự án: [games/v0.3.1/CODING_STANDARD.md](games/v0.3.1/CODING_STANDARD.md) (v1.0, áp dụng từ bản 0.3). Mỗi gói giữ một bản tài liệu riêng vì `FILE_MANIFEST.json` và `SHA256SUMS.txt` chốt hash theo đường dẫn. Kiến trúc, luật vật liệu, migration và hướng dẫn bảo trì của bản đang phát triển ở `games/v0.3.1/docs/`.

## Chơi

Không cần cài gì: mở `release/v0.3.1/EONTRACE_v0.3.1.html` (hoặc file trong `games/v0.3.1/` sau khi build) bằng trình duyệt có WebGL 2, bấm **BƯỚC VÀO THẾ GIỚI**. Trang [docs/bat_dau.html](docs/bat_dau.html) liệt kê cả bốn bản và tài liệu.

## Chạy local

```sh
npm install           # chỉ cần wrangler cho dev/deploy local; build và test không cần package npm
npm run verify        # games/v0.3.1: check 36 module + 53 test Node + packer
npm run build         # build 0.3.1 -> games/v0.3.1/dist/index.html -> public/index.html
npm run repro:v031    # nguồn tái tạo 0.3.1 + 0.3.0 có dựng lại đúng HTML bàn giao không
npm run integrity     # kiểm 88 hash của gói 0.3.1 (phải build trước)
npm run integrity:v03 # kiểm 80 hash của gói 0.3 (phải build:v03 trước)
npm run manifest:check# FILE_MANIFEST.json + SHA256SUMS.txt khớp nội dung trên đĩa
npm run verify:packages  # cả hai gói: build + hash + manifest + cổng tái tạo
npm run dev           # wrangler dev, phục vụ public/ tại localhost
npm run dev:v031      # máy chủ ES modules http://127.0.0.1:8080 (bản gốc, nhanh sửa)
npm run preview:v031  # phục vụ đúng dist sẽ bàn giao
npm run qa:servers    # 7 nhóm kiểm dev server, preview, build lặp lại, so byte
npm run qa:browser    # 54 ca Chromium (cần Playwright + Chromium; tùy chọn)
```

Bốn bản HTML đều dựng lại được từ nguồn và **trùng khít byte** với file trong `release/` tại commit này:

| Bản | Lệnh build | Byte | sha256 |
| --- | --- | --- | --- |
| v0.3.1 | `npm run verify` (packer Node, không dependency) | 246.338 | `cd6712f3a2898ee03b3548d9992180d8cec16abe20545dfff3bfb5810e6b5ae6` |
| v0.3 | `npm run build:v03` | 216.589 | `02fef4df69558d3039dab322df971c494d1428017a865135a8dd0da1405e15d1` |
| v0.2 | `npm run build:v02` (`python3 games/v0.2/src/build.py`) | 119.722 | — |
| v0.1 | `npm run build:v01` (`python3 games/v0.1/build.py`) | 65.788 | — |

Builder của 0.3 và 0.3.1 là packer nhỏ cho cú pháp ES module giới hạn của dự án (`scripts/build.mjs` trong mỗi gói), không phải bundler tổng quát và không tải gì từ mạng.

**Điểm khác biệt của 0.3.1:** gói này được bàn giao chỉ dưới dạng HTML một file, nên 36 module trong `games/v0.3.1/src/` là **nguồn tái tạo** bằng [tools/tai_thao_v031.py](tools/tai_thao_v031.py) — tách theo dấu `// SOURCE:` trong bundle, suy dòng import/export, đặt lại layout theo khuôn packer đã hiệu chuẩn trên 0.3.0 (dựng 32 module của 0.3.0 chỉ từ bundle, build bằng packer thật, so byte: 32/32 khớp). Dụng cụ đó là cổng tự kiểm: `npm run repro:v031`. Hai loại lệch duy nhất được chấp nhận so với nguồn viết tay là dòng trắng sau khối import (bundle mất chúng) và `export` thêm cho khai báo không dùng trong module. Chi tiết: [games/v0.3.1/docs/ARCHITECTURE.md](games/v0.3.1/docs/ARCHITECTURE.md).

Bộ kiểm tra bằng Chromium thật (`games/v0.3.1/tests/run_browser.py`, 54 ca) là QA tùy chọn: cần Playwright + Chromium; chạy headless được bằng `BROWSER_HEADLESS=1`; xem `games/v0.3.1/docs/MAINTENANCE.md`.

## Deploy qua GitHub Actions

`.github/workflows/deploy.yml` chạy khi push vào `main` (hoặc bấm Run workflow thủ tục):

1. Cài wrangler đúng bản chốt trong `package-lock.json` (`npm ci`, có retry).
2. `npm run verify` trong `games/v0.3.1` — check, 53 test, packer.
3. `npm run build` — tạo `public/index.html` từ `games/v0.3.1/dist/index.html`.
4. `npm run repro:v031` — nguồn 0.3.1 phải dựng lại đúng HTML bàn giao (chặn deploy nếu lệch).
5. Kiểm hash của **cả hai** gói bàn giao: `games/v0.3/SHA256SUMS.txt` (80) và `games/v0.3.1/SHA256SUMS.txt` (88), cùng `manifest:check`.
6. Báo nếu output khác `release/v0.3.1/EONTRACE_v0.3.1.html` (không chặn quy trình).
7. `wrangler deploy` theo `wrangler.jsonc`.

**Đang chạy:** v0.3.1 tại https://eontrace.chinsu.workers.dev — 246.338 byte, sha256 `cd6712f3a2898ee03b3548d9992180d8cec16abe20545dfff3bfb5810e6b5ae6`, trùng khít `release/v0.3.1/EONTRACE_v0.3.1.html` và bản build từ nguồn tái tạo.

Nếu đẩy commit vào `main` mà Actions chưa tạo run sau vài phút (GitHub đôi khi chậm sự kiện push — ngày 04.12.2026 một push phải chờ ~10 phút), kiểm `gh run list --limit 3`; chưa có run thì chạy `gh workflow run deploy.yml`. Bộ kiểm tra không deploy cũng chạy được thủ công bằng `gh workflow run ci.yml`.

### Secret cần có trong repo

| Secret | Lấy ở đâu |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | Cloudflare dashboard → **Manage Account → Access (API Tokens)** → template *Edit Cloudflare Workers* (cần *Workers Scripts: Edit* và *Account: Read*) |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → cột trái, hiển thị ngay dưới tên tài khoản |

Đổi bản sẽ deploy: sửa script `build` trong `package.json` ở gốc và tên baseline trong `deploy.yml`. Không sửa tay `public/`.

Request vào file tĩnh trên Workers **miễn phí và không giới hạn**; không có Worker script nên không tính giờ xử lý. Nếu URL `*.workers.dev` không mở được, kiểm tra tài khoản đã bật *Dev Subdomain* chưa (dashboard → **Workers & Pages → Settings**). Custom domain thêm sau này qua *Workers → eontrace → Settings → Domains*.

## Bản lưu game

Game lưu bằng `localStorage` theo từng origin:

- Chơi ở `localhost`, bằng `file://`, và trên URL Cloudflare là **ba vùng lưu khác nhau**.
- Khóa lưu: v0.1 `eontrace.whitevalley.v1`, v0.2 `.v2`, v0.2.1 `.v021`, v0.3 và v0.3.1 cùng dùng `eontrace.whitevalley.v030`.
- Schema vẫn là 4 từ 0.3.0, nên 0.3.1 nhận bản lưu 0.3.0 trực tiếp và không cần migration mới. 0.3/0.3.1 đọc được schema 2 (v0.2) và schema 3 (v0.2.1) trong cùng origin; không nhận trực tiếp v0.1. Chi tiết: [games/v0.3.1/docs/SAVE_MIGRATION.md](games/v0.3.1/docs/SAVE_MIGRATION.md).
- Rừng không có trường nào trong bản lưu: mỗi cây dựng lại tất định từ seed thế giới, tọa độ, chiều cao.
- Muốn mang tiến trình qua lại giữa các origin: trong game mở túi **I → Xuất bản lưu** (JSON), rồi **Nhập bản lưu** ở nơi khác. Luôn xuất bản lưu cũ ra file trước khi nhập.

## Quy tắc chỉnh sửa

Tóm tắt trong [AGENTS.md](AGENTS.md); quy tắc chi tiết cho game ở [games/v0.3.1/CODING_STANDARD.md](games/v0.3.1/CODING_STANDARD.md) và [games/v0.3.1/AGENTS.md](games/v0.3.1/AGENTS.md).

- `src/` là nguồn chuẩn. Không vá tay `games/v0.3.1/index.html`, `dist/index.html`, `EONTRACE_v0.3.1.html`, `public/index.html` hay các HTML của 0.1, 0.2, 0.3 — tất cả đều do build sinh ra.
- Không sửa byte trong `release/`; đó là ảnh chụp để đối chiếu, và với 0.3.1 nó là baseline byte mà build phải khớp.
- **`games/v0.3/` là gói bàn giao nguyên trạng**: không sửa, không đổi tên, không chuyển file ra khỏi đó. Muốn đổi hành vi của 0.3 thì đổi trong `games/v0.3.1/`.
- Muốn đổi nội dung nhìn thấy của 0.3.1 (ví dụ thu nhỏ nón thông ở mức near): build sẽ lệch baseline, nghĩa là nội dung của bản 0.3.2 kèm ảnh chụp HTML mới trong `release/v0.3.2/` — không "chỉnh nguồn cho khớp" một baseline đã cũ.
- `FILE_MANIFEST.json` và `SHA256SUMS.txt` của mỗi gói chốt hash theo đường dẫn tương đối; sửa gì trong gói thì phải `python3 tools/sinh_manifest.py games/v0.3.1` (sau build) rồi `npm run integrity`. Repo có `.gitattributes` tắt chuẩn hóa dòng kết thúc, nên đừng bật `core.autocrlf` (trên Windows nó đổi LF thành CRLF và làm lệch toàn bộ hash).
- Một hệ thống mới chỉ thêm khi tạo quyết định có ý nghĩa, tương tác hệ thống cũ, có tín hiệu cho người chơi, và có cách kiểm thử. Xem mục 02 của GDD.
