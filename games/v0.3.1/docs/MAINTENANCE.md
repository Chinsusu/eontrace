# Hướng dẫn bảo trì và nâng cấp

## Thay giá trị mà không lạc chỗ

| Việc muốn sửa | File bắt đầu | Kiểm tra kèm |
| --- | --- | --- |
| Quota củi/ngày, mùa đông | `simulation/ecology.js` | Dawn chỉ chạy một lần, full cap, save/load. |
| Loại gỗ, kích thước, tải | `simulation/materials.js` | Validate, migration, mesh, UI và trọng lượng. |
| Recipe lều | `WOOD_RULES.shelter` | Ba công đoạn, thiếu gỗ/sợi không mất đồ, công trình cũ. |
| Bề ngoài vật liệu | `world/resources.js` | Hình theo actual dimensions, không đổi ID/tọa độ. |
| Shader tuyết/băng | `render/shaders.js` | High/Low, glGetError trong test, snapshot simulation không đổi. |
| Trời/mây | `render/pipeline.js` | Link shader, độ sáng ban đêm, chất lượng thấp. |
| Cây/núi | `world/scene.js` | Giữ seed stream và fixture resource coordinates. |
| Hình thái cây, LOD, cache rừng | `world/tree-species.js`, `world/forest.js`, `render/tree-geometry.js` | `tests/trees.test.mjs`: 13-RNG, collider, quán tính LOD, cache ≤48 MB, một upload/frame, không đá mesh đang vẽ; `test.warmForest()` trong trình duyệt. |
| Tốc độ đi/nhảy | `core/config.js` | Collision, ground/ice, cảm ứng. |
| Nút túi/recipe | `ui/panels.js`, `ui/shell.html`, `styles/materials.css` | Command dùng chung, chữ không tràn mobile. |
| Save schema | `persistence/saves.js` | Fixtures v0.2/v0.2.1/v0.3, invalid import atomic. |

## Thêm loại vật liệu

Không chỉ thêm một nút. Xác định ID, dải thuộc tính, đơn vị, tải và vòng đời. Thêm rule và validator; lựa chọn spawn có seed; hình procedural; prompt/túi; action dùng; serialize/migration; test đủ và thiếu vật liệu. Nếu cần vật liệu không phải gỗ, tách domain riêng thay vì biến `WoodSystem` thành kho mọi thứ.

## Thêm hệ thống gỗ ướt

Đây là hướng mở rộng, **chưa triển khai**. Thêm độ ẩm có đơn vị và thời gian thay đổi; fuel nhận trạng thái item; drying không phụ thuộc frame render. Cần migration cho item cũ, phép thử ngủ/tải lại và tín hiệu UI. Không chỉ nhân fuel bởi random ở thời điểm đốt.

## Thêm thao tác chặt cây

**Chưa triển khai.** Cây cần ID, trạng thái, khối lượng tài nguyên hữu hạn và dữ liệu lưu. Luật hạ cây tạo các item có quan hệ nguồn gốc; renderer chỉ diễn chuyển động. Cần xem lại spawn củi gần cây bị chặt và ảnh hưởng công trình; không để một cây chết vẫn sinh củi vô hạn mỗi ngày.

## Kiểm thử khi phát triển

`npm run dev` phục vụ module, xem lỗi module/link trực tiếp. `npm run verify` tạo release. `npm run preview` kiểm tra đúng file sẽ bàn giao. Không thay một bản rồi chỉ test bản kia.

Browser suite dùng Python Playwright + Chromium, là công cụ QA tùy chọn, không phải dependency gameplay/build. Trên Linux có display hoặc Xvfb, chạy `python3 tests/run_browser.py`. Trên máy không có display (macOS), bật headless và trỏ vào Chromium đã cài:

```sh
BROWSER_HEADLESS=1 CHROMIUM_PATH="/đường/dẫn/tới/chromium" python3 tests/run_browser.py
python3 tests/run_servers.py
```

Runner mặc định `/usr/bin/chromium`, overriding bằng `CHROMIUM_PATH`; `tests/run_servers.py` chỉ cần `python3` và `node`. Trong môi trường bàn giao, suite chạy headless trên Chromium 159 + ANGLE/SwiftShader và đạt 54/54; `run_servers.py` đạt 7/7.

Runner mở một trang làm nóng GPU trước trang đo: trên Chromium macOS headless, WebGL context của trang đầu tiên trong một browser vừa khởi động bị báo `contextLost` (build 0.3.0 cũng mất khi đứng lượt đầu), còn hai ca kiểm sức khỏe context sẽ đo thứ tự khởi động driver thay vì đo game. `browser-results.json` có trường `startup` để môi trường hỏng không ẩn được sau ca khác.

Runner bơm adapter test cho localStorage, RAF, pointer lock và tắt audio để đo trạng thái xác định. Nó KHÔNG thay WebGL bằng mock. Vì môi trường kiểm thử chặn điều hướng URL, HTML release được nạp bằng `page.set_content`. Không dùng kết quả này để khẳng định mọi hạn chế file://, audio, fullscreen hay mobile GPU đã được thử.

## Khi build báo cú pháp không hỗ trợ

Packer chỉ nhận named import/export giới hạn. Không thêm default/alias/dynamic import rồi sửa generated HTML. Đổi cú pháp cho đúng phạm vi hoặc thay công cụ build có test hai chế độ. Dự án không có phụ thuộc npm nên không có lockfile dependency tại thời điểm này.

## Cổng tái tạo của gói 0.3.1

Vì 0.3.1 được bàn giao chỉ dưới dạng HTML một file, có hai cổng ở gốc repo mà 0.3.0 không có:

```sh
python3 tools/tai_thao_v031.py --verify                              # nguồn tái tạo + byte khớp bàn giao
python3 tools/sinh_manifest.py games/v0.3.1 --check                   # FILE_MANIFEST.json + SHA256SUMS.txt
```

Cổng thứ nhất dựng lại 32 module 0.3.0 từ bundle của chính nó rồi build và so byte, sau đó dựng 36 module 0.3.1 từ HTML bàn giao và so với cây nguồn đang commit; cả packer thật được gọi hai lần. Muốn đổi hình thái cây (ví dụ thu nhỏ nón thông ở mức near) thì phải chấp nhận build lệch baseline: đó là nội dung của bản 0.3.2, kèm ảnh chụp HTML mới trong `release/v0.3.2/`. Không sửa byte trong `release/` và không "chỉnh nguồn cho khớp" một baseline đã cũ.

Sau khi build lại, `FILE_MANIFEST.json` và `SHA256SUMS.txt` phải được sinh lại vì `dist/index.html`, `index.html`, `EONTRACE_v0.3.1.html` và `qa/` nằm trong danh sách hash: `python3 tools/sinh_manifest.py games/v0.3.1`, chạy *sau* build.

## Checklist pull request

Nêu thay đổi gameplay; dữ liệu bị ảnh hưởng; tương thích bản lưu; module sở hữu; các test mới; ảnh trước/sau nếu sửa render/UI; giới hạn chưa kiểm chứng. Không trộn đổi seed, physics, recipe và format save trong một sửa chữa thẩm mỹ khó rà soát.
