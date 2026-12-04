# EONTRACE

**Thế giới ghi nhớ. Kích thước có ý nghĩa.** Game sinh tồn 3D góc nhìn thứ nhất trên web, một file HTML tự chứa, không thư viện, không font, không tải gì qua mạng.

Bản đang phát triển và đang là mục tiêu deploy: **v0.3 · Vật liệu & Ánh sáng**. Mỗi commit vào `main` được build từ mã nguồn và deploy tự động lên Cloudflare Workers.

**Chơi online:** https://eontrace.chinsu.workers.dev — luôn là build mới nhất của `main`.

| Bản | Trạng thái | Nơi ở |
| --- | --- | --- |
| v0.3 · Vật liệu & Ánh sáng | **Đang phát triển, đang deploy** · 32 module ES, save schema 4 | `games/v0.3/` |
| v0.2 · Đêm đầu tiên | Đã bàn giao 03.12.2026, giữ nguồn để đối chiếu | `games/v0.2/` |
| v0.1 · Thung lũng Trắng | Nền lịch sử, giữ nguyên | `games/v0.1/` |

Chưa có: NPC, động vật, đói/khát, chặt cây, gỗ ướt, tải trọng lều, kinh tế, multiplayer, chọn thời kỳ. Đồ họa vẫn low-poly procedural. Chi tiết thiết kế trong [tài liệu tổng hợp](docs/EONTRACE_Tong_hop_va_ban_giao.md) và [GDD gốc](docs/GDD_goc_v0.1/); trạng thái kiểm thử của 0.3 trong [QA_REPORT](games/v0.3/qa/QA_REPORT.md).

## Cấu trúc

```text
AGENTS.md                    Hướng dẫn cho người và coding agent làm việc trong repo
games/v0.3/                  Bản đang phát triển: src/ (32 module), scripts/, tests/,
                             qa/, docs/, CODING_STANDARD.md, package.json riêng
games/v0.2/                  Bản "Đêm đầu tiên" — builder Python ghép một file
games/v0.1/                  Bản nền "Thung lũng Trắng" — builder Python
release/                     Ba HTML đã bàn giao, ảnh chụp nguyên trạng để so byte
docs/                        Tài liệu tổng hợp, GDD gốc, ảnh, báo cáo QA lần bàn giao 03.12
public/                      Thư mục deploy — do build sinh ra, không commit
wrangler.jsonc               Cấu hình Cloudflare (assets-only Worker, tên: eontrace)
.github/workflows/deploy.yml Build + kiểm tra + deploy khi push main
.github/workflows/ci.yml     Kiểm tra source khi có pull request (không deploy)
```

Chuẩn code của dự án: [games/v0.3/CODING_STANDARD.md](games/v0.3/CODING_STANDARD.md) (v1.0, áp dụng từ bản 0.3). Nó nằm trong gói 0.3 vì `FILE_MANIFEST.json` và `SHA256SUMS.txt` của gói chốt hash theo đường dẫn đó. Kiến trúc, luật vật liệu, migration và hướng dẫn bảo trì ở `games/v0.3/docs/`.

## Chơi

Không cần cài gì: mở `release/v0.3/EONTRACE_v0.3.html` (hoặc file trong `games/v0.3/` sau khi build) bằng trình duyệt có WebGL 2, bấm **BƯỚC VÀO THẾ GIỚI**. Trang [docs/bat_dau.html](docs/bat_dau.html) liệt kê cả ba bản và tài liệu.

## Chạy local

```sh
npm install           # chỉ cần wrangler cho việc dev/deploy local; build và test 0.3 không cần package npm
npm run verify        # games/v0.3: check 32 module + 42 test Node + packer
npm run build         # build 0.3 -> games/v0.3/dist/index.html -> public/index.html
npm run integrity     # kiểm 80 hash của gói bàn giao (phải build trước)
npm run dev           # wrangler dev, phục vụ public/ tại localhost
npm run dev:v03       # máy chủ ES modules http://127.0.0.1:8080 (bản gốc, nhanh sửa)
npm run preview:v03   # phục vụ đúng dist sẽ bàn giao
```

Ba bản đều dựng lại được từ nguồn và **trùng khít byte** với file trong `release/` tại commit này:

| Bản | Lệnh build | Byte |
| --- | --- | --- |
| v0.3 | `npm run verify` (packer Node, không dependency) | 216.589 |
| v0.2 | `npm run build:v02` (`python3 games/v0.2/src/build.py`) | 119.722 |
| v0.1 | `npm run build:v01` (`python3 games/v0.1/build.py`) | 65.788 |

Builder của 0.3 là packer nhỏ cho cú pháp ES module giới hạn của dự án (`games/v0.3/scripts/build.mjs`), không phải bundler tổng quát và không tải gì từ mạng.

Bộ kiểm tra bằng Chromium thật (`games/v0.3/tests/run_browser.py`, 49 ca) là QA tùy chọn: cần Playwright, Chromium và display; xem `games/v0.3/docs/MAINTENANCE.md`.

## Deploy qua GitHub Actions

`.github/workflows/deploy.yml` chạy khi push vào `main` (hoặc bấm Run workflow thủ tục):

1. Cài wrangler đúng bản chốt trong `package-lock.json` (`npm ci`, có retry).
2. `npm run verify` trong `games/v0.3` — check, 42 test, packer.
3. `npm run build` — tạo `public/index.html` từ `games/v0.3/dist/index.html`.
4. Kiểm 80 hash trong `games/v0.3/SHA256SUMS.txt`.
5. Báo nếu output khác `release/v0.3/EONTRACE_v0.3.html` (không chặn quy trình).
6. `wrangler deploy` theo `wrangler.jsonc`.

**Đang chạy:** v0.3.0 tại https://eontrace.chinsu.workers.dev — 216.589 byte, sha256 `02fef4df69558d3039dab322df971c494d1428017a865135a8dd0da1405e15d1`, trùng khít `release/v0.3/EONTRACE_v0.3.html` và bản build từ nguồn.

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
- Khóa lưu: v0.1 `eontrace.whitevalley.v1`, v0.2 `.v2`, v0.2.1 `.v021`, v0.3 `eontrace.whitevalley.v030`.
- v0.3 đọc được bản lưu schema 2 (v0.2) và schema 3 (v0.2.1) trong cùng origin và migrate sang schema 4; không nhận trực tiếp v0.1. Chi tiết và các trường hợp đặc biệt: [games/v0.3/docs/SAVE_MIGRATION.md](games/v0.3/docs/SAVE_MIGRATION.md).
- Muốn mang tiến trình qua lại giữa các origin: trong game mở túi **I → Xuất bản lưu** (JSON), rồi **Nhập bản lưu** ở nơi khác. Luôn xuất bản lưu cũ ra file trước khi nhập.

## Quy tắc chỉnh sửa

Tóm tắt trong [AGENTS.md](AGENTS.md); quy tắc chi tiết cho game ở [games/v0.3/CODING_STANDARD.md](games/v0.3/CODING_STANDARD.md) và [games/v0.3/AGENTS.md](games/v0.3/AGENTS.md).

- `src/` là nguồn chuẩn. Không vá tay `games/v0.3/index.html`, `dist/index.html`, `EONTRACE_v0.3.html`, `public/index.html` hay các HTML của 0.1, 0.2 — tất cả đều do build sinh ra.
- Không sửa byte trong `release/`; đó là ảnh chụp để đối chiếu.
- Muốn đổi gì đó ở gói 0.3 thì sửa nguồn, build lại, chạy `npm run integrity`; đổi tên hay di chuyển file trong `games/v0.3/` sẽ làm hash của gói lệch. Repo có `.gitattributes` tắt chuẩn hóa dòng kết thúc, nên đừng bật `core.autocrlf` (trên Windows nó đổi LF thành CRLF và làm lệch toàn bộ hash).
- Một hệ thống mới chỉ thêm khi tạo quyết định có ý nghĩa, tương tác hệ thống cũ, có tín hiệu cho người chơi, và có cách kiểm thử. Xem mục 02 của GDD.
