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

Browser suite dùng Python Playwright + Chromium, là công cụ QA tùy chọn, không phải dependency gameplay/build. Trên Linux môi trường có display hoặc Xvfb, chạy:

```sh
python tests/run_browser.py
```

Runner mặc định `/usr/bin/chromium`, có thể dùng `CHROMIUM_PATH`. Trong môi trường bàn giao đã chạy dưới DISPLAY=:99 với Mesa phần mềm. Cần tự cài các công cụ QA khi máy phát triển chưa có; chúng không được đóng gói vào game.

Runner bơm adapter test cho localStorage, RAF, pointer lock và tắt audio để đo trạng thái xác định. Nó KHÔNG thay WebGL bằng mock. Vì môi trường kiểm thử chặn điều hướng URL, HTML release được nạp bằng `page.set_content`. Không dùng kết quả này để khẳng định mọi hạn chế file://, audio, fullscreen hay mobile GPU đã được thử.

## Khi build báo cú pháp không hỗ trợ

Packer chỉ nhận named import/export giới hạn. Không thêm default/alias/dynamic import rồi sửa generated HTML. Đổi cú pháp cho đúng phạm vi hoặc thay công cụ build có test hai chế độ. Dự án không có phụ thuộc npm nên không có lockfile dependency tại thời điểm này.

## Checklist pull request

Nêu thay đổi gameplay; dữ liệu bị ảnh hưởng; tương thích bản lưu; module sở hữu; các test mới; ảnh trước/sau nếu sửa render/UI; giới hạn chưa kiểm chứng. Không trộn đổi seed, physics, recipe và format save trong một sửa chữa thẩm mỹ khó rà soát.
