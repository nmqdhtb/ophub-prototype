# VinUni Opportunity Hub · Design Direction P0

**Phiên bản 1.0 · PO đã chọn C · Tinh gọn, ưu tiên dữ liệu · Bảng màu mặc định: Cổ điển**  
[Mục lục](README.md) · [Prototype P0](../prototype/index.html) · [Design System](07-Design-System.md) · [Sitemap](04-Sitemap.md) · [Screen Inventory](05-Screen-Inventory.md) · [User Flow](03-User-Flows.md) · [PRD](01-PRD.md)

## 1. Quyết định thiết kế

Toàn bộ Hub áp dụng **phương án C**. Ở màn danh sách, các tin được xếp thẳng hàng theo cùng thứ tự để người đọc so sánh nhanh. Khi mở chi tiết, hạn nộp, địa điểm, yêu cầu CV và đối tượng tuyển hiện ngay phía trên nút **Ứng tuyển**. Ở màn xét tuyển, trạng thái hồ sơ xếp thẳng một cột giúp người phụ trách lọc nhanh các hồ sơ cần xử lý.

### Các quyết định của PO

| Quyết định | Áp dụng trong P0 |
| --- | --- |
| C · Tinh gọn, ưu tiên dữ liệu | Hàng liền nhau, đường phân cách mảnh, nhãn ngắn, hạn và trạng thái ở vị trí cố định. |
| Gần gũi với cộng đồng sinh viên | Dùng màu theo nhóm, biểu tượng nhỏ và lời chào trên trang chủ. Dành phần lớn diện tích cho nội dung. |
| Màu nhận diện VinUni | Xanh cho điều hướng và hành động chính, đỏ cho điểm nhấn. Hub có cách thể hiện riêng. |
| Tiếng Việt mặc định, hỗ trợ tiếng Anh | Dịch giao diện. Giữ nguyên nội dung do người dùng viết. |
| Ảnh thật kết hợp minh họa | Ưu tiên ảnh do người đăng cung cấp. Khi thiếu ảnh, dùng hình đại diện theo chủ đề. |
| Trang chủ theo vai trò | Năm mục chung, hai lối tắt cá nhân và nghiệp vụ theo quyền đang dùng. |
| Danh sách và chi tiết | CH02 và DO02 nằm cạnh danh sách trên máy tính. Trên điện thoại, mở trang riêng và giữ bộ lọc khi quay lại. |

PO đã chốt phương án C, giữ hai màu nhận diện chính thức là Primary Blue `#2E548A`, Secondary Crimson Red `#C83538` và phông chữ Montserrat. Sản phẩm dùng bảng màu **Cổ điển (`classic`)** làm mặc định theo nhận diện MyVinUni, đồng thời cho phép người dùng chuyển sang bảng màu **Tươi sáng (`fresh`)** nếu muốn tách màu riêng cho từng danh mục. Biểu tượng chữ V chỉ là hình minh họa cho bản mẫu. Khi triển khai màn hình, hãy lấy giá trị mới nhất từ [thư viện token](../design-system/index.html#tokens). Quy định chi tiết về quyền và thao tác xem tại [Quy tắc nghiệp vụ](02-Business-Rules.md).

## 2. Cách áp dụng hướng C

| Ngữ cảnh | Luôn thấy khi rà danh sách | Hiện khi mở chi tiết |
| --- | --- | --- |
| Cơ hội | Loại, hạn, tiêu đề và đơn vị | Ngày giờ theo UTC+7, địa điểm, CV, đối tượng, điều kiện và liên hệ |
| Đồ cũ | Ảnh hoặc hình đại diện, loại tin, tên đồ, chủ tin, khu vực | Tình trạng thực tế, ảnh đầy đủ, mô tả và nút nhắn tin khi còn mở |
| Ứng tuyển của tôi | Cơ hội, đơn vị, ngày nộp và trạng thái | Bản đã gửi, lịch sử, quyền sửa và rút hiện tại |
| Xét hồ sơ | Tên, ngày nộp và trạng thái. Hồ sơ đã rút chỉ còn nhãn trạng thái | Lời giới thiệu và CV được phép xem. Yêu cầu đọc lại khi phiên bản thay đổi |
| Kiểm duyệt | Đơn vị, hạn nhận hoặc mã và trạng thái báo cáo | Bằng chứng liên quan, quyết định và lý do |
| Quản trị | Tài khoản, phạm vi quyền hoặc tin đang tạm dừng | Người phụ trách, điều kiện bàn giao và tác động của thay đổi |

**Các phương án đã so sánh.** A dùng thẻ và ảnh bìa lớn, B dùng tiêu đề serif cùng nền giấy ấm, C dùng hàng gọn và biểu tượng theo loại. [Prototype P0](../prototype/index.html) triển khai hướng C cho toàn bộ 6 vai trò với hai chế độ bảng màu (**Cổ điển** mặc định và **Tươi sáng**).

## 3. Ngôn ngữ thị giác

### Màu và độ tương phản

| Vai trò | Cổ điển (mặc định) | Tươi sáng | Cách dùng | Tương phản trên `#FFFFFF` |
| --- | --- | --- | --- | --- |
| Navy / Chữ chính | `#1D3860` | `#192F59` | Tiêu đề, nút phụ, nội dung chính | 11,83∶1 (Cổ điển) · 13,19∶1 (Tươi sáng) |
| Xanh chính | `#FFFFFF` trên `#2E548A` | `#FFFFFF` trên `#2E548A` | Điều hướng, Ứng tuyển, Nhắn tin | 7,63∶1 |
| Đỏ nhấn | `#FFFFFF` trên `#C83538` | `#FFFFFF` trên `#C83538` | Tìm ngay, Chia sẻ đồ 0đ, Đăng đồ 0đ | 5,22∶1 |
| Vàng nhấn | `#C99A3B` | `#FFB324` | Điểm nhấn học thuật, chi tiết minh họa | Chỉ trang trí hoặc đi kèm nền đậm |
| Chữ phụ | `#536580` | `#536580` | Đơn vị, ngày, chỉ dẫn | 5,93∶1 |
| Chữ đoạn dài | `#435674` | `#435674` | Mô tả, điều kiện, lời giới thiệu | 7,44∶1 |
| Tin đang chọn | Vạch `#2E548A`, nền `#EDF2F9` | Vạch `#2E548A`, nền `#E7F1FF` | Đánh dấu hàng đang mở bằng vạch trái 4 px và nền sáng | Chữ phụ trên nền đạt ≥ 5,20∶1 |
| Bề mặt | Nền `#F5F8FC`, khung `#FFFFFF` | Nền `#F6F9FF`, khung `#FFFFFF` | Mảng nội dung, thẻ, biểu mẫu | Dùng đường phân cách `#D7E2F1` cho bố cục |

Các tỷ lệ được tính trực tiếp từ mã màu trên cả hai chế độ. Mục tiêu nội bộ là tối thiểu 4,5∶1 cho chữ thông thường. Trạng thái luôn đi kèm nhãn chữ, lỗi hoặc cảnh báo quan trọng có thêm biểu tượng. Tách hành động rút, ẩn hoặc thu hồi khỏi nút chính và xác nhận hậu quả trước khi thực hiện.

| Sắc thái | Cổ điển (mặc định) | Tươi sáng | Phân loại / Nhãn tin | Trạng thái nghiệp vụ (`status.json`) |
| --- | --- | --- | --- | --- |
| Teal (`success`) | `#127A54` / `#E7F5F0` | `#007A50` / `#D3FAE9` | Cho tặng | Đang mở, Được chọn, Hoàn tất, Không vi phạm |
| Ocean (`job`) | `#2E548A` / `#E7F1FF` | `#00668F` / `#D7F4FF` | Việc làm | — |
| Pink (`activity`) | `#C83538` / `#FFF0EF` | `#BA2165` / `#FFE2EF` | Ngoại khóa | — |
| Aqua (`swap`) | `#2E548A` / `#E7F1FF` | `#006D72` / `#CEF8F5` | Trao đổi đồ | — |
| Violet (`internship`) | `#C83538` / `#FFF0EF` | `#6733C5` / `#EFE5FF` | Thực tập | Chỉ dùng phân loại |
| Sky (`research` / `info`) | `#2E548A` / `#EDF2F9` | `#2E548A` / `#E7F1FF` | Nghiên cứu (và nhãn Trao đổi trên thẻ ảnh) | Đã nộp, Mới nhận |
| Coral (`attention`) | `#C83538` / `#FDF0F0` | `#C83538` / `#FFF0EF` | Cần tìm, Mới, Hạn gấp | Cần sửa, Bị ẩn, Không được chọn, Có vi phạm |
| Amber (`exchange` / `warning`) | `#865E12` / `#FBF4E5` | `#904B00` / `#FFF0C2` | Trao đổi quốc tế | Chờ duyệt, Đang xem xét, Đã hẹn, Đang xử lý, Tạm dừng |
| Slate (`neutral`) | `#4F5D71` / `#EDF0F5` | `#4F5D71` / `#EDF0F5` | Nhãn trung tính | Nháp, Đã rút, Đã đóng, Đã hủy |

Trong danh sách cơ hội, nhãn loại nằm gần tiêu đề. Tình trạng nhận hồ sơ nằm ở vị trí riêng kèm chữ hoặc biểu tượng. Khi xét hồ sơ, ưu tiên trạng thái ứng viên và bỏ nhãn loại lặp lại từng hàng.

### Kiểu chữ và khoảng cách

Dùng Montserrat từ tệp cục bộ trong `design-system` với phông dự phòng sans-serif. Xem [giấy phép Montserrat](../design-system/Montserrat-OFL.txt).

| Thành phần | Máy tính | Điện thoại | Trọng lượng |
| --- | --- | --- | --- |
| Tiêu đề trang | 30 px | 26 px | 700–800 |
| Tiêu đề chi tiết | 24 px | 22 px | 700 |
| Tiêu đề tin | 15–16 px | 15–16 px | 700 |
| Nội dung đọc | 15–16 px, giãn dòng 1,6 | 15–16 px, giãn dòng 1,6 | 400 |
| Nhãn, đơn vị, thời hạn | 12–14 px | 12–14 px | 400–600 |

- Khoảng cách theo nhịp 4 px. Dùng 8 px giữa biểu tượng và nhãn, 12–16 px giữa các phần của thẻ, 20–24 px giữa nhóm nội dung.
- Khung chi tiết bo 16 px, trường nhập bo 12 px, nút và nhãn bo 24 px. Vùng chạm chính cao tối thiểu 44 px. Giảm bo góc ở các hàng dữ liệu liên tiếp.
- Biểu tượng nét đơn 18–22 px. Nút chỉ có biểu tượng phải có tên truy cập bằng chữ. Dùng bộ Lucide đóng gói trong bản mẫu, kèm thông tin giấy phép.
- Tiêu đề dài xuống dòng trước khi rút gọn. Giữ nguyên hạn, điều kiện CV và kết quả. Tránh đặt chữ trực tiếp trên ảnh. Khi thay nội dung, giữ vị trí điều khiển và tiêu điểm bàn phím.

## 4. Hình ảnh và nội dung cộng đồng

1. **Ảnh người đăng là nguồn ưu tiên.** Ảnh đồ cũ cần thể hiện tình trạng thực tế. Nếu thiếu ảnh, minh họa nhóm đồ phải được nhận biết là hình đại diện, không dùng ảnh sản phẩm khác khiến người nhận hiểu sai. Ảnh bìa cơ hội do đơn vị cung cấp cần được xem trước ở cả hai tỷ lệ.
2. **Minh họa dự phòng.** Khi cơ hội thiếu ảnh, đặt biểu tượng nhỏ cạnh tên tin, chẳng hạn bình thí nghiệm cho nghiên cứu và máy bay cho trao đổi. Bỏ vùng ảnh bìa trống. Với đồ cũ, dùng minh họa nhóm đồ để nhận ra món đồ cần tìm.
3. **Kích thước.** Biểu tượng hoặc ảnh thu nhỏ cơ hội có khung 44 px trên máy tính và 38 px trên điện thoại. Ảnh đồ cũ có khung 64 px trong danh sách. Ở chi tiết, ảnh xem trước cao khoảng 145–165 px. Cho phép mở ảnh đầy đủ để kiểm tra phần bị cắt.
4. **Văn bản thay thế.** Ảnh mang thông tin cần có mô tả. Nếu hình chỉ lặp lại tiêu đề, đánh dấu trang trí. Không đưa tên người hoặc chi tiết hồ sơ lên ảnh minh họa.
5. **Không có ảnh.** Giữ nguyên kích thước khung khi ảnh đang tải, lỗi hoặc bị gỡ. Không hiển thị lại ảnh của tin bị ẩn trong hội thoại, lịch sử hay đường dẫn cũ.

Bản mẫu dùng minh họa tự vẽ và dữ liệu giả định. Nút **Thử ảnh của bạn** thay hình của tin đang chọn trong phiên xem tại máy. Chọn **Gỡ ảnh thử** để trở về minh họa mặc định. Không có thao tác đăng ảnh lên Hub.

## 5. Bố cục và cách tương tác

| Tình huống | Máy tính | Điện thoại |
| --- | --- | --- |
| Điều hướng | Logo về H01, năm mục chung, vai trò và ngôn ngữ. Mục bổ sung theo quyền. | Năm lối vào ở thanh dưới. Ngôn ngữ và vai trò ở đầu trang. Luôn chừa khoảng trống để thanh dưới không che nội dung cuối. |
| CH01/CH02 và DO01/DO02 | Khung tối đa 1.376 px tính cả lề. Chia danh sách và chi tiết theo tỷ lệ 39/61, cách 24 px. Từ 821 đến 1.110 px, dùng 41/59, cách 17 px. | Ở chiều rộng khung từ 820 px trở xuống, mở trang chi tiết riêng. Nút quay lại khôi phục vị trí, lọc, sắp xếp và tiêu điểm cũ. |
| Tin nhắn | Danh sách hội thoại cạnh nội dung đang đọc. | Mỗi lần xem một cuộc trò chuyện, ô soạn nằm trên bàn phím. |
| Xét tuyển, kiểm duyệt | Danh sách bên trái hoặc bảng có hàng ngắn. Bên phải là dữ liệu cần quyết định. | Hiện danh sách trước, chi tiết sau. Luôn hiển thị đối tượng và hậu quả khi xác nhận. |
| Hộp thoại | Tên thao tác, đối tượng, hệ quả và lựa chọn. Escape hoặc Hủy về đúng điểm mở. | Bước dài có thể chiếm toàn màn hình. Giữ hành động và trường lỗi trong vùng nhìn thấy. |

**Nguyên tắc tập trung.** Một hành động chính cho mỗi vùng công việc. Hạn nhận, đơn vị, đối tượng và điều kiện CV phải đọc được trước khi gửi. Hiển thị ngày đầy đủ và giờ Việt Nam ở chi tiết. Việc đổi tỷ lệ màn hình giữ nguyên đối tượng đang xem.

**Chuyển động.** Đề xuất phản hồi chọn tin trong 120–180 ms, không tự chạy trình chiếu. Khi thiết bị yêu cầu giảm chuyển động, đổi trạng thái tức thời. Cập nhật dữ liệu không tự đưa người dùng về đầu danh sách.

### Trang chủ theo vai trò

Mỗi biến thể H01 đều có **Ứng tuyển của tôi** và **Tin của tôi**. Khi chọn vai trò qua AC02, phân biệt vào H01 và trở về liên kết theo [Sitemap, mục 5](04-Sitemap.md). Không đưa dữ liệu riêng của vai trò cũ vào trang vừa chuyển.

| Vai trò | Nội dung thấy trước | Hành động nổi bật |
| --- | --- | --- |
| Sinh viên | Cơ hội đang mở và trạng thái ứng tuyển | Xem cơ hội hoặc hồ sơ đã gửi |
| Giảng viên | Tin nghiên cứu mình phụ trách, hồ sơ cần xét | Đăng cơ hội và mở ứng viên theo tin |
| CBNV | Hạn của tin đang phụ trách, số hồ sơ | Quản lý tin hoặc đăng mới |
| Đại diện CLB hoặc đơn vị | Tên đơn vị đang đại diện và hạn quyền | Đăng, xét tin chính mình phụ trách |
| Kiểm duyệt viên | Tin chờ duyệt và báo cáo mới | Mở hàng chờ phù hợp |
| Quản trị viên | Tài khoản và tin đang chờ bàn giao | Quản lý quyền, bàn giao |

### Áp dụng cho 31 màn hình

| Nhóm trong Screen Inventory | Trọng tâm khi dựng giao diện |
| --- | --- |
| AC01–AC03 | SSO, chọn vai trò và xử lý mất quyền. Lời nhắc ngắn và có cách khắc phục. Không để lộ dữ liệu qua trang lỗi. |
| H01 | Trang sinh viên ưu tiên cơ hội mới. Minh họa khuôn viên chỉ dùng khi đủ chỗ. Ưu tiên danh sách việc cần làm ở vai trò vận hành. |
| CH01–CH02 | Giữ hình đại diện, loại tin và hạn ổn định. Chuyển nút từ Ứng tuyển sang Xem hồ sơ khi đã nộp. |
| CN01–CN02 | Danh tính, vai trò và lối tắt. Hai thẻ tin theo quyền. Không tạo trang hồ sơ công khai P1. |
| UT01–UT04 | Nhãn nằm trên trường, lỗi sát trường, CV và phiên bản hiện tại rõ ràng. Nếu không còn được sửa, giải thích lý do tại hồ sơ. Xét riêng quyền rút theo [UT-03](02-Business-Rules.md#ut). |
| TD01–TD04 | Xem trước, kiểm tra quyền và hạn. Sau công bố chỉ sửa liên hệ. Mở CV không tự đổi trạng thái. Chỉ mời đọc lại phiên bản mới khi vẫn đủ quyền xét theo [UT-04](02-Business-Rules.md#ut). |
| DO01–DO04 | Ảnh, tình trạng và khu vực trao nhận là chính. Ba loại Cho tặng, Trao đổi, Cần tìm. Không hiển thị giá hay thanh toán. |
| TN01–TN03 | Hội thoại riêng dùng chung cho mỗi cặp người. Có thể nhắn từ hộp thư. Thẻ món đồ gắn với từng tin nhắn. Dấu chưa đọc có nhãn hỗ trợ trình đọc màn hình. |
| KD01–KD04 | Đặt bằng chứng được phép xem cạnh quyết định. Tách tình trạng báo cáo khỏi trạng thái tin. Không hiện toàn bộ chat hoặc CV. |
| QT01–QT04 | Nêu tài khoản, phạm vi, thời hạn và hệ quả trước khi thay đổi. Mất quyền phải ngắt truy cập đang mở. |

Hộp thoại D01–D12 theo [Screen Inventory](05-Screen-Inventory.md). D02, D04, D05 và D09–D12 cần nêu hậu quả trước khi xác nhận. D06 và D08 tách riêng báo cáo với chặn. D03 dùng cùng bố cục với tin sau khi đăng. D07 chỉ đưa ra các trạng thái còn hợp lệ.

## 6. Ngôn ngữ, thông báo và trạng thái

| Nội dung | Tiếng Việt mặc định | English |
| --- | --- | --- |
| Hành động | Ứng tuyển | Apply |
| Điều kiện | Cần đính kèm CV | CV required |
| Kết quả rỗng | Không có tin khớp với lựa chọn. Xóa bộ lọc | No results match your filters. Clear filters |
| Hồ sơ cũ | Hồ sơ vừa được cập nhật. Đọc lại bản mới trước khi chốt kết quả. | Application updated. Read the latest version before deciding. |
| Mất quyền | Bạn không còn quyền xem hồ sơ này. Quay lại danh sách | You no longer have access to this application. Back to list |
| Lượt duyệt đã đổi | Tin đã được gửi lại. Mở bản mới để duyệt. | This post was resubmitted. Open the latest version to review it. |
| Bằng chứng đã đổi | Nội dung đã thay đổi. Xem lại trước khi báo cáo. | The content has changed. Review it before reporting. |
| Xung đột lợi ích | Bạn đã tham gia xử lý tin này nên không thể ứng tuyển. | You helped manage or review this post and cannot apply. |
| Chưa rõ kết quả gửi | Chưa xác nhận được tin đã gửi. Kiểm tra lại. | Delivery is unconfirmed. Check again. |
| Nội dung gốc | Trợ lý nghiên cứu dữ liệu đô thị | Trợ lý nghiên cứu dữ liệu đô thị |

- **Dịch giao diện, giữ nguyên nội dung người dùng viết:** Nhãn hệ thống, nút bấm, danh mục, trạng thái và hướng dẫn sẽ đổi theo ngôn ngữ (VI/EN). Tên riêng, nội dung tin đăng, tin nhắn, tên tệp và lời giới thiệu giữ nguyên bản gốc — người đăng chỉ cần viết một lần. Khi đổi ngôn ngữ, nội dung đang soạn dở không bị mất.
- **Cách viết thông báo:** Trình bày theo thứ tự: chuyện gì vừa xảy ra → tác động là gì → bước tiếp theo nên làm. Danh sách trống thì mời tạo tin hoặc tìm tin; lọc không ra kết quả thì có nút Xóa lọc; tải lỗi thì giữ bộ lọc và cho Thử lại.
- **Tải ảnh và lưu dữ liệu:** Giữ sẵn khung kích thước khi ảnh đang tải để trang không bị nhảy. Khi bấm lưu, chặn gửi trùng và chỉ báo thành công khi máy chủ đã xác nhận. Khi mất mạng, giữ nguyên chữ đã gõ trong phiên. Không dùng thông báo tự tắt làm nơi duy nhất hiển thị kết quả tuyển chọn.
- **Quyền riêng tư trên giao diện:** Với hồ sơ đã rút, người tuyển chỉ thấy nhãn trạng thái. Với tin đã bị ẩn, thẻ cũ trong hộp thư đổi sang nhãn không khả dụng. Luôn có nút quay về khu vực còn quyền truy cập.


## 7. Kiểm tra bản mẫu

Mở [Prototype P0](../prototype/index.html) trong trình duyệt. Bản mẫu chạy ngoại tuyến, dùng dữ liệu giả định và đặt lại khi tải lại trang.

1. **Tìm cơ hội.** Gõ `du lieu`, kiểm tra tên tin, đơn vị và hạn. Thử từ khóa không khớp rồi xóa lọc. Đổi EN và VI để kiểm tra phần giao diện và nội dung gốc.
2. **Thử trên điện thoại.** Chọn biểu tượng điện thoại để xem ở 390 px. Chọn sắp xếp theo hạn, mở một tin ở cuối danh sách rồi quay lại bằng nút trong ứng dụng. Kiểm tra thứ tự, vị trí và tiêu điểm.
3. **Xem lại hồ sơ.** Nhập lời giới thiệu, chọn Xem lại rồi Quay lại sửa. Phần đã nhập phải còn nguyên. Bản mẫu chỉ dùng CV giả lập.
4. **Xem ảnh và nhắn tin.** Vào Đồ cũ, chọn một món, bấm Thử ảnh của bạn. Mở ảnh đầy đủ rồi gỡ ảnh thử. Chọn Nhắn tin, thử bỏ thẻ món đồ và đổi ngôn ngữ khi đang soạn.
5. **Đổi vai trò.** Bấm tên vai trò ở đầu trang. So sánh sáu trang chủ, kiểm tra hai lối tắt cá nhân và nhóm nghiệp vụ riêng. Chọn Giảng viên, mở tin phụ trách, đọc phiên bản mới rồi thử Bắt đầu xét. Dòng Đã rút phải ẩn danh và không mở được.
6. **Kiểm tra phạm vi dữ liệu.** Chọn Kiểm duyệt viên hoặc Quản trị viên. Các hàng công việc mở bản tóm tắt chỉ đọc. Người dùng không thấy CV hay nội dung cuộc trò chuyện trong hai khu vực này.

**Giới hạn.** Tài liệu định hướng cho 31 màn hình và 12 nhóm hộp thoại. Bản mẫu minh họa trang chủ của sáu vai trò, Cơ hội, Đồ cũ, Tin nhắn, Cá nhân và Xét hồ sơ. Bộ chọn màn hình ở thanh trên cùng có thể chuyển sang ngữ cảnh giảng viên để xem mẫu Xét hồ sơ. Một số thao tác chỉ hiện giải thích. SSO, phân quyền phía máy chủ, địa chỉ chia sẻ thật, tệp CV, gửi tin và lưu dữ liệu lâu dài nằm ngoài bản mẫu.

**Đầu vào cho Design System.** Chuẩn hóa trước các hàng dữ liệu, bộ lọc, nhãn trạng thái, khung chi tiết, biểu mẫu và hộp xác nhận. Khi dựng prototype, kiểm tra thêm trường hợp tin đóng sớm, mất quyền khi đang xem, dữ liệu thay đổi giữa hai lần mở, bàn phím ảo và nút quay lại của trình duyệt.
