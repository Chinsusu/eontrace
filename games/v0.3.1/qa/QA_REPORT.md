# QA report · EONTRACE v0.3.1 · Rừng Tuyết

Ngày: 04/12/2026. Trạng thái: mọi bộ kiểm tra liệt kê dưới đây đều đạt trên máy bàn giao. Đây không phải chứng nhận chạy tốt trên mọi thiết bị, và không phải số đo coverage.

## Kết quả

| Lớp | Kết quả | Bằng chứng |
| --- | --- | --- |
| Kiểm module, cú pháp, import, domain boundary | 36 module hợp lệ | `build-report.txt` |
| Node unit + domain cases | 53/53 | `unit-tests.txt` |
| Chromium integration/UI cases | 54/54 | `browser-results.json`, `browser-console.txt` |
| Dev server, preview, build lặp lại, so byte bàn giao | 7/7 nhóm kiểm tra | `server-and-build-results.json` |
| Nguồn tái tạo dựng lại đúng HTML bàn giao | đạt, exit 0 | `python3 tools/tai_thao_v031.py --verify` ở gốc repo |
| Manifest + hash của gói | `FILE_MANIFEST.json` và `SHA256SUMS.txt` khớp nội dung đĩa | `python3 tools/sinh_manifest.py games/v0.3.1 --check` |
| Ảnh chụp từ runtime thật | 12 PNG | thư mục này |

Tổng 107 ca logic/trình duyệt (53 Node + 54 Chromium), cộng bảy nhóm kiểm tra server/build và hai cổng hash. Không đo coverage dòng/nhánh. `browser-console.txt` in các ca chạy trong trang desktop; 12 ca mobile và hai ca rừng append-level chỉ ghi vào `browser-results.json` — cùng cách ghi mà bản 0.3.0 đã dùng.

Ba ca mới trong trang: rừng sinh tất định từ seed và dựng lại y hệt; cache LOD nằm trong trần 48 MB khi đang vẽ chi tiết; vẽ rừng không làm dịch simulation (phút, tài nguyên, tải). Hai ca do runner đo: cây hero hiển thị mức near với cache trong trần; cụm cây xa được vẽ thành span của chunk. Mười một ca Node mới (`tests/trees.test.mjs`) ghim: morphology thuần không đụng runtime/DOM/RNG; hạt giống chỉ phụ thuộc vị trí + chiều cao; `radiusM` khớp công thức collider cũ; quán tính ngưỡng LOD; ngân sách chất lượng đơn điệu và mobile chỉ đè `auto`; culling; `pineTree` tiêu thụ đúng 13 giá trị RNG cũ và collider không đổi; ngân sách near/medium + một lượt upload mỗi frame; cache không đá mesh đang vẽ và `trimForestCache` giải phóng hết; mức xa vẽ bằng span ghép; phong bì save vẫn `version: 4`, `appVersion: '0.3.1'`, cùng vùng lưu và không có trường rừng.

## Hành vi trọng tâm đã thử

Rừng: cùng seed cho cùng tập cây (tọa độ, chiều cao, hạt giống, cờ hero); descriptor cây không đọc `Math.random`, `Date.now`, `localStorage` hay `runtime.rand`; collider thân giữ `(.25 + height*0.018)` nên va chạm cũ không đổi; rễ và tán không cản đường; bundle shader nhận Kind 4 và chạy không GL error; đổi mức chi tiết không làm đổi ảnh bóng (bóng vẽ từ chunk mức xa).

Gameplay 0.3.0 giữ nguyên và vẫn được kiểm: recipe khung/lều ba công đoạn theo đúng cỡ gỗ, nhiên liệu chọn tường minh, bẻ thanh không tăng fuel, đuốc và marker dùng đúng vật liệu, sinh thái mùa đông không mọc cỏ, bình minh xử lý một lần, save round trip, migrate schema2/3, save hỏng bị từ chối nguyên tử, đồ quá tải không mất, fixture tọa độ tài nguyên legacy, đi bộ và dấu chân, quán tính băng, ngủ, modal pause, chất lượng Low/High không đổi state, UI desktop/điện thoại dọc và ngang.

## Môi trường

Máy bàn giao: macOS 26.6.2 (arm64). Node v24.22.2, npm 11.19.1, Python 3.9.6, Playwright 1.60.0 với Chrome for Testing 159.0.8154.6, chạy **headless**; WebGL 2 qua ANGLE → Vulkan 1.3.0 **SwiftShader (LLVM 10.0.0)**, tức bộ dựng hình phần mềm, không phải mock lệnh vẽ. Chuỗi 0.3.0 trước đây được đo trên Linux/Xvfb headful với Mesa llvmpipe; hai môi trường này khác nhau và bản 0.3.1 chưa chạy lại trên Linux.

`tests/run_browser.py` giờ mở một trang "làm nóng GPU" trước trang đo. Lý do đo được: trên macOS headless, WebGL context của **trang đầu tiên** trong một browser vừa khởi động bị báo `contextLost`, và build 0.3.0 cũng mất đúng như 0.3.1 khi nó đứng lượt đầu (đo trực tiếp: `gpuStatus` trả `error 37442, contextLost true`, `snapshot().webgl` null). Hai ca "App initializes…" và "Shaders link…" là ca duy nhất kiểm sức khỏe context, nên để chúng đo bản chất game thay vì thứ tự khởi động driver, runner tạo một context hy sinh ở trang riêng rồi mới đo, và ghi thêm trường `startup` (`version`, `shadowOK`, `contextLost`, `error`) vào `browser-results.json` để môi trường hỏng không thể ẩn sau ca khác. Lần chạy đạt này có `startup.contextLost = false`, `startup.error = 0`.

Chế độ headless bật bằng `BROWSER_HEADLESS=1`; mặc định vẫn headful như bản 0.3.0 (macOS không có Xvfb). Bộ QA vẫn nạp HTML đã build bằng `set_content` với adapter localStorage/requestAnimationFrame/pointer-lock/audio trong bộ nhớ; file phát hành không bị sửa và hook `EONTRACE.test` không tồn tại khi chơi thường (có ca riêng kiểm điều đó).

Vì môi trường kiểm chặn điều hướng URL, chưa thử double-click `file://` trực tiếp; HTTP dev/preview kiểm bằng request cục bộ (`tests/run_servers.py`, gồm MIME của module, CSS, 404, HEAD, 405, release bytes, build hai lần trùng byte và so với `release/v0.3.1/EONTRACE_v0.3.1.html`). Đồ thị phụ thuộc ES module của bản phát triển được kiểm liên kết trong Node, chưa kiểm bằng trình duyệt.

CI (GitHub Actions, Ubuntu + Node 22) chạy `npm run verify`, `npm run build`, hash của cả hai gói và `tools/tai_thao_v031.py --verify`; kết quả của lần push 0.3.1 nằm trong Actions, không phải trong thư mục này.

## Review ảnh

`11_forest_lod.png`: cây hero sát máy quay hiện thân nghiêng, rễ nổi ôm mặt đất, thân vỏ nâu có sớ, tán nhiều tầng với mũ tuyết rời từng cụm; HUD ghi `RỪNG TUYẾT · v0.3.1`. `12_forest_wide.png`: nhìn từ dưới tán — cành near che trên đầu, cây xa đứng thành hàng bằng mesh ghép chunk, bóng cây đổ trên tuyết. Ảnh 01–10 là các màn kế thừa (chơi, túi, trại chiều, băng, preview lều, viewport cảm ứng) và cũng được chụp lại từ bản 0.3.1.

Hai điểm quan sát được, chưa sửa: nón thông ở mức near trên cây hero trông **to so với cành** (nón lơ lửng khá vô lý khi máy quay chui vào tán), và tán kim ở khoảng cách rất gần thưa nên Quad kim lộ cạnh. Cả hai là chỉnh tham số hình thái trong `render/tree-geometry.js` + `src/world/tree-species.js`, không phải lỗi dựng mesh. Không sửa trong 0.3.1 vì sản phẩm phát hành là HTML đã bàn giao và mọi byte trong `release/v0.3.1/` là baseline: sửa nguồn mà vẫn muốn khớp byte thì phải ra bản 0.3.2 kèm baseline mới. Ghi ở CHANGELOG mục "Chưa có".

## Chưa xác minh

Chưa benchmark FPS, nhiệt máy, pin, GPU thật (mọi ảnh và số liệu ở trên lấy từ SwiftShader); chưa thử Safari, Firefox, điện thoại vật lý, pointer-lock thật, âm thanh thật. Chưa soak test nhiều giờ. Chưa có fixture là file JSON do chính 0.3.0 xuất ra — schema không đổi (vẫn 4), nên bằng chứng hiện có là round trip 0.3.1 trong browser suite, fixture save 0.2/0.2.1, và ca Node ghim phong bì save (`version: 4`, `appVersion: '0.3.1'`, cùng vùng lưu, không có trường rừng). Chưa kiểm tương tác "nhặt cây từ rừng hero" vì tính năng đó chưa tồn tại. Render forest chưa được đo trên GPU AMD/Nvidia.

## Chạy lại

```sh
npm run verify                                                          # games/v0.3.1: check + 53 test + build
python3 tests/run_servers.py                                            # 7 nhóm kiểm server/build/so byte
BROWSER_HEADLESS=1 CHROMIUM_PATH=/đường/dẫn/chromium python3 tests/run_browser.py
python3 tools/tai_thao_v031.py --verify                                 # từ gốc repo: bằng chứng byte của nguồn
python3 tools/sinh_manifest.py games/v0.3.1 --check                     # manifest và sums khớp đĩa
npm run integrity                                                       # 88 hash của gói 0.3.1
```

Bộ Chromium là QA tùy chọn, cần Playwright + Chromium; không cần cho build hay cho chơi. Xem `docs/MAINTENANCE.md`.
