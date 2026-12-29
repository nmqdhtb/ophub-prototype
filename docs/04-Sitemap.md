# VinUni Opportunity Hub · Sitemap P0

**Bản 0.1 · Quý I/2027**  
[Mục lục](README.md) · [Danh mục màn hình](05-Screen-Inventory.md) · [User Flow](03-User-Flows.md) · [PRD](01-PRD.md) · [Nghiên cứu UX](ux-research/README.md)

## 1. Cấu trúc đã chốt với PO

1. Mọi thành viên đều có 5 mục chung: **Trang chủ, Cơ hội, Đồ cũ, Tin nhắn, Cá nhân**. Các mục nghiệp vụ bổ sung sẽ hiện tùy theo vai trò đang sử dụng.
2. **Ứng tuyển của tôi** và **Tin của tôi** nằm trong mục Cá nhân; đồng thời Trang chủ của mọi vai trò đều có lối tắt đến hai mục này.
3. **Chi tiết cơ hội và món đồ** mở thành khung bên cạnh danh sách trên máy tính, và mở thành trang riêng trên điện thoại. Mỗi tin có một liên kết chia sẻ duy nhất dùng chung cho cả hai thiết bị.

Trang chủ thay đổi tùy theo vai trò. Khi tài khoản có nhiều vai trò, người dùng chọn ở lần đầu và Hub nhớ vai trò gần nhất còn hiệu lực. Xem chi tiết điều kiện truy cập và chuyển vai trò tại [PX](02-Business-Rules.md#px). Tên mục nghiệp vụ, cách bố trí trên điện thoại, mã màn hình và URL dưới đây là đề xuất thiết kế.

## 2. Bản đồ tổng thể

Các đường nối thể hiện quan hệ điều hướng. Một màn hình có thể mở từ nhiều lối tắt. Mã lặp lại ở các sơ đồ luôn trỏ tới cùng một màn hình.

```mermaid
flowchart LR
 A["AC01 · SSO VinUni"] --> B["AC02 · Chọn vai trò khi cần"]
 A --> C["AC03 · Không thể truy cập"]
 A -->|Mở trang chủ và đã có vai trò phù hợp| H
 A -->|Liên kết hợp lệ, đủ quyền| LINK(["Đích được chia sẻ"])
 B -->|Liên kết còn hợp lệ và đủ quyền| LINK
 B -->|Không còn quyền| C
 B --> H["H01 · Trang chủ"]
 H --> CH["CH01 · Cơ hội"]
 H --> DO["DO01 · Đồ cũ"]
 H --> TN["TN01 · Tin nhắn"]
 H --> CN["CN01 · Cá nhân"]
 CN --> U["UT02 · Ứng tuyển của tôi"]
 CN --> T["CN02 · Tin của tôi"]
 H -.-> R{"Theo vai trò"}
 R --> P["Tuyển chọn"]
 R --> M["Kiểm duyệt"]
 R --> Q["Quản trị"]
```

**Cách đọc sơ đồ.** Các mũi tên thể hiện đường đi giữa các màn hình. Khi mở một liên kết cụ thể, hệ thống chia nhánh theo [UF01 và UF01a](03-User-Flows.md). Người dùng đã đăng nhập có thể mở thẳng liên kết hợp lệ mà không cần đi qua H01.

**Vào Hub.** AC01 chuyển hướng sang trang đăng nhập SSO VinUni và nhận lại kết quả (Hub không có trang đăng ký hay đặt lại mật khẩu riêng). Khi vào Trang chủ, nếu tài khoản chỉ có 1 vai trò hoặc vai trò đã nhớ vẫn còn hiệu lực thì bỏ qua màn hình chọn AC02. Nếu mở liên kết cần vai trò khác, xử lý theo mục 5. Liên kết cụ thể luôn được ưu tiên hơn Trang chủ H01. Tài khoản hết hiệu lực sẽ sang màn hình AC03.

**Trên máy tính.** Cả 5 mục chung nằm trên thanh dọc bên trái có thể thu gọn. Nhấn Enter trong ô tìm kiếm để mở CH01 với từ khóa mới. Đăng xuất ở cuối thanh mở cùng hộp xác nhận như ở CN01. Logo ở đầu thanh. Lối tắt nghiệp vụ (nếu có) nằm dưới 5 mục chung. Cuối thanh có bảng màu, ngôn ngữ, tài khoản và vai trò đang dùng. Bấm logo sẽ về H01. Mục Tin nhắn có chấm báo tin chưa đọc.

**Trên điện thoại.** Đề xuất đặt 5 mục chung ở thanh điều hướng phía dưới. Nếu tài khoản có nhiều vai trò, tên vai trò ở đầu trang cho phép mở danh sách để chuyển nhanh. Nếu vai trò hiện tại có nghiệp vụ riêng, đầu trang có nút mở nhanh các mục nghiệp vụ đó. Biểu mẫu và màn hình chat toàn màn hình đều có nút quay lại trang trước.

## 3. Trang chủ và quyền theo vai trò

Mỗi hàng là một biến thể của H01. Hai lối tắt cá nhân UT02 và CN02 có trên cả sáu biến thể. Chỉ hiện nội dung ứng viên sau khi mở đúng tin được phép phụ trách. Khi số lượng hồ sơ bằng 0, vẫn có thể vào tin để quản lý.

| Vai trò | Nội dung ưu tiên | Lối tắt nghiệp vụ |
| --- | --- | --- |
| Sinh viên | Cơ hội đang mở và trạng thái hồ sơ của mình | CH01 Danh sách cơ hội, UT02 Ứng tuyển của tôi |
| Giảng viên | Tin nghiên cứu và hồ sơ chờ xét của các tin mình phụ trách | TD01 Soạn cơ hội, TD03 Danh sách ứng viên |
| CBNV | Cơ hội mình phụ trách trong đơn vị, hạn nhận và số hồ sơ | TD01 Soạn cơ hội, TD02 Quản lý một cơ hội |
| Đại diện CLB hoặc đơn vị | Đơn vị được phép đại diện, hạn quyền và tin chính mình đăng | TD01 Soạn cơ hội, TD03 Danh sách ứng viên |
| Kiểm duyệt viên | Hàng chờ duyệt và báo cáo mới có thể nhận xử lý | KD01 Cơ hội chờ duyệt, KD03 Danh sách báo cáo |
| Quản trị viên | Quyền vận hành, quyền đại diện hết hạn trong ngày và các tin chưa có người tiếp nhận | QT01 Tìm tài khoản, QT03 Tin cần bàn giao |


| Mục bổ sung | Vai trò đang dùng | Lối vào trực tiếp |
| --- | --- | --- |
| Không có | Sinh viên | Có thể ứng tuyển, nhắn tin và đăng đồ cũ. Khi có quyền đại diện, chuyển vai trò qua AC02 để đăng cơ hội. |
| Tuyển chọn | Giảng viên, CBNV, đại diện CLB hoặc đơn vị | Đăng cơ hội TD01 và Tin của tôi CN02 mở sẵn thẻ Cơ hội. Chọn một tin trước khi xem ứng viên. |
| Kiểm duyệt | Kiểm duyệt viên | Cơ hội chờ duyệt KD01 và Báo cáo vi phạm KD03. |
| Quản trị | Quản trị viên | Tài khoản QT01 và Tin cần bàn giao QT03. |

**Ví dụ tài khoản kiêm nhiệm.** Một sinh viên vừa là đại diện CLB vừa là kiểm duyệt viên sẽ thấy mục Tuyển chọn khi đang ở vai trò đại diện. Khi chuyển sang vai trò kiểm duyệt, mục này đổi thành Kiểm duyệt. Dù đổi vai trò, bạn ấy vẫn không thể tự duyệt tin mình đăng. Danh tính cá nhân, hồ sơ đã nộp, tin đồ cũ và tin nhắn riêng luôn được giữ nguyên khi chuyển vai trò.

## 4. Các nhánh chi tiết

### 4.1. Khám phá và ứng tuyển

```mermaid
flowchart LR
 CH01["CH01 · Danh sách cơ hội"] --> CH02["CH02 · Chi tiết cơ hội"]
 CH02 -->|Đủ điều kiện| UT01["UT01 · Nộp hồ sơ"]
 UT01 -->|Nộp thành công| UT03["UT03 · Hồ sơ đã nộp"]
 CH02 -->|Đã nộp| UT03
 CN01["CN01 · Cá nhân"] --> UT02["UT02 · Ứng tuyển của tôi"]
 UT02 --> UT03
 UT03 -->|Còn được sửa| UT04["UT04 · Sửa hồ sơ"]
```

Trước khi mở UT01, áp dụng [PX-04](02-Business-Rules.md#px) và [CH-02](02-Business-Rules.md#ch), kể cả khi đi từ liên kết. Ứng viên xem hồ sơ của mình qua UT03. Rút hồ sơ là hộp xác nhận D02. Khi tin đóng sớm hoặc hồ sơ chuyển sang Đang xem xét, khóa UT04 ngay, vẫn cho rút nếu chưa có kết quả. Hồ sơ đã rút không nộp lại được.

### 4.2. Tin của tôi và tuyển chọn

```mermaid
flowchart LR
 CN01["CN01 · Cá nhân"] --> CN02["CN02 · Tin của tôi"]
 R["Tuyển chọn"] -->|Thẻ Cơ hội| CN02
 CN02 --> TD01["TD01 · Soạn cơ hội"]
 CN02 --> TD02["TD02 · Quản lý cơ hội"]
 TD02 --> TD03["TD03 · Ứng viên"]
 TD03 --> TD04["TD04 · Xét hồ sơ"]
 CN02 --> DO03["DO03 · Soạn tin đồ cũ"]
 CN02 --> DO04["DO04 · Quản lý tin đồ cũ"]
```

CN02 có hai thẻ theo quyền. Thẻ Đồ cũ dùng danh tính cá nhân. Thẻ Cơ hội dùng phạm vi phụ trách hiện tại. Lối tắt trên H01 đến TD03 phải gắn với một tin cụ thể. Nếu chưa chọn tin, đưa đến CN02 để chọn. Không tạo danh sách CV chung cho cả đơn vị.

### 4.3. Đồ cũ và hội thoại riêng

```mermaid
flowchart LR
 DO01["DO01 · Đồ cũ"] --> DO02["DO02 · Chi tiết món đồ"]
 DO01 --> DO03["DO03 · Soạn tin"]
 DO03 --> DO04["DO04 · Quản lý tin"]
 DO02 -->|Tin của mình| DO04
 DO02 -->|Tin đang mở của người khác| TN03["TN03 · Hội thoại riêng"]
 TN01["TN01 · Hộp thư"] --> TN02["TN02 · Soạn tin mới"]
 TN02 --> TN03
 TN01 --> TN03
```

Tin nhắn là một mục độc lập. Từ DO02, Hub mở cùng cuộc trò chuyện giữa hai người và gắn thẻ món đồ. Hai món khác nhau không tạo hai hội thoại. Nếu món đồ đã hẹn hoặc kết thúc, không bắt đầu liên hệ từ tin đó. Hai bên vẫn có thể mở TN03 từ TN01. Chặn và báo cáo là hai thao tác riêng.

### 4.4. Kiểm duyệt và quản trị

```mermaid
flowchart LR
 K["Kiểm duyệt"] --> KD01["KD01 · Cơ hội chờ duyệt"]
 KD01 --> KD02["KD02 · Duyệt một cơ hội"]
 K --> KD03["KD03 · Báo cáo vi phạm"]
 KD03 --> KD04["KD04 · Xử lý báo cáo"]
 Q["Quản trị"] --> QT01["QT01 · Tìm tài khoản"]
 QT01 --> QT02["QT02 · Quyền tài khoản"]
 Q --> QT03["QT03 · Tin cần bàn giao"]
 QT03 --> QT04["QT04 · Bàn giao một tin"]
 QT02 -.->|Có tin bị ảnh hưởng| QT03
```

Hồ sơ không nằm trong nhánh Kiểm duyệt hoặc Quản trị. Duyệt hoặc trả tin làm thay đổi trạng thái mà chủ tin thấy ở TD02. Khi cơ hội bị ẩn, khóa đường vào TD03 và TD04 theo [QT-03](02-Business-Rules.md#qt). QT04 bàn giao trách nhiệm nhưng không tự công bố hoặc khôi phục tin.

## 5. Liên kết, lịch sử và trạng thái

| Tình huống | Quy tắc đề xuất |
| --- | --- |
| Mở CH02 hoặc DO02 từ danh sách | Trên máy tính, giữ nguyên danh sách và mở chi tiết ở khung bên cạnh. Trên điện thoại, mở thành trang riêng. Địa chỉ trình duyệt (URL) cập nhật theo tin đang xem. |
| Chia sẻ | Sao chép liên kết nội bộ của CH02 hoặc DO02 (không kèm bộ lọc, từ khóa hay thông tin cá nhân). Người nhận vẫn phải đăng nhập và đủ quyền mới xem được. |
| Đóng khung, quay lại hoặc đổi kích thước màn hình | Giữ nguyên từ khóa, bộ lọc, kiểu sắp xếp, vị trí cuộn và vị trí tiêu điểm. Khi kéo co màn hình, vẫn giữ nguyên tin đang mở. Nếu mở thẳng liên kết từ ngoài vào (không có lịch sử danh sách), hiển thị nút quay về danh sách mặc định. |
| Nội dung hết hiệu lực | Hệ thống luôn kiểm tra lại quyền và trạng thái khi mở. Không hiển thị bản lưu cũ của tin đã bị ẩn. Nếu không còn quyền xem thì chuyển sang AC03; riêng người đã nộp hồ sơ vẫn vào được UT03 từ UT02. |
| Liên kết cần vai trò khác | Nếu tài khoản có vai trò phù hợp, AC02 hỏi xác nhận chuyển vai trò. Bấm Hủy sẽ ở lại trang hiện tại; bấm Đồng ý sẽ kiểm tra lại quyền trên đúng bản ghi trước khi mở. Nếu thiếu quyền thì sang AC03. |
| Tin nhắn và CV | Không tạo liên kết công khai cho CV hay hội thoại. Hệ thống kiểm tra quyền trên từng yêu cầu mở xem và tải tệp. |
| Đăng xuất | Kết thúc phiên trên Hub, xóa sạch dữ liệu riêng tư đang hiển thị và đưa về AC01. Không cho phép bấm nút Quay lại của trình duyệt để xem lại dữ liệu cũ. |

**Những phần chưa có trong P0.** Chưa có trang hồ sơ cá nhân công khai, kho CV dùng lại nhiều lần, hệ thống thông báo/gợi ý, dashboard phân tích, E-lab, trang quản lý CLB hay sự kiện riêng. Bản P0 chưa gửi email tự động hay thông báo đẩy ngoài Hub; người dùng xem chấm tin nhắn chưa đọc trên thanh điều hướng và rà việc cần làm tại H01, UT02, CN02. Không có tính năng mua bán, giỏ hàng, thanh toán hay vận chuyển.
