# VinUni Opportunity Hub · Design System Specification P0

**Bản 0.2 · Phương án C đã chốt · Bảng màu mặc định: Cổ điển (`classic`) · Đặc tả triển khai để PO duyệt**

[Mục lục](README.md) · [Living Design System](../design-system/index.html) · [Chỉnh giao diện](../design-system/editor.html) · [Prototype P0](../index.html) · [Tra cứu token](../design-system/index.html#tokens) · [JSON cho Figma](../design-system/p0.tokens.json) · [CSS](../design-system/p0.css) · [Nhãn Việt–Anh](../design-system/status.json)

[Thư viện dùng chung](../design-system/index.html#components) có ví dụ chỉnh sửa trực tiếp, mã sử dụng và token liên quan. [Hướng dẫn tích hợp](../design-system/README.md) giải thích cách cập nhật component và kiểm tra trước khi bàn giao.

## 1. Mục tiêu và phạm vi

Người dùng cần so sánh nhanh nhiều cơ hội trên cùng một màn hình và thấy ngay hạn nộp, địa điểm, yêu cầu CV, đối tượng tuyển trước khi bấm ứng tuyển. Ở phía tuyển chọn, người xét hồ sơ cần nhận ra ngay hồ sơ vừa cập nhật, hồ sơ đã rút và các quyết định không thể hoàn tác. Vì vậy, bản P0 dùng danh sách xếp hàng gọn, nhãn ngắn, mỗi vùng chỉ có một nút chính và chỉ dùng hình ảnh khi có ích.

**Các điểm đã chốt với PO.** Dùng phương án C cho toàn bộ Hub; tông xanh navy và đỏ; tiếng Việt làm mặc định và hỗ trợ tiếng Anh (giữ nguyên nội dung do người dùng viết); ưu tiên ảnh thật và dùng minh họa khi thiếu ảnh; 5 mục điều hướng chung, 6 trang chủ theo vai trò và 2 lối tắt cá nhân; chi tiết cơ hội và đồ cũ mở cạnh danh sách trên máy tính, mở thành trang riêng trên điện thoại.

**Quy ước triển khai bản 0.2.** Sản phẩm và prototype giữ bố cục của phương án C, dùng hai màu chính thức Primary Blue `#2E548A`, Secondary Crimson Red `#C83538` và phông Montserrat. Bảng màu mặc định là **Cổ điển (`classic`)** theo nhận diện MyVinUni (`<html data-palette="classic">`); bảng màu **Tươi sáng (`fresh`)** là tùy chọn để tách màu riêng từng danh mục. Màu khi rê chuột/nhấn và biểu tượng chữ V là lựa chọn cho bản mẫu. Viền ô nhập được tăng độ tương phản so với bản 06 để dễ nhận diện hơn.

**Tài liệu căn cứ.** [Design Direction](06-Design-Direction.md) quy định phong cách thị giác; [Screen Inventory](05-Screen-Inventory.md) và [Sitemap](04-Sitemap.md) quy định màn hình, hộp thoại và điều hướng; điều kiện sửa và xét hồ sơ xem tại [UT-03, UT-04](02-Business-Rules.md#ut); trình tự thao tác xem tại [User Flows](03-User-Flows.md).

## 2. Từ token đến giao diện

Tệp nguồn là `design-system/p0.tokens.json`, gồm 305 token chính (135 màu, 141 kích thước, 21 số, 6 thời lượng và 2 họ chữ, tính cả các token tham chiếu). Ngoài 3 lớp bên dưới, tệp còn có nhánh `classic` (20 token màu ghi đè cho bảng màu **Cổ điển** mặc định) và nhánh `instance` (tùy chọn, lưu các chỉnh sửa riêng từng vị trí từ Visual Editor). Mỗi token tham chiếu luôn giữ cùng kiểu dữ liệu với token gốc.

| Lớp | Số lượng | Trách nhiệm | Ví dụ trong JSON |
| --- | ---: | --- | --- |
| Base | 87 | Bảng màu, kích thước, độ đậm, họ chữ và thời lượng gốc | `base.color.crimson` = `#C83538` |
| Semantic | 122 | Mục đích sử dụng trên nhiều thành phần | `semantic.action.primary` → `base.color.blue` |
| Component | 96 | Thuộc tính dùng trực tiếp cho một thành phần | `component.button.fill` → `semantic.action.primary` |

Trong Figma, đường dẫn của nút là `component/button/fill`. Trong CSS, dùng `var(--oh-component-button-fill)`. Tra từng tên trong [bảng token](../design-system/index.html#tokens) để thấy đường dẫn, tham chiếu và giá trị. Ưu tiên token thành phần khi đã có, sau đó đến token theo mục đích. Khi muốn đổi màu của riêng nút, đổi tham chiếu tại `component.button.fill` để màu điều hướng vẫn giữ nguyên.

Token mô tả hình thức. [status.json](../design-system/status.json) giữ mã, hai nhãn và sắc thái hiển thị. Dữ liệu nghiệp vụ quyết định ai được thao tác. Không suy quyền từ tên hoặc màu nhãn.

## 3. Nền tảng thị giác

### 3.1. Màu sắc

**Cổ điển (`classic`)** là bảng màu mặc định của sản phẩm, kích hoạt bằng `data-palette="classic"` trên phần tử `<html>`. Trong `p0.tokens.json`, các giá trị gốc ở `:root` lưu đầy đủ hệ màu tách danh mục của chế độ **Tươi sáng (`fresh`)**, còn nhóm `classic` (20 token) ghi đè phần chênh lệch tại `:root[data-palette="classic"]`. Trình dựng kiểm tra đủ 86 cặp tương phản trên cả hai chế độ. Primary Blue `#2E548A` và Secondary Crimson Red `#C83538` dùng chung. Có thể chuyển đổi bảng màu trực tiếp trong [Prototype P0](../index.html) hoặc [Visual Editor](../design-system/editor.html).

| Token dưới `semantic` | Cổ điển (mặc định) | Tươi sáng | Cách dùng |
| --- | --- | --- | --- |
| `surface.page`, `surface.panel` | #F5F8FC · #FFFFFF | #F6F9FF · #FFFFFF | Nền trang và khung. Phân vùng bằng lề và đường kẻ. |
| `text.main`, `text.body`, `text.secondary` | #1D3860 · #435674 · #536580 | #192F59 · #435674 · #536580 | Tiêu đề, đoạn đọc dài, đơn vị và thời hạn. Tương phản `text.main` trên trắng: 11,83∶1 (Cổ điển) · 13,19∶1 (Tươi sáng); hai mức sau 7,44 · 5,93∶1. |
| `action.primary`, `action.hover`, `action.pressed` | #2E548A · #244675 · #1D3860 | #2E548A · #244675 · #192F59 | Nút chính với chữ trắng, điều hướng, biểu tượng và nhóm Nghiên cứu (ở Cổ điển dùng chung cho Việc làm và Trao đổi đồ). Màu thường đạt 7,63∶1. |
| `accent.gold` | #C99A3B | #FFB324 | Vạch nhấn học thuật và chi tiết minh họa. Giữ chữ vàng đậm trên nền nhạt. |
| `action.accent`, `action.accent-hover`, `action.accent-pressed` | #C83538 · #AD292E · #902328 | #C83538 · #AD292E · #902328 | Tìm ngay, nhấn tiêu đề, nhãn Cần tìm, Mới và Hạn gấp. Trạng thái thường đạt 5,22∶1. |
| `action.secondary`, `text.link` | #1D3860 · #2E548A | #192F59 · #2E548A | Nút navy và liên kết. Gạch chân liên kết trong đoạn văn. |
| `action.danger`, `danger-hover`, `danger-pressed` trong nhóm action | #A0201A · #831A15 · #65110F | #A0201A · #831A15 · #65110F | Rút, ẩn, thu hồi. Dùng động từ rõ và bước xác nhận. |
| `surface.hover`, `surface.selected`, `border.active` | #F5F8FC · #EDF2F9 · #2E548A | #F6F9FF · #E7F1FF · #2E548A | Rê chuột, nền hàng được chọn, vạch trái 4 px. |
| `border.divider`, `border.control`, `border.focus` | #D7E2F1 · #79899D · #155AC4 | #D7E2F1 · #79899D · #155AC4 | Đường trang trí 1 px, viền nhập 1 px, vòng tiêu điểm 3 px cách 3 px. |
| `surface.disabled`, `text.secondary` | #EDF0F5 · #536580 | #EDF0F5 · #536580 | Vô hiệu hóa, vẫn đọc được lý do. |

Nhãn luôn có chữ. Dùng hai nhóm `semantic.category` và `semantic.feedback` riêng biệt để có thể đổi một nhóm độc lập. Mỗi nhóm con có `text` và `surface`. Ở chế độ **Cổ điển** mặc định, các danh mục cơ hội gộp về bộ màu MyVinUni (xanh `#2E548A`, đỏ `#C83538`, vàng trầm `#865E12`), còn chế độ **Tươi sáng** tách màu riêng cho từng danh mục.

| Sắc thái | Cổ điển (mặc định) | Tươi sáng | Phân loại / Nhãn tin | Ý nghĩa nghiệp vụ (22 trạng thái `status.json`) |
| --- | --- | --- | --- | --- |
| Teal | #127A54 / #E7F5F0 | #007A50 / #D3FAE9 | Cho tặng | `success` · Đang mở, Được chọn, Hoàn tất, Không vi phạm |
| Ocean | #2E548A / #E7F1FF | #00668F / #D7F4FF | Việc làm | — |
| Pink | #C83538 / #FFF0EF | #BA2165 / #FFE2EF | Ngoại khóa | — |
| Aqua | #2E548A / #E7F1FF | #006D72 / #CEF8F5 | Trao đổi đồ | — |
| Violet | #C83538 / #FFF0EF | #6733C5 / #EFE5FF | Thực tập | Chỉ dùng phân loại (viền thẻ ở Cổ điển giữ tím `#633CA9` / `#EDE6FF` khi gọi `base.color.violet-*`) |
| Sky | #2E548A / #EDF2F9 | #2E548A / #E7F1FF | Nghiên cứu (và nhãn Trao đổi trên thẻ ảnh) | `info` · Đã nộp, Mới nhận |
| Coral | #C83538 / #FDF0F0 | #C83538 / #FFF0EF | Cần tìm, Mới, Hạn gấp | `attention` · Cần sửa, Bị ẩn, Không được chọn, Có vi phạm |
| Amber | #865E12 / #FBF4E5 | #904B00 / #FFF0C2 | Trao đổi quốc tế | `warning` · Chờ duyệt, Đang xem xét, Đã hẹn, Đang xử lý, Tạm dừng |
| Slate | #4F5D71 / #EDF0F5 | #4F5D71 / #EDF0F5 | Nhóm trung tính | `neutral` · Nháp, Đã rút, Đã đóng, Đã hủy |

### 3.2. Kiểu chữ

Tiêu đề dùng độ đậm 700–800, văn bản giao diện dùng 400–600. Dùng Montserrat từ tệp cục bộ trong `design-system` với phông dự phòng sans-serif. Xem [giấy phép Montserrat](../design-system/Montserrat-OFL.txt).

Mỗi Text Style lấy ba giá trị `size`, `line`, `weight` từ `semantic/type/<tên>`. Hai số đầu là cỡ chữ và chiều cao dòng theo px.

| Tên | Cỡ / dòng | Đậm | Dùng cho |
| --- | --- | ---: | --- |
| page · page-small | 30/36 · 26/32 | 700 | Một tiêu đề trang |
| detail · detail-small | 24/30 · 22/28 | 700 | Tên tin và tiêu đề hộp thoại |
| section | 18/24 | 700 | Nhóm trường và mục nội dung |
| row | 15/20 | 700 | Tên tin, tên người trên hàng |
| body | 15/24 | 400 | Mô tả, yêu cầu, hội thoại |
| input | 16/24 | 400 | Giá trị đang nhập |
| action | 14/20 | 600 | Nút, điều hướng |
| meta | 13/18 | 500 | Đơn vị, thời điểm |
| label | 12/16 | 600 | Nhãn loại, trạng thái |

Cho tiêu đề dài và chữ Việt có dấu tăng chiều cao tự nhiên. Hạn nộp, kết quả và lỗi không bị cắt. Giữ nguyên tên riêng, tệp, câu trả lời, nội dung tin và hội thoại khi chuyển ngôn ngữ. Ngôn ngữ hệ thống điều khiển nút, chỉ dẫn, trạng thái và định dạng ngày.

### 3.3. Kích thước và chuyển động

- Nhịp khoảng cách `semantic.space` gồm 4, 8, 12, 16, 20, 24, 28, 32, 40, 48 và 64 px. Dùng 4 giữa các dòng liên quan, 8 giữa icon và chữ, 12–16 trong một vùng, 20–24 giữa vùng.
- Hàng danh sách có góc vuông. Nút, thẻ, ô tìm kiếm, ô nhập liệu, danh sách chọn, hộp thoại và nhãn đều bo góc 4 px. Khi rê chuột hoặc dùng bàn phím, nền nhấn của hàng thường lùi 4 px mỗi cạnh và bo 12 px. Giữ nguyên vùng bấm, đường phân cách, viền tiêu điểm và trạng thái hàng đã chọn. Dùng bóng nhẹ cho thẻ nổi trên nền sáng. Chỉ hộp thoại cần lớp phủ navy độ mờ 0,42.
- Icon nét đơn Lucide cỡ 18, 20 hoặc 22 px, độ dày nét 1,8. Nút icon có tên truy cập và vùng bấm ít nhất 44 × 44 px. Icon lặp lại chữ đặt ẩn với trình đọc màn hình.
- Đổi màu trong 0,12 giây, chuyển vùng ngắn trong 0,18 giây. Khi người dùng bật giảm chuyển động, CSS đưa hai thời lượng về 0. Tránh dịch vị trí nút khi tải.

### 3.4. Bố cục thích ứng

Khung sản phẩm tối đa 1.376 px tính cả lề. Tỷ lệ hai cột tính trên phần còn lại sau khi trừ lề và khoảng giữa. Thanh đầu máy tính cao tối thiểu 74 px. Thanh dưới điện thoại cao tối thiểu 68 px cộng vùng an toàn của thiết bị.

| Chiều rộng | Lề mỗi bên | Danh sách / chi tiết | Ứng xử |
| --- | ---: | --- | --- |
| Trên 1.110 px | 60 px | 39 / 61, cách 24 px | Chọn hàng để cập nhật khung chi tiết |
| 821–1.110 px | 24 px | 41 / 59, cách 17 px | Dùng thanh điều hướng dọc thu gọn, cho bộ lọc tự ngắt dòng |
| Tối đa 820 px | 14 px | Một cột | Mở chi tiết riêng. Quay lại giữ từ khóa, lọc, sắp xếp, vị trí và tiêu điểm |

CH02 và DO02 có cùng liên kết nội bộ trên các thiết bị. Chuyển kích thước giữ đối tượng. Link chia sẻ loại bỏ từ khóa và bộ lọc cá nhân. Nội dung cũ phải được kiểm tra lại quyền. Trên di động giữ đủ khoảng trống phía dưới để thanh điều hướng và bàn phím ảo không che hành động cuối.

## 4. Đặc tả thành phần

Các bảng dưới đây mô tả thiết kế đích cho Figma và thư viện dùng chung. Thư viện [stories.js](../design-system/stories.js) hiện có **25 mục tương tác**: **24 component giao diện P0** (khi tách riêng `MessageBubble` và `Composer`) cùng `TokenField` phục vụ riêng cho công cụ Visual Editor. Trước khi gọi `OH.render`, đối chiếu [ví dụ chỉnh được](../design-system/stories.js) và [mã thư viện](../design-system/components.js). Một số khả năng vẫn cần ứng dụng xử lý hoặc mở rộng thành phần chung.

| Thành phần | Thư viện HTML hiện có | Phần cần xử lý khi tích hợp |
| --- | --- | --- |
| RoleSwitcher | Nhận `roles`, `current`, `disabled`. | Ứng dụng lọc vai trò, lưu lựa chọn và kiểm tra lại đích theo UF01, UF01a. |
| SelectField | Một lựa chọn qua `options` và `value`. Mũi tên cách mép trong theo `--oh-component-field-padding`. Khi bật chế độ màu bắt buộc, dùng mũi tên của trình duyệt. | Mở rộng thành phần chung nếu cần chọn nhiều hoặc tìm trong danh mục. |
| FileField | Chọn tệp cục bộ bằng trường nhập gốc. Dùng `pickerLabel` khi ứng dụng tự hiển thị tên tệp và cần dịch nhãn nút. | Ứng dụng quản lý tải tệp, kiểm tra trên máy chủ và hiển thị kết quả. |
| Dialog | `details` nhận các cặp nhãn và giá trị văn bản. `cancelLabel` đặt tên cho hành động quay lại. Nút này nhận tiêu điểm mặc định. Nút xác nhận trả `confirm`. | Giữ tiêu đề và hành động khi cuộn nội dung dài. Chỉ xử lý xác nhận khi nhận đúng `confirm`. Thành công hay xung đột phụ thuộc kết quả ghi. |
| CaseRow | Với `code: 'withdrawn'`, mặc định chỉ tạo hàng trạng thái. Chỉ truyền `ownApplication: true` khi đã kiểm tra đây là hồ sơ của chính ứng viên. | Dùng cho phía tuyển ở TD03. Phân biệt với ứng viên mở hồ sơ của mình ở UT02. |

**Dựng trong Figma.** Dùng Auto Layout, đặt nhóm chữ co giãn theo chiều ngang và tăng chiều cao theo nội dung. Dùng thuộc tính văn bản cho nhãn, thuộc tính bật/tắt cho icon tùy chọn, hoán đổi instance cho loại icon. Tạo variant khi hình thức hoặc hành vi thay đổi. Tránh nhân đôi cả bộ theo từng ngôn ngữ hay vai trò.

### 4.1. Nhập liệu và hành động

| Thành phần | Thuộc tính và kích thước | Điều kiện sử dụng |
| --- | --- | --- |
| Button | Dùng `tile`, `category` và `note` cho lối tắt có số lượng ở H01. Bật `inlineTile` để đặt biểu tượng cạnh tên nhóm. Đến 760 px, số lượng chỉ đọc bằng trình đọc màn hình. Kind = Primary, Accent, Secondary, Outline, Text, Danger. State = Default, Hover, Pressed, Disabled, Busy. Focus độc lập. Cao tối thiểu 44, đệm ngang 16, cách icon 8 px. | Dùng động từ và đối tượng. Mỗi vùng có một ưu tiên chính. Busy giữ chiều rộng, đổi nhãn sang “Đang lưu…”, báo đang bận và chặn gửi lần hai. |
| IconButton | Icon, accessibleName, selected, disabled. Vùng 44 × 44 px. | Có tooltip khi rê chuột hoặc nhận tiêu điểm. Chia sẻ, báo cáo và đóng dùng nút riêng. |
| TextField | Kind = Text, Search, Textarea, Date (`text`, `search`, `textarea`, `date`). State = Empty, Filled, ReadOnly, Disabled, Invalid. Cao tối thiểu 44, đệm ngang 12, cách nhãn 8 px. Dùng khoảng cách trường `--oh-component-field-gap` giữa ô nhập và hướng dẫn hoặc thông báo lỗi. | Đặt nhãn cố định phía trên. Trường SSO chỉ đọc vẫn cho chọn chữ. Lỗi có câu sửa cụ thể, liên kết bằng aria-describedby, đặt aria-invalid khi sai. |
| SelectField | Single hoặc Multiple, open, selected, invalid. Cùng kích thước TextField. | Danh sách ngắn dùng select gốc. Chọn đơn vị dài có tìm kiếm, làm rõ phạm vi còn quyền. Escape đóng danh sách, trả focus về ô. |
| Choice | Checkbox hoặc Radio, checked, disabled, invalid. Toàn hàng nhãn bấm được, cao tối thiểu 44 px. | Radio cho một kết quả duy nhất. Checkbox xác nhận quy định đăng đồ cũ. Không chọn sẵn đồng ý thay người dùng. |
| FileField | Kind = CV, Image. State = Empty, Uploading, Ready, Failed, Locked. | Hiện loại tệp, giới hạn, tên và thao tác thay hoặc bỏ. Giới hạn CV theo [UT-01](02-Business-Rules.md#ut). CV bắt buộc phải tải xong mới nộp. Thay tệp lỗi giữ bản cũ. Không hiện link công khai. |
| FilterBar | Query, placeholder (gợi ý ngắn, tùy chọn), activeCount, sort, expanded, resultCount. | CH01 tìm không dấu, lọc loại, đơn vị, đối tượng và hạn. DO01 lọc loại và nhóm đồ. Compact đưa tùy chọn phụ vào bảng lọc với Áp dụng và Xóa lọc. |

**Thứ tự xử lý.** Nếu người dùng không có quyền trên đối tượng, loại bỏ dữ liệu và hành động liên quan. Khi còn quyền xem nhưng thiếu điều kiện thao tác, giải thích lý do tại chỗ. Khi lưu, giữ dữ liệu tới lúc nhận kết quả. Nếu lỗi mạng, giữ chữ trong phiên, cho thử lại. Khi có xung đột, kiểm tra lại quyền trước khi hiển thị dữ liệu mới.

### 4.2. Điều hướng, danh sách và nội dung

| Thành phần | Cấu trúc | Quy tắc |
| --- | --- | --- |
| Card | Tiêu đề, nội dung, biến thể danh sách. Dùng `band` để tách nền tiêu đề, `icon` để nhận diện nhóm và `tone` để lấy màu danh mục. | Dùng cho thẻ tóm tắt và nhóm thông tin. Đặt các hàng tương tác thành phần tử cùng cấp với tiêu đề. |
| AppShell | Dùng `sidebar: true` cùng `branded` và `dock` để cố định 5 mục bên trái từ 821 px. Dành chiều rộng `--sidebar-width` cho thanh này. Từ 820 px trở xuống giữ thanh dưới. Với `branded`, truyền `palette` là `classic` (mặc định trên sản phẩm) hoặc `fresh` để hiện nút đổi màu. Khi bỏ qua thuộc tính, nút được ẩn. Ứng dụng đọc `data-palette-toggle` để chuyển sang bảng màu đích. Nhận diện, năm mục chung, Language, RoleSwitcher, khu nghiệp vụ. Thanh dọc tích hợp logo, ô tìm cơ hội, lối tắt nghiệp vụ, bảng màu, ngôn ngữ, tài khoản, vai trò và nút đăng xuất. Dùng `compact: true` để chỉ hiện biểu tượng. Từ 821 đến 1.110 px, mặc định thu gọn. Khi mở rộng, thanh chiếm cột riêng và nội dung tự điều chỉnh theo chiều rộng còn lại. Thanh dưới có cả biểu tượng và chữ. | Trang chủ, Cơ hội, Đồ cũ, Tin nhắn, Cá nhân luôn giữ thứ tự. Đánh dấu mục hiện tại bằng chữ và aria-current. Trên điện thoại đưa năm mục xuống dưới, giữ khu nghiệp vụ phía trên. Chia chiều rộng theo nhãn và đặt dấu chưa đọc cạnh biểu tượng tin nhắn. |
| RoleSwitcher | Current, availableRoles, returnTarget | Chỉ hiện vai trò còn hiệu lực. Lần đầu chọn khi có nhiều vai trò, sau đó nhớ vai trò gần nhất còn hợp lệ. Chuyển vai trò xóa dữ liệu nghiệp vụ cũ khỏi màn hình. |
| OpportunityRow | `matchText` hiển thị nội dung khớp riêng trong mô tả ở hàng kết quả. `isNew` và `urgent` nhận cờ từ ứng dụng, ưu tiên Hạn gấp khi có cả hai. Loại và hạn ở hàng đầu, tiêu đề, đơn vị và đối tượng khi truyền `audience`. Truyền `applicationCode` cho hồ sơ của chính người xem hoặc `draft` khi đang viết. Trạng thái hồ sơ đã nộp được ưu tiên. Ảnh 44 px, điện thoại 38 px. Đệm 14, khoảng cách 12 px. | Giữ hạn rõ khi chữ dài. Chọn một hàng bằng chuột hoặc bàn phím. Nền chọn và vạch trái chỉ dùng khi khung cạnh đang hiện. |
| ItemRow | `src` dùng cho cả ảnh thẻ và ảnh thu nhỏ. `matchText` hiển thị nội dung khớp riêng trong mô tả ở hàng kết quả. `tile` hiển thị ảnh và nhãn loại tin trên thẻ đồ cũ. Hàng thường có ảnh hoặc biểu tượng 64 px, loại, tên đồ, chủ tin, khu vực. Ghép `icon` và `category` nhất quán với MediaPreview. | Ảnh thật ưu tiên, thiếu ảnh dùng minh họa nhóm. Tin bị ẩn mất ảnh và liên kết. Không có giá, giỏ hàng hay thanh toán. |
| CaseRow | Tin đồ cũ dùng `group: item` và `src` khi có ảnh. Tên, ngày nộp, StatusBadge căn cuối. Có thể thêm `icon` và `category` cho hồ sơ của sinh viên. Cao tối thiểu 60 px. | Khi đã rút, phía tuyển chỉ nhận nhãn Đã rút. Loại bỏ tên, ngày, CV, liên kết, nội dung ẩn và tiêu điểm của hàng. |
| DataTable | Header, sort, rows, count, optional pagination | Tiêu đề cột rõ, số canh phải, sắp xếp có tên và chiều. Chuyển sang hàng nhiều dòng trên màn nhỏ. Nếu chia trang, giữ bộ lọc, báo trang hiện tại và vô hiệu hóa nút ở biên. |
| DetailPanel | Back, trạng thái, tiêu đề, đơn vị, các cặp nhãn và giá trị có biểu tượng, hành động, mô tả | Giữ điều kiện phía trên hành động. CH02 dùng `unavailableReason` để giải thích khi không thể nộp. Khi đủ điều kiện, `draft` đổi nút thành Viết tiếp hồ sơ. Hồ sơ đã nộp luôn có nút Xem hồ sơ. DO02 chỉ cho nhắn từ tin đang mở của người khác. |
| MediaPreview | Cover 145 px. Ảnh món đồ cao 165 px trên điện thoại, từ 165 đến 256 px trên desktop. Dùng `caption` để ghi chú nguồn hoặc loại ảnh. Loading, Loaded, Fallback, Removed. Khi `kind=item` và thiếu `src`, hiển thị `icon` theo `category` kèm nhãn minh họa, không mở ảnh. | Có thể xem toàn ảnh để đánh giá tình trạng. Ảnh mang thông tin cần mô tả. Bỏ vùng bìa cơ hội khi không có ảnh. |
| StatusBadge | Tone, label, icon tùy chọn. Đệm 4 × 8, bo 5 px. | Nhãn chỉ đọc. Tin tạm dừng có thêm nhãn bên cạnh trạng thái gốc. Nhãn trạng thái ứng viên khác nhãn phân loại cơ hội. |
| ConversationRow | Người đối thoại, thời gian, unread, preview. Dùng `initials` và `tone` để giữ cùng hình đại diện trong hộp thư, kết quả tìm và hội thoại. Không truyền `time` khi hiển thị kết quả tìm người. Hiển thị nhóm và đơn vị thay cho tin gần nhất. | Chỉ đánh dấu đã đọc khi mở đúng hội thoại. Dấu chấm đi cùng nhãn “Có tin chưa đọc”. |
| MessageBubble / Composer | Direction, delivery, itemCard, blocked, unavailable | Một hội thoại cho mỗi cặp thành viên. Gắn thẻ theo tin nhắn, cho bỏ thẻ. Khi thẻ hết hạn, giữ chữ để tiếp tục gửi. Khi chặn, giữ lịch sử và khóa gửi hai chiều. |

### 4.3. Phản hồi và xác nhận

| Thành phần | Trạng thái | Hành vi |
| --- | --- | --- |
| ListState | Loading, Empty, NoResults, Error, `hint` (gợi ý tùy chọn) | Giữ kích thước hàng khi tải. Trống lần đầu mời tạo hoặc tìm tin. Không khớp cho xóa lọc. Với NoResults, dùng `actionLabel` để ghi số kết quả khi có thể mở rộng tìm kiếm. Lỗi có Thử lại, giữ lọc. |
| InlineAlert | Info, Success, Warning, Attention (`kind`: `info`, `success`, `warning`, `attention` — dùng `attention` cho cảnh báo lỗi cần chú ý) | Ghi sự việc, tác động và thao tác tiếp theo. Thông báo kết quả ngắn qua vùng status. Dùng `role="alert"` cho lỗi cần chú ý ngay. Kết quả tuyển luôn còn trong hồ sơ. |
| Dialog | Review, Confirm, Danger, Busy, Conflict | Rộng tối đa 475 px, đệm 24 px hoặc 16 px trên điện thoại. Tiêu đề có hành động và đối tượng. Tách Hủy khỏi xác nhận. Chọn sẵn thao tác an toàn cho quyết định không thể hoàn tác. |
| AccessState | Expired, Forbidden, Unavailable | Ngắt nội dung cũ ngay. Chỉ đưa lối về hợp lệ hoặc đăng nhập lại. Không đưa chi tiết hồ sơ hay nội dung riêng tư vào thông báo. |

Khi mở hộp thoại, chuyển focus vào trong, giới hạn Tab và Shift+Tab trong hộp. Trước khi gửi, Escape hoặc Hủy trả về đúng điểm mở và giữ bản soạn. Khi nút mở đã mất do thay đổi dữ liệu, chọn tiêu đề hoặc hàng khả dụng gần nhất. Không dùng riêng màu, chuyển động hoặc thông báo tự biến mất để truyền đạt kết quả.

## 5. Áp dụng vào P0

### 5.1. Sáu trang chủ H01

Mọi biến thể đều có **Ứng tuyển của tôi** và **Tin của tôi**. Trang sinh viên đưa cơ hội đang mở lên trước. Các vai trò còn lại có danh sách việc cần xử lý.

| Vai trò | Mục bổ sung | Điểm vào chính |
| --- | --- | --- |
| Sinh viên | Không có | CH01, UT02 |
| Giảng viên | Tuyển chọn | TD01, TD03 theo tin nghiên cứu phụ trách |
| CBNV | Tuyển chọn | TD01, TD02 theo đơn vị và hạn nhận |
| Đại diện CLB hoặc đơn vị | Tuyển chọn | Đơn vị, hạn quyền, TD03 của chính tin mình đăng |
| Kiểm duyệt viên | Kiểm duyệt | KD01, KD03, loại vụ việc liên quan chính mình |
| Quản trị viên | Quản trị | QT01, QT03, không kèm nội dung CV hoặc hội thoại |

### 5.2. Ma trận màn hình và hộp thoại

Tra mã màn hình tại [Screen Inventory](05-Screen-Inventory.md) và tình huống BS tại [PRD, mục 4](01-PRD.md#acceptance). Mỗi hàng mô tả một mẫu bố cục tái sử dụng. Cột cuối là tình huống phải có khi dựng các biến thể.

| Màn hình | Thành phần trọng tâm | Biến thể hoặc điều kiện |
| --- | --- | --- |
| AC01, AC02, AC03 | AccessState, RoleSwitcher, Button | SSO lỗi, mất quyền, quay lại liên kết sau xác thực |
| H01 | AppShell, RoleSwitcher, OpportunityRow, ListState | Sáu biến thể, không có việc cần xử lý |
| CH01, CH02 | FilterBar, OpportunityRow, DetailPanel | Đã nộp, sai đối tượng, quá hạn, tin bị ẩn |
| CN01, CN02 | RoleSwitcher, FilterBar, ItemRow, OpportunityRow | Phân biệt danh tính cá nhân với phạm vi đăng cơ hội |
| UT01, UT02, UT03, UT04 | TextField, FileField, StatusBadge, Dialog | Đổi CV, mất quyền sửa, giữ ngày nộp gốc, rút và khóa nộp lại |
| TD01, TD02, TD03, TD04 | SelectField, DataTable, CaseRow, InlineAlert | Xem khác bắt đầu xét. Bản cũ phải đọc lại. Đã rút chỉ có nhãn. |
| DO01, DO02, DO03, DO04 | ItemRow, MediaPreview, Choice, DetailPanel | Cho tặng, Trao đổi, Cần tìm. Hẹn xong ẩn nút liên hệ từ tin. |
| TN01, TN02, TN03 | ConversationRow, TextField, MessageBubble, Composer | Tìm người khi có truy vấn, gửi lỗi, bỏ thẻ, chặn và báo cáo |
| KD01, KD02, KD03, KD04 | DataTable, DetailPanel, Dialog | Quyết định theo bằng chứng giới hạn. Trạng thái báo cáo độc lập với trạng thái tin. |
| QT01, QT02, QT03, QT04 | FilterBar, DataTable, SelectField, Dialog | Kiểm tra phạm vi, thời hạn, quyền cuối cùng và điều kiện người nhận bàn giao |

| Hộp thoại | Nội dung bắt buộc trước khi ghi |
| --- | --- |
| D01 · Xem lại hồ sơ | Cơ hội, đơn vị nhận, danh tính, lời giới thiệu, tệp đính kèm. Cho quay lại sửa. |
| D02 · Rút hồ sơ | Cảnh báo không thể nộp lại và người tuyển mất quyền xem dữ liệu. |
| D03 · Xem trước tin | Dùng bố cục chi tiết. Gửi duyệt cơ hội hoặc xác nhận quy định và đăng ngay đồ cũ. |
| D04 · Quản lý cơ hội | Sau công bố chỉ sửa liên hệ. Đóng sớm dừng nhận và sửa hồ sơ, vẫn có thể xét và rút khi chưa có kết quả. |
| D05 · Chốt kết quả | Đúng ứng viên, cơ hội, phiên bản và kết quả. Nếu hồ sơ vừa rút, đóng hộp thoại và trở về TD03 theo BS10. |
| D06 · Báo cáo | Xem lại phần chia sẻ theo QT-02. Nếu có thay đổi, quay về bước xem lại theo BS18. |
| D07 · Đổi trạng thái món đồ | Chỉ liệt kê đích hợp lệ. Xác nhận trước khi kết thúc. |
| D08 · Chặn hoặc bỏ chặn | Tên đối tượng và tác động hai chiều. Không tự gửi báo cáo. |
| D09 · Duyệt hoặc trả tin | Đơn vị, hạn, quyền người đăng, lý do khi trả sửa. Kiểm tra hai quyết định trái nhau theo BS11 và lượt gửi mới theo BS16. |
| D10 · Xử lý báo cáo | Tách bằng chứng lúc báo cáo và bản tin hiện tại theo QT-03. Nêu hành động và lý do. Giữ kín danh tính người báo cáo. |
| D11 · Thay quyền | Tài khoản, phạm vi, thời hạn, lý do, tin bị ảnh hưởng. Kiểm tra cả hai phiên thu hồi quyền đồng thời theo BS14. |
| D12 · Bàn giao | Hiển thị người cũ, người mới, đơn vị và trạng thái được giữ. Kiểm tra xung đột theo BS17, BS19 mà không tiết lộ hồ sơ. |

### 5.3. Quy tắc trạng thái

Tra cứu bằng nhóm và mã, ví dụ `application.reviewing` cho bộ ba `["Đang xem xét", "Under review", "warning"]`. Phần tử thứ ba chọn cặp màu `semantic.feedback.warning.text` và `semantic.feedback.warning.surface`. Bộ 22 nhãn gồm 6 cơ hội, 5 ứng tuyển, 6 đồ cũ, 4 báo cáo và 1 nhãn tạm dừng bổ sung.

- Khi hiển thị thao tác hồ sơ, tra [UT-03, UT-04](02-Business-Rules.md#ut). Nếu mất quyền, xóa nội dung trước khi hiện AccessState. Nếu chỉ mất quyền sửa, giữ phần được xem và giải thích lý do khóa.
- Khi gửi sát hạn, phân biệt lỗi hết hạn với trường hợp chưa rõ kết quả theo [UT-02](02-Business-Rules.md#ut). Giữ chữ đã soạn trong phiên khi còn quyền.
- Phân biệt “Chưa có hồ sơ” với “Không có kết quả khớp bộ lọc”. Chỉ hiển thị lời nhắc đọc lại ở [Design Direction, mục 6](06-Design-Direction.md) khi vẫn còn quyền xét phiên bản mới.

## 6. Bàn giao Figma và frontend

### 6.1. Nhập Variables

1. Trong Figma Design, mở Variables và tạo collection **Hub P0** từ [p0.tokens.json](../design-system/p0.tokens.json). Vì tệp nguồn có 3 lớp chính (`base`, `semantic`, `component`), nhánh `classic` (20 màu ghi đè cho chế độ Cổ điển) và nhánh `instance` (nếu có tùy chỉnh riêng), nên ánh xạ `classic` làm mode mặc định **Classic** và bộ giá trị gốc làm mode **Fresh**, tránh để `classic/...` thành biến lẻ dư thừa. Các nhóm lồng nhau tự chuyển thành đường dẫn ngăn bằng dấu `/` theo [hướng dẫn Figma](https://help.figma.com/hc/en-us/articles/15343816063383-Modes-for-variables/).
2. So số lượng biến và kiểm tra chuỗi `component/button/fill` → `semantic/action/primary` → `base/color/blue` (`#2E548A`). Kiểm tra `component/field/min-height` = 44 và `semantic/motion/feedback` = 0,12 giây. Tệp dùng sRGB, kích thước px, thời lượng giây, số và chuỗi fontFamily đơn.
3. Tạo Text Styles theo mục 3.2. Tạo component set theo mục 4, dùng Auto Layout theo chiều dọc cho trường, theo chiều ngang cho nút và hàng. Đặt khung chữ của hàng là Fill container, icon và nhãn ưu tiên là Hug contents hoặc kích thước cố định. Cho dòng tự tăng chiều cao.
4. Dựng biến thể Desktop và Mobile. Gắn `page-small`, `detail-small`, `thumb-small` và `padding-small` cho frame hẹp. Kiểm tra hai ngôn ngữ ở H01, CH01, CH02, UT01 và TD04 trước khi nhân rộng.
5. Khi cập nhật, dùng Import mode trên mode đang có, đối chiếu lại tên và kiểu. JSON cấp dữ liệu Variables. Text Styles, component set và màn hình là các bước dựng riêng. Chưa xác minh trực tiếp trong file Figma của dự án.

### 6.2. Tích hợp giao diện

Dùng [ví dụ tích hợp HTML](../design-system/README.md#tích-hợp) để nạp thư viện theo đúng thứ tự. Tra thuộc tính đang hỗ trợ trong [thư viện component](../design-system/index.html#components) trước khi dùng tên đề xuất cho Figma ở mục 4. Ví dụ sau dùng nút chung cho CH02 sau khi ứng dụng đã kiểm tra điều kiện nộp.

```js
const label = lang === 'en' ? 'Apply' : 'Ứng tuyển'
const button = OH.render('Button', { kind: 'primary', label, icon: 'ArrowUpRight' }, lang)
```

Ứng dụng gắn sự kiện, kiểm tra quyền và quyết định hiển thị. Nếu thiếu biến thể, mở rộng component và ví dụ trong thư viện theo [quy trình dự án](../AGENTS.md). Không dùng CSS riêng để thay đổi kiểu nút ở một màn hình.

CSS sinh sẵn điều chỉnh kích thước tiêu đề, ảnh thu nhỏ, đệm hộp thoại, lề, khoảng cột và tỷ lệ khi qua các mốc 1.110 và 820 px. Ứng dụng chịu trách nhiệm chuyển bố cục sang một cột và lưu trạng thái quay lại. Khi bật giảm chuyển động, các biến thời lượng hiệu dụng bằng 0.

### 6.3. Quy trình cập nhật

[Visual Design System Editor](../design-system/editor.html) cho phép chỉnh trực tiếp 117 thuộc tính và xem trước ngay trên giao diện thật:

- Trong [Component Editor](../design-system/editor.html?lang=vi&mode=components), bật **Click to Edit** để bấm chọn thành phần ngay trên prototype.
- Chỉnh một biến thể sẽ tạo giá trị riêng ở cấp đó; bấm mũi tên tròn bên cạnh để quay về giá trị kế thừa.
- Với các vị trí đã đăng ký, chọn **Chỉ nút này** hoặc **Chỉ mục này** để chỉnh riêng từng thuộc tính (mã vị trí giữ ổn định, không phụ thuộc ngôn ngữ, kích thước màn hình hay thứ tự dữ liệu). Bấm **Đặt lại tùy chỉnh riêng** để đưa tất cả về kiểu chung.
- Thư viện và các trang dùng token chỉ cập nhật sau khi bạn xác nhận áp dụng. Công cụ này chỉ phục vụ thiết kế, không thuộc luồng nghiệp vụ P0. Xem thêm [hướng dẫn mở dịch vụ và khôi phục](../design-system/README.md) và tra giá trị hiện hành trong [thư viện token](../design-system/index.html#tokens).

Để sửa chữ tiêu đề, nhãn và gợi ý tìm kiếm trong prototype, dùng [Sửa chữ](../design-system/editor.html?mode=text) (xem [phạm vi và cách lưu từng ngôn ngữ](../design-system/README.md#sửa-chữ-trực-tiếp)).

Sau khi chỉnh JSON nguồn hoặc bảng trạng thái, chạy hai lệnh sau từ thư mục gốc (cần Python 3, không cần cài thêm thư viện):

```sh
python3 design-system/build.py
python3 design-system/build.py --check
```

Lệnh đầu sinh CSS và [catalog.js](../design-system/catalog.js) cho trang tra cứu ngoại tuyến. Lệnh sau chỉ đối chiếu kết quả. Giữ cấu trúc thư mục `docs` và `design-system` khi di chuyển bộ tài liệu. Khi sửa màu gốc, cập nhật cả hex và ba thành phần sRGB từ 0 đến 1. Khi thay tên, kiểm tra mọi tham chiếu, ví dụ CSS và binding Figma.

## 7. Nghiệm thu

| Phạm vi | Kết quả cần đạt |
| --- | --- |
| Token | Tên duy nhất, đúng đơn vị, không vòng tham chiếu, không thiếu đích, giữ kiểu dữ liệu và không trùng tên CSS. CSS và catalog phải khớp JSON. |
| Tương phản | Mục tiêu nội bộ ≥ 4,5∶1 cho chữ và ≥ 3∶1 cho viền điều khiển, chỉ báo chọn và focus trên nền đích. Xem 86 cặp trong [thư viện token](../design-system/index.html#tokens). Đường kẻ trang trí không dùng làm tín hiệu duy nhất. |
| Tương tác | Tab tới được mọi hành động, focus nhìn thấy, có thể hủy hộp thoại và khôi phục vị trí. Chặn gửi hai lần. Giữ lời giới thiệu khi thiếu CV hoặc quay lại. |
| Bố cục | Thử 360 và 1.280 px, hai phía mốc 820 và 1.110 px, kiểm tra chữ dài Việt–Anh, zoom và bàn phím ảo. Không che nút cuối, không cắt hạn hoặc trạng thái. |
| Dữ liệu | Kiểm tra hồ sơ vừa đổi, đóng sớm, đã rút, mất vai trò, báo cáo chat và bàn giao theo sáu tình huống cuối Screen Inventory. |
| Bàn giao | Đối chiếu một màu, một kích thước, một thời lượng và một chuỗi tham chiếu trên Figma với trang tra cứu và CSS. |

[Living Design System](../design-system/index.html) và [Prototype P0](../index.html) minh họa thành phần bằng dữ liệu mẫu. Tải lại để xóa dữ liệu phiên. Chưa tích hợp SSO, tải tệp thật, phân quyền máy chủ hoặc luồng nghiệp vụ đầy đủ.
