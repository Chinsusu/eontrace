# Kiểm thử v0.2

37/37 phép kiểm tra chức năng tự động đã đạt. Đã xem lại ảnh chụp desktop và màn hình cảm ứng 390 × 844, gồm bố cục điều khiển sau cùng.

Môi trường: Chromium, WebGL 2 với dựng hình phần mềm qua ANGLE, Playwright. HTML được nhúng trong trang kiểm thử; không phải số đo FPS trên thiết bị chơi thật. Kịch bản kiểm thử dùng các hook chỉ mở khi `?test=1`, để bố trí trạng thái và tăng tốc thời gian.

Vì trang nhúng không có origin lưu trữ, kiểm tra ghi/khôi phục dùng localStorage giả trong harness. Đã kiểm tra API tuần tự hóa/khôi phục của game, dữ liệu tài nguyên và công trình, từ chối bản lưu sai và tải xuống JSON thật. Chưa xác minh mọi hành vi lưu file:// trên mọi trình duyệt. File phát hành dùng localStorage gốc và có cơ chế báo lỗi/fallback xuất JSON.

Chưa thử trên điện thoại vật lý, Safari, Firefox hoặc GPU người dùng. Không cam kết FPS cụ thể.

## Kết quả

- PASS: WebGL2 startup
- PASS: WASD moves player
- PASS: Jump and land on terrain
- PASS: Ice retains movement inertia
- PASS: Pick wood removes persistent resource
- PASS: Pick dry fibre
- PASS: Full inventory never deletes resource
- PASS: Campfire consumes exactly 3 wood
- PASS: Inventory pauses world time
- PASS: Craft torch consumes 2 wood and 1 fibre
- PASS: Torch lights near campfire
- PASS: Lit torch consumes its own fuel
- PASS: Doused torch keeps remaining fuel
- PASS: Build all three shelter stages
- PASS: Prevent building on lake ice
- PASS: Blueprint can rotate
- PASS: Valid open ground for new shelter
- PASS: Place new blueprint without consuming construction materials
- PASS: Place persistent trail marker
- PASS: Completed shelter provides protection while inside
- PASS: Sleep plan offers 3 choices
- PASS: Sleep advances 2 world hours
- PASS: Fire runs out during sleep
- PASS: Sleep ends with consequence report
- PASS: Dangerously cold sleeper wakes early
- PASS: Prepared player reaches dawn
- PASS: Old footprints fade but markers remain
- PASS: Reload restores shelters, markers, torch and journal
- PASS: Collected resources stay gone after reload
- PASS: Reload restores correct player position
- PASS: Corrupt save rejected without mutation
- PASS: Export JSON download works
- PASS: Touch controls appear on mobile
- PASS: Emulated joystick moves player
- PASS: Mobile inventory opens by touch
- PASS: No horizontal page overflow on mobile
- PASS: No JavaScript or shader errors
