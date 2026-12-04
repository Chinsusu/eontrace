# Quy luật vật liệu v0.3

Nguồn chuẩn: `src/simulation/materials.js` (`WOOD_RULES` / `WoodSystem`). Tất cả giá trị là quy ước gameplay, không phải hướng dẫn xây dựng ngoài đời.

## Danh tính và kích thước

```js
{
    id: 'wood:123',
    kind: 'pole',
    lengthM: 2.783,
    diameterM: 0.091
}
```

`id` bền vững, `kind` thuộc twig/branch/pole. Kích thước tính bằng mét, làm tròn tới 0,001. Hiển thị chiều dài hai số lẻ, đường kính bằng cm. Khi nhặt không random lại.

| Loại | Dài, m | Đường kính, m | Tải | Fuel, giây mô phỏng |
| --- | --- | --- | --- | --- |
| twig | 0.35–0.85 | 0.012–0.037 | 1 | 60 |
| branch | 1.05–1.65 | 0.035–0.055 | 2 | 150 |
| pole | 2.50–3.20 | 0.075–0.105 | 4 | 360 |

Tốc độ thời gian là 0,8 phút game/giây mô phỏng. Không có gió làm tăng tiêu hao, ba loại tương ứng khoảng 48 phút, 2 giờ, 4 giờ 48 phút game. Thời tiết thay đổi thời lượng thực tế. Fuel chưa được tính theo thể tích/độ ẩm từng khúc; hai cọc cùng loại dù dài khác nhau vẫn cùng fuel trong v0.3.

## Yêu cầu xây dựng

| Công đoạn | Gỗ | Tối thiểu dài / đường kính | Sợi |
| --- | --- | --- | --- |
| Khung | 4 pole | 2,5 m / 7,5 cm | 0 |
| Mái | 3 branch | 1,05 m / 3,5 cm | 1 |
| Vách | 2 branch | 1,05 m / 3,5 cm | 2 |

Tổng 4 cọc + 5 thanh + 3 sợi = 29 ô tải, hơn sức mang 28. Thực hiện từng công đoạn/chuyến đi. Chỉ có đúng loại chưa đủ; item phải qua ngưỡng kích thước. Khi có nhiều item đủ chuẩn, ưu tiên thanh ngắn hơn rồi theo ID để lựa chọn ổn định.

Đặt preview không mất đồ. Số thanh trang trí trong mesh không được hiểu là bộ đếm vật liệu vật lý 1:1; đây là recipe cho một cấu trúc mẫu. Chưa có tính sức chịu tải, đinh, mối buộc riêng hoặc sập đổ. Vì vậy không gọi bốn cọc và năm thanh là thiết kế lều thật.

## Các công thức khác

Nhóm lửa: 3 twig, min 0,3 m và 1 cm. Lửa đang cháy: một món đúng loại `state.fuelKind` mỗi lần E. Mặc định twig; không tự thay loại khi hết. Q đổi loại, túi có nút chọn và cảnh báo pole. Lửa đầy không lấy thêm gỗ.

Đuốc: 1 branch, min 1 m và 3 cm, cộng 1 sợi. Cọc đường: 1 branch cùng ngưỡng, không sợi. Các nhãn trong UI lấy từ rules; sửa công thức phải kiểm tra cả nút disabled và thông báo.

Bẻ: một branch → hai twig. Chiều dài mỗi phần = L/2 − 0,025 m, đường kính = D×0,6, ID thêm `:a` / `:b`. Tổng tải giữ 2, tổng fuel giảm 150→120. Đây là xử lý trừu tượng, chưa có thao tác dùng rìu hoặc mô phỏng thớ gỗ. Không có ghép ngược twig→pole.

## Sinh thái và xuất hiện

Giữ quota v0.2.1: 26–34 món đầu, 4–9 món mỗi 06:00 từ ngày 2, trần48, cần vị trí hợp lệ gần cây. Quota tính theo số món, không phải khối lượng hoặc tổng fuel. Vì vậy một ngày nhiều cọc có giá trị khác một ngày nhiều cành.

Loại tự sinh xấp xỉ 50% twig, 33% branch, 17% pole theo RNG đã lưu, không phải số lượng cố định theo ngày. Seed và ID quyết định kích thước; vật cũ không bị quay số khi tạo vật mới.

Ngoại lệ cân bằng ván mới: 12 món đang active gần điểm khởi đầu nhất được gán 3 twig, 5 branch, 4 pole. Không tăng số node; kích thước vẫn random hợp lệ. Không áp dụng bổ sung này khi migrate tiến trình cũ.

Cỏ vẫn ngừng sinh trưởng trong mùa đông, không cộng “tín dụng tăng trưởng” giấu để bật lên khi load. Các mùa khác có dữ liệu chuẩn bị nhưng gameplay chưa chuyển mùa.

## Kiểm thử bất biến

- 20 cành nhỏ không làm được khung.
- Item được gắn nhãn pole nhưng ngắn hoặc mỏng không đạt recipe.
- Thiếu sợi không được mất gỗ.
- Nhặt không sinh bản sao trên mặt đất.
- Chọn twig không đốt pole khi twig hết.
- Bẻ không tăng tải, chiều dài hoặc fuel.
- Qua bình minh không đổi kích thước các món đang tồn tại.
- Export/import giữ nguyên kích thước, số loại và công trình.

Các hạn chế chủ động: chưa mang cọc trên vai; chưa thể đặt riêng một bó gỗ xuống đất; chưa chặt cây; cọc lớn rơi theo bộ sinh đơn giản, chưa có mô hình sức gió làm gãy từng nhánh. Không trình bày hệ này như mô phỏng sinh thái hoặc cơ học chính xác.
