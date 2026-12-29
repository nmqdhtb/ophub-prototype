# VinUni Opportunity Hub · Screen Inventory P0

**Bản 0.1 · 31 màn hình, 12 nhóm hộp thoại và 6 biến thể của trang chủ**  
[Mục lục](README.md) · [Sitemap](04-Sitemap.md) · [User Flow](03-User-Flows.md) · [Quy tắc nghiệp vụ](02-Business-Rules.md) · [PRD](01-PRD.md) · [Nghiên cứu UX](ux-research/README.md)

## 1. Quy ước thiết kế

Mỗi mã màn hình đại diện cho một trang đích mà người dùng có thể mở (một màn hình có thể đổi bố cục hoặc đường dẫn tùy ngữ cảnh). H01 chỉ tính là 1 màn hình dù có 6 biến thể theo vai trò; CH02 và DO02 mỗi mã tính là 1 màn hình dù mở dạng khung bên hay trang riêng; biểu mẫu tạo mới và sửa tin dùng chung một màn hình. Các hộp thoại, bước xác nhận, thẻ nội dung, thông báo lỗi và trạng thái trống không tính vào tổng số 31 màn hình.

Các đường dẫn (URL) bên dưới là đề xuất cho đội thiết kế và lập trình. Các tham số `:oid`, `:aid`, `:iid`, `:uid`, `:rid` lần lượt là mã cơ hội, hồ sơ, món đồ, tài khoản và báo cáo. Đường dẫn có đuôi `/new` dùng cho màn hình tạo mới. Việc có mã trên URL không thay thế bước kiểm tra quyền ở máy chủ. Các đường dẫn này là cấu trúc thiết kế nội bộ, chưa phải liên kết đến trang chạy thực tế.

## 2. Phạm vi theo vai trò

Dấu ✓ cho biết vai trò đó có lối vào màn hình (khi đủ điều kiện). Hệ thống vẫn kiểm tra tiếp quyền trên từng tin, hồ sơ, hội thoại hoặc vụ việc cụ thể. Cột vai trò ứng với vai trò người dùng đang chọn trong Hub; tài khoản kiêm nhiệm có thể đổi vai trò nếu quyền còn hiệu lực.

| Phạm vi | Mã màn hình | Sinh viên | Giảng viên | CBNV | Đại diện | Kiểm duyệt | Quản trị |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Chung | AC01, AC02, AC03, H01, CH01, CH02, CN01, CN02, UT01, UT02, UT03, UT04, DO01, DO02, DO03, DO04, TN01, TN02, TN03 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Người đăng cơ hội | TD01, TD02, TD03, TD04 | — | ✓ | ✓ | ✓ | — | — |
| Kiểm duyệt viên | KD01, KD02, KD03, KD04 | — | — | — | — | ✓ | — |
| Quản trị viên | QT01, QT02, QT03, QT04 | — | — | — | — | — | ✓ |

- **Chung** gồm cả màn hình truy cập. AC01 và AC03 có thể hiện trước xác thực. Các trang nội bộ chỉ dành cho thành viên hợp lệ. Hồ sơ của tôi, tin của tôi và hộp thư luôn giới hạn theo chính tài khoản đó.
- **Người đăng cơ hội** gồm giảng viên, CBNV và đại diện còn quyền. TD02–TD04 chỉ mở cho đúng người phụ trách. Đại diện chỉ truy cập tin mình đăng. Giảng viên hoặc CBNV có thể nhận bàn giao hợp lệ.
- **Kiểm duyệt** yêu cầu độc lập với vụ việc. **Quản trị** không mặc nhiên có quyền kiểm duyệt. Cả hai vai trò không mặc nhiên được đọc CV hoặc toàn bộ lịch sử chat.

## 3. Danh mục màn hình

Các nhóm dưới đây phục vụ thiết kế. Điều hướng cấp đầu và các lối tắt dùng cấu trúc trong Sitemap. Cột cuối chỉ rõ trạng thái hoặc nhánh dễ bỏ sót ngoài trường hợp thành công.

### 3.1. Truy cập · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **AC01** Đăng nhập VinUni | `/login`<br>UF01 | Liên kết cần đăng nhập hoặc mở Hub khi chưa có phiên. | Lưu đích hợp lệ, tiếp tục qua SSO VinUni. Sau xác thực, mở đúng nội dung hoặc vào AC02 và H01. | Hủy hoặc lỗi SSO cho phép thử lại. Tài khoản ngoài trường, hết hiệu lực hoặc chưa xác minh đi AC03. |
| **AC02** Chọn vai trò | `/roles`<br>UF01a | Có nhiều vai trò và chưa có lựa chọn hợp lệ, chọn Chuyển vai trò hoặc mở liên kết cần vai trò khác đang có. | Chỉ liệt kê vai trò còn hiệu lực. Chọn để vào H01, ghi nhớ cho lần sau hoặc quay về liên kết đang mở. | Một vai trò thì bỏ qua bước chọn. Mất vai trò đang dùng thì ngắt quyền, chọn lại hoặc đi AC03 nếu không còn vai trò. |
| **AC03** Không thể truy cập | `/unavailable`<br>UF01, UF01a | Phiên không hợp lệ, thiếu quyền, liên kết cũ hoặc nội dung không còn khả dụng. | Cho đăng nhập lại, liên hệ hỗ trợ hoặc quay về danh sách được phép. Giữ kín thông tin đối tượng. | Nếu vẫn là thành viên, chỉ chặn phần mất quyền. Không lộ bản lưu cũ, tên hồ sơ hay CV. |

### 3.2. Trang chủ · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **H01** Trang chủ theo vai trò | `/`<br>UF01, UF01a | Sau SSO, từ biểu tượng Hub hoặc khi đã chọn vai trò. | Luôn có Ứng tuyển của tôi UT02 và Tin của tôi CN02. Hiện thêm nội dung theo vai trò đang dùng. Đổi vai trò qua AC02. | Nếu chưa có dữ liệu, đưa đến thao tác phù hợp. Không hiển thị danh sách công việc ngoài quyền. |

### 3.3. Cơ hội · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **CH01** Danh sách cơ hội | `/opportunities`<br>UF02 | Mở Cơ hội hoặc lối tắt trên H01. | Tìm có hoặc không dấu, lọc loại, khoa hoặc đơn vị, hạn và đối tượng. Chọn mới nhất hoặc hạn gần nhất. Mở CH02. | Chỉ hiện tin đang nhận hồ sơ. Không khớp thì xóa lọc. Tải lỗi cho thử lại. Khi quay về giữ từ khóa, bộ lọc và vị trí. |
| **CH02** Chi tiết cơ hội | `/opportunities/:oid`<br>UF02, UF03, UF12 | Chọn từ CH01, H01 hoặc liên kết nội bộ. Khung cạnh danh sách trên máy tính, trang riêng trên điện thoại. | Xem địa điểm, đối tượng, hạn, yêu cầu CV và các thông tin còn lại theo [CH-05](02-Business-Rules.md#ch) trước nút Ứng tuyển. Chia sẻ liên kết nội bộ, ứng tuyển qua UT01, xem hồ sơ tại UT03 hoặc báo cáo qua D06. | Chủ tin vào TD02. Chỉ hiện Ứng tuyển khi đạt CH-02 và PX-04, kể cả kiểm tra PX-03. Khi vẫn được xem tin, giải thích lý do không thể nộp. Tin đóng chỉ cho người đã nộp và chủ tin xem. Tin ẩn hoặc tạm dừng về AC03, ứng viên vẫn vào UT03 qua UT02. |

### 3.4. Cá nhân · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **CN01** Cá nhân | `/me`<br>UF01a, UF04, UF05, UF09 | Mục Cá nhân trên mọi trang đã đăng nhập. | Xem danh tính SSO và vai trò đang dùng. Mở Ứng tuyển của tôi ở UT02, Tin của tôi ở CN02, đổi vai trò qua AC02 hoặc đăng xuất. | Không có vai trò khác thì ẩn nút đổi. Không yêu cầu tạo hồ sơ kỹ năng hoặc tải CV dùng chung. |
| **CN02** Tin của tôi | `/me/posts`<br>UF05, UF07, UF09, UF10 | Từ CN01, lối tắt H01 hoặc mục Tuyển chọn mở thẳng thẻ Cơ hội. | Thẻ Đồ cũ mở DO03 hoặc DO04 của mình. Thẻ Cơ hội trong vai trò được đăng mở TD01 hoặc TD02. Lọc trạng thái, gồm nháp và tin đã đóng. | Trống thì mời tạo tin theo quyền. Nếu có quyền ở vai trò khác thì cho chuyển qua AC02. Không hiện tin hoặc hồ sơ ngoài phạm vi đang chọn. |

### 3.5. Ứng tuyển · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **UT01** Nộp hồ sơ | `/opportunities/:oid/apply`<br>UF03 | Từ CH02 khi tin đang nhận hồ sơ theo CH-02 và đủ điều kiện theo PX-04, gồm cả PX-03. | Kiểm tra tên, email SSO, nhập lời giới thiệu và CV theo yêu cầu. Xem lại nơi nhận qua D01. Gửi xong đến UT03. | Bản đang soạn chưa gửi chỉ giữ tạm trong bộ nhớ phiên trình duyệt theo UT-01. Thiếu CV bắt buộc hoặc tệp lỗi thì giữ nội dung. Kiểm tra lại khi truy cập trực tiếp và khi gửi. Tra lần nộp trước theo UT-02, có hồ sơ thì về UT03. |
| **UT02** Ứng tuyển của tôi | `/me/applications`<br>UF04 | Từ CN01 hoặc lối tắt trên H01. | Chỉ liệt kê hồ sơ của mình, kèm cơ hội, đơn vị, ngày nộp và trạng thái. Mở UT03. | Chưa nộp lần nào thì mời tìm cơ hội ở CH01. Không lộ nội dung tin đã bị ẩn. |
| **UT03** Hồ sơ đã nộp | `/me/applications/:aid`<br>UF03, UF04, UF04a | Từ UT02, CH02 hoặc sau khi nộp thành công. | Chính ứng viên xem mã, thời điểm, dữ liệu đã gửi và lịch sử. Sửa qua UT04, rút qua D02. | Chỉ cho rút ở Đã nộp hoặc Đang xem xét, kể cả khi tin đóng hay ẩn. Đã rút hoặc có kết quả thì chỉ xem. Không nộp lại. |
| **UT04** Sửa hồ sơ ứng tuyển | `/me/applications/:aid/edit`<br>UF04a | Từ UT03 của chính mình khi Đã nộp và tin đang nhận hồ sơ theo CH-02. | Đổi lời giới thiệu hoặc CV, giữ mã và ngày nộp đầu. Lưu hoặc hủy về UT03. Phiên bản mới ảnh hưởng TD04. | Kiểm tra lại lúc lưu. Nếu tin ngừng nhận hoặc hồ sơ bị khóa, dừng lưu và hiển thị trạng thái mới theo UT-03. Tải tệp lỗi giữ bản cũ. |

### 3.6. Tuyển chọn · Người đăng cơ hội

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **TD01** Soạn cơ hội | `/recruiting/new`<br>`/recruiting/:oid/edit`<br>UF05, UF07 | Từ CN02, H01, mục Tuyển chọn, nháp, tin Cần sửa hoặc tạo bản mới từ TD02. | Chọn đơn vị hợp lệ, loại, tiêu đề, mô tả, yêu cầu, đối tượng, hạn và điều kiện CV. Lưu nháp, xem trước qua D03 rồi gửi duyệt. | Cho lưu nháp thiếu dữ liệu. Khi gửi phải còn quyền và hạn hợp lệ. Tin mới không mang theo hồ sơ cũ. Trạng thái ở TD02. |
| **TD02** Quản lý một cơ hội | `/recruiting/:oid`<br>UF05, UF07, UF08, UF15 | Từ CN02 hoặc H01. Đại diện chỉ với tin mình đăng khi còn quyền. | Xem trạng thái, số hồ sơ, lý do trả về. Sửa nháp qua TD01, rút chờ duyệt, sửa liên hệ, đóng sớm qua D04. Xét hồ sơ ở TD03. | Chỉ cập nhật liên hệ khi đã đăng. Thay đổi khác cần tin mới. Đóng tin dừng nhận và sửa hồ sơ, vẫn được xét. Khi bị ẩn, chỉ hiện lý do và trạng thái theo QT-03. Mất quyền phụ trách thì ngắt truy cập. |
| **TD03** Danh sách ứng viên | `/recruiting/:oid/applications`<br>UF08 | Từ TD02 hoặc lối tắt tuyển chọn đúng tin. | Chỉ người phụ trách xem số lượng từng trạng thái, tra có hoặc không dấu theo tên và lọc. Mở TD04 khi được phép. | Chưa có thì hiện số 0. Đã rút chỉ hiện trạng thái, loại khỏi kết quả tìm tên theo UT-03. Mất quyền hoặc đang bị khóa quyền xem hồ sơ thì dừng truy cập. |
| **TD04** Xét một hồ sơ | `/recruiting/:oid/applications/:aid`<br>UF08, UF04a | Từ TD03 với hồ sơ thuộc chính cơ hội đang phụ trách. | Đọc lời giới thiệu và CV. Chủ động chuyển Đang xem xét hoặc chốt kết quả qua D05. Mở xem không đổi trạng thái. | Khi bắt đầu xét hoặc chốt, kiểm tra lại theo UF08. Nếu vừa rút, về TD03. Khi mất quyền, ngắt truy cập theo DC-04. Chỉ yêu cầu đọc lại bản mới nếu còn được xét. Có kết quả thì chỉ xem. |

### 3.7. Đồ cũ · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **DO01** Danh sách đồ cũ | `/items`<br>UF09, UF10 | Mở Đồ cũ hoặc từ H01. | Tìm có hoặc không dấu theo tên và mô tả, lọc loại tin và nhóm đồ. Xem DO02 hoặc đăng ở DO03. | Mặc định chỉ tin đang mở, mới trước. Phân biệt chưa có tin với không khớp. Khi không khớp, cho đổi từ khóa hoặc xóa lọc. Khi quay lại, khôi phục theo Sitemap mục 5. |
| **DO02** Chi tiết món đồ | `/items/:iid`<br>UF10, UF11, UF12 | Mở từ DO01, thẻ món đồ hoặc liên kết nội bộ. Khung cạnh danh sách trên máy tính, trang riêng trên điện thoại. | Xem loại, tình trạng, khu vực và ảnh. Chia sẻ liên kết nội bộ, nhắn tin kèm thẻ qua TN03, báo cáo qua D06. Chủ tin vào DO04. | Chỉ cho liên hệ từ tin đang mở của người khác. Đã hẹn hoặc kết thúc thì ẩn nút. Tin ẩn vô hiệu liên kết, hội thoại riêng vẫn còn. |
| **DO03** Soạn tin đồ cũ | `/items/new`<br>`/items/:iid/edit`<br>UF09 | Tạo từ DO01 hoặc CN02. Tiếp tục nháp hoặc sửa tin đang mở của mình qua DO04. | Chọn Cho tặng, Trao đổi hoặc Cần tìm. Nhập tên, nhóm, mô tả, khu vực và ảnh tùy chọn. Lưu nháp (khi chưa đăng) hoặc xem trước qua D03. | Chỉ mở chỉnh sửa khi tin ở Nháp hoặc Đang mở. Hiện trường phù hợp loại tin, chặn chèn email/số điện thoại, xác nhận không mua bán, không có trường giá. Đăng hoặc cập nhật thành công vào DO04 và hiển thị ở DO01. |
| **DO04** Quản lý một tin đồ cũ | `/me/items/:iid`<br>UF09, UF10 | Từ CN02, DO02 của mình hoặc sau khi đăng. | Sửa tin Nháp hoặc Đang mở qua DO03. Đánh dấu Đã hẹn, mở lại khi lỡ hẹn, Hoàn tất hoặc Đã hủy qua D07. | Đã hẹn khóa sửa cho tới khi Mở lại. Giữ lịch sử sau khi kết thúc. Chủ tin không tự mở lại tin bị ẩn. Trạng thái món đồ không đóng trò chuyện. |

### 3.8. Tin nhắn · Chung

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **TN01** Hộp thư | `/messages`<br>UF11 | Mở Tin nhắn từ menu. | Xem người đối thoại, thời điểm và dấu chưa đọc. Mở TN03 hoặc soạn tin mới qua TN02. | Chưa có hội thoại thì cho soạn ngay. Chỉ đánh dấu đã đọc khi mở đúng hội thoại. |
| **TN02** Soạn tin mới | `/messages/new`<br>UF11 | Nút Soạn tin từ TN01. | Tìm theo tên (có hoặc không dấu) hoặc email VinUni đầy đủ. Chọn đúng người dựa trên tên, nhóm, đơn vị. Mở TN03. | Từ khóa trống hoặc email chưa đầy đủ không liệt kê kết quả. Loại chính mình và tài khoản hết hiệu lực. Không tìm thấy thì sửa từ khóa. |
| **TN03** Hội thoại riêng | `/messages/with/:uid`<br>UF10, UF11, UF12 | Từ TN01, TN02 hoặc nút Nhắn tin ở DO02. | Hai bên dùng cùng lịch sử cho mọi món. Gửi văn bản, bỏ thẻ nếu cần, chặn qua D08 hoặc báo cáo qua D06. | Gửi lần đầu thành công mới tạo hội thoại; nháp chưa gửi chỉ giữ tạm trong bộ nhớ phiên. Chặn hai chiều vẫn đọc lịch sử. Thẻ hết hiệu lực thì bỏ trước khi gửi. Nếu mất phản hồi, tra lần gửi trước theo TN-02. |

### 3.9. Kiểm duyệt · Kiểm duyệt viên

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **KD01** Cơ hội chờ duyệt | `/moderation/opportunities`<br>UF06 | Mở Kiểm duyệt hoặc từ H01 của kiểm duyệt viên. | Xem người đăng, tư cách, đơn vị, thời điểm và hạn. Chọn tin ở KD02. | Không có tin chờ thì hiện hàng chờ trống. Không nhận xử lý tin của mình. Đồ cũ không vào đây. |
| **KD02** Duyệt một cơ hội | `/moderation/opportunities/:oid`<br>UF06 | Từ KD01 khi thỏa PX-03. | Kiểm tra đơn vị, đối tượng, nội dung, hạn và quyền người đăng. Duyệt hoặc trả kèm lý do qua D09. Kết quả hiển thị ở TD02 cho chủ tin. | Quá hạn thì trả sửa. Nếu mất người phụ trách, tạm dừng theo PX-05. Nếu đã rút hoặc được xử lý thì tải trạng thái mới. |
| **KD03** Danh sách báo cáo | `/moderation/reports`<br>UF12, UF13 | Mở mục Báo cáo vi phạm hoặc từ H01. | Tìm có hoặc không dấu theo mã hoặc lý do, lọc loại nội dung và phân biệt Mới nhận, Đang xử lý, Có vi phạm, Không vi phạm. Chọn mã để mở KD04. | Báo cáo không tự ẩn tin. Không cho nhận vụ việc liên quan chính mình. Cho tiếp nhận lại theo QT-03 khi người cũ mất quyền. Không có việc mới vẫn xem được vụ đã xử lý theo quyền. |
| **KD04** Xử lý báo cáo | `/moderation/reports/:rid`<br>UF13 | Từ KD03, kiểm tra độc lập trước khi nhận xử lý. | Xem bằng chứng giới hạn. Với tin đăng, đối chiếu bản được báo cáo và bản hiện tại. Kết luận, ghi lý do, tạm ẩn hoặc khôi phục tin, gỡ tin nhắn vi phạm qua D10. | Không mở toàn bộ chat hoặc CV. Khi cơ hội bị ẩn, áp dụng QT-03 kể cả sau bàn giao. Khôi phục xét lại lý do ẩn khác, hạn, trạng thái cũ và quyền. |

### 3.10. Quản trị · Quản trị viên

| Mã và màn hình | Đường dẫn và luồng | Lối vào | Nội dung và thao tác | Điều kiện và ngoại lệ |
| --- | --- | --- | --- | --- |
| **QT01** Tìm tài khoản | `/admin/users`<br>UF14 | Mở Quản trị hoặc từ H01 của quản trị viên (nơi rà nhanh quyền vận hành và đại diện hết hạn trong ngày). | Tìm có hoặc không dấu theo tên, email, mã tài khoản hoặc đơn vị, kiểm tra đơn vị rồi mở QT02. | Không có kết quả thì chỉnh truy vấn. Không tiết lộ nội dung tin nhắn hoặc hồ sơ ứng viên. |
| **QT02** Quyền của tài khoản | `/admin/users/:uid`<br>UF14, UF15 | Chọn thành viên từ QT01. | Xem quyền hiện có, đơn vị, thời hạn và nhật ký thay đổi. Cấp hoặc thu hồi qua D11. Có tin bị ảnh hưởng thì mở QT03. | Chặn thao tác làm mất quyền quản trị cuối cùng theo QT-04. Thu hồi hiệu lực ngay cả trên phiên đã mở. Quyền đại diện phải đúng sinh viên và thời hạn. |
| **QT03** Tin cần bàn giao | `/admin/transfers`<br>UF15 | Từ H01 hoặc Quản trị khi mất người phụ trách theo PX-05, hoặc từ QT02 sau thu hồi. | Liệt kê từng tin, đơn vị, trạng thái và lý do tạm dừng; tìm theo tiêu đề, đơn vị hoặc người phụ trách cũ và lọc riêng theo tài khoản vừa thu hồi. Chọn tin qua QT04. | Không còn tin chờ thì hiển thị trống. Người cũ mất quyền ngay. Giữ hồ sơ và lịch sử cho ứng viên. |
| **QT04** Bàn giao một cơ hội | `/admin/transfers/:oid`<br>UF15 | Chọn tin ở QT03. | Chọn người nhận theo PX-05 và kiểm tra lịch sử xung đột theo PX-03. Xác nhận qua D12, giữ lịch sử và nhật ký. | Không có người hợp lệ thì giữ tạm dừng. Không đọc CV khi bàn giao. Không tự duyệt, gỡ ẩn, mở tin đã đóng hoặc thay kết quả. |

## 4. Hộp thoại và bước phụ

Trên điện thoại, hộp thoại có thể mở toàn màn hình khi cần thêm không gian. Khi bấm Hủy, hộp thoại đóng lại, quay về đúng màn hình cũ, đưa tiêu điểm về nút vừa bấm và giữ nguyên dữ liệu đang nhập. Trước khi lưu, hệ thống luôn kiểm tra lại quyền và trạng thái; hộp thoại chỉ đóng khi có kết quả rõ ràng.

| Mã | Thao tác | Mở từ | Luồng | Điều kiện và kết quả |
| --- | --- | --- | --- | --- |
| D01 | Xem lại hồ sơ | UT01 | UF03 | Hiện tên cơ hội, đơn vị nhận, thông tin chia sẻ và CV. Xác nhận nộp một lần hoặc quay về sửa. |
| D02 | Rút hồ sơ | UT03 | UF04 | Cảnh báo không thể nộp lại. Kiểm tra lại trạng thái trước khi rút, dừng quyền xem CV của chủ tin. |
| D03 | Xem trước tin | TD01, DO03 | UF05, UF09 | Chỉ dùng nội dung của bản soạn. Cơ hội gửi vào hàng chờ. Tin đồ cũ xác nhận quy định và đăng ngay. |
| D04 | Thao tác với cơ hội | TD02 | UF05, UF07 | Tùy trạng thái, rút về nháp, sửa liên hệ hoặc xác nhận đóng sớm. Nêu rõ tác động đến hồ sơ. Tạo tin mới không sao chép ứng viên. |
| D05 | Chốt kết quả | TD04 | UF08 | Xác nhận Được chọn hoặc Không được chọn. Xử lý theo UT-04. Chỉ mở bản mới khi còn quyền xét. Nếu vừa rút, đóng xác nhận và quay về TD03. |
| D06 | Báo cáo vi phạm | CH02, DO02, TN03 | UF12 | Chọn lý do, mô tả nếu là Khác, duyệt bằng chứng rồi gửi. Chỉ chia sẻ tin nhắn được chọn. Yêu cầu xem lại nếu bằng chứng thay đổi theo QT-02. Trả mã sau khi lưu. Không tự chặn. |
| D07 | Cập nhật tin đồ cũ | DO04 | UF10 | Chọn trạng thái hợp lệ. Xác nhận trước khi kết thúc. Tin ẩn không thể tự mở lại. |
| D08 | Chặn hoặc bỏ chặn | TN03 | UF12 | Chặn cả hai chiều, giữ lịch sử. Bỏ chặn vẫn tôn trọng lệnh chặn của bên kia. Không tự tạo báo cáo. |
| D09 | Quyết định duyệt | KD02 | UF06 | Duyệt hoặc trả về Cần sửa kèm lý do. Kiểm tra lại cả hai lựa chọn theo QT-01. Nếu đã có quyết định hoặc đổi lượt gửi, dừng ghi và cập nhật theo quyền. |
| D10 | Xử lý hoặc khôi phục | KD04 | UF13 | Kiểm tra phiên bản theo QT-03, xác nhận đúng đối tượng, hành động và lý do. Xử lý riêng tin nhắn và tin đăng. Giữ kín người báo cáo. |
| D11 | Cấp hoặc thu hồi quyền | QT02 | UF14 | Chọn vai trò, phạm vi và thời hạn khi cần. Hiện tác động và yêu cầu lý do. Kiểm tra QT-04 ngay khi ghi, kể cả khi D11 đã mở từ trước. |
| D12 | Xác nhận bàn giao | QT04 | UF15 | Kiểm tra người nhận và điều kiện lần cuối. Ghi người thao tác, thời điểm, lý do, người phụ trách trước và sau. |

## 5. Kiểm tra độ phủ theo User Flow

Mỗi hàng liệt kê các đích chính của một luồng. Nếu có thay đổi từ phiên khác, mở thêm màn hình của bên đó theo [kịch bản nghiệm thu](01-PRD.md#acceptance). Tra [bảng UF](03-User-Flows.md#coverage) để tìm mã quy tắc và ca kiểm thử.

| Luồng | Màn hình | Hộp thoại |
| --- | --- | --- |
| UF01 · Đăng nhập và trở về đúng nội dung | AC01, AC03, H01 | — |
| UF01a · Chọn hoặc chuyển vai trò | AC02, AC03, H01, CN01 | — |
| UF02 · Tìm cơ hội và mở chi tiết | CH01, CH02 | — |
| UF03 · Nộp hồ sơ trên Hub | CH02, UT01, UT03 | D01 |
| UF04 · Theo dõi và rút hồ sơ | CN01, UT02, UT03 | D02 |
| UF04a · Đổi CV hoặc sửa lời giới thiệu | UT03, UT04, TD04 | — |
| UF05 · Soạn và gửi duyệt cơ hội | CN01, CN02, TD01, TD02 | D03, D04 |
| UF06 · Kiểm duyệt trước khi công bố | KD01, KD02 | D09 |
| UF07 · Quản lý cơ hội đã công bố | CN02, TD01, TD02 | D04 |
| UF08 · Đọc hồ sơ và quyết định tuyển | TD02, TD03, TD04 | D05 |
| UF09 · Đăng tin cho tặng, trao đổi hoặc cần tìm | CN01, CN02, DO01, DO03, DO04 | D03 |
| UF10 · Tìm đồ, liên hệ và kết thúc tin | CN02, DO01, DO02, DO04, TN03 | D07 |
| UF11 · Nhắn tin riêng có hoặc không có món đồ | DO02, TN01, TN02, TN03 | — |
| UF12 · Chặn người nhắn hoặc báo cáo vi phạm | CH02, DO02, TN03, KD03 | D06, D08 |
| UF13 · Xử lý báo cáo và khôi phục nội dung | KD03, KD04 | D10 |
| UF14 · Cấp và thu hồi quyền | QT01, QT02 | D11 |
| UF15 · Bàn giao khi mất người phụ trách | TD02, QT02, QT03, QT04 | D12 |

## 6. Bộ trạng thái cần thiết kế

| Loại | Trạng thái cần thể hiện |
| --- | --- |
| Danh sách | Đang tải, có dữ liệu, chưa có dữ liệu, không khớp bộ lọc, lỗi có thể thử lại, khôi phục vị trí khi quay về. |
| Biểu mẫu | Trống, đã nhập, lỗi tại trường, tệp đang tải hoặc lỗi, đang gửi, thành công, lưu thất bại, xung đột dữ liệu. Giữ văn bản khi lỗi mạng trong phiên. |
| Cơ hội | Nháp, Chờ duyệt, Cần sửa, Đang mở, Đã đóng, Bị ẩn. Tạm dừng khi chờ bàn giao. Không dùng tin đã đóng để nhận hồ sơ mới. |
| Hồ sơ | Đã nộp, Đang xem xét, Đã rút, Được chọn, Không được chọn. Phân biệt đọc với bắt đầu xét. Khóa sửa ngay khi đóng tin hoặc bắt đầu xét. |
| Đồ cũ | Nháp, Đang mở, Đã hẹn, Hoàn tất, Đã hủy, Bị ẩn. Không cho tự khôi phục tin bị ẩn. |
| Chat | Chưa có cuộc trò chuyện, chưa đọc, đã đọc, gửi lỗi, đã chặn, tài khoản mất hiệu lực, thẻ món đồ không còn mở, nội dung bị gỡ. |
| Kiểm duyệt | Mới nhận, Đang xử lý, Có vi phạm, Không vi phạm. Phân biệt trạng thái báo cáo với trạng thái hiển thị của tin. |
| Bàn giao | Chưa có người nhận, không đủ điều kiện, bàn giao thành công. Tin ẩn vẫn ẩn, tin hết hạn vẫn đóng, tin chờ duyệt được kiểm tra lại. |
| Truy cập | SSO lỗi, hết phiên, mất vai trò, không đủ quyền, nội dung không khả dụng. Không hiển thị dữ liệu nhạy cảm trong thông báo lỗi. |

**Áp dụng chung cho mọi màn hình.** Kiểm tra hiển thị ở 360 px và 1280 px, thao tác được hoàn toàn bằng bàn phím, tiêu điểm (focus) nhìn rõ và mọi trạng thái đều có nhãn chữ đi kèm (không chỉ dựa vào màu sắc). Dùng giờ Việt Nam (UTC+7), thời điểm trên máy chủ quyết định hạn nộp. Dữ liệu đo lường không được lưu tên, email, CV, từ khóa tìm kiếm, tin nhắn hay nội dung báo cáo.

## 7. Tình huống kiểm tra prototype

1. **Liên kết trực tiếp.** Mở CH02 từ liên kết khi chưa đăng nhập, qua AC01, chọn đúng vai trò nếu cần rồi trở về tin. Kiểm tra khung chi tiết ở máy tính và trang riêng ở điện thoại. Lặp lại với DO02.
2. **Kiêm nhiệm.** Vào H01 với vai trò sinh viên, chuyển qua AC02 sang đại diện, mở CN02 và TD02. Đổi sang kiểm duyệt, không tự duyệt tin ở KD02. Đăng nhập lại để kiểm tra vai trò gần nhất.
3. **Hai người cùng thao tác.** Người tuyển mở TD04. Ứng viên sửa CV ở UT04. D05 chặn chốt bản cũ, buộc đọc lại. Khi người tuyển bắt đầu xét hoặc đóng sớm, UT04 bị khóa. D02 vẫn dùng được nếu chưa có kết quả.
4. **Sau khi công bố.** Tại TD02, chỉ sửa trực tiếp liên hệ. Thay hạn cần bản mới ở TD01 và duyệt ở KD02. Hồ sơ cũ vẫn thuộc tin ban đầu.
5. **Quyền riêng tư.** Mở hai món đồ cùng chủ từ DO02. TN03 dùng một lịch sử, hai thẻ riêng. Báo cáo một tin nhắn bằng D06. KD04 chỉ thấy bằng chứng đã chọn. Thử chặn bằng D08 rồi nhắn từ TN01 và DO02.
6. **Thu hồi và bàn giao.** Thu hồi qua QT02 khi đại diện đang ở TD04. Kiểm tra mất quyền đọc CV ngay, QT03 hiện tin cần bàn giao, QT04 loại người từng ứng tuyển. Người nộp vẫn xem UT03.
