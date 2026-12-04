# EONTRACE · Coding Standard v1.0

Áp dụng từ game v0.3.0. Ngày: 04/12/2026. Tài liệu này là quy ước thực thi và review, không phải tuyên bố mọi quy ước đã được lint tự động.

## 1. Ưu tiên

Bảo toàn tiến trình → luật nhất quán → tính dễ đọc → khả năng kiểm thử → tối ưu có số đo. Không hy sinh dữ liệu của người chơi để làm bản cập nhật trông sạch hơn.

`src/` là nguồn chuẩn. `dist/index.html`, `EONTRACE_v0.3.1.html` và `index.html` được sinh bởi build. Không vá một bản HTML rồi bỏ quên nguồn. Mọi thay đổi phải được build lại và kiểm tra trước khi bàn giao.

## 2. Cách tổ chức module

Mỗi module có một trách nhiệm chính. Tách theo domain và lớp tích hợp, không tách tùy tiện mỗi hàm thành một file. Mục tiêu review: một file thường dưới 300 dòng; vượt 400 dòng cần xem lại trách nhiệm, không phải lỗi máy móc.

`simulation/ecology.js` và `simulation/materials.js` không import `runtime`, DOM, WebGL, localStorage, thời gian thật hoặc nguồn ngẫu nhiên không có seed. Chúng chỉ xử lý dữ liệu được truyền vào. Một số command cố ý sửa đối tượng đầu vào sau khi kiểm tra; “độc lập môi trường” không có nghĩa mọi hàm đều bất biến.

Lớp `world`, `gameplay`, `construction`, `simulation` còn lại kết nối luật với trạng thái ứng dụng. `render` đọc trạng thái và tạo hình. `ui` trình bày và chuyển ý định người dùng thành command. `persistence` là biên kiểm tra dữ liệu, không phải nơi phát tài nguyên tùy ý.

Các adapter hiện dùng chung `runtime` được import tường minh. Đây là bước chuyển khỏi file nguyên khối, chưa phải ECS hoặc dependency injection hoàn chỉnh. Bảng quyền ghi trong ARCHITECTURE phải được cập nhật khi thêm state. Không tạo thêm `window.player`, `window.world` hoặc biến toàn cục ngầm.

## 3. Quy ước mã

JavaScript ES modules, UTF-8, LF, thụt 4 dấu cách, dấu chấm phẩy. Ưu tiên dấu nháy đơn trong JS, template literal cho nội suy. CSS dùng custom properties cho các giá trị giao diện lặp lại. Đơn vị và màu phải có vai trò, tránh số không giải thích.

Tên file theo chức năng bằng chữ thường; hàm/biến `camelCase`; type/class `PascalCase`; cấu hình bất biến cấp module `UPPER_SNAKE_CASE`. Không viết tắt khó đọc trong gameplay mới. Các ký hiệu toán học ngắn chỉ dùng trong hàm toán, vector hoặc shader có ngữ cảnh rõ.

Hàm public có kiểu đầu vào/đầu ra bằng JSDoc khi hợp đồng không hiển nhiên. Comment giải thích điều kiện và lý do, không kể lại từng dòng. Thông báo cho người chơi bằng tiếng Việt; ID và tên kỹ thuật bằng tiếng Anh. Chuỗi dữ liệu không dùng làm ID dịch thuật.

Dùng `const` mặc định; `let` khi thật sự gán lại. Không `var`, không `eval`, không `new Function`. Không viết `catch {}` trống; lỗi dự kiến cần fallback cụ thể. Không nuốt lỗi bản lưu rồi tiếp tục dùng trạng thái nửa hợp lệ.

Nhánh mới dài hoặc dễ nhầm phải có ngoặc `{}`. Một số helper và guard ngắn được giữ từ bản cũ; refactor dần khi sửa liên quan, không thay toàn bộ chỉ để đổi định dạng. Hiện chưa cấu hình ESLint/Prettier và chưa bật type checking tự động cho JSDoc.

## 4. Hợp đồng đơn vị

| Dữ liệu | Quy ước |
| --- | --- |
| Vị trí, chiều dài, đường kính | Mét; trường kích thước ghi `lengthM`, `diameterM`. |
| Góc | Radian. |
| `state.minute` | Phút trong dòng thời gian gameplay, tính từ ngày 1. |
| Fuel và bước dt | Giây mô phỏng; chuyển sang phút game bằng `RULES.minutesPerSecond`. |
| Sức chứa | Ô tải trừu tượng, không phải kg. |
| Sinh thái | Seed nguyên không dấu, mã node bền vững và `lastPulse`. |

Không dùng `Date.now()` để làm cỏ lớn, lửa cháy hoặc củi rơi. Mô phỏng chỉ tiến theo đồng hồ game, kể cả khi ngủ. Đóng game không âm thầm tiêu hao làng. Thời gian thực chỉ phục vụ UI/RAF, tạo seed ban đầu hoặc thao tác trình duyệt.

## 5. Nguồn cấu hình chuẩn

- `core/config.js`: bản đồ, điều khiển, vị trí trại, khóa lưu.
- `gameplay/rules.js`: tốc độ thời gian, giới hạn công trình, tuổi thọ đuốc.
- `simulation/materials.js`: loại gỗ, kích thước, sức chứa, nhiên liệu và công thức.
- `simulation/ecology.js`: quota ban đầu, bình minh, mùa và sinh trưởng.

Không nhân bản cùng một ngưỡng ở UI, tương tác và save validator. UI lấy công thức từ domain. Thay đổi ngưỡng hợp lệ của vật phẩm là thay đổi tương thích bản lưu: phải quyết định migration hoặc grandfathering, không để vật phẩm cũ bỗng vô hiệu.

## 6. Ngẫu nhiên và tính lặp lại

Luật gameplay dùng RNG có seed. Tạo seed chiến dịch chỉ một lần ở biên nền tảng, rồi lưu lại. Mỗi món gỗ có kích thước được suy ra từ seed và ID, sau đó lưu như dữ liệu.

Không để số lần gọi random cho chi tiết cây ảnh hưởng vị trí tài nguyên hoặc vật phẩm cũ. Có fixture vị trí cũ để kiểm tra điều này. Các hiệu ứng âm thanh không ảnh hưởng gameplay có thể dùng random riêng. Tải lại không được quay số gỗ, nhân đôi đợt 06:00 hoặc phát bù những ngày trước migration.

Cùng trạng thái và cùng hành động phải cho cùng kết quả trong các domain đã xác định. Mô phỏng chuyển động hiện là bước thời gian có giới hạn dt, không tuyên bố deterministic lockstep cho multiplayer.

## 7. Command vật liệu phải nguyên tử

Luồng chuẩn: **đọc yêu cầu → chọn vật hợp lệ → kiểm tra toàn bộ chi phí → commit một lần → đồng bộ mesh/UI → lưu**.

`WoodSystem.plan()` không tiêu vật phẩm. `consume()` chỉ sửa khi đủ cả gỗ và sợi. Không trừ ba cọc rồi mới phát hiện thiếu cọc thứ tư. Không cho UI tự xóa vật phẩm sau khi hiển thị thành công.

ID vật phẩm là danh tính bền vững, không dùng chỉ số trong mảng. Nhặt chuyển đúng vật từ đất sang túi; không tạo một bản sao cùng tồn tại. Bẻ tạo hai ID con khác nhau và không tăng tổng năng lượng. Không dùng `wood++` chung để né kiểm tra kích thước.

## 8. Bản lưu và dữ liệu không tin cậy

Kiểm tra phiên bản, seed, tọa độ, thời gian, số lượng, ID, kích thước hữu hạn và giới hạn mảng trước khi ghi state. Chỉ lấy các trường được phép. Không `Object.assign(runtime, JSON.parse(...))`.

Trình tự: parse vào dữ liệu tạm → validate toàn bộ → migrate → apply. Nếu lỗi, state đang chơi phải không đổi. Không dùng chuỗi bản lưu làm HTML. Dùng `textContent`/DOM creation cho nhật ký, danh sách và thông báo dữ liệu.

Snapshot phải sao chép dữ liệu lồng nhau có thể thay đổi. Schema mới cần fixture schema cũ và kiểm thử round trip. Không “nâng cấp” bằng reset. Vật phẩm vượt tải do migration phải giữ lại, giải thích cho người chơi, chặn nhặt mới thay vì âm thầm vứt đồ.

## 9. Render và tài nguyên GPU

Luật không phụ thuộc số frame hoặc chất lượng hình ảnh. Renderer không tự thêm củi, thay recipe hoặc chạy đồng hồ sinh thái. Shader chỉ làm bề mặt trông khác đi, không được dời vị trí vật cần tương tác.

Tạo mesh tĩnh một lần; sửa khi dữ liệu thay đổi. Xóa buffer/VAO khi thay hoặc loại bỏ. Tách hiệu ứng động khỏi mesh thế giới. Không `getError`, `readPixels`, truy vấn đồng bộ GPU trong mỗi frame sản phẩm; dùng diagnostics/QA có chủ đích.

Có nhánh chất lượng thấp. Giới hạn độ phân giải theo device pixel ratio. Thêm hiệu ứng phải thử cả Low và High; mô phỏng không được đổi theo mức chất lượng. Không tuyên bố 60 FPS nếu chưa đo trên thiết bị đích.

## 10. UI và input

Keyboard và cảm ứng gọi cùng command, không có hai luật gameplay riêng. Modal khóa chuyển động và tạm dừng đồng hồ theo quy ước hiện tại. Giải phóng phím và pointer khi mất focus/pause để tránh nhân vật tự đi.

Thông báo thất bại phải nói điều kiện thiếu: loại, chiều dài, đường kính, sức chứa hoặc nguồn lửa. Không chỉ ghi “không thể”. Các giá trị phải được lấy từ luật đang chạy.

Nút chọn có trạng thái focus và `aria-pressed` khi phù hợp. Nội dung túi cuộn được trên màn hình nhỏ. Không dùng màu là cách duy nhất để phân biệt loại gỗ. Có tên, kích thước và hình dáng.

## 11. Quy ước build hiện tại

Bản phát triển dùng native ES modules. Packer offline là công cụ nhỏ cho cú pháp giới hạn của dự án, không phải bundler tổng quát.

Hỗ trợ import named tương đối trên một dòng, export khai báo `const`, `let`, `function`, `class`. Không default export, import alias, dynamic import, module ngoài, export star hoặc side-effect import. Tên binding cấp module cần duy nhất trong bản gộp. Có module mới phải thêm vào `scripts/modules.json` và chạy kiểm tra.

Packer kiểm tra JS sau gộp, không tải package từ mạng. Khi kiến trúc cần vượt giới hạn này, thay bundler có kiểm thử và khóa phiên bản dependency; không thêm regex chắp vá mà không có test.

## 12. Kiểm thử và Definition of Done

Mỗi thay đổi luật có ít nhất một test thành công, một test bị từ chối và một bất biến. Với vật liệu: đúng loại nhưng sai kích thước; đủ gỗ thiếu sợi; thiếu vật liệu không bị trừ; split không tạo nhiên liệu; load không nhân đôi node.

Với save: schema hiện tại round trip, các schema cũ được hỗ trợ, file sai bị từ chối nguyên tử, đồ vượt tải giữ nguyên. Với render: shader link, framebuffer hợp lệ, không GL error, Low/High và ảnh chụp thật. Với UI: desktop, dọc và ngang; nút cảm ứng thực sự gọi action. Với renderer thuần hình ảnh (rừng 0.3.1): số bước RNG gameplay không đổi, công thức collider không đổi, descriptor không đọc RNG/DOM/GPU, cache GPU có trần và không giải phóng mesh đang được vẽ trong cùng frame.

Trước merge/bàn giao phải đạt:

1. `npm run verify`; không sửa generated HTML bằng tay.
2. Browser suite hoặc ghi rõ lý do chưa chạy và mức chưa xác minh. Mock GL không được gọi là kiểm thử hình ảnh thật.
3. Review trực quan các màn hình bị ảnh hưởng. Không chỉ dựa vào test width/height.
4. Cập nhật CHANGELOG, hướng dẫn, phiên bản/schema khi cần và các fixture tương ứng.
5. ZIP không chứa token, mật khẩu, `node_modules`, bản lưu cá nhân hoặc file font.
6. HTML đã bàn giao là ảnh chụp bất biến trong `release/<version>/` và baseline để so byte. Muốn đổi nội dung nhìn thấy thì phát hành bản mới kèm baseline mới; không sửa byte trong `release/` và không đổi nguồn để "cho khớp" một baseline cũ đã sai.

## 13. Mức tự động hiện có

`npm run check` xác nhận toàn bộ 36 module được liệt kê đúng một lần; cú pháp; liên kết import; không eval/new Function; không import alias; các domain độc lập không chạm môi trường. Nó chưa chứng minh mọi dependency luôn đúng kiến trúc, chưa thay thế review và chưa đo độ phủ dòng/nhánh.

53 test Node và 54 test trình duyệt là số trường hợp trong lần bàn giao 0.3.1 (bản 0.3.0 bàn giao 42 và 49); đó là số ca, không phải tỷ lệ coverage. Báo cáo phải phân biệt native WebGL, render phần mềm, giả lập kích thước màn hình và thiết bị thật.

Riêng gói 0.3.1 còn hai cổng mà 0.3.0 không cần, vì nguồn của nó do dụng cụ tái tạo từ HTML bàn giao: `python3 tools/tai_thao_v031.py --verify` (dựng lại 32 module 0.3.0 từ bundle rồi so byte, và kiểm cây 0.3.1 đang commit build đúng HTML bàn giao) và `python3 tools/sinh_manifest.py games/v0.3.1 --check` (manifest và sums khớp nội dung trên đĩa). Hai lệnh đó ở gốc repo, chạy được trên Linux lẫn macOS.
