# VinUni Opportunity Hub · PRD P0

**Phiên bản 0.3 · Bản làm việc cho quý I/2027**

[Mục lục](README.md) · [Quy tắc nghiệp vụ](02-Business-Rules.md) · [Luồng thao tác](03-User-Flows.md) · [Sitemap](04-Sitemap.md) · [Danh mục màn hình](05-Screen-Inventory.md) · [Nghiên cứu UX](ux-research/README.md)

Tài liệu này nêu rõ kết quả cần đạt, phạm vi phát hành P0, chỉ số đo lường và các tình huống nghiệm thu. Để tra cứu nhanh: xem nhóm tính năng ở mục 1, đọc quy tắc chi tiết ở tài liệu 02, rồi tìm màn hình và ca kiểm thử qua [bảng mã luồng](03-User-Flows.md#coverage).

- Nhãn **PO** đánh dấu các quyết định đã được Product Owner xác nhận.
- Phân biệt rõ giữa quy ước triển khai mặc định của bản P0 với [các vấn đề còn chờ chốt](02-Business-Rules.md#open).

## 1. Vấn đề và kết quả cần đạt

Sinh viên hiện phải tìm cơ hội ở nhiều nơi khác nhau và khó biết hồ sơ của mình đã được xử lý đến đâu. Các đơn vị tuyển chọn phải tổng hợp hồ sơ thủ công. Cộng đồng VinUni cũng chưa có một kênh nội bộ đáng tin cậy để cho tặng và trao đổi đồ cũ.

Bản P0 phục vụ sinh viên chính quy, giảng viên và cán bộ nhân viên (CBNV) VinUni. Năm nhóm tính năng đầu tiên lấy từ BRD. **PO · Q8** bổ sung thêm tính năng nhắn tin riêng dùng chung cho toàn hệ thống.

| Nhóm | Kết quả người dùng cần đạt | Quy tắc | Luồng |
| --- | --- | --- | --- |
| Cơ hội | Đơn vị đăng và công bố tin. Người xem nắm rõ nội dung công việc, yêu cầu và hạn nộp hồ sơ. | [CH](02-Business-Rules.md#ch) | UF02, UF05–UF07 |
| Ứng tuyển và theo dõi | Ứng viên nộp, sửa và theo dõi hồ sơ. Người tuyển đọc đúng bản hồ sơ mới nhất và cập nhật kết quả. | [UT](02-Business-Rules.md#ut) | UF03, UF04, UF04a, UF08 |
| Cho tặng và trao đổi đồ cũ | Thành viên đăng đồ muốn tặng, muốn đổi hoặc cần tìm, nhắn tin liên hệ và cập nhật khi đã xong. | [DO](02-Business-Rules.md#do) | UF09–UF10 |
| Tìm kiếm và lọc | Người dùng lọc nhanh danh sách cơ hội hoặc đồ cũ, xem chi tiết rồi quay lại đúng kết quả cũ. | [TK](02-Business-Rules.md#tk) | UF02, UF10 |
| Kiểm duyệt và quản trị | Đội vận hành duyệt tin, xử lý báo cáo vi phạm, phân quyền và bàn giao tin khi người phụ trách thay đổi. | [QT](02-Business-Rules.md#qt), [PX](02-Business-Rules.md#px) | UF06, UF12–UF15 |
| Nhắn tin riêng | Thành viên nhắn tin trực tiếp với nhau qua hộp thư hoặc từ một tin đồ cũ. | [TN](02-Business-Rules.md#tn) | UF11–UF12 |

Việc đăng nhập và chọn vai trò đi theo UF01, UF01a. Mọi nhóm tính năng đều tuân theo [PX](02-Business-Rules.md#px) và [DC](02-Business-Rules.md#dc).

## 2. Giới hạn phát hành

- **Cơ hội trong P0** gồm việc làm, thực tập, nghiên cứu, trao đổi quốc tế và ngoại khóa (có thể đăng tin tuyển người cho hoạt động ngoại khóa).
- **Ứng tuyển trong P0** đính kèm CV cho từng lần nộp và theo dõi kết quả ngay trên Hub.
- **Bản P1 (dự kiến quý II/2027 theo BRD)** sẽ bổ sung hồ sơ cá nhân dùng lại nhiều lần, danh sách kỹ năng, portfolio, theo dõi loại cơ hội, nhắc hạn, gợi ý cá nhân, E-lab/Incubator, quản lý CLB và sự kiện riêng, cùng dashboard phân tích.
- **Ngoài phạm vi P0** gồm: người dùng ngoài trường, bán hàng, ghi giá đồ cũ, giỏ hàng, thanh toán và vận chuyển. Tin cơ hội vẫn được phép ghi mức lương hoặc trợ cấp. Bản P0 chưa gửi email tự động hay thông báo đẩy ra ngoài Hub; người dùng xem dấu tin nhắn chưa đọc ngay trên thanh điều hướng và theo dõi các việc cần làm tại `H01`, `UT02`, `CN02` cùng các hàng chờ xử lý.

<a id="kpi"></a>

## 3. Chỉ số thành công sau 6 tháng

| Chỉ số theo BRD | Mục tiêu | Cách đo |
| --- | --- | --- |
| Tỷ lệ sinh viên sử dụng | Trên 70% | Số sinh viên sử dụng chia cho tổng số sinh viên chính quy trong nhóm đo. |
| Tỷ lệ CBNV sử dụng | Trên 70% | Số CBNV sử dụng chia cho tổng số CBNV trong nhóm đo. |
| NPS hệ thống | 4/5 | **PO · Q5.** Tạm giữ tên chỉ số gốc để đối chiếu, chưa dùng làm điều kiện nghiệm thu. Nhà trường cần chốt xem muốn đo mức hài lòng theo thang 5 điểm hay đo khả năng giới thiệu (NPS), đồng thời xác nhận câu hỏi, công thức và ngưỡng đạt. Không quy đổi qua lại giữa hai cách đo. |

**Cách tính tỷ lệ sử dụng đề xuất.** Trong vòng 6 tháng từ ngày ra mắt, một người được tính là “có sử dụng” khi đã đăng nhập thành công và thực hiện ít nhất một trong ba việc sau:

- Mở xem chi tiết một cơ hội hoặc một tin đồ cũ.
- Có ít nhất một tin được công bố lần đầu (tính cho chủ tin).
- Nộp thành công một hồ sơ ứng tuyển.

Mỗi người chỉ được tính một lần dù thực hiện nhiều thao tác. Tỷ lệ được so sánh trước khi làm tròn (ví dụ 70,0% chưa đạt mục tiêu “trên 70%”). Nếu tổng số người trong nhóm đo bằng 0, hệ thống báo “Không đủ dữ liệu” thay vì kết luận đạt hay trượt. Chỉ đăng nhập, tìm kiếm, lưu nháp hoặc nhắn tin chưa được tính. Hai nhóm sinh viên và CBNV được tính riêng.

**Nguồn dữ liệu đo lường (theo DC-05).** Lấy danh sách thành viên còn hiệu lực vào cuối tháng thứ 6 cho cả tử số và mẫu số. Dữ liệu dùng mã người dùng đã ẩn thông tin cá nhân, chỉ lưu thời điểm, nhóm người dùng, loại hành động và mã đối tượng. Loại bỏ tài khoản thử nghiệm. Không tính tỷ lệ trên riêng nhóm đã đăng nhập. Nhà trường cần chốt thêm hai điểm: giảng viên có gộp vào nhóm CBNV khi đo không, và người kiêm nhiệm sẽ tính vào nhóm nào.

**Chỉ số theo dõi vận hành P0.** Ngoài KPI trên, đội vận hành có thể theo dõi thêm: thời gian chờ duyệt tin, số cơ hội có người nộp hồ sơ, tỷ lệ hồ sơ đã có kết quả, số tin đồ cũ được chủ tin đánh dấu Hoàn tất và số báo cáo còn tồn. Các số liệu này giúp phát hiện điểm nghẽn khi vận hành, không phải KPI bắt buộc và chưa cần làm dashboard P1. Lưu ý: hai người có nhắn tin cho nhau không có nghĩa là món đồ đã được trao.

<a id="acceptance"></a>

## 4. Nghiệm thu P0

Trước mỗi ca kiểm thử, cần đặt lại dữ liệu về trạng thái ban đầu. Chuẩn bị sẵn các tài khoản thử: hai sinh viên thường, hai đại diện cùng một CLB, một giảng viên, một CBNV, hai kiểm duyệt viên (không phải chủ tin) và một quản trị viên (thêm một quản trị viên thứ hai cho tình huống BS14). Chuẩn bị ít nhất hai đơn vị, hai tin cơ hội và một tài khoản có nhiều vai trò. Có thể dùng chung một tài khoản cho nhiều vai trò nếu phù hợp với kịch bản.

Cả hai nhóm mã `NT` và `BS` đều thuộc bộ nghiệm thu. Đây là kết quả mong đợi để đối chiếu, không phải biên bản chạy thử. Xem [bảng đối chiếu theo luồng](03-User-Flows.md#coverage) để tìm quy tắc và [danh mục màn hình](05-Screen-Inventory.md) để tìm đúng màn hình thao tác.

### Tình huống xuyên suốt

| Mã | Thao tác kiểm thử | Kết quả cần quan sát | Tham chiếu |
| --- | --- | --- | --- |
| NT-01 | Mở đường dẫn một tin khi chưa đăng nhập, rồi thử đăng nhập bằng tài khoản nội bộ và tài khoản không hợp lệ. | Chỉ tài khoản nội bộ hợp lệ mới vào lại được đúng tin đang mở. | PX-01 |
| NT-02 | Dùng tài khoản sinh viên thường thử tạo tin cơ hội. Sau đó cấp quyền đại diện CLB A cho bạn này và thử đăng tin cho CLB B. | Chỉ tạo được tin cho CLB A khi quyền còn hiệu lực. Bạn này vẫn đăng tin đồ cũ bằng tư cách cá nhân bình thường. | PX-02, PX-05 |
| NT-03 | Đăng tin cơ hội bằng lần lượt 3 nhóm được phép (giảng viên, CBNV, đại diện CLB). Kiểm duyệt viên trả lại một tin, chủ tin sửa rồi gửi lại. Chủ tin tự chuyển sang vai trò kiểm duyệt và mở liên kết KD02 để thử tự duyệt. | Đổi vai trò không giúp chủ tin tự duyệt được. Chủ tin xem được lý do trả lại ở TD02. Tin chỉ hiện công khai khi một kiểm duyệt viên khác duyệt. | CH-01, CH-02, PX-03, QT-01 |
| NT-04 | Thử duyệt một tin đã quá hạn. Mở một tin khác trước hạn rồi bấm nộp đúng lúc hết hạn. | Tin quá hạn không duyệt được và phải sửa lại hạn. Tin thứ hai từ chối hồ sơ nộp đúng giờ hết hạn nhưng vẫn giữ nguyên các hồ sơ đã nộp trước đó. | CH-03, DC-01 |
| NT-05 | Tìm kiếm không dấu, lọc kết hợp 2 loại cơ hội với 1 đơn vị và 1 khoảng hạn, mở chi tiết một tin rồi bấm quay lại. | Kết quả khớp đúng bộ lọc, không lẫn tin chờ duyệt. Khi quay lại, bộ lọc và vị trí cuộn vẫn được giữ nguyên. | TK-01, TK-02, TK-04 |
| NT-06 | Nộp hồ sơ vào tin bắt buộc CV nhưng không đính kèm tệp; sau đó tải tệp hợp lệ và bấm gửi liên tiếp hai lần. Thử nộp vào tin không bắt buộc CV. | Lần đầu hệ thống báo thiếu tệp. Dù bấm gửi hai lần, mỗi cặp ứng viên–cơ hội chỉ tạo một hồ sơ. Tin không bắt buộc CV cho phép nộp không cần tệp. | UT-01, UT-02 |
| NT-07 | Đóng một tin khi vẫn còn hồ sơ chờ xử lý, chốt kết quả cho một hồ sơ, ứng viên khác rút hồ sơ, rồi phía tuyển thử mở lại liên kết CV đã rút và tìm tên riêng của người vừa rút. | Ứng viên thấy đúng kết quả. Với hồ sơ đã rút, phía tuyển chỉ thấy nhãn Đã rút, không mở được CV từ link cũ và không đổi được trạng thái. Tìm tên người đã rút trả về 0 dòng và tổng bằng 0. | UT-03, UT-04 |
| NT-08 | Thử mở CV bằng tài khoản của chủ tin khác, kiểm duyệt viên hoặc quản trị viên không phụ trách tin. Thu hồi quyền đại diện khi người đó đang xem hồ sơ. | Mọi truy cập trái quyền đều bị chặn, kể cả khi dùng liên kết cũ. Các hồ sơ đã nộp vẫn được giữ nguyên sau khi bàn giao. | PX-03, PX-05, DC-04 |
| NT-09 | Đăng lần lượt 3 loại tin đồ cũ: Cho tặng, Trao đổi, Cần tìm. Tìm không dấu và lọc theo loại. Sửa một tin đang mở, sau đó chuyển tin sang Đã hẹn rồi thử mở lại màn hình sửa. | Tin hợp lệ hiện ngay. Sửa khi Đang mở sẽ cập nhật trực tiếp trên cùng mã tin. Khi chuyển sang Đã hẹn, trang chi tiết ẩn nút liên hệ và khóa sửa cho đến khi chủ tin bấm Mở lại. | DO-01, DO-03, TK-03, TK-04 |
| NT-10 | Hai người cùng nhắn tin cho một chủ tin đồ cũ. Một người mở lại cuộc trò chuyện, người kia thử xem tin nhắn của người thứ nhất. | Hệ thống tạo 2 cuộc trò chuyện riêng. Mở lại không tạo bản sao. Người thứ ba không đọc được tin nhắn của người khác. | DO-02, TN-02, TN-03 |
| NT-11 | Chặn một người gửi rồi báo cáo một tin nhắn (không gắn món đồ). Thử gửi tin từ hộp thư và từ tin đồ cũ. | Cả hai bên đều không nhắn được cho nhau nhưng vẫn đọc được lịch sử cũ. Kiểm duyệt viên chỉ thấy đúng tin nhắn được chọn làm bằng chứng. | TN-03, TN-04, QT-02 |
| NT-12 | Báo cáo một tin đồ cũ có rao bán/ghi giá, ẩn tin đó, mở lại liên kết cũ và kiểm tra nhật ký. | Tin biến mất khỏi danh sách, người thường mở liên kết cũ không thấy nội dung. Nhật ký ghi rõ lý do và người xử lý. | DO-04, QT-03, QT-04 |
| NT-13 | Một người đăng nhập, xem nhiều tin và nộp hồ sơ. Người khác chỉ đăng nhập rồi thoát. | Chỉ người đầu được tính là “có sử dụng” và chỉ tính 1 lần. Với nhóm 1.000 người hợp lệ, 700 người dùng là chưa đạt, 701 người là đạt. Nhóm có 0 người không đưa ra kết luận. | Mục 3 |
| NT-14 | Mở trang chi tiết cơ hội bằng tài khoản chủ tin và bằng tài khoản không thuộc đối tượng tuyển, rồi thử nộp hồ sơ. | Trang hiển thị rõ lý do không thể nộp. Hệ thống chặn cả yêu cầu gửi trực tiếp và không tạo hồ sơ. | PX-04, CH-05 |
| NT-15 | Thử sửa mô tả của tin đã công bố, sau đó đóng tin và tạo bản nháp mới từ tin cũ. | Không sửa trực tiếp được mô tả. Tin cũ giữ nguyên nội dung và lịch sử. Tin mới có mã riêng, chưa có ứng viên và phải gửi duyệt lại. (Riêng trường hợp sửa thông tin liên hệ xem BS05.) | CH-04 |
| NT-16 | Thử gửi tin nhắn khi mất mạng rồi gửi lại. Lặp lại khi máy chủ đã lưu nhưng mất phản hồi về máy gửi. Người nhận mở hội thoại trên điện thoại và bấm chặn trước khi bên gửi thử lại. | Mỗi tin chỉ lưu đúng một lần. Khi thử lại sau lúc đã bị chặn, nếu tin đã lưu trước đó thì trả về bản đã lưu và không tạo dấu chưa đọc mới; tin mới sẽ không gửi được. Giao diện điện thoại không bị tràn ngang. | TN-02, TN-04, DC-02, DC-03 |
| NT-17 | Kiểm tra dữ liệu đo lường sau khi tìm kiếm, nộp CV, nhắn tin và báo cáo. | Dữ liệu đo lường không chứa từ khóa tìm kiếm, nội dung riêng tư hay thông tin liên hệ cá nhân. | DC-05 |
| NT-18 | Dùng 2 tài khoản chưa từng đăng tin. Trong hộp thư, thử tìm bằng email gõ dở, sau đó tìm bằng tên không dấu hoặc email VinUni đầy đủ, rồi nhắn tin qua lại. | Email gõ dở không hiện kết quả. Khi tìm đúng người nhận, hai bên nhắn tin trực tiếp trong một hội thoại mà không cần chọn món đồ. | TN-01, TN-02, TK-04 |
| NT-19 | Từ 2 tin đồ cũ của cùng một chủ tin, liên hệ bằng tài khoản đã từng nhắn tin với người đó. Đánh dấu Hoàn tất một tin và ẩn tin còn lại. | Hộp thư vẫn chỉ có 1 cuộc trò chuyện giữa hai người. Mỗi thẻ món đồ hiển thị đúng món; món bị ẩn không lộ nội dung. Hai người vẫn nhắn riêng bình thường. | DO-02, TN-03, QT-03 |
| NT-20 | Đại diện CLB A xem CV và chốt kết quả trên tin mình đăng. Một đại diện khác cùng CLB A thử làm tương tự. | Chỉ người đăng tin (khi còn quyền) làm được. Đại diện thứ hai không xem được CV và không sửa được kết quả. | PX-02, PX-05, UT-03 |
| NT-21 | Lần lượt dùng sinh viên, giảng viên và CBNV (đều không phải chủ tin) nộp vào một tin mở cho cả 3 nhóm. | Mỗi người nộp được một hồ sơ và chỉ thấy hồ sơ của chính mình ở trang Ứng tuyển của tôi. | PX-04, UT-02, UT-04 |

### Tình huống bổ sung và ngoại lệ

| Mã | Thao tác | Kết quả mong đợi | Tham chiếu |
| --- | --- | --- | --- |
| BS01 | Mở Hub bằng ba nhóm thành viên, sau đó mở một liên kết được chia sẻ khi chưa đăng nhập. | Trang mặc định theo vai trò, liên kết hợp lệ đưa về nội dung gốc. | PX-01 |
| BS02 | Thay CV trước hạn lúc Đã nộp. Thử một tệp lỗi rồi tải tệp hợp lệ. | Tệp lỗi không làm mất bản đang lưu. Tệp mới hợp lệ thay bản cũ, giữ một mã hồ sơ. | UT-01, UT-03 |
| BS03 | Mở biểu mẫu sửa, để qua hạn hoặc để người tuyển chuyển hồ sơ sang Đang xem xét rồi lưu. | Từ chối ghi đè, hiển thị trạng thái mới. Không tạo thêm hồ sơ. | UT-03, CH-03 |
| BS04 | Rút hồ sơ rồi mở lại đường dẫn sửa hoặc nộp lại. | Không sửa hoặc nộp lại được. Chủ tin không mở được CV từ Hub. | UT-03, DC-04 |
| BS05 | Thay liên hệ của đơn vị, sau đó thử đổi hạn hoặc yêu cầu CV trên cùng tin. | Liên hệ thay đổi trên tin gốc. Các thay đổi còn lại phải tạo tin mới và qua duyệt. Hồ sơ ở lại tin cũ. | CH-04 |
| BS06 | Sinh viên kiêm đại diện chọn Sinh viên lần đầu. Mở liên kết TD02 của chính mình, thử hủy rồi đồng ý chuyển vai trò. Đăng nhập lại. Quản trị viên thu hồi quyền đại diện khi TD02 đang mở. | Hủy giữ trang cũ. Đồng ý đưa về đúng tin sau khi kiểm tra quyền. Lần đăng nhập tiếp theo nhớ vai trò đại diện. Khi thu hồi, TD02 ngừng hiện dữ liệu. Mở lại liên kết không khôi phục quyền. | PX-01, DC-04 |
| BS07 | Chủ tin chỉ mở CV. Ứng viên sửa hồ sơ. Chủ tin chốt kết quả từ bản đã mở trước đó. | Mở CV không khóa sửa. Hub chặn chốt từ bản cũ, yêu cầu đọc bản mới và xác nhận lại. | UT-04, DC-03 |
| BS08 | Đóng sớm khi ứng viên đang sửa hồ sơ Đã nộp. Thử lưu, sau đó rút. | Lưu bị từ chối ngay. Vẫn rút được nếu chưa có kết quả. | CH-03, UT-03 |

**Kiểm tra khi dữ liệu đổi giữa hai thao tác.** Dùng các phiên đăng nhập riêng cho từng người. Khi cần kiểm tra thứ tự trước–sau, chờ máy chủ lưu xong thao tác đầu rồi mới gửi thao tác sau từ màn hình chưa tải lại. Với tình huống liên quan đến hạn nộp, cố định giờ máy chủ trong môi trường thử. Kiểm tra cả dữ liệu máy chủ trả về lẫn thông tin còn hiển thị trên màn hình.

| Mã | Điều kiện và thao tác | Kết quả mong đợi | Tham chiếu |
| --- | --- | --- | --- |
| BS09 | Hạn 17:00. Máy chủ lưu lúc 16:59 nhưng ứng viên mất kết nối trước khi nhận phản hồi. Gửi lại lúc 17:01. Lặp lại với người chưa có bản ghi. | Người đầu nhận đúng mã và giờ nộp cũ, người sau bị từ chối. Tổng số hồ sơ không tăng. | UT-02, CH-03, DC-03 |
| BS10 | Người tuyển mở D05, ứng viên rút trước khi người tuyển xác nhận. Thử chốt rồi mở lại liên kết CV. Lặp lại trên hồ sơ khác, lần này rút trước khi người tuyển bấm Bắt đầu xét trên TD04 đang mở. | Cả hai lần đều giữ Đã rút. Phía tuyển về TD03, chỉ thấy trạng thái, không nhận dữ liệu định danh trong phản hồi và không tải được CV. | UT-03, UT-04, DC-04 |
| BS11 | Hai kiểm duyệt viên mở cùng tin Chờ duyệt còn hạn. A trả sửa có lý do rồi B duyệt từ bản cũ. Trên tin thứ hai, B duyệt trước rồi A trả sửa từ bản cũ. | Tin đầu giữ Cần sửa và lý do, không có ở CH01. Tin sau giữ Đang mở, xuất hiện đúng một lần tại CH01. Cả hai lần, quyết định sau bị từ chối và người thao tác thấy trạng thái mới trong phạm vi còn quyền. | QT-01, DC-03 |
| BS12 | Tạm ẩn cơ hội nghi lừa đảo khi chủ tin đang xem hồ sơ. Sau hạn, kết luận không vi phạm và khôi phục khi không còn lý do ẩn khác. | Trong lúc ẩn, chủ tin mất quyền xem CV, ứng viên vẫn xem trạng thái. Khôi phục thành Đã đóng, không nhận thêm hồ sơ. | QT-03, CH-03, DC-04 |
| BS13 | Thu hồi quyền đại diện khi ứng viên đang sửa hồ sơ. Thử lưu rồi bàn giao lần lượt cho người từng ứng tuyển và người đủ điều kiện. | Trong lúc chờ, dừng nhận và sửa, vẫn cho rút. Loại người nhận đầu tiên. Bàn giao thành công giữ hồ sơ và lịch sử. Chỉ nhận tiếp nếu đủ điều kiện. | PX-05, CH-02, UT-03 |
| BS14 | Khi chỉ còn một quản trị viên, thử thu hồi quyền quản trị qua QT02 và yêu cầu trực tiếp. Sau đó dùng đúng hai quản trị viên A và B, mỗi người mở D11 của người kia và cùng xác nhận thu hồi quyền quản trị. | Ở lần đầu, cả hai cách đều bị chặn. Ở lần sau, chỉ một thay đổi có hiệu lực. Còn đúng một quản trị viên. Phiên vừa mất quyền không thể tiếp tục quản trị. | QT-04, DC-04 |
| BS15 | Soạn tin kèm thẻ món đồ. Chủ tin chuyển sang Đã hẹn trước khi gửi. Bỏ thẻ rồi gửi lại. | Lần đầu không gửi thẻ lỗi thời. Nội dung đã nhập còn nguyên. Người nhận chỉ nhận một tin văn bản. | DO-03, TN-03, DC-03 |
| BS16 | Mở D09. Chủ tin rút tin về nháp, đổi điều kiện rồi gửi lại cùng mã. Thử duyệt hoặc trả sửa bằng D09 cũ. | Lượt mới vẫn Chờ duyệt. Phải đọc bản mới trước khi quyết định, không áp dụng lý do cũ. | QT-01, DC-03 |
| BS17 | Đại diện A đăng tin còn hạn, có một hồ sơ. Giảng viên C đã duyệt. B và C đều được đơn vị chỉ định, chưa ứng tuyển. A và C thuộc nhóm được tuyển. C thử nộp. Thu hồi quyền đại diện của A, quản trị viên thử giao cho C rồi B. Khi tin mở lại, A thử nộp, mở CV cũ và nhận xử lý báo cáo về tin bằng quyền kiểm duyệt còn hiệu lực. | C không được nhận bàn giao dù đủ điều kiện khác. B nhận thành công. Với cả C và A, CH02 không cho nộp và gửi trực tiếp bị từ chối, không tăng số hồ sơ. A không xem được CV hoặc nhận báo cáo. B được xét, lịch sử giữ A là người đăng. | PX-02, PX-03, PX-04, PX-05, DC-04 |
| BS18 | Mở D06 trên món đồ. Chủ tin sửa mô tả trước khi người báo cáo gửi. Xem lại và gửi. Khi D10 đang mở, chủ tin sửa lần nữa để bỏ vi phạm. Thử ẩn từ D10 cũ. | Lần đầu chưa tạo báo cáo. Sau xác nhận lại có một mã. Bằng chứng ở KD04 đúng với lần xem lại cuối cùng, không đổi theo tin hiện tại. D10 cũ không ẩn bản vừa sửa, người xử lý phải đối chiếu lại. | QT-02, QT-03, DC-04 |
| BS19 | Cơ hội còn hạn có CV chưa rút đang bị ẩn. Giảng viên phụ trách rời trường. Quản trị viên kiêm CBNV được đơn vị chỉ định thử tự nhận tin tại D12 rồi bàn giao cho một người khác đủ điều kiện. Thử mở CV trước và sau khi khôi phục tin còn hạn. | Không thể tự nhận. Bàn giao giữ nguyên trạng thái ẩn, cả hai người phụ trách không truy cập được CV. Khi khôi phục, chỉ người mới có quyền xét hồ sơ chưa rút. | PX-05, QT-03, DC-04 |

## 5. Điều kiện đề xuất trước khi ra mắt

| Đầu việc | Bên phối hợp dự kiến | Kết quả cần có |
| --- | --- | --- |
| Xác thực, phân quyền và dữ liệu cá nhân | CNTT VinUni, đơn vị quản lý và PO | Giải quyết [các câu hỏi còn mở](02-Business-Rules.md#open) liên quan trước khi dùng dữ liệu thật. Kiểm chứng SSO, danh mục đơn vị và thu hồi quyền trên phiên đang mở. |
| Kiểm duyệt | Đơn vị vận hành Hub | Có người duyệt chính và dự phòng, đầu mối xử lý báo cáo, quy trình cấp quyền đại diện và bàn giao hồ sơ. |
| Nội dung khởi động | Phòng ban, khoa, CLB và cộng đồng | Có cơ hội thật đã duyệt và tin cho tặng khi mở Hub. |
| Nghiệm thu | PO, đội phát triển và người dùng thử | Chạy bộ tình huống mục 4 trên điện thoại và máy tính. Xử lý lỗi làm lộ dữ liệu, mất hồ sơ hoặc cản trở luồng chính. |
| Đo lường | PO và nhà trường | Kiểm chứng cách đếm người dùng và chốt các vấn đề tại mục 3 trước khi triển khai đo lường tương ứng. |
