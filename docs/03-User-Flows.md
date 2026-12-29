# VinUni Opportunity Hub · User Flow P0

**Bản 0.2 · Dự kiến phát hành quý I/2027**

[Mục lục](README.md) · [PRD P0](01-PRD.md) · [Quy tắc nghiệp vụ](02-Business-Rules.md) · [Sitemap](04-Sitemap.md) · [Danh mục màn hình](05-Screen-Inventory.md) · [Nghiên cứu UX](ux-research/README.md)

Quy tắc nghiệp vụ chính nằm ở [PRD P0](01-PRD.md) và [Quy tắc nghiệp vụ](02-Business-Rules.md). Tên màn hình và nhãn nút trong tài liệu này là gợi ý để phục vụ thiết kế giao diện.

## Bắt đầu theo vai trò

| Tôi muốn… | Đi theo luồng | Kết quả |
| --- | --- | --- |
| Vào Hub hoặc mở liên kết được chia sẻ | UF01 → UF01a | Về đúng nơi có quyền truy cập |
| Tìm và ứng tuyển | UF02 → UF03 → UF04 → UF04a nếu sửa | Nhận mã hồ sơ và theo dõi kết quả |
| Đăng cơ hội với tư cách giảng viên, CBNV hoặc đại diện được cấp quyền | UF05 → UF06 → UF07 | Tin được duyệt, công bố và đóng nhận hồ sơ đúng hạn |
| Xét tuyển cho tin mình phụ trách | UF08 → UF04 | Ứng viên thấy kết quả đã chốt |
| Tặng, đổi hoặc tìm đồ | UF09 → UF10 ↔ UF11 | Hai bên tự hẹn, chủ tin ghi nhận kết quả |
| Trò chuyện riêng | UF11 → UF12 nếu cần | Nhắn được kể cả khi chưa có tin đồ cũ |
| Duyệt tin hoặc xử lý vi phạm | UF06 hoặc UF12 → UF13 | Có kết luận, lý do và lịch sử xử lý |
| Quản trị quyền hoặc bàn giao cơ hội | UF14 → UF15 hoặc trực tiếp UF15 khi mất người phụ trách | Đúng người tiếp tục công việc, hồ sơ được giữ nguyên |

**Cách đọc sơ đồ** · Hình bo tròn là điểm bắt đầu hoặc kết thúc. Hình chữ nhật là màn hình hoặc thao tác. Hình thoi là điều kiện rẽ nhánh. Nhãn `UF` dẫn sang luồng tương ứng. Khi luồng chuyển sang người khác, người đó sẽ đăng nhập và thao tác bằng tài khoản riêng của mình (không có tính năng đổi phiên sang tài khoản người khác).

## Cách đối chiếu

Xem sơ đồ để nắm thứ tự thao tác, rồi tra [bảng cuối tài liệu](#coverage) để tìm quy tắc và ca kiểm thử của từng luồng. Các quyết định PO về vai trò, sửa hồ sơ, cập nhật tin và xét tuyển đã được đưa thẳng vào PX-01, UT-03, CH-04 và UT-04 trong [Quy tắc nghiệp vụ](02-Business-Rules.md).

## UF01 · Đăng nhập và trở về đúng nội dung

**Mọi thành viên** · Mở Hub hoặc một liên kết. Nếu đang có phiên hợp lệ, bỏ qua màn hình SSO.

```mermaid
flowchart TD
 A(["Mở Hub hoặc liên kết"]) --> B{"Phiên còn hiệu lực?"}
 B -->|Không| C["Lưu đích đến và mở SSO VinUni"]
 C -->|Đăng nhập thành công| D{"Thành viên hợp lệ?"}
 C -->|Hủy hoặc lỗi| E["Thử lại hoặc liên hệ hỗ trợ"]
 E -->|Thử lại| C
 B -->|Có| D
 D -->|Không| F(["Dừng và hướng dẫn hỗ trợ"])
 D -->|Có| G{"Đích đến"}
 G -->|Trang chính| H(["Trang theo vai trò · UF01a"])
 G -->|Có quyền xem với vai trò đang dùng| I(["Mở đúng nội dung"])
 G -->|Cần vai trò khác đang có| K{"Đồng ý chuyển qua AC02?"}
 K -->|Có| L["Chuyển vai trò và kiểm tra lại đích"]
 L --> D
 K -->|Không| M(["Hủy chuyển vai trò"])
 G -->|Không còn quyền| J(["Báo không khả dụng và về danh sách"])
```

Nếu mất quyền với một tin, quay lại danh sách còn quyền. Nếu tài khoản hết hiệu lực, chuyển sang hướng dẫn hỗ trợ theo [PX-01](02-Business-Rules.md#px).

### UF01a · Chọn hoặc chuyển vai trò

```mermaid
flowchart TD
 A(["Trang chính sau SSO"]) --> B{"Số vai trò còn hiệu lực"}
 B -->|Không còn vai trò| K(["Hướng dẫn hỗ trợ · AC03"])
 B -->|Một| C["Dùng vai trò duy nhất"]
 B -->|Nhiều| D{"Vai trò gần nhất còn hiệu lực?"}
 D -->|Có| E["Dùng lại vai trò gần nhất"]
 D -->|Lần đầu hoặc đã mất quyền| F["Chọn trong các vai trò hiện có"]
 F --> G["Ghi nhớ lựa chọn cho tài khoản"]
 G --> H(["Mở trang theo vai trò"])
 C --> H
 E --> H
 H -->|Muốn chuyển vai trò| I{"Có vai trò khác?"}
 I -->|Có| F
 I -->|Không| J(["Giữ trang hiện tại"])
```

**Xử lý khi mở liên kết trực tiếp (đề xuất).** Nếu liên kết yêu cầu một vai trò khác mà tài khoản đang có, hệ thống gợi ý chuyển sang vai trò đó rồi đưa về đúng trang đích. Nếu người dùng không đồng ý chuyển thì giữ nguyên trang hiện tại. Khi vai trò đang dùng bị mất hiệu lực, hệ thống ngắt quyền xem nội dung cũ ngay và kiểm tra các vai trò còn lại; nếu không còn vai trò nào hợp lệ thì chuyển sang màn hình hỗ trợ như ở UF01.

Xem lối vào của từng vai trò trong 6 vai trò tại [Sitemap, mục 3](04-Sitemap.md).

## UF02 · Tìm cơ hội và mở chi tiết

**Sinh viên, giảng viên, CBNV** · Mở Cơ hội để xem các tin đang nhận hồ sơ. Mặc định tin mới nhất ở đầu danh sách.

```mermaid
flowchart TD
 A(["Cơ hội"]) --> B["Nhập từ khóa, lọc hoặc sắp xếp"]
 B --> C{"Kết quả tải"}
 C -->|Lỗi| D["Giữ điều kiện và thử lại"]
 D --> C
 C -->|Trống| E["Đổi từ khóa hoặc xóa bộ lọc"]
 E --> B
 C -->|Có tin| F["Mở chi tiết cơ hội"]
 F -->|Quay lại| G["Giữ vị trí và bộ lọc"]
 G --> B
 F --> H{"Đã có hồ sơ?"}
 H -->|Có| I(["Xem hồ sơ · UF04"])
 H -->|Chưa| J{"Tin nhận hồ sơ theo CH-02 và đủ điều kiện theo PX-04?"}
 J -->|Có| K(["Ứng tuyển · UF03"])
 J -->|Không| L(["Xem lý do hoặc quay lại danh sách"])
```

Xem [TK-01, TK-02, TK-04](02-Business-Rules.md#tk) khi lập danh sách và [CH-05](02-Business-Rules.md#ch) trước khi chuyển sang UF03. Nếu tin vừa bị ẩn, người đã nộp vẫn vào UF04. Chủ tin đi theo UF07.

## UF03 · Nộp hồ sơ trên Hub

**Ứng viên đủ điều kiện** · Từ chi tiết cơ hội, chọn “Ứng tuyển”. Biểu mẫu dùng tên và email VinUni từ SSO.

```mermaid
flowchart TD
 A(["Ứng tuyển"]) --> B["Kiểm tra thông tin, viết lời giới thiệu và chọn CV"]
 B --> C{"Đủ dữ liệu và tệp hợp lệ?"}
 C -->|Không| D["Chỉ ra lỗi và giữ nội dung"]
 D --> B
 C -->|Có| E["Xem lại cơ hội, đơn vị và người được xem CV"]
 E -->|Sửa| B
 E -->|Xác nhận nộp| F{"Hub kiểm tra lại"}
 F -->|Mất quyền truy cập| G(["Dừng và hiển thị lý do"])
 F -->|Được tra cứu| K{"Kết quả lần nộp trước?"}
 K -->|Đã có hồ sơ| H(["Mở hồ sơ hiện có · UF04"])
 K -->|Chưa rõ| I["Thử lại để kiểm tra kết quả"]
 I --> F
 K -->|Chưa có hồ sơ| L{"Còn được nộp khi ghi?"}
 L -->|Hết hạn, tin ngừng nhận hoặc thiếu quyền| G
 L -->|Dữ liệu lỗi| D
 L -->|Có| J(["Đã nộp · Mã và thời điểm · UF04"])
 L -->|Mất kết nối khi gửi| I
```

Nếu chưa rõ lần nộp đầu đã lưu thành công hay chưa, hệ thống kiểm tra theo [UT-02](02-Business-Rules.md#ut) trước khi báo quá hạn. Nội dung đang nhập dở (chưa xác nhận nộp) chỉ lưu tạm trên trình duyệt trong phiên hiện tại theo [UT-01](02-Business-Rules.md#ut) và [DC-03](02-Business-Rules.md#dc), không tạo bản nháp trên máy chủ. Sau khi nộp, ứng viên theo dõi hồ sơ ở UF04 còn người phụ trách xét ở UF08.

## UF04 · Theo dõi và rút hồ sơ

**Ứng viên** · Vào “Ứng tuyển của tôi” hoặc “Xem hồ sơ đã nộp”. Danh sách trống có lối sang UF02.

```mermaid
flowchart TD
 A(["Ứng tuyển của tôi"]) --> B["Chọn cơ hội, xem hồ sơ và lịch sử"]
 B --> C{"Trạng thái"}
 C -->|Đã rút hoặc có kết quả| D(["Chỉ xem lịch sử và kết quả"])
 C -->|Đã nộp| M{"Muốn làm gì?"}
 M -->|Sửa| N(["Kiểm tra quyền sửa · UF04a"])
 M -->|Theo dõi hoặc rút| E{"Rút hồ sơ?"}
 C -->|Đang xem xét| E
 E -->|Không| F(["Tiếp tục theo dõi"])
 E -->|Có| G["Cảnh báo không thể nộp lại"]
 G -->|Hủy| B
 G -->|Xác nhận| H{"Trạng thái còn hợp lệ?"}
 H -->|Đã thay đổi| B
 H -->|Có| I(["Đã rút · Chủ tin mất quyền xem CV"])
```

Sau khi rút, bỏ lối sửa và nộp lại. Nếu phía tuyển đang mở cùng hồ sơ, cập nhật UF08 theo [UT-03](02-Business-Rules.md#ut).

### UF04a · Đổi CV hoặc sửa lời giới thiệu

**Ứng viên** · Chọn “Sửa hồ sơ”. Họ tên và email lấy từ SSO. Không đổi cơ hội hoặc người nộp trong quá trình sửa.

```mermaid
flowchart TD
 A(["Chi tiết hồ sơ"]) --> B{"Đã nộp và tin đang nhận hồ sơ theo CH-02?"}
 B -->|Không| C(["Chỉ xem, hiển thị lý do khóa"])
 B -->|Có| D["Sửa lời giới thiệu hoặc thay CV"]
 D -->|Hủy| E(["Giữ bản hiện tại"])
 D -->|Lưu| F{"Tệp và dữ liệu hợp lệ?"}
 F -->|Không| D
 F -->|Có| G{"Kiểm tra lại trạng thái và thời gian"}
 G -->|Đã khóa| H(["Không ghi đè, tải trạng thái mới"])
 G -->|Còn quyền| I(["Cập nhật cùng mã hồ sơ"])
```

Nếu người tuyển bắt đầu xét hoặc đóng tin trong lúc biểu mẫu đang mở, kiểm tra lại theo [UT-03](02-Business-Rules.md#ut). Nếu ứng viên lưu trước, chuyển việc kiểm tra phiên bản sang UF08.

## UF05 · Soạn và gửi duyệt cơ hội

**Giảng viên, CBNV hoặc sinh viên đại diện** · Chọn “Tin của tôi” → “Đăng cơ hội”. Tài khoản không có quyền vẫn có thể đăng đồ cũ.

```mermaid
flowchart TD
 A(["Đăng cơ hội"]) --> B{"Được đăng cho đơn vị này?"}
 B -->|Không| C(["Nêu lý do và đầu mối cấp quyền · UF14"])
 B -->|Có| D["Chọn đơn vị và nhập nội dung"]
 D -->|Lưu để làm sau| E(["Nháp trong Tin của tôi"])
 D -->|Xem trước| F["Kiểm tra thông tin như ứng viên sẽ thấy"]
 F -->|Sửa| D
 F -->|Gửi duyệt| G{"Quyền, nội dung và hạn hợp lệ?"}
 G -->|Sai dữ liệu| D
 G -->|Hết quyền đại diện| H(["Dừng gửi · UF15"])
 G -->|Mất quyền truy cập| J(["Dừng gửi · AC03"])
 G -->|Có| I(["Chờ duyệt · UF06"])
```

Dữ liệu nháp và điều kiện gửi theo [CH-01, CH-02](02-Business-Rules.md#ch). Sau khi gửi, chủ tin theo dõi trong “Tin của tôi”. Khi nhận lại tin Cần sửa, mở lý do rồi sửa trên cùng bản tin.

## UF06 · Kiểm duyệt trước khi công bố

**Kiểm duyệt viên** · Mở “Kiểm duyệt” → “Cơ hội chờ duyệt”. Hàng chờ gồm cả tin của giảng viên và CBNV.

```mermaid
flowchart TD
 A(["Chọn tin chờ duyệt"]) --> B{"Có quyền và độc lập với chủ tin?"}
 B -->|Không| C(["Để người khác xử lý"])
 B -->|Có| D["Đọc nội dung, đối tượng, đơn vị và hạn"]
 D --> E{"Kết quả kiểm tra"}
 E -->|Sai hoặc quá hạn| F["Ghi lý do trả lại"]
 E -->|Đạt| L["Chọn Duyệt"]
 E -->|Đang chờ bàn giao| H(["Tạm dừng · UF15"])
 F --> M{"Xác nhận D09 và kiểm tra lại theo QT-01"}
 L --> M
 M -->|Mất quyền hoặc có xung đột lợi ích| C
 M -->|Đã rút hoặc đã xử lý| J(["Dừng ghi, cập nhật theo quyền"])
 M -->|Đang chờ bàn giao| H
 M -->|Đổi lượt gửi, nội dung hoặc người phụ trách| A
 M -->|Vừa quá hạn khi duyệt| F
 M -->|Trả sửa có lý do| G(["Cần sửa · Chủ tin quay về UF05"])
 M -->|Duyệt hợp lệ| K(["Đang mở · UF02 và UF07"])
```

Xử lý quyết định đồng thời theo [QT-01](02-Business-Rules.md#qt). Sau khi công bố, tin xuất hiện ở UF02 và chủ tin quản lý tại UF07. Đồ cũ đi theo UF09.

## UF07 · Quản lý cơ hội đã công bố

**Chủ tin** · Từ “Tin của tôi”, xem trạng thái, hạn, số hồ sơ và thao tác đang có hiệu lực.

```mermaid
flowchart TD
 A(["Tin đang mở"]) --> B{"Điều gì xảy ra?"}
 B -->|Xem ứng viên| C(["Xét hồ sơ · UF08"])
 B -->|Đến hạn| D["Đã đóng"]
 B -->|Đóng hoặc đăng lại| E["Xác nhận ngừng nhận hồ sơ"]
 E -->|Hủy| A
 E -->|Đồng ý| D
 B -->|Sửa liên hệ| L["Cập nhật liên hệ của đơn vị"]
 L -->|Dữ liệu hợp lệ| M(["Giữ nguyên tin và hồ sơ"])
 L -->|Sai định dạng| L
 D -->|Xử lý hồ sơ cũ| C
 D -->|Cần đăng lại| F["Tạo bản nháp mới từ tin cũ"]
 F --> G(["Sửa và gửi duyệt lại · UF05"])
```

Đối chiếu [CH-04](02-Business-Rules.md#ch) để chọn giữa sửa liên hệ và đăng lại. Khi đóng tin, kiểm tra ảnh hưởng đến UF04a và UF08. Tin bị ẩn chuyển UF13, hết quyền đại diện chuyển UF15.

## UF08 · Đọc hồ sơ và quyết định tuyển

**Người đang phụ trách tin** · Từ Tin của tôi, chọn cơ hội → “Ứng viên”. Được tiếp tục xét tuyển sau khi đóng tin.

```mermaid
flowchart TD
 A(["Mở danh sách ứng viên"]) --> B{"Được truy cập hồ sơ của tin này?"}
 B -->|Không| C(["Dừng, không hiển thị dữ liệu"])
 B -->|Có| D["Xem số lượng, tìm tên và lọc trạng thái"]
 D -->|Chưa có| E(["Hiện số 0 và trạng thái tin"])
 D -->|Chọn hồ sơ| F{"Trạng thái hồ sơ"}
 F -->|Đã rút| G(["Chỉ hiện Đã rút tại TD03"])
 F -->|Đã có kết quả| H(["Xem kết quả cuối"])
 F -->|Chưa có kết quả| I["Đọc hồ sơ và CV nếu có"]
 I -->|Bắt đầu xét khi Đã nộp| Q{"Kiểm tra lại quyền và trạng thái"}
 Q -->|Mất quyền| C
 Q -->|Đã rút| G
 Q -->|Đã chốt| H
 Q -->|Đã nộp và còn quyền| J["Đang xem xét · Khóa sửa"]
 Q -->|Đã chuyển sang Đang xem xét| I
 J --> I
 I -->|Chốt kết quả| K["Xác nhận Được chọn hoặc Không được chọn"]
 K -->|Hủy| I
 K -->|Xác nhận| P{"Còn quyền và hồ sơ còn được xét?"}
 P -->|Mất quyền| C
 P -->|Đã rút| G
 P -->|Đã chốt| H
 P -->|Có| M{"Đã đọc phiên bản mới nhất?"}
 M -->|Chưa| N["Dừng chốt, mở bản mới và CV hiện tại"]
 N --> I
 M -->|Rồi và còn quyền| L(["Lưu kết quả · Ứng viên xem ở UF04"])
```

Nếu hồ sơ ứng viên vừa được sửa sau khi người tuyển mở xem, hệ thống báo “Hồ sơ vừa được cập nhật” và yêu cầu đọc lại bản mới theo [UT-04](02-Business-Rules.md#ut). Nếu ứng viên vừa rút hồ sơ, hệ thống dừng chốt kết quả và đưa về danh sách. Nếu người tuyển vừa mất quyền, xử lý theo [DC-04](02-Business-Rules.md#dc).

## UF09 · Đăng tin cho tặng, trao đổi hoặc cần tìm

**Mọi thành viên** · Vào Đồ cũ → “Đăng tin”. Chủ tin dùng tư cách cá nhân.

```mermaid
flowchart TD
 A(["Đăng tin đồ cũ"]) --> B{"Loại tin"}
 B -->|Cho tặng| C["Mô tả tình trạng món đồ"]
 B -->|Trao đổi| D["Nêu tình trạng và món muốn đổi lấy"]
 B -->|Cần tìm| E["Mô tả món cần tìm và cách muốn nhận"]
 C --> F["Thêm tên, nhóm đồ, khu vực và ảnh nếu có"]
 D --> F
 E --> F
 F -->|Lưu sau| G(["Nháp trong Tin của tôi"])
 F -->|Xem trước| H["Xác nhận tuân thủ quy định không mua bán"]
 H -->|Thiếu hoặc cần sửa| F
 H -->|Đăng hợp lệ| I(["Đang mở ngay · UF10"])
```

Các trường cần nhập tuân theo [DO-01](02-Business-Rules.md#do), và hệ thống không cho chèn email hay số điện thoại vào văn bản theo [DO-02](02-Business-Rules.md#do). Sau khi đăng, chủ tin quản lý tin tại UF10. Nếu có người phát hiện chào giá trong mô tả hoặc ảnh, tin sẽ bị báo cáo theo UF12.

## UF10 · Tìm đồ, liên hệ và kết thúc tin

**Người tìm → chủ tin** · Từ Đồ cũ, tìm có hoặc không dấu theo tên hoặc mô tả, lọc theo loại tin và nhóm đồ. Danh sách mặc định gồm tin đang mở, mới nhất trước.

```mermaid
flowchart TD
 A(["Người tìm mở chi tiết"]) --> B{"Tin đang mở của người khác?"}
 B -->|Tin của mình| C["Chủ tin mở Tin của tôi"]
 B -->|Không còn mở| D(["Quay lại danh sách"])
 B -->|Có| E["Nhắn tin kèm thẻ món đồ · UF11"]
 E --> F["Hai bên thống nhất qua chat"]
 F --> C
 C --> G{"Chủ tin chọn"}
 G -->|Có hẹn| H["Đã hẹn"]
 H -->|Lỡ hẹn| I["Mở lại"]
 I --> C
 H -->|Kết thúc| J(["Hoàn tất hoặc Đã hủy"])
 G -->|Kết thúc ngay| J
```

Khi quay lại, khôi phục danh sách theo [Sitemap, mục 5](04-Sitemap.md). Chủ tin chỉ sửa được nội dung khi tin còn Đang mở; ở trạng thái Đã hẹn phải Mở lại trước khi sửa theo [DO-03](02-Business-Rules.md#do). Với món đã hẹn hoặc kết thúc, mở hội thoại cũ từ hộp thư theo UF11. Tin bị ẩn chuyển UF13.

## UF11 · Nhắn tin riêng có hoặc không có món đồ

**Hai thành viên nội bộ** · Một cặp người dùng có chung một lịch sử trò chuyện. Có thể bắt đầu từ hộp thư, kể cả khi cả hai chưa từng đăng tin.

```mermaid
flowchart TD
 A(["Tin nhắn"]) -->|Soạn tin| B["Tìm người theo tên (có/không dấu) hoặc email VinUni đầy đủ"]
 B -->|Không tìm thấy| B
 B -->|Chọn đúng người và đơn vị| C["Mở hội thoại giữa hai người"]
 A -->|Chọn cuộc trò chuyện cũ| C
 D(["Nhắn tin từ món đồ · UF10"]) --> E["Gắn thẻ món đồ vào khung soạn"]
 E --> C
 C --> F["Nhập văn bản và gửi"]
 F --> L{"Tra lần gửi theo TN-02"}
 L -->|Không còn quyền đọc| M(["Ngắt truy cập"])
 L -->|Đã lưu| N(["Hiển thị kết quả hiện tại"])
 L -->|Chưa lưu| G{"Kiểm tra khi gửi"}
 G -->|Bị chặn hoặc người nhận mất quyền| H(["Dừng gửi · Giữ lịch sử"])
 G -->|Thẻ không còn hợp lệ| I["Bỏ thẻ hoặc hủy gửi"]
 I -->|Tiếp tục| F
 G -->|Mất phản hồi| J["Giữ bản soạn nếu còn quyền"]
 L -->|Chưa rõ| J
 J -->|Thử lại| L
 G -->|Thành công| K(["Bên nhận mở tin và trả lời"])
```

Từ hội thoại, mở tùy chọn tại tin nhắn để chặn hoặc báo cáo theo UF12. Khi quay lại từ món đồ, đối chiếu [TN-02, TN-03](02-Business-Rules.md#tn) để dùng đúng lịch sử và thẻ.

## UF12 · Chặn người nhắn hoặc báo cáo vi phạm

**Thành viên** · Từ một tin nhắn, tin cơ hội hoặc tin đồ cũ. Chặn và báo cáo là hai thao tác độc lập.

```mermaid
flowchart TD
 A(["Tùy chọn trong hội thoại"]) -->|Chặn| B["Xác nhận chặn tài khoản"]
 B --> C["Dừng gửi cả hai chiều, vẫn xem lịch sử"]
 C -->|Bỏ chặn| D(["Kiểm tra lại quyền nhắn · UF11"])
 A -->|Báo cáo| E["Chọn tin nhắn làm bằng chứng"]
 F(["Báo cáo từ tin đăng"]) --> G["Chọn lý do vi phạm"]
 E --> G
 G -->|Lý do khác| H["Nhập mô tả bắt buộc"]
 H --> I["Xem lại bằng chứng sẽ chia sẻ"]
 G -->|Lý do có sẵn| I
 I -->|Hủy| J(["Quay về nội dung ban đầu"])
 I -->|Gửi| L{"Còn quyền và đúng bằng chứng đã xem?"}
 L -->|Mất quyền| M(["Dừng và bỏ dữ liệu mất quyền"])
 L -->|Bằng chứng thay đổi| I
 L -->|Hợp lệ và lưu thành công| K(["Nhận mã báo cáo · UF13"])
```

Sau khi bỏ chặn, kiểm tra [TN-04](02-Business-Rules.md#tn) trước khi quay lại UF11. Bằng chứng gửi sang UF13 giới hạn theo [QT-02](02-Business-Rules.md#qt).

## UF13 · Xử lý báo cáo và khôi phục nội dung

**Kiểm duyệt viên độc lập** · Mở báo cáo Mới nhận hoặc tiếp nhận vụ Đang xử lý khi người cũ mất quyền theo QT-03. Nếu liên quan đến nội dung hoặc một bên trong vụ việc, để người khác xử lý.

```mermaid
flowchart TD
 A(["Nhận xử lý báo cáo"]) --> R{"Được nhận theo QT-03?"}
 R -->|Không| S(["Dừng và cập nhật danh sách"])
 R -->|Có| B["Đang xử lý · Xem bằng chứng được phép"]
 B -->|Cần tạm ẩn do nghi lừa đảo| T{"Kiểm tra D10 theo QT-03"}
 T -->|Hợp lệ| C["Ghi lý do, tạm ẩn tin và khóa truy cập hồ sơ"]
 T -->|Bản vừa đổi và còn quyền| B
 T -->|Mất quyền hoặc đã xử lý| S
 C --> D{"Kết luận"}
 B -->|Xác minh thông thường| D
 D -->|Tin đăng vi phạm| E["Đối chiếu bản hiện tại để chọn ẩn hoặc giữ"]
 D -->|Tin nhắn vi phạm| F["Chọn đúng tin nhắn cần gỡ"]
 D -->|Không vi phạm| G["Giữ nguyên hoặc xét khôi phục"]
 E --> I{"Kiểm tra D10 theo QT-03"}
 F --> I
 G --> I
 I -->|Bản vừa đổi và còn quyền| B
 I -->|Mất quyền hoặc đã xử lý| S
 I -->|Hợp lệ| H(["Áp dụng hành động và lưu kết luận, lý do, nhật ký"])
```

Khi khôi phục, đối chiếu từng đối tượng theo [QT-03](02-Business-Rules.md#qt). Nếu thiếu người phụ trách cơ hội, chuyển UF15. Ứng viên theo dõi hồ sơ tại UF04.

## UF14 · Cấp và thu hồi quyền

**Quản trị viên** · Tìm tài khoản nội bộ (có hoặc không dấu theo tên, email, mã hoặc đơn vị), rà quyền vận hành, quyền đại diện hết hạn trong ngày và xem các quyền hiện có. Người có quyền quản trị vẫn cần quyền kiểm duyệt riêng để dùng UF06 hoặc UF13.

```mermaid
flowchart TD
 A(["Quản trị quyền"]) --> B["Tìm đúng tài khoản và kiểm tra đơn vị"]
 B --> C{"Thao tác"}
 C -->|Cấp đại diện| D["Chọn sinh viên, CLB hoặc đơn vị và thời hạn"]
 C -->|Cấp quyền vận hành| E["Chọn kiểm duyệt viên hoặc quản trị viên"]
 C -->|Thu hồi| H["Kiểm tra phạm vi bị ảnh hưởng"]
 D --> F{"Xác nhận D11 và kiểm tra lại khi ghi"}
 E --> F
 H --> F
 F -->|Sẽ mất quản trị viên cuối cùng| G(["Từ chối thu hồi quyền quản trị"])
 F -->|Tài khoản hoặc thời hạn không hợp lệ| B
 F -->|Mất quyền quản trị| L(["Dừng thao tác · AC03"])
 F -->|Hợp lệ| I["Lưu thay đổi, lý do và nhật ký"]
 I -->|Thu hồi đại diện| J(["Xử lý tin cần bàn giao · UF15"])
 I -->|Trường hợp khác| K(["Áp dụng đúng quyền và thời hạn"])
```

Nếu tài khoản hoặc thời hạn không hợp lệ, chỉ ra trường cần sửa và cho chọn lại theo [PX-05](02-Business-Rules.md#px). Khi thu hồi, kiểm tra cả phiên đang mở ở UF01a và UF08.

## UF15 · Bàn giao khi mất người phụ trách

**Hub → quản trị viên → người phụ trách mới** · Kích hoạt theo [PX-05](02-Business-Rules.md#px). Kiểm tra từng tin, kể cả khi người phụ trách cũ là giảng viên hoặc CBNV.

```mermaid
flowchart TD
 A(["Quyền phụ trách mất hiệu lực"]) --> B["Ngắt quyền cũ, tạm dừng nhận hồ sơ"]
 B --> C["Quản trị viên chọn người phụ trách mới"]
 C --> D{"Đủ điều kiện nhận bàn giao?"}
 D -->|Không| E["Giữ tạm dừng và chọn lại"]
 E --> C
 D -->|Có| M{"Xác nhận D12 và kiểm tra lại"}
 M -->|Không còn quyền hoặc đã bàn giao| N(["Dừng và cập nhật theo quyền"])
 M -->|Người nhận không còn hợp lệ| E
 M -->|Hợp lệ| F["Bàn giao, giữ hồ sơ và lịch sử"]
 F --> G{"Tình trạng tin"}
 G -->|Bị ẩn| H(["Giữ ẩn · UF13"])
 G -->|Chờ duyệt| I(["Kiểm tra lại tại hàng chờ · UF06"])
 G -->|Đang mở và còn hạn| J(["Tiếp tục nhận hồ sơ · UF07"])
 G -->|Đã đóng hoặc tin đã công bố nay hết hạn| K(["Chỉ xét hồ sơ cũ · UF08"])
 G -->|Nháp hoặc Cần sửa| L(["Tiếp tục soạn · UF05"])
```

Kiểm tra người nhận và trạng thái từng tin theo [PX-05](02-Business-Rules.md#px). Trong khi chờ, ứng viên tiếp tục dùng UF04.

<a id="coverage"></a>

## Đối chiếu khi nghiệm thu

Tra mã có dấu gạch nối trong [Quy tắc nghiệp vụ](02-Business-Rules.md), chỉ số tại [PRD mục 3](01-PRD.md#kpi) và tình huống NT, BS tại [PRD mục 4](01-PRD.md#acceptance).

| Luồng | Quy tắc và chỉ số | Tình huống nghiệm thu |
| --- | --- | --- |
| UF01 | PX-01, DC-04 | NT-01, BS01 |
| UF01a | PX-01, PX-02, DC-04 | BS01, BS06 |
| UF02 | PX-03, PX-04, CH-02, CH-05, TK-01, TK-02, TK-04 | NT-05, NT-14, BS17 |
| UF03 | PX-03, PX-04, CH-02, CH-03, UT-01, UT-02, DC-01, DC-03, DC-04 | NT-04, NT-06, NT-14, NT-21, BS09, BS17 |
| UF04 | UT-02, UT-03, UT-04, DC-04 | NT-07, NT-21, BS04, BS08, BS10, BS12 |
| UF04a | CH-02, CH-03, UT-01, UT-03, DC-03 | BS02, BS03, BS04, BS07, BS08, BS13 |
| UF05 | PX-02, PX-05, CH-01, CH-02, DC-04 | NT-02, NT-03, NT-15, BS16 |
| UF06 | CH-02, CH-03, PX-03, PX-05, QT-01, DC-03, DC-04 | NT-03, NT-04, BS11, BS16, BS17 |
| UF07 | CH-03, CH-04, UT-03 | NT-07, NT-15, BS05, BS08 |
| UF08 | PX-02, PX-03, PX-05, UT-03, UT-04, DC-03, DC-04 | NT-07, NT-08, NT-20, BS03, BS07, BS10, BS12 |
| UF09 | DO-01, DO-02, DO-03, DO-04 | NT-09, NT-12, BS18 |
| UF10 | DO-02, DO-03, TK-03, TK-04 | NT-09, NT-10, NT-19, BS15 |
| UF11 | DO-02, TN-01, TN-02, TN-03, TN-04, TK-04, DC-03, DC-04 | NT-10, NT-11, NT-16, NT-18, NT-19, BS15 |
| UF12 | DO-04, TN-04, QT-02, DC-04 | NT-11, NT-12, BS18 |
| UF13 | PX-03, QT-03, QT-04, TK-04, CH-03, DC-04 | NT-11, NT-12, NT-19, BS12, BS17, BS18, BS19 |
| UF14 | PX-02, PX-05, QT-04, TK-04, DC-04 | NT-02, NT-08, BS06, BS13, BS14 |
| UF15 | PX-02, PX-03, PX-05, QT-03, QT-04, CH-02, DC-01, DC-04 | NT-08, BS13, BS17, BS19 |
| Xuyên suốt | DC-02, DC-05, PRD mục 3 | NT-13, NT-16, NT-17 |
