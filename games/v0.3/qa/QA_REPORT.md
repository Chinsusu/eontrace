# QA report · EONTRACE v0.3.0

Ngày: 04/12/2026. Trạng thái: các bộ kiểm tra được liệt kê dưới đây đều đạt. Không phải chứng nhận chạy tốt trên mọi thiết bị.

## Kết quả

| Lớp | Kết quả | Bằng chứng |
| --- | --- | --- |
| Module manifest, cú pháp, import, domain boundary | 32 module hợp lệ | `build-report.txt` |
| Node unit/domain cases | 42/42 | `unit-tests.txt` |
| Chromium integration/UI cases | 49/49 | `browser-results.json`, `browser-console.txt` |
| Dev server, preview và build lặp lại | 6/6 nhóm kiểm tra | `server-and-build-results.json` |
| Ảnh chụp kiểm tra | 10 PNG từ runtime thật | thư mục này |

Tổng 91 trường hợp logic/trình duyệt. Con số này không phải 91% coverage; chưa đo coverage dòng/nhánh. Kiểm tra server gồm MIME, file thiếu, HEAD, phương thức bị từ chối, release bytes và build deterministic.

## Những hành vi trọng tâm đã thử

Recipe khung từ chối cành nhỏ/thanh vừa; chấp nhận đúng cọc; thực thi cả ba bước; thiếu sợi không mất gỗ. Đúng label nhưng kích thước không đạt bị từ chối. Pick-up giữ kích thước, ngừng hiển thị node và tôn trọng số ô tải.

Fuel mặc định không đốt cọc, đổi loại có tác dụng; split không tăng tài nguyên hoặc fuel; đuốc dùng đúng vật liệu và châm gần lửa; marker dùng thanh vừa. Sinh thái không mọc cỏ mùa đông, xử lý bình minh đúng một lần, giữ trần đất và không quay lại vật đã lấy.

Save round trip giữ data; schema2/3 migrate; invalid save từ chối nguyên tử; overcapacity cũ không mất đồ. Fixture tọa độ legacy đúng từng vị trí sau khi đổi hình cây. Đi bộ, dấu chân, quán tính băng, ngủ và modal pause hoạt động trong ca kiểm thử. Low/High không đổi state và không gây lỗi GL. UI túi/công trình chạy ở viewport desktop, điện thoại dọc và ngang, chọn nhiên liệu qua nút touch.

## Môi trường

Node v22.16.0, npm10.9.2; Python3.13.5; Chromium144.0.7559.96 trên Linux/Xvfb. GPU API trả WebGL2 với ANGLE/Mesa llvmpipe (LLVM19.1.7, OpenGL4.5). Đây là thực thi GL bằng bộ dựng hình phần mềm, không phải mock các lệnh vẽ. Shader link và framebuffer hợp lệ; GL error cuối suite bằng0.

Bộ QA nạp nguyên bản HTML release vào page bằng `set_content`, có adapter test cho localStorage trong bộ nhớ, requestAnimationFrame, pointer lock và audio. Script chỉ bật test hooks trên bản HTML trong bộ nhớ; file phát hành không bị sửa. Session bình thường không có mutation hooks EONTRACE.test.

Vì môi trường kiểm thử chặn điều hướng URL, chưa kiểm tra trực tiếp thao tác double-click file://. HTTP dev/preview được kiểm tra riêng bằng request cục bộ. Native ES module graph được kiểm tra liên kết trong Node; browser suite chạy bundle phát hành. Không tuyên bố đã làm end-to-end browser navigation cho đường phát triển.

## Review ảnh

Ảnh ban ngày, túi vật liệu, trại ban đêm, băng, khung preview và các viewport cảm ứng được ghi từ WebGL thật. Đã kiểm tra trực quan các màn hình; sửa thanh cuộn sáng và gom hướng dẫn đặt lều vào một thẻ để tránh chồng khối. Các ảnh có hành trang/công trình được thiết lập bằng test hook để đưa game vào trạng thái cần kiểm tra; không phải ảnh AI hoặc bằng chứng một người đã hoàn thành ván bằng tay.

## Chưa xác minh

Chưa benchmark FPS, nhiệt máy, pin, GPU di động, Safari/Firefox, âm thanh thật hoặc pointer-lock thật. Chưa làm soak test nhiều giờ hoặc thử hàng nghìn ngày tương tác thực. Viewport giả lập không chứng minh tương thích mọi điện thoại.

Đồ họa vẫn low-poly; chưa physics tải trọng lều, gỗ ướt/chặt cây. Cấu hình Cloudflare có trong gói nhưng chưa deploy và chưa có liên kết tài khoản. Không có cloud save hoặc anti-cheat.

## Chạy lại

```sh
npm run verify
python tests/run_browser.py
```

Lệnh thứ hai yêu cầu môi trường QA riêng có Playwright/Chromium/display. Không cần các công cụ đó để chơi hoặc build. Xem docs/MAINTENANCE.md.
