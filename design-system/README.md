# Opportunity Hub · Living Design System

[Mở thư viện](index.html) · [Trình chỉnh sửa](editor.html) · [Trang chủ sinh viên](../prototype/index.html) · [Xem component](index.html#components) · [Tra cứu token](index.html#tokens) · [Đặc tả P0](../docs/07-Design-System.md)

Mở **index.html** trong trình duyệt. Trang chạy trực tiếp từ thư mục dự án, không cần máy chủ hay cài gói. Nhấn **⌘ K** hoặc **Ctrl K** để tìm theo tên component, tên tiếng Việt không dấu hoặc biến CSS.

## Chỉnh giao diện toàn hệ thống

Trên macOS, mở [Start Editor.command](Start%20Editor.command) và giữ cửa sổ Terminal mở trong lúc sử dụng. Khi dịch vụ đang chạy, vào [trình chỉnh sửa trên máy](http://127.0.0.1:4179/design-system/editor.html). Có thể khởi động từ thư mục gốc bằng Python 3, không cần cài gói.

```sh
python3 -B design-system/editor.py --open
```

1. Chọn một trong sáu bảng màu hoặc nhập mã HEX. Bảng màu nhấn thay cả màu nổi bật, màu khi rê chuột và khi nhấn. Nhập HEX riêng chỉ sửa màu được chọn. Mở thêm các nhóm để chỉnh phông, cỡ chữ, khoảng cách, bo góc và kích thước. Từng phông phụ thuộc vào thiết bị.
2. Trong khung bên phải, chọn trang chủ, chi tiết cơ hội, hồ sơ hoặc thư viện. Thử giao diện ở 1280, 768 và 390 px. Chọn **So sánh** để hiện bản đang dùng, bấm lần nữa để về bản thử. Khi ở điện thoại, dùng nút mở rộng để xem cả màn hình.
3. Kiểm tra chỉ báo tương phản. Bấm vào chỉ báo để xem tỷ lệ và ngưỡng của 86 cặp màu chung cùng các cặp chịu ảnh hưởng của màu chỉnh riêng. Định dạng sai, giá trị ngoài khoảng hoặc cặp màu không đạt sẽ khóa nút lưu. Vẫn cần kiểm tra trực quan nội dung, bố cục và các trạng thái riêng của từng màn hình.
4. Bấm **Áp dụng toàn hệ thống**, rà các thay đổi rồi xác nhận. Các tab cùng trình duyệt mở từ cùng dịch vụ nhận cập nhật qua BroadcastChannel. Với tệp mở trực tiếp, trình duyệt khác hoặc cửa sổ riêng tư, tải lại để lấy giá trị mới. Ảnh chụp và bản định hướng C độc lập vẫn giữ nguyên.
5. Trước khi lưu, dùng hoàn tác, làm lại hoặc **Đặt lại** để xóa bản thử. Sau khi lưu, chọn **Bản trước** để xem thử phiên bản gần nhất rồi xác nhận khôi phục. Mỗi lần lưu thay thế bản dự phòng cũ. Khi phát hiện nguồn đã thay đổi, trình chỉnh sửa từ chối ghi đè. Mở lại trang để lấy bản mới.

Mở [editor.html](editor.html) trực tiếp cho phép thử ngoại tuyến. Để ghi tệp, chạy dịch vụ rồi chọn **Mở để lưu**. Bản thử chuyển qua phần sau dấu # của URL. Xem lại và xác nhận trong tab dịch vụ. Bản thử chưa lưu chỉ nằm trong trang hiện tại.

### Sửa chữ trực tiếp

[Mở chế độ Sửa chữ](editor.html?lang=vi&mode=text) hoặc bấm **Sửa chữ** (bút chì) trên thanh xem trước. Chọn chữ có viền bằng chuột hoặc Tab và Enter. Nhập nội dung rồi nhấn Enter hoặc bấm ra ngoài để giữ trong bản thử. Esc hủy lần nhập, Esc lần nữa thoát chế độ sửa. Dùng **So sánh**, **Hoàn tác** hoặc **Lưu nội dung** rồi xác nhận. Nếu sửa cả kiểu, dùng **Áp dụng toàn hệ thống**.

VI và EN được lưu riêng trong [copy.js](copy.js). Giữ `{name}` để chèn tên người dùng trong lời chào. Gợi ý tìm kiếm trên điện thoại và máy tính có hai bản riêng. Nhãn điều hướng dùng chung giữa các màn hình. Tiêu đề thẻ ứng tuyển và tin của tôi cũng dùng cho trang danh sách tương ứng. Nhãn điều hướng tối đa 32 ký tự, các mục khác tối đa 120. Kiểm tra lại trên màn hình nhỏ trước khi lưu. Chỉ sửa được các vị trí đã đăng ký trên prototype. Dữ liệu bản ghi, trạng thái, số liệu và thư viện thành phần nằm ngoài phạm vi này.

### Component Editor và Click to Edit

[Mở Component Editor](editor.html?lang=vi&mode=components) hoặc chọn **Thành phần** trong trình chỉnh sửa. Nút **Click to Edit** có biểu tượng con trỏ. Khi bật, rê chuột để xem tên, bấm hoặc chạm để chọn. Có thể dùng Tab rồi Enter trên một nút, hoặc dùng danh sách thành phần trong bảng thuộc tính. Nhấn Esc hay tắt **Click to Edit** để dùng thử tìm kiếm và điều hướng. Bản thử vẫn còn.

| Vùng chọn | Phạm vi chỉnh sửa |
| --- | --- |
| Nút bấm | Bấm **Tìm ngay** để chỉnh nút nổi bật. Chọn biến thể chính, nổi bật, phụ, viền, văn bản hoặc nguy hiểm để chỉnh màu và bo góc riêng. Chọn **Tất cả nút** để chỉnh kích thước, khoảng cách, bo góc chung và màu khi vô hiệu hóa. Mẫu nút hỗ trợ sáu trạng thái. |
| Thẻ nội dung | Chọn tiêu đề **Ứng tuyển của tôi** hoặc **Tin của tôi** để chỉnh khung, nền, viền và đệm. Thẻ danh sách dùng đệm ngang riêng. Khung chi tiết dùng chung kiểu thẻ nội dung. |
| Thanh điều hướng | Chọn một mục để chỉnh nền, màu, dấu chưa đọc, chiều cao và cỡ chữ trên máy tính và điện thoại. |
| Trường nhập, hàng dữ liệu, ảnh thu nhỏ, nhãn trạng thái, bong bóng tin nhắn | Chọn đúng phần tử con. Ví dụ, chọn tên cơ hội để chỉnh hàng, chọn hình bên trái để chỉnh ảnh. Để chỉnh tin nhắn, tắt chế độ chọn, vào một cuộc trò chuyện rồi bật lại. |

Số cạnh tên thành phần đếm các phần tử có bố cục trên trang xem trước, kể cả bên dưới vùng đang thấy. Ở phạm vi **Dùng chung**, các vị trí đang kế thừa thuộc tính đã sửa sẽ được cập nhật. **Bỏ thay đổi nhóm này** chỉ xóa các chỉnh sửa chưa lưu của nhóm đang mở. Mũi tên tròn cạnh thuộc tính cho phép dùng lại giá trị kế thừa, kể cả sau khi đã lưu. Việc chọn không thay đổi nội dung, quyền hay dữ liệu người dùng.

Trình chỉnh sửa chỉ nạp [inspector.js](inspector.js) vào khung xem trước. Khi thêm nhóm điều khiển, cập nhật trường trong editor-fields.json, nhãn và phạm vi trong editor.js, bộ chọn trong inspector.js, rồi kiểm tra chọn trực tiếp và lưu trên bản sao.

### Chỉnh riêng một vị trí và đặt lại (Instance Override và Reset Override)

1. Bật **Click to Edit** rồi chọn **Tìm ngay** trên trang chủ. Chọn **Chỉ nút này**. Tên vị trí hiện ngay dưới lựa chọn phạm vi. Với thẻ, thanh điều hướng và trường nhập, chọn **Chỉ mục này**.
2. Thử đặt bo góc thành 20 px. Thuộc tính này hiện **Chỉnh riêng**. Các giá trị **Kế thừa** tiếp tục theo kiểu chung, kể cả khi đổi màu Accent sau này. Mở chi tiết cơ hội và kiểm tra nút Ứng tuyển vẫn giữ bo góc cũ.
3. Dùng mũi tên tròn bên cạnh một thuộc tính để nối lại tham chiếu. **Đặt lại tùy chỉnh riêng** xóa toàn bộ tùy chỉnh của đúng vị trí đã chọn, kể cả các giá trị đã lưu. **Bỏ thay đổi nhóm này** trả nhóm đang mở về bản đã lưu. **Đặt lại** ở cuối bảng bỏ toàn bộ bản thử.
4. Chọn **Lưu tùy chỉnh riêng**, kiểm tra tên vị trí và xác nhận. Khi bản thử có cả thay đổi chung và riêng, nút hiển thị **Áp dụng toàn hệ thống**. Sau khi lưu, có thể chọn lại vị trí để chỉnh tiếp hoặc đặt lại.

[instances.json](instances.json) đăng ký 19 vị trí ổn định. Mỗi mã có nhóm thuộc tính và nhãn VI/EN. Vị trí mô tả nhiệm vụ trong một màn hình, ví dụ nút Ứng tuyển dùng chung cho các cơ hội ở màn chi tiết. Các bản ghi lặp trong danh sách chưa hỗ trợ chỉnh theo từng bản ghi. Trên trang chủ, thẻ danh sách và nút tắt trên điện thoại là hai vị trí khác nhau.

Truyền mã qua `instance` khi gọi `OH.render`, hoặc `buttonInstance` và `fieldInstance` cho thành phần ghép. Dùng một mã duy nhất cho mỗi vị trí trong cùng trang. Bộ dựng sinh biến CSS theo `data-oh-instance` và chỉ lưu thuộc tính chỉnh riêng trong nhánh `instance` của p0.tokens.json. Đặt lại thuộc tính cuối cùng sẽ xóa nhánh trống. Kiểm tra tương phản dùng màu hiệu lực của từng vị trí, bao gồm màu kế thừa.

### Tệp nguồn và kiểm tra

- [editor-fields.json](editor-fields.json) định nghĩa 117 thuộc tính chỉnh được ở hai chế độ. Khóa `inherit` xác định tham chiếu mặc định để nối lại với token chung. [build.py](build.py) sinh editor-fields.js, p0.css và catalog.js. Đừng sửa trực tiếp các tệp sinh tự động.
- [editor.py](editor.py) chỉ lắng nghe tại 127.0.0.1. Khi xác nhận, dịch vụ kiểm tra phiên bản và giá trị, biên dịch bằng cùng mã với build.py, rồi thay p0.tokens.json, p0.css và catalog.js. Tệp .editor-previous.json giữ giá trị và tham chiếu cũ để khôi phục. Thuộc tính số được chỉnh trực tiếp sẽ nhận giá trị px ở đúng cấp đã chọn. Những token trỏ tới thuộc tính đó vẫn kế thừa.
- [TokenField](index.html#TokenField) ghép bảng chọn màu với HEX hoặc thanh trượt với số. Gắn sự kiện input và gọi OH.readTokenField(event.target) để đồng bộ hai ô. Giá trị null báo nhập sai. [theme.js](theme.js) áp dụng thử trong khung xem trước và nhận thông báo khi lưu.
- Chạy `node design-system/editor-test.cjs` với Playwright và Chromium để thử trên bản sao tạm, bao gồm lưu, chống ghi đè, đồng bộ hai tab và khôi phục. Có thể trỏ biến CHROMIUM_PATH tới tệp thực thi Chromium.

## Thử và sử dụng

1. Mở [Nút bấm](index.html#Button). Đổi `kind`, `label`, `icon` hoặc bật `busy`. Mã sử dụng cập nhật theo bản xem trước. Bấm biểu tượng đặt lại ở góc phải để khôi phục ví dụ.
2. Mở [Hàng hồ sơ](index.html#CaseRow), chọn `withdrawn` và kiểm tra phần xem trước chỉ còn nhãn Đã rút. Mở [Bảng dữ liệu](index.html#DataTable) và bấm tiêu đề cột để đổi thứ tự.
3. Mở [Bắt đầu](index.html#start), chép phần nạp thư viện một lần rồi chép ví dụ JavaScript của component. Các chỉnh sửa trong bản xem trước chỉ tồn tại tới khi tải lại trang.

## Tích hợp

Ví dụ dưới đây giả định trang HTML ở thư mục gốc dự án. Giữ thứ tự tệp và chỉnh đường dẫn theo vị trí trang.

```html
<link rel="stylesheet" href="design-system/p0.css">
<link rel="stylesheet" href="design-system/components.css">
<script src="design-system/catalog.js"></script>
<script src="design-system/icons.js"></script>
<script src="design-system/components.js"></script>

<div id="actions"></div>
<script>
  const host = document.querySelector('#actions');
  host.innerHTML = OH.render('Button', {
    label: 'Ứng tuyển', icon: 'ArrowUpRight', kind: 'primary'
  }, 'vi');
  host.querySelector('button').addEventListener('click', () => {
    host.innerHTML = OH.render('StatusBadge', {
      group: 'application', code: 'submitted'
    }, 'vi');
  });
</script>
```

Ví dụ trên mô phỏng phản hồi. Trong sản phẩm, chỉ hiển thị thành công khi máy chủ xác nhận. `OH.render(name, props, lang)` trả về chuỗi HTML và nhận nội dung dạng văn bản. Giá trị `lang` mặc định là `vi`. Dùng `en` cho tiếng Anh. Ứng dụng truyền nhãn tùy chỉnh, tên người, nội dung và ngày tháng. Truyền đường dẫn ảnh đã được phép xem, chỉ đưa vào giao diện các trường dữ liệu mà người dùng được quyền đọc.

Ứng dụng quản lý dữ liệu và sự kiện. Gắn sự kiện `submit` và gọi `preventDefault()` cho Composer và FilterBar nếu xử lý bằng JavaScript. DataTable dùng `data-column`, AppShell dùng `data-section`. Truyền lại trạng thái sau khi người dùng chọn. Hộp thoại dùng `showModal()` và trả về `confirm` hoặc `cancel`. Xử lý Escape như hủy. Xem ví dụ tại [library.js](library.js).

## Duy trì

| Khi cần thay đổi | Tệp nguồn |
| --- | --- |
| Màu, chữ, kích thước, tham chiếu | [p0.tokens.json](p0.tokens.json) |
| Mã trạng thái, nhãn Việt và Anh, sắc thái | [status.json](status.json) |
| Cấu trúc HTML và CSS dùng trong sản phẩm | [components.js](components.js) và [components.css](components.css) |
| Thuộc tính mẫu, lựa chọn và hướng dẫn | [stories.js](stories.js) |
| Tìm kiếm, trang tài liệu và tương tác mẫu | [library.js](library.js) và [library.css](library.css) |
| Biểu tượng Lucide đóng gói kèm giấy phép | [icons.js](icons.js) |

Chạy các lệnh sau từ thư mục gốc khi sửa JSON. Hai tệp `p0.css` và `catalog.js` được sinh tự động.

```sh
python3 design-system/build.py
python3 design-system/build.py --check
node design-system/test.cjs
```

Để thêm component, thêm nhánh xử lý trong `OH.render`, CSS với tiền tố `oh-` và một mục trong `hubStories`. Tên mục phải khớp tên component. Thanh điều hướng, thư viện, tìm kiếm và phần đếm tự cập nhật. Dùng thuộc tính boolean cho checkbox, chuỗi cho ô nhập, mảng trong `choices` cho danh sách chọn. Cập nhật kiểm thử cho các quy tắc nghiệp vụ mới.

Nếu môi trường có Playwright và Chromium, chạy `node design-system/browser-test.cjs`. Có thể đặt `CHROMIUM_PATH` đến tệp thực thi Chromium. Bộ kiểm thử mở tệp cục bộ, đo tràn ngang ở các mốc 360, 820, 821, 1110, 1111 và 1280 px, rồi thử các tương tác chính.

## Phạm vi

Thư viện minh họa 24 component P0 và TokenField cho công cụ thiết kế. [Prototype P0](../prototype/index.html) sử dụng chung Button, StatusBadge, OpportunityRow và DetailPanel theo định hướng C trong [Design Direction](../docs/06-Design-Direction.md).

Các ví dụ mô phỏng một số biến thể của đặc tả. Điều hướng theo vai trò, tìm kiếm, kiểm tra tệp và gửi tin chỉ hoạt động trong phạm vi minh họa. Chưa kết nối SSO, dịch vụ lưu trữ, máy chủ phân quyền hoặc dữ liệu sản phẩm. Kiểm thử tương phản chỉ bao phủ các cặp màu khai báo trong [build.py](build.py).


## Biến thể cho trang chủ sinh viên

[Prototype H01](../prototype/index.html) dùng cùng mã nguồn với thư viện.

| Component | Thuộc tính |
| --- | --- |
| AppShell | `branded` hiện nhận diện, ngôn ngữ, vai trò và ảnh đại diện bằng chữ `initials`. Dùng `unread` cho tin chưa đọc. Đặt `dock` ở trang sản phẩm để đưa menu xuống dưới ở màn hình nhỏ. Trang nhúng giữ điều hướng trong khung. |
| FilterBar | `searchOnly` chỉ hiện ô tìm và nút gửi. Truy vấn nằm trong `q`. |
| OpportunityRow | `featured` đặt hạn nộp bên cạnh thông tin tin đăng trên màn hình rộng và xuống dưới trên điện thoại. `deadlineFirst` ưu tiên cột hạn ở đầu hàng, dùng ngày ngắn theo ngôn ngữ (15/03 hoặc Mar 15) trong danh sách cùng năm và có hiệu lực trước `featured`. Việc sắp xếp thuộc về ứng dụng. |
| CaseRow | `summary` đặt nhãn trạng thái cùng ngày dưới tiêu đề. `group` mặc định là `application`, có thể dùng `item` cho tin đồ cũ. Hồ sơ đã rút vẫn chỉ trả nhãn ở phía tuyển. |
