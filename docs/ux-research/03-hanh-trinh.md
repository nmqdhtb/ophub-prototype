# Từ hành trình đến quyết định thiết kế

[Đọc sáu bản đồ chi tiết](04-persona.md) · [Sổ nguồn](01-nguon.md) · [Kế hoạch thực địa](02-thuc-dia.md) · [Tổng quan](README.md)

**Khuyến nghị ưu tiên:** Thử cùng một hồ sơ với hai người ở hai vai trò khác nhau (ứng viên và người tuyển), rồi hỏi riêng từng người: “Lúc này ai còn sửa hoặc thay đổi được gì?”. Nếu hai bên trả lời lệch nhau, nhóm thiết kế sẽ thấy ngay chỗ cần giải thích rõ hơn. Đây mới là giả thuyết rút ra từ đặc tả, chưa có số liệu thực tế tại VinUni.

## Bản đồ so sánh sáu vai trò

Đọc theo hàng ngang để theo dõi hành trình của từng người; đọc theo cột dọc để thấy các điểm vướng lặp lại giữa các vai trò. Chữ in đậm đánh dấu bước có nguy cơ gây lỗi khó sửa hoặc khiến người dùng bỏ dở.

| Chân dung | Bắt đầu | Chuẩn bị | Quyết định | Khi có thay đổi | Kết thúc có thể kiểm chứng |
|---|---|---|---|---|---|
| [An · Sinh viên](04-persona.md#sv) | Mở tin bạn gửi | Đối chiếu lịch, điều kiện | Chọn đúng CV | **Mất phản hồi khi nộp** | Tìm đúng mã và quyền sửa |
| [Minh · Giảng viên](04-persona.md#gv) | Tìm tin mình phụ trách | Lọc, mở đọc | Bắt đầu xét hoặc chốt | **CV đổi cùng tên tệp** | Chốt đúng bản, dừng nếu đã rút |
| [Hương · CBNV](04-persona.md#nv) | Nhận yêu cầu tuyển | Thống nhất hạn | Gửi duyệt | **Đổi hạn sau công bố** | Phân biệt hồ sơ hai đợt |
| [Linh · Đại diện](04-persona.md#dd) | Chọn vai trò | Kiểm tra đơn vị | Đăng và xét tin mình | **Hết quyền trước hạn tin** | Quay lại phần cá nhân, biết ai xử lý tiếp |
| [Phương · Kiểm duyệt](04-persona.md#kd) | Chọn hàng chờ | Xác minh độc lập | Đối chiếu bằng chứng | **Tin đổi khi đang kết luận** | Phân biệt kết luận và hiệu lực với tin |
| [Khánh · Quản trị](04-persona.md#qt) | Tra tài khoản | Xác định phạm vi | Thu hồi | **Không có người nhận hợp lệ** | Biết tin nào đã giao, tin nào còn chờ |

## Ba điểm giao cần thử từ cả hai phía

### 1. An ↔ Minh · Cùng một hồ sơ, hai cách hiểu về “đã xem”

| Sự kiện mẫu | An có thể làm gì? | Minh có thể làm gì? | Dấu hiệu hiểu nhầm |
|---|---|---|---|
| Minh chỉ mở CV, tin còn nhận, hồ sơ Đã nộp | Sửa hoặc rút | Đọc, chủ động bắt đầu xét hoặc chốt | Một trong hai nghĩ mở tệp đã khóa sửa |
| An đổi CV trước khi Minh chốt | Xem bản đã cập nhật cùng mã | Cần đọc lại bản mới trước khi chốt | Minh chỉ kiểm tra tên tệp |
| Minh bắt đầu xét | Không sửa, còn rút khi chưa có kết quả | Ra quyết định trên bản hợp lệ | An muốn rút để sửa rồi nộp lại |
| An rút trước khi chốt | Không nộp lại trên tin này | Chỉ còn trạng thái Đã rút | Minh tìm danh tính bằng liên kết cũ |

**Cách thử** · Dùng tài khoản mẫu độc lập và hai lượt khác dữ liệu. Một lượt kết thúc bằng quyết định, lượt kia bằng rút. Tránh hỏi dẫn dắt kiểu “Bạn có biết mở CV không khóa sửa không?”. Đối chiếu BS03, BS04, BS07, BS10.

### 2. Hương ↔ Phương ↔ An · Ai đang chờ ai?

Hương gửi duyệt chưa có nghĩa An có thể thấy tin. Phương mở tin khi còn hạn nhưng đến lúc duyệt thì quá hạn. Hương cần sửa trên cùng mã, gửi lại, đợi duyệt rồi mới chia sẻ. Nếu sau công bố đơn vị lại muốn đổi hạn, lần này phải tạo đợt mới theo CH-04. Hỏi cả ba bên vào từng thời điểm xem tin nào đang nhận và hồ sơ nằm ở đâu. Đối chiếu NT-03, NT-04, NT-15, BS05.

### 3. Linh ↔ Khánh ↔ Minh · Kết thúc nhiệm kỳ có ba kết quả riêng

| Việc vừa hoàn thành | Điều chưa thể suy ra | Người kiểm tra tiếp |
|---|---|---|
| Khánh cấp quyền cho đại diện mới | Đại diện mới được mở hồ sơ cũ | Linh chỉ rà tin mình phụ trách trong thời gian còn quyền |
| Linh hết quyền, tin tạm dừng | Mọi hồ sơ đã biến mất | Khánh kiểm tra QT03. An tra UT02, không dựa vào liên kết tin cũ |
| Khánh bàn giao cho Minh đủ điều kiện | Tin bị ẩn được mở lại hoặc tin hết hạn được nhận thêm | Minh kiểm tra TD02. Phương chỉ can thiệp nếu có căn cứ và quyền độc lập |

**Cách thử** · Cho một tin mở còn hạn và một tin ẩn. Yêu cầu từng bên chỉ ra tin nào còn nhận, ai xem được hồ sơ, ai cần hành động. Kiểm tra thêm khi không có người nhận. Đối chiếu NT-08, BS13, BS17, BS19.

## Danh sách cải tiến theo thứ tự nghiên cứu

Thứ tự ưu tiên dưới đây xét theo 3 yếu tố: mức độ hậu quả nếu làm sai, số vai trò bị ảnh hưởng và công sức thử nghiệm. Đây là thứ tự để kiểm chứng, không thay đổi phạm vi P0/P1. “Chi phí thấp” là chỉ chỉnh câu chữ hoặc sắp xếp lại nội dung sẵn có; “chi phí vừa” là cần phối hợp nhiều trạng thái hoặc màn hình. Nếu bản hiện hành đã giúp người dùng hoàn thành tốt thì giữ nguyên.

| Mã và điểm vướng | Điều P0 đã có | Biến thể khuyến nghị và lợi ích | Chi phí và nguy cơ | Bài thử và chỉ dấu |
|---|---|---|---|---|
| 1 · An và Minh hiểu khác nhau về quyền sửa | UT03, TD04, D05 có quy tắc khóa sửa và đọc lại | Đặt lời giải thích đối xứng ở hai phía. Khi có thay đổi, chuyển tiêu điểm về phần cần đọc lại để tránh chốt nhầm | Vừa. Quá nhiều cảnh báo làm người dùng bỏ qua | A+B · Số cặp dự đoán đúng ở cả hai phía, số lần cố chốt bản cũ |
| 2 · Linh nhầm hạn quyền với hạn tin | H01 có hạn quyền, TD02 có trạng thái tin | Đặt hai mốc có nhãn riêng cạnh nhau ở phần quản lý khi hạn quyền đến trước. Giúp nhận ra việc cần phối hợp sớm | Thấp nếu đã có dữ liệu đúng quyền. Tránh hiển thị thông tin nội bộ trên CH02 | D · Số người dự đoán đúng ngày mất quyền và người có thể nhận |
| 3 · Khánh dừng sau khi thu hồi | QT02 đã có đường đến QT03 | Ngay trong phản hồi D11, nêu việc vừa hoàn tất và đưa lối xem tin chờ lên trước khi có ảnh hưởng. Sau D12 nêu trạng thái còn giữ | Vừa. Số lượng có thể cũ, không gắn số nếu chưa xác minh lại | F · Số tin bỏ sót và lần chọn sai người. Tính dừng đúng là thành công |
| 4 · Phương nhầm bản làm căn cứ với bản bị tác động | KD04 đã có hai bản và thời điểm | Trong D10 chia hai dòng “Căn cứ kết luận” và “Tác động lên nội dung hiện tại”. Chỉ áp dụng khi có tin đăng | Vừa. Dễ lộ thông tin nếu sao chép bằng chứng vào thông báo | E · Số lần định ẩn nhầm bản đã sửa và số lần xác định đúng căn cứ |
| 5 · An không biết lần gửi đã được lưu | UT-02 và DC-03 kiểm tra bản ghi trước khi thử lại | Dùng một vị trí hiển thị tiến trình, kết quả hoặc cách kiểm tra. Giảm việc gửi lặp do lo mất hồ sơ | Vừa. Tránh tuyên bố thành công khi chưa xác minh | A · Tách hai nhánh có và chưa có bản ghi, đo số lần bấm lại và tìm đúng mã |
| 6 · Hương tạo lại nhầm đợt | TD02 phân biệt sửa liên hệ và tạo mới | Đặt mô tả hậu quả bên từng lựa chọn, nêu hồ sơ thuộc tin cũ trước khi đóng | Thấp. Dễ làm màn hình dày chữ | C · Đếm nháp thừa và lần xác định đúng tin giữ hồ sơ |
| 7 · An mất thời gian đọc tin không phù hợp | CH02 có thông tin theo CH-05 | Thử nhóm điều kiện trước phần mô tả dài. Nếu lịch chưa rõ, không tự suy diễn từ tổng số giờ | Thấp. Có thể đẩy nội dung công việc xuống quá xa | A · Đo thời gian tới quyết định có căn cứ, không lấy số nộp làm thước đo duy nhất |
| 8 · Thành viên nhầm hẹn với đã giao, báo cáo với chặn | DO04, D07, D06, D08 tách các thao tác | Nêu kết quả trực tiếp dưới lựa chọn, thử lời nhắc mở lại sau lỡ hẹn và giải thích báo cáo không chặn người nhắn | Thấp. Không gây áp lực phải liên hệ lại | G · Đếm lần hoàn tất nhầm, dự đoán đúng ai còn nhắn được và ai đọc được bằng chứng |

### Mẫu câu cần thử, chưa thay đổi nhãn chính thức

- **TD04** — “Mở hồ sơ vẫn cho phép ứng viên sửa nếu tin còn nhận. Khi bạn bắt đầu xét, ứng viên sẽ không sửa được nữa.”
- **UT03 khi đang xét** — “Hồ sơ đang được xét nên bạn không thể sửa. Nếu rút, bạn sẽ không thể nộp lại cho tin này.”
- **TD02 sau công bố** — “Để đổi hạn, hãy tạo tin mới. Tin cũ sẽ đóng và giữ các hồ sơ đã nhận.”
- **D12 với tin ẩn** — “Sau bàn giao, tin vẫn bị ẩn. Người tiếp nhận chưa thể xem CV.”
- **D06** — “Báo cáo không chặn người gửi. Hãy kiểm tra các tin nhắn bạn chọn trước khi gửi báo cáo.”

## Cách quyết định sau vòng thử

1. Chạy bài gốc trước khi giải thích quy tắc. Dùng [phiếu quan sát](02-thuc-dia.md) và thêm mã cải tiến, phiên bản, dự đoán của bên còn lại và bằng chứng phản bác. Không thu CV hay nội dung trò chuyện thật.
2. Dùng cùng độ khó, đổi dữ liệu và đảo thứ tự hai bản giữa người tham gia. Kiểm tra VI/EN, bàn phím, điện thoại và máy tính. Đọc bảng bằng thứ tự văn bản, không dựa riêng vào màu. Nếu chỉ dùng thẻ tình huống, chỉ kết luận về cách hiểu.
3. Ưu tiên phương án giảm lỗi quyết định mà không làm tăng lỗi ở phía còn lại. Với mẫu nhỏ, báo số người trên số đã thử từng nhánh, giữ cả kết quả trái giả thuyết. Khi có dấu hiệu lộ dữ liệu, dừng tình huống, kiểm tra riêng DC-04 trước khi tiếp tục.
4. **Để PO xem xét nếu có bằng chứng** · Trường lịch làm việc có cấu trúc chỉ đáng thử sau khi xác nhận nhiều người phải hỏi lại dù đã đọc mô tả. Lợi ích là so lịch nhanh, chi phí là tăng dữ liệu phải nhập, dịch và duy trì. Trước mắt thử cách trình bày số 7. Không tự đổi quy định hạn, tự bàn giao, thêm quyền chia sẻ CV hay mở rộng bằng chứng chat.

[Quy tắc nghiệp vụ](../02-Business-Rules.md) · [Ca nghiệm thu](../01-PRD.md#acceptance) · [Màn hình](../05-Screen-Inventory.md) · [Luồng](../03-User-Flows.md#coverage)
