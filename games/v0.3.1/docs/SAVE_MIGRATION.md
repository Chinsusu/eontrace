# Bản lưu và chuyển đổi

## Phiên bản

App v0.3.0 xuất JSON `version: 4`, `appVersion: '0.3.0'`; app v0.3.1 xuất `version: 4`, `appVersion: '0.3.1'` — **schema không đổi**, chỉ số phiên bản tăng. Số schema và số phiên bản game là hai khái niệm khác nhau. Bản 0.3.1 nhận schema2 (v0.2), schema3 (v0.2.1) và schema4 (0.3.0 và 0.3.1) cùng seed bản đồ 40821. Không nhận trực tiếp v0.1.

Vùng lưu `eontrace.whitevalley.v030` được 0.3.1 dùng tiếp, không tạo khóa mới; hai bản 0.3.0/0.3.1 trong cùng origin đọc chung một tiến trình. Loader thử vùng mới trước, rồi vùng v0.2.1/v0.2 trong cùng origin khi đọc được. Không ghi đè khóa cũ. Hành vi vùng lưu khi mở các file ở vị trí khác nhau phụ thuộc trình duyệt: dùng xuất/nhập JSON để chủ động.

## Quy tắc không mất tiến trình

| Dữ liệu cũ | Kết quả |
| --- | --- |
| `wood: n` không có kích thước | n thanh branch, 1,25 m × 4,5 cm, ID `legacy:0...`. |
| Sợi, tọa độ, thời gian, nhiệt, nghỉ | Giữ dữ liệu hợp lệ trong giới hạn schema. |
| Công trình đã làm | Giữ stage, không yêu cầu trả lại nguyên liệu theo recipe mới. |
| Vật đã nhặt | Giữ trạng thái taken/active; không hồi tài nguyên. |
| Mốc sinh thái v0.2.1 | Giữ seed, pulse, history, totals và node ID. |
| V0.2 chưa có ecology | Tạo lớp sinh thái bao quanh tài nguyên cũ với pulse tại thời điểm nhập. |
| Đồ vượt 28 ô mới | Giữ toàn bộ; chặn nhặt mới cho đến khi giảm tải. |

Không cấp miễn phí cọc dài để bù recipe mới. Không phát bù củi cho các bình minh trước migration. Không áp dụng gói bảo đảm vật liệu mở đầu cho tiến trình cũ.

Giới hạn nhận 56 wood items ở schema4 để hỗ trợ trường hợp 28 thanh cũ được bẻ thành 56 cành. Đây là hàng rào dữ liệu, không phải sức chứa chơi mới. Sợi có giới hạn riêng. Không tự drop bớt để ép vừa28.

## Validation trước apply

Kiểm tra finite number, seed, tọa độ trong vùng, phút game, giới hạn node/công trình, loại gỗ, ID và kích thước. ID inventory không trùng nhau. Item trên node phải có ID khớp `wood:<node.id>`. Item đã nằm trong inventory không được đồng thời còn active trên đất.

Chỉ copy trường được cho phép. Validation hoàn thành trước khi ghi `runtime`; file hỏng trả lỗi nhưng game đang chơi không đổi. Vùng localStorage không khả dụng thì game vẫn chơi và cho xuất JSON thủ công.

## Quy trình nâng cấp của người chơi

1. Mở bản đang chơi cũ, I → Xuất bản lưu. Giữ file đó như bản sao dự phòng.
2. Mở `EONTRACE_v0.3.1.html`, bắt đầu hoặc tiếp tục, I → Nhập bản lưu.
3. Kiểm tra nhật ký chuyển đổi, hành trang, thời gian và công trình.
4. Xuất thêm bản schema4 sau khi xác nhận. Không xóa file cũ ngay.

## Khi thay cấu trúc ở phiên bản sau

Tăng schema khi hình dạng dữ liệu hoặc ý nghĩa fields thay đổi. Tạo migration tường minh và fixture của bản mới/cũ. Thay dải kích thước mà không migration sẽ khiến item cũ ngoài dải bị từ chối, nên phải có chiến lược lưu giữ. Không đổi seed/độ cao địa hình im lặng; nó có thể đưa công trình cũ vào vị trí khác.

0.3.1 là ví dụ ngược đáng noi: thay toàn bộ lớp cây nhưng không tăng schema, vì rừng dựng lại tất định từ seed thế giới và descriptor không phải dữ liệu người chơi. Điều kiện để được như vậy: không đổi số lần gọi RNG gameplay của `pineTree` (test Node ghim hợp đồng 13 bước), không đổi công thức collider, không thêm trạng thái play vào renderer.

Không có backend, chữ ký bản lưu hoặc cơ chế chống sửa save ở bản chơi đơn này. Validation giữ dữ liệu đúng dạng, không phải anti-cheat.
