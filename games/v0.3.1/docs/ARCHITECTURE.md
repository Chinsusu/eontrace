# Kiến trúc EONTRACE v0.3.1

## Hai dạng phân phối, một nguồn

`src/` → `scripts/build.mjs` → `dist/index.html` và `EONTRACE_v0.3.1.html`. Bản phát triển ở `index.html` tải module/CSS riêng. Hai bản phát hành chứa cùng byte, không tải file ngoài. Không còn phải sửa game trong một chuỗi HTML nguyên khối.

Hiện có **36 module JavaScript**. Không dùng engine tải ngoài hoặc framework UI. Đây là refactor có kiểm soát từ prototype WebGL 2 hiện tại, chưa chuyển sang Babylon.js và chưa phải kiến trúc ECS. Không đưa lại toàn bộ logic vào một module “manager”.

## Bản đồ trách nhiệm

| Module | Trách nhiệm |
| --- | --- |
| `core/runtime.js` | Đối tượng context ứng dụng, import tường minh. |
| `core/platform.js` | Canvas, WebGL2, hỗ trợ nền tảng, truy cập DOM gốc. |
| `core/config.js` | Cấu hình bản đồ, di chuyển, save key. |
| `core/math.js` | Vector, matrix, phép toán và RNG của cảnh cơ sở. |
| `world/terrain.js` | Độ cao mặt đất, hồ băng, geometry địa hình. |
| `world/scene.js` | Núi, đá, điểm trại, seed cảnh và template tài nguyên cũ; `pineTree` giữ nguyên 13 bước RNG cũ rồi đăng cây sang `forest.js`. |
| `world/resources.js` | Adapter sinh thái ↔ mesh/đối tượng nhặt, spawn hợp lệ và đồng bộ node. |
| `world/forest.js` | Rừng: descriptor cây, chunk 32 m, cache GPU LOD có trần, batch vẽ mức xa và proxy bóng. Không collider, không RNG gameplay, không save. |
| `world/tree-species.js` | Mô tả cây đông thuần túy theo seed vị trí: hình thái cành, LOD + quán tính ngưỡng, test nằm trong tầm nhìn. Không runtime, không DOM, không GPU. |
| `render/geometry.js` | Builder procedural và buffer/VAO/draw primitives. |
| `render/tree-geometry.js` | Dựng mesh một cây từ descriptor: thân, rễ, cành, tán kim, nón; ba mức LOD. |
| `render/tree-shapes.js` | Hình học thấp cho cây: ống, quad mượt, chùm kim, mũ tuyết, nón. Không state. |
| `render/pipeline.js` | Chương trình GPU, sky shader, framebuffer bóng. |
| `render/shaders.js` | Shader vật thể: tuyết, băng, ánh sáng và bóng. |
| `render/effects.js` | Tuyết rơi, vệt chân, lửa và vật cầm tay. |
| `render/frame.js` | Resize, shadow pass, render pass, requestAnimationFrame; mỗi frame gọi `prepareForestView` + `drawForest` (Kind 4) và proxy bóng rừng trong shadow pass. |
| `simulation/ecology.js` | RNG sinh thái, bình minh, quota, gốc cỏ và dữ liệu sinh thái. Không DOM. |
| `simulation/materials.js` | Kích thước, công thức, lựa chọn/tiêu vật liệu, bẻ và chuyển củi cũ. Không DOM. |
| `simulation/environment.js` | Ngày giờ, thời tiết, định dạng thời lượng. |
| `simulation/survival.js` | Nhiệt, nghỉ ngơi, nhiên liệu, tiến thời gian khi chơi. |
| `simulation/sleep.js` | Dự báo, nghỉ tăng tốc, tự thức và báo cáo. |
| `gameplay/rules.js` | Quy ước thời gian, số công trình và liên kết recipe. |
| `gameplay/state.js` | Khởi tạo player, game state, UI state và công trình đầu. |
| `gameplay/interactions.js` | Xác định mục tiêu và thực thi nhặt/xây/đốt/chế tạo/bẻ. |
| `gameplay/movement.js` | Di chuyển, va chạm, nhảy, trượt và tick chơi. |
| `construction/system.js` | Vị trí preview, đặt/đổi công cụ, nhận diện mái che. |
| `construction/geometry.js` | Mesh công trình, cọc đường và khung xem trước. |
| `persistence/saves.js` | Serialize, validation, migration, apply, local save. |
| `audio/synth.js` | Tiếng động/gió tổng hợp bằng Web Audio. |
| `ui/feedback.js` | Thông báo và nhật ký. |
| `ui/hud.js` | HUD, mục tiêu, trạng thái tương tác, menu. |
| `ui/panels.js` | Túi, bảng vật liệu, recipe, nhiên liệu và nhật ký. |
| `input/session.js` | Start/pause, pointer lock và giải phóng input. |
| `input/controls.js` | Keyboard, pointer, touch, nút UI, import/export. |
| `app/diagnostics.js` | Nạp tiến trình ban đầu, API snapshot, test hooks có điều kiện, bootstrap frame. |
| `main.js` | Composition root với thứ tự khởi tạo và lỗi khởi động. |

`src/ui/shell.html` là template DOM; `src/styles/game.css` giữ bố cục nền, `materials.css` bổ sung giao diện v0.3. Cây nguồn không cần thư mục ảnh hoặc font.

## Khởi tạo

```text
platform → terrain → scene → pipeline → state → resources
         → audio → HUD → controls → frame setup → diagnostics/load/start-loop
```

Module không được chạm runtime chưa khởi tạo ở top level. Các hàm khai báo trước và gọi theo composition root. Hiện vẫn có phụ thuộc vòng giữa các adapter UI/gameplay/save; chúng được nạp bằng module và chỉ gọi sau init. Không tuyên bố đồ thị phụ thuộc hoàn toàn một chiều. Nâng cấp tiếp nên đưa event/command boundary vào trước khi thêm NPC hoặc multiplayer.

## Quyền sở hữu trạng thái

| Nhóm state | Nơi quyết định/ghi chính | Nơi đọc hoặc phản chiếu |
| --- | --- | --- |
| `player`, `state` | state khởi tạo; movement, survival, interactions thực thi command | renderer, HUD, save |
| `ecology` | ResourceEcology; resources làm adapter | material assignment, resource meshes, nhật ký |
| `woodItems`, `fiber` | WoodSystem command; pickup adapter | recipe UI, save, HUD |
| `shelters`, `markers`, `placement` | construction, interactions; persistence khi restore | geometry, weather protection, UI |
| `forest` (trees, chunks, cache, stats) | forest.js sở hữu; tree-species sinh descriptor thuần | frame, diagnostics; không gameplay, không save |
| Mesh, shader, shadow, view matrix | render và world geometry | frame, diagnostics |
| keys/stick/pointer | input | movement |
| `uiPanel`, sleeping | panels và sleep | tick, input, HUD |
| save settings | persistence; user settings command | renderer, audio |

Persistence được phép thay nguyên state sau validation. Không để UI mutate trực tiếp `woodItems`; nó gọi command. Shared context là sự thỏa hiệp cho bản nhỏ, không phải lời mời mọi module ghi mọi trường.

## Luồng nhặt và dựng

```text
E / touch
  → findTarget
  → check tải mang hoặc yêu cầu công đoạn
  → ResourceEcology.harvest / WoodSystem.consume
  → cập nhật state một lần
  → sync resource mesh / rebuild structure mesh
  → thông báo + HUD + save
```

Nhặt giữ cùng ID và kích thước từ node sang inventory. Gỗ đã lấy không còn active trên đất. Sinh thái tạo ID mới cho cành rơi sau. Khi dựng, consume trả danh sách ID đã dùng; thất bại trả lý do mà không mất đồ.

## Render không quyết định kết quả sinh tồn

Địa hình giữ tọa độ/độ cao cũ; nâng đồ họa chỉ đổi normal, material, sky, tree mesh và shadow filtering. Vị trí resource template được so với fixture cũ, tránh việc sửa số lần gọi random của tán cây làm đổi toàn bộ map tài nguyên.

Rừng 0.3.1 là lớp hình ảnh thuần: descriptor cây lấy hạt giống từ vị trí/chiều cao (`winterTreeSeed`), không đọc và không advance RNG gameplay; `pineTree` vẫn tiêu đúng 13 giá trị RNG cũ nên bản đồ tài nguyên của seed cũ dựng lại y hệt. Collider thân giữ công thức 0.3.0; rễ và tán không cản đường. Cache GPU chi tiết chặn ở `TREE_RULES.maxCacheBytes` (48 MB), tối đa một lượt upload mỗi frame, eviction theo lượt dùng cuối và không giải phóng mesh frame đó đang vẽ. Bóng rừng vẽ từ chunk mức xa cố định để đổi LOD không làm thay đổi shadow pass.

Shadow 2048×2048 và lọc PCF 3×3; mức Low tắt bóng. Băng phản xạ xấp xỉ bầu trời, không có planar reflection. Tránh gọi renderer là mô phỏng vật lý: nó chỉ hiển thị trạng thái.

## Giới hạn build và nâng cấp

Packer gộp các named module trong thứ tự `scripts/modules.json`, xóa cú pháp import/export được hỗ trợ và đóng IIFE strict. CSS/HTML được nhúng. Nó không tree-shake, không minify, không có sourcemap hoặc hỗ trợ npm imports. Comment `SOURCE: ...` còn trong release để tìm về file gốc.

Muốn chuyển sang bundler phổ biến hoặc TypeScript phải giữ test fixture, hai đường chạy và compatibility save. Không dùng thao tác đó để thay gameplay đồng thời mà chưa kiểm soát.

## Provenance của cây nguồn 0.3.1

Khác 0.3.0 (nguồn đi kèm gói bàn giao), 0.3.1 chỉ được phát hành dưới dạng HTML một file. Cây `src/` + `scripts/` của gói này do `tools/tai_thao_v031.py` ở gốc repo tái tạo từ HTML bàn giao: tách bundle theo dấu `// SOURCE:`, suy dòng import (tên đọc tự do mà duy nhất một module khác khai báo) và export (mọi declaration cột 0 đều export — đo trên 32 module 0.3.0, 0 ngoại lệ), đặt lại layout đúng khuôn packer. Dụng cụ hiệu chuẩn trên chính 0.3.0: dựng lại 32 module 0.3.0 chỉ từ bundle của nó, build bằng packer thật, khớp `dist/index.html` từng byte; 31/32 file khớp nguồn thật từng byte (file còn lại lệch đúng số dòng trắng sau khối import — thông tin mất trong bundle, build vẫn giống byte). Với 0.3.1, chuẩn chốt là build từ nguồn tái tạo khớp byte với HTML bàn giao; 36/36 module link sạch và 53 test Node đạt.
