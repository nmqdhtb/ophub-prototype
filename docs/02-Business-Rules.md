# VinUni Opportunity Hub · Quy tắc nghiệp vụ P0

**Phiên bản 0.3 · Bản làm việc cho quý I/2027**

[Mục lục](README.md) · [Phạm vi và nghiệm thu](01-PRD.md) · [Luồng thao tác](03-User-Flows.md) · [Điều hướng](04-Sitemap.md) · [Màn hình và hộp thoại](05-Screen-Inventory.md) · [Nghiên cứu UX](ux-research/README.md)

Tài liệu này quy định rõ điều kiện, dữ liệu được phép truy cập và kết quả của từng thao tác. Mã quy tắc được giữ nguyên từ PRD v0.1 để dễ đối chiếu khi kiểm thử: ví dụ `UT-03` là quy tắc, **UT03** là màn hình, **UF04** là luồng và **NT-07** là tình huống nghiệm thu.

- Chỉ những đoạn in đậm bắt đầu bằng **PO** mới là quyết định đã được Product Owner xác nhận. `Q1`–`Q8` là các quyết định gốc (riêng [Q5 về đo lường](01-PRD.md#kpi) nằm ở PRD); mã `UF` sau chữ **PO** là quyết định bổ sung từ luồng tương ứng.
- **BRD** quy định giới hạn phạm vi. Các yêu cầu về bảo vệ dữ liệu và khả năng truy cập trong [AGENTS.md](../AGENTS.md) luôn được áp dụng. Các nội dung còn lại là **quy ước triển khai P0** dùng làm mặc định cho lập trình và kiểm thử (trừ chỗ ghi rõ là đề xuất hoặc chờ xác nhận) và chưa mang nhãn phê duyệt chính thức của VinUni. [Các câu hỏi còn mở](#open) cần được chốt trước khi triển khai các phần phụ thuộc.
- Khi đọc quy tắc của một đối tượng, hãy đọc kèm nhóm [quyền truy cập](#px) và [điều kiện dùng chung](#dc). Tên trạng thái trong tài liệu dùng để mô tả luồng chuyển đổi; mã chuẩn, nhãn VI/EN và màu sắc lấy từ [status.json](../design-system/status.json).

<a id="px"></a>

## PX · Thành viên và quyền truy cập

**PX-01 · Xác thực và vai trò.** Hub chỉ dành cho sinh viên chính quy, giảng viên và cán bộ nhân viên (CBNV) VinUni. Hệ thống luôn kiểm tra phiên SSO, tư cách thành viên và vai trò trước khi trả dữ liệu. Tài khoản ngoài trường, hết hiệu lực hoặc chưa xác minh được vai trò sẽ chỉ thấy hướng dẫn liên hệ hỗ trợ. Sau khi đăng nhập, hệ thống ưu tiên đưa người dùng về đúng trang họ định mở trước đó (nếu có quyền).

**PO · UF01. Trang chủ hiển thị theo vai trò. Nếu có nhiều vai trò, người dùng chọn ở lần đầu và hệ thống nhớ vai trò gần nhất còn hiệu lực theo tài khoản.** Nếu vai trò đã nhớ hết hiệu lực, hệ thống chỉ hiển thị các vai trò còn lại. Việc chuyển vai trò không làm thay đổi danh tính cá nhân. Quy tắc vào trang và quay lại xem tại [Sitemap](04-Sitemap.md).

**PX-02 · Phạm vi thao tác.** Một tài khoản có thể có nhiều vai trò, nhưng quyền trong từng hàng dưới đây chỉ áp dụng cho đúng nhóm đối tượng được nêu.

Với tin cơ hội, **người đăng gốc** là người tạo tin, còn **chủ tin** là người đang phụ trách hợp lệ (ban đầu chính là người đăng gốc). Khi bàn giao, hệ thống đổi người phụ trách nhưng vẫn giữ tên người đăng gốc. Trong lúc chờ bàn giao, không ai được xét hồ sơ. Hệ thống luôn kiểm tra quyền theo tài khoản và trách nhiệm trên từng tin cụ thể, kể cả khi một người vừa là đại diện sinh viên vừa có vai trò khác. Với tin đồ cũ, chủ tin luôn là người đăng.

| Tư cách | Phạm vi quyền |
| --- | --- |
| Thành viên hợp lệ | Xem, tìm và báo cáo nội dung được phép xem. Quản lý hồ sơ ứng tuyển, tin đồ cũ và hội thoại của mình. Điều kiện nộp theo PX-04. |
| Giảng viên, CBNV | **PO · Q1. Được đăng cơ hội.** Quản lý và xét tuyển cho tin mình đăng hoặc được bàn giao hợp lệ theo PX-05. |
| Sinh viên đại diện CLB hoặc đơn vị | **PO · Q1, Q6. Chỉ đăng trong phạm vi được cấp. Chỉ quản lý hồ sơ, xem CV và quyết định kết quả trên tin chính mình đăng khi còn quyền đại diện. Đại diện khác cùng đơn vị không được kế thừa quyền này.** |
| Kiểm duyệt viên | Duyệt cơ hội, xử lý báo cáo và khôi phục tin theo QT-01–QT-03, chịu ràng buộc PX-03. |
| Quản trị viên | Quản lý quyền và bàn giao theo QT-04 và PX-05. Cần quyền kiểm duyệt riêng để duyệt tin hoặc xử lý báo cáo. |

**PX-03 · Độc lập khi xử lý.** Để tránh xung đột lợi ích:
- Người đăng gốc và bất kỳ ai từng hoặc đang phụ trách một cơ hội đều không được duyệt tin đó, xử lý báo cáo liên quan hay ứng tuyển vào chính tin đó (kể cả sau khi đã bàn giao).
- Người từng ứng tuyển vào một cơ hội không được duyệt tin hoặc xử lý báo cáo về tin đó.
- Ngược lại, người đã duyệt, trả sửa hoặc từng nhận xử lý báo cáo về một cơ hội không được ứng tuyển hoặc nhận bàn giao chính cơ hội đó.
- Hệ thống đối chiếu lịch sử theo mã tin và tài khoản, bất kể người dùng có đổi vai trò hay tin có được gửi duyệt lại hay không. Chỉ có vai trò kiểm duyệt viên (nhưng chưa từng tham gia xử lý tin) thì chưa tạo xung đột.
- Kiểm duyệt viên không được xử lý báo cáo về tin đồ cũ của chính mình, hoặc báo cáo mà mình là người gửi, người bị phản ánh hay một bên trong hội thoại.
- Hệ thống kiểm tra tính độc lập cả trước khi hiển thị bằng chứng lẫn khi lưu quyết định. Quyền kiểm duyệt hoặc quản trị không tự động cho phép đọc hồ sơ, CV hay toàn bộ hội thoại; phạm vi bằng chứng tuân theo QT-02.

**PX-04 · Điều kiện nộp hồ sơ.** **PO · Q7. Cả ba nhóm thành viên (sinh viên, giảng viên, CBNV) đều được ứng tuyển nếu thuộc đối tượng tin cho phép.** Tài khoản phải có ít nhất một nhóm thành viên đã xác minh khớp với nhóm mà tin đang tuyển. Vai trò vận hành hoặc đại diện CLB không được tính là nhóm đối tượng ứng tuyển. Hệ thống kiểm tra xung đột theo PX-03 rồi mới áp dụng CH-02, CH-03 và UT-02. Người không thuộc đối tượng tuyển vẫn xem được tin đang mở và thấy rõ lý do không nộp được. Các tiêu chí như ngành, khóa học, kỹ năng hay GPA do người tuyển tự đánh giá.

**PX-05 · Quyền đại diện và bàn giao.** Khi cấp quyền đại diện, quản trị viên chọn đúng sinh viên, đơn vị, ngày bắt đầu và ngày kết thúc. Hệ thống từ chối nếu tài khoản không hợp lệ hoặc ngày bắt đầu sau ngày kết thúc. Theo DC-01, quyền có hiệu lực từ 00:00 ngày bắt đầu đến trước 00:00 ngày kế tiếp ngày kết thúc. Nếu thu hồi sớm, quyền mất hiệu lực ngay khi lưu. Khi tạo tin, đại diện chỉ được chọn đơn vị mình còn quyền; tin đăng hiển thị cả tên đại diện và tên đơn vị. Việc cấp quyền đại diện không tự tạo trang CLB.

**Khi mất người phụ trách.** Quy trình này áp dụng cho từng tin khi quyền đại diện hết hạn/bị thu hồi, hoặc khi giảng viên/CBNV không còn tư cách phụ trách. Việc đổi vai trò hiển thị, đăng xuất hay hết phiên đăng nhập không kích hoạt bàn giao.

1. Ngay khi quyền phụ trách mất hiệu lực, hệ thống ngắt toàn bộ quyền cũ trên các tin liên quan (kể cả phiên và liên kết CV đang mở), gắn nhãn `overlay.paused`, dừng nhận hồ sơ và ẩn tin khỏi danh sách đang mở. Người thường mở lại link cũ sẽ sang màn hình AC03; người đã nộp vẫn vào được UT03 từ UT02. Quản trị viên chỉ thấy thông tin cần thiết để bàn giao. Hồ sơ, lịch sử và quyền của ứng viên vẫn giữ theo UT-03.
2. Quản trị viên bàn giao từng tin cho một giảng viên hoặc CBNV được đơn vị chỉ định, chưa từng ứng tuyển vào tin đó và không có xung đột theo PX-03. Người thực hiện bàn giao không được tự nhận tin cho chính mình. Ở hộp thoại D12, hệ thống kiểm tra lại đúng người nhận, đúng đơn vị và tin vẫn đang chờ bàn giao. Nếu chưa có người phù hợp, tin tiếp tục tạm dừng. Mọi thao tác đều ghi nhật ký theo QT-04.
3. Sau khi bàn giao xong, hệ thống gỡ nhãn tạm dừng do thiếu người phụ trách. Hồ sơ cũ, lịch sử, kết quả và các giới hạn khác vẫn giữ nguyên: tin đang bị ẩn vẫn tiếp tục ẩn; tin Nháp hoặc Cần sửa được soạn tiếp; tin Chờ duyệt phải kiểm tra lại theo QT-01; tin đã đóng hoặc quá hạn chỉ còn xét hồ sơ cũ. Chỉ tin đang mở, còn hạn và đủ điều kiện mới nhận lại hồ sơ mới.

<a id="ch"></a>

## CH · Cơ hội

**CH-01 · Dữ liệu gửi duyệt.** Nháp được thiếu trường. Trước khi gửi duyệt, cho xem trước theo CH-05 và kiểm tra lại quyền đăng.

| Nhóm | Bắt buộc khi gửi | Tùy chọn |
| --- | --- | --- |
| Nhận diện | Tiêu đề, một loại trong danh mục P0 của PRD, khoa/CLB/đơn vị đăng tuyển | Tên đối tác, ảnh minh họa |
| Nội dung | Mô tả, yêu cầu tham gia, ít nhất một nhóm đối tượng | Quyền lợi, số lượng, địa điểm, hình thức làm việc |
| Nhận hồ sơ | Hạn có ngày và giờ trong tương lai, lựa chọn có bắt buộc CV hay không | Hướng dẫn bổ sung |
| Người phụ trách | Tên và email VinUni của chủ tin lấy từ tài khoản | Liên hệ bổ sung của đơn vị |

Đơn vị lấy từ danh mục VinUni. Lựa chọn cấp toàn trường chỉ dành cho người có thẩm quyền. Với đại diện sinh viên, áp dụng PX-05.

**CH-02 · Vòng đời tin.** **PO · Q2. Mọi cơ hội đều phải được duyệt trước khi công bố.**

| Trạng thái | Ai xem được tin | Thao tác và kết quả |
| --- | --- | --- |
| Nháp | Chủ tin | Gửi hợp lệ → Chờ duyệt. |
| Chờ duyệt | Chủ tin, người có quyền duyệt | Chủ tin rút trước quyết định → Nháp. Xử lý theo QT-01 → Đang mở hoặc Cần sửa. |
| Cần sửa | Chủ tin, người có quyền duyệt | Xem lý do, sửa và gửi lại trên cùng mã → Chờ duyệt. |
| Đang mở | Thành viên nội bộ | Đóng sớm hoặc đến hạn → Đã đóng. Ẩn theo QT-03 → Bị ẩn. |
| Đã đóng | Chủ tin và người đã nộp qua lịch sử hoặc liên kết | Ngừng nhận hồ sơ mới. Hồ sơ cũ theo UT-03, UT-04. |
| Bị ẩn | Chủ tin và kiểm duyệt viên theo quyền | Chủ tin thấy lý do. Xử lý và khôi phục theo QT-03. |

**Cách xác định tin đang nhận hồ sơ.** Chỉ khi tin Đang mở, chưa đến hạn theo CH-03 và không tạm dừng theo PX-05. Dùng cùng điều kiện khi lập danh sách, nộp mới và sửa hồ sơ. Tạm dừng là nhãn bổ sung trên trạng thái gốc. Quyền đọc tin và quyền đọc hồ sơ được kiểm tra riêng.

**CH-03 · Hạn nhận hồ sơ.** Hệ thống chỉ nhận hồ sơ trước thời điểm hết hạn theo DC-01 và luôn kiểm tra lại lúc duyệt tin cũng như lúc nộp hồ sơ. Nếu tin hết hạn trong lúc chờ duyệt, kiểm duyệt viên trả về Cần sửa và yêu cầu cập nhật hạn mới. Chủ tin có thể đóng tin sớm sau khi xác nhận; việc đóng có hiệu lực ngay.

**CH-04 · Sửa tin sau khi công bố.** **PO · UF07. Chỉ sửa trực tiếp thông tin liên hệ. Thay đổi nội dung khác, kể cả hạn hoặc điều kiện CV, cần tạo tin mới.** Hệ thống chỉ cho cập nhật liên hệ bổ sung của đơn vị (sau khi kiểm tra định dạng), giữ nguyên danh tính SSO, ghi lịch sử sửa và giữ giá trị cũ nếu hủy hoặc lỗi. Nếu cần đổi nội dung khác, chủ tin đóng tin cũ (nếu đang mở), tạo bản nháp có mã mới và gửi duyệt lại; hồ sơ cùng lịch sử cũ vẫn giữ ở tin cũ.

**CH-05 · Thông tin cần hiển thị trước khi nộp.** Trang chi tiết phải hiển thị đầy đủ: nội dung, đơn vị, người phụ trách, quyền lợi (nếu có), yêu cầu, địa điểm, hạn nộp, đối tượng tuyển và yêu cầu CV. Nếu chủ tin không điền địa điểm, hệ thống vẫn hiển thị dòng “Chưa cung cấp” (hoặc “Not provided” khi dùng tiếng Anh) chứ không tự suy đoán là làm việc từ xa. Nếu người xem đã nộp hồ sơ, dẫn thẳng về hồ sơ đó. Nếu người xem chưa đủ điều kiện nộp, hiển thị rõ lý do trong phạm vi được phép xem.

<a id="ut"></a>

## UT · Ứng tuyển và xét hồ sơ

**UT-01 · Mẫu ứng tuyển chung.** **PO · Q3. Chỉ nhận hồ sơ qua mẫu chung trên Hub. Người đăng có thể yêu cầu CV.** Họ tên và email lấy tự động từ SSO, lời giới thiệu không bắt buộc. Không yêu cầu hồ sơ cá nhân dùng lại, biểu mẫu bên ngoài hay câu hỏi riêng theo từng tin. Trước khi bấm xác nhận, màn hình hiển thị rõ tên cơ hội, đơn vị, thông tin sắp gửi và ai được xem CV. Giới hạn 1 tệp PDF tối đa 10 MB hiện là **đề xuất**. Khác với nháp tin đăng (`CH-02`, `DO-03`), nội dung ứng tuyển đang nhập dở (chưa nộp hoặc đang sửa chưa lưu) chỉ lưu tạm trên trình duyệt trong phiên hiện tại theo DC-03, không tạo bản ghi trên máy chủ, không tính là hồ sơ đã nộp và tự xóa khi tải lại/đóng trang, đăng xuất hoặc mất điều kiện thao tác.

**UT-02 · Ghi nhận hồ sơ.** Mỗi ứng viên chỉ có tối đa 1 hồ sơ cho mỗi cơ hội. Khi người dùng bấm gửi lại, hệ thống phân biệt giữa kiểm tra kết quả cũ và tạo hồ sơ mới:

1. Xác minh tài khoản và quyền xem hồ sơ của ứng viên theo DC-04. Nếu đã có hồ sơ, trả về kết quả hiện tại (kể cả sau hạn nộp). Không ghi đè và không cho nộp lại hồ sơ đã rút.
2. Nếu chưa có hồ sơ, kiểm tra lại PX-04, điều kiện nhận hồ sơ ở CH-02 và dữ liệu theo UT-01 ngay tại thời điểm ghi. Nếu tin bắt buộc CV, tệp phải tải lên hoàn tất.
3. Khi lưu thành công, trả về mã hồ sơ, thời điểm nộp và trạng thái. Cả ứng viên và người tuyển dùng chung bản ghi này theo đúng quyền. Nếu có hai yêu cầu gửi trùng nhau, xử lý theo DC-03.

**UT-03 · Trạng thái và quyền của ứng viên.**

| Từ trạng thái | Ai thao tác | Kết quả hợp lệ |
| --- | --- | --- |
| Chưa có hồ sơ | Ứng viên nộp theo UT-02 | Đã nộp |
| Đã nộp | Ứng viên sửa khi đủ điều kiện bên dưới | Vẫn Đã nộp, cùng mã |
| Đã nộp | Người phụ trách theo UT-04 | Đang xem xét, Được chọn hoặc Không được chọn |
| Đang xem xét | Người phụ trách theo UT-04 | Được chọn hoặc Không được chọn |
| Đã nộp hoặc Đang xem xét | Ứng viên xác nhận rút | Đã rút |
| Đã rút, Được chọn hoặc Không được chọn | Không còn thao tác thay đổi trong P0 | Kết thúc |

- **PO · UF04, UF04a. Chỉ sửa lời giới thiệu hoặc CV khi hồ sơ còn Đã nộp, tin đang mở nhận hồ sơ và chưa đến hạn. Đóng sớm khóa sửa ngay. Vẫn được rút trước khi có kết quả, kể cả khi tin đóng. Rút xong không nộp lại.**
- Kiểm tra lại lúc lưu. Giữ mã và ngày nộp đầu. Chỉ thay CV khi tải xong, giữ bản cũ nếu lỗi. Ghi thời điểm cập nhật. Hồ sơ không đổi người nộp hoặc cơ hội. Đóng tin không tự loại ứng viên. Khi tin ẩn hoặc tạm dừng, ứng viên vẫn xem trạng thái và rút nếu đủ điều kiện.
- **Đã rút.** Phía tuyển chỉ nhận trạng thái, không nhận tên, ngày, nội dung, tệp hay liên kết. Ngắt truy cập cả trên màn hình đang mở và đường dẫn cũ theo DC-04. Khi tìm theo tên, loại hồ sơ đã rút trước khi khớp từ khóa, tính tổng, gợi ý hoặc phân trang. Khi không tìm theo tên, vẫn tính và hiển thị nhãn Đã rút trong thống kê trạng thái.

**UT-04 · Theo dõi và quyết định.** **PO · UF08. Mở hồ sơ hoặc CV không thay đổi trạng thái. Người phụ trách chủ động bắt đầu xét. Nếu ứng viên vừa sửa, phải đọc lại bản mới trước khi chốt.**

- Ứng viên xem hồ sơ của mình theo cơ hội, đơn vị, ngày nộp và trạng thái, kèm dữ liệu đã gửi và lịch sử trạng thái. Người phụ trách xem số lượng từng trạng thái theo tin, tìm có hoặc không dấu theo tên và lọc trạng thái trong dữ liệu được phép xem. Khi chưa có hồ sơ, hiển thị số 0 và tình trạng nhận hồ sơ.
- Khi xác nhận kết quả, kiểm tra lại ngay lúc ghi. Nếu mất quyền, dừng theo DC-04. Nếu hồ sơ đã rút, áp dụng UT-03. Nếu đã có kết quả, chỉ hiển thị kết quả đó. Chỉ khi còn quyền xét và bản đã đọc cũ hơn bản đang lưu mới mở lại lời giới thiệu và CV hiện tại để xác nhận lại. Đề xuất dùng số phiên bản để phát hiện thay đổi.
- Mỗi lần chuyển trạng thái ghi người thao tác và thời điểm. Hai phía thấy cùng kết quả theo quyền. Khi rút và chốt đồng thời, áp dụng DC-03.

<a id="do"></a>

## DO · Đồ cũ

**DO-01 · Đăng tin.** **PO · Q2. Tin hợp lệ hiển thị ngay, xử lý vi phạm khi có báo cáo.** Chủ tin là người đăng theo SSO. Cho lưu nháp và xem trước. Khi đăng, cần loại tin, tên đồ, nhóm đồ, mô tả, khu vực giao nhận và xác nhận tuân thủ DO-04. Ảnh tùy chọn.

| Loại tin | Nội dung cần làm rõ |
| --- | --- |
| Cho tặng | Tình trạng đồ đang có |
| Trao đổi | Tình trạng đồ và món muốn đổi lấy |
| Cần tìm | Món cần tìm và hình thức mong muốn |

**DO-02 · Liên hệ.** **PO · Q4. Hai bên trao đổi qua tin nhắn riêng trên Hub.** Chỉ bắt đầu liên hệ từ tin Đang mở của người khác. Gắn thẻ theo TN-03. Chủ tin có thể trò chuyện riêng với nhiều người. Không công khai email hay số điện thoại để liên hệ; từ chối lưu trường văn bản của tin đồ cũ nếu chèn email hoặc số điện thoại.

**DO-03 · Vòng đời tin đồ cũ.** Chủ tin đăng tin từ Nháp sang Đang mở. Tin chỉ được sửa nội dung khi ở trạng thái Nháp hoặc Đang mở. Khi sửa tin Đang mở, hệ thống kiểm tra lại DO-01, DO-02, yêu cầu xác nhận lại DO-04 rồi cập nhật trực tiếp trên cùng mã tin (không lùi về Nháp) và ghi lịch sử sửa; thẻ món đồ đã gắn trong hội thoại sẽ tự cập nhật tiêu đề và trạng thái mới theo TN-03. Từ Đang mở, chủ tin có thể chuyển sang Đã hẹn; lúc này tin bị khóa sửa cho đến khi chủ tin bấm Mở lại về Đang mở (ví dụ khi lỡ hẹn). Từ Đang mở hoặc Đã hẹn, chủ tin có thể xác nhận Hoàn tất hoặc Đã hủy, lịch sử vẫn giữ trong mục Tin của tôi. Tin đã kết thúc hoặc Bị ẩn đều không sửa được; tin bị ẩn chỉ khôi phục theo QT-03. Việc hai bên nhắn tin cho nhau không có nghĩa là món đồ đã được trao.

**DO-04 · Không mua bán.** **BRD.** Không có trường giá. Nêu rõ quy định cấm bán, thu tiền hoặc đổi lấy tiền trước khi đăng. Nội dung chào giá trong chữ hoặc ảnh có thể được báo cáo theo QT-02. P0 không yêu cầu tự động nhận dạng ảnh.

<a id="tn"></a>

## TN · Nhắn tin riêng

**TN-01 · Tìm người.** **PO · Q8. Mọi thành viên nội bộ có thể chủ động nhắn riêng cho nhau, kể cả khi chưa có tin đăng hay hồ sơ ứng tuyển.** Tìm theo tên có hoặc không dấu (gồm `đ/d`) hoặc email VinUni đầy đủ (truy vấn có `@` nhưng chưa đủ địa chỉ không trả kết quả). Truy vấn trống không trả danh bạ. Chỉ trả tên, nhóm và đơn vị của thành viên còn hiệu lực, loại chính mình.

**TN-02 · Hội thoại.** Một cặp thành viên dùng một hội thoại, chỉ tạo sau khi gửi thành công tin đầu tiên; văn bản và thẻ đang soạn chưa gửi chỉ giữ tạm trong bộ nhớ phiên trình duyệt khi còn quyền nhắn và tự xóa khi đóng/tải lại trang hoặc đăng xuất. Hộp thư hiển thị người đối thoại, thời điểm tin gần nhất và dấu chưa đọc. Đánh dấu đã đọc khi người nhận mở đúng hội thoại. Sắp theo thời gian gửi, cập nhật khi cả hai đang mở mà không cần tải lại. P0 chỉ gửi văn bản có nội dung, loại tin toàn khoảng trắng, chưa hỗ trợ tệp, ảnh gửi trực tiếp hay nhóm chat.

**Khi chưa rõ tin nhắn đã gửi thành công hay chưa.** Mỗi lần gửi tin (kể cả tin đầu tiên) đều gắn một mã riêng theo cặp người gửi–người nhận. Khi gửi lại do lỗi mạng, hệ thống kiểm tra quyền đọc rồi tra theo mã này: nếu tin đã lưu trên máy chủ thì chỉ trả về bản đã lưu (không phát lại tin và không đánh dấu chưa đọc lần nữa); nếu chưa lưu thì kiểm tra lại TN-04 và TN-03 ngay lúc ghi. Nếu gửi lại nguyên văn cùng thẻ món đồ cũ thì dùng lại mã cũ; nếu đã chắc chắn chưa lưu và người dùng sửa chữ hoặc bỏ thẻ thì tạo mã mới. Nếu hai người nhắn tin đầu tiên cho nhau cùng lúc, hệ thống vẫn gom vào một hội thoại duy nhất.

**TN-03 · Thẻ món đồ.** Gắn tên món và liên kết vào khung soạn theo DO-02. Người gửi có thể bỏ thẻ. Kiểm tra món đồ thuộc đúng người nhận và tin còn Đang mở khi gửi, nếu vừa đổi trạng thái thì cho bỏ thẻ và giữ văn bản. Mỗi tin nhắn giữ đúng thẻ đã chọn trong cùng hội thoại. Thẻ cũ phản ánh trạng thái hiện tại. Khi tin bị ẩn, thay bằng “Tin không còn hiển thị”, bỏ ảnh và liên kết. Trạng thái món đồ không khóa hội thoại.

**TN-04 · Quyền riêng tư.** Chỉ hai bên được mở lịch sử. Dừng gửi đến tài khoản mất quyền truy cập Hub. Chặn có hiệu lực hai chiều ở mọi điểm vào, kể cả từ món đồ. Lịch sử vẫn đọc được. Chỉ gửi lại khi không còn lệnh chặn của bên nào. Chặn và báo cáo theo QT-02 là hai thao tác độc lập.

<a id="tk"></a>

## TK · Tìm kiếm và lọc

**TK-01 · Danh sách cơ hội.** Mặc định chỉ hiện tin đang nhận hồ sơ, mới công bố trước. Mỗi kết quả có tiêu đề, loại, đơn vị, đối tượng và hạn. Khi xếp theo hạn gần nhất, nếu trùng hạn thì tin mới công bố đứng trước.

**TK-02 · Điều kiện tìm cơ hội.** Tìm có hoặc không dấu trong tiêu đề, mô tả, tên đơn vị. Lọc theo loại cơ hội, khoa hoặc đơn vị đăng tuyển, khoảng hạn gồm cả ngày đầu và cuối theo DC-01, và nhóm được tuyển. Tin dành cho mọi nhóm khớp từng nhóm cụ thể.

**TK-03 · Đồ cũ.** Mặc định chỉ hiện tin còn nhận liên hệ, mới đăng trước. Tìm có hoặc không dấu theo tên và mô tả, lọc theo loại tin và nhóm đồ.

**TK-04 · Kết hợp điều kiện.** Mọi ô tìm kiếm văn bản trên Hub khớp không phân biệt chữ hoa chữ thường và hỗ trợ tiếng Việt có hoặc không dấu (gồm `đ/d`), trừ đối sánh chính xác địa chỉ email đầy đủ tại TN-01. Trong một nhóm lọc, khớp ít nhất một giá trị đã chọn. Giữa các nhóm, phải thỏa tất cả nhóm đang dùng và từ khóa. Không mở rộng phạm vi được xem khi tìm kiếm. Không khớp thì cho xóa lọc. Lỗi thì giữ lựa chọn để thử lại. Khôi phục danh sách theo [Sitemap, mục 5](04-Sitemap.md).

<a id="qt"></a>

## QT · Kiểm duyệt và quản trị

**QT-01 · Duyệt cơ hội.** Hàng chờ chung theo CH-02. Người duyệt độc lập theo PX-03 kiểm tra người đăng, tư cách, đơn vị, loại tin, nội dung, đối tượng, thời điểm gửi và hạn. Khi xác nhận D09, cả Duyệt và Trả sửa đều phải kiểm tra lại trước khi ghi.

1. Nếu mất quyền hoặc không còn độc lập, dừng theo DC-04 và PX-03.
2. Nếu chủ tin đã rút hoặc người khác đã xử lý, không ghi đè. Chỉ trả trạng thái hiện tại trong phạm vi còn được xem theo DC-03.
3. Kiểm tra người đang phụ trách tin. Nếu đang chờ bàn giao, áp dụng PX-05. Sau bàn giao, kiểm tra người phụ trách mới và hạn theo CH-03 trước khi quyết định.
4. Mỗi lần gửi lại tạo một lượt duyệt riêng dù mã tin không đổi. Nếu lượt gửi, nội dung hoặc người phụ trách khác bản đã xem, hủy quyết định cũ. Người còn quyền phải mở lại bản hiện tại trước khi xác nhận.
5. Chỉ công bố khi đủ điều kiện, ghi thời điểm công bố. Khi trả sửa, kể cả do quá hạn, phải có lý do.

**QT-02 · Báo cáo.** Thành viên có thể báo cáo cơ hội, đồ cũ hoặc tin nhắn. Lý do gồm mua bán đồ cũ, lừa đảo, quấy rối, sai lệch hoặc khác. Chọn Khác phải có mô tả. Chỉ lưu đúng bằng chứng đã xem lại ở D06. Khi gửi, kiểm tra quyền và phiên bản của từng nội dung đã chọn. Nếu nội dung đổi, dừng ghi và yêu cầu xem lại. Nếu mất quyền, xóa phần không còn được xem theo DC-04. Chỉ trả mã sau khi lưu thành công. Những lần sửa sau đó không làm thay đổi bản bằng chứng đã lưu. Với hội thoại, kiểm duyệt viên chỉ nhận tin nhắn được chọn và thông tin tin đăng liên quan nếu có. Giữ kín danh tính người báo cáo với bên bị phản ánh. Gửi báo cáo không tự ẩn nội dung hay chặn người khác.

**QT-03 · Xử lý và khôi phục.** Danh sách báo cáo cho tìm có hoặc không dấu theo mã hoặc lý do, lọc theo loại nội dung và trạng thái. Kiểm duyệt viên độc lập nhận vụ việc từ Mới nhận sang Đang xử lý, sau đó kết luận Có vi phạm hoặc Không vi phạm. Ghi lý do và hành động. Trạng thái báo cáo và trạng thái tin được xử lý riêng. Chỉ một người nhận xử lý thành công khi có tranh chấp. Nếu người đang xử lý mất quyền hoặc không còn độc lập, ngắt truy cập, giữ lịch sử và cho người đủ điều kiện tiếp nhận từ Đang xử lý.

**Bằng chứng và nội dung hiện tại.** Ở KD04, phân biệt bản lúc báo cáo và bản hiện tại của tin đăng, kèm thời điểm. Với hội thoại, chỉ có bằng chứng được chọn theo QT-02. Kết luận dựa trên bằng chứng. Nếu tin đã sửa hết nội dung vi phạm, ghi rõ lý do giữ bản hiện tại. Trước từng hành động D10, kiểm tra lại quyền, tính độc lập, trạng thái vụ việc và phiên bản đối tượng. Nếu bản vừa đổi, dừng ghi, chỉ tải lại khi còn quyền và yêu cầu xác nhận lại. Không ghi đè kết luận của người khác.

**Trong khi cơ hội bị ẩn**, khóa quyền đọc CV, danh sách và thao tác xét tuyển cho mọi người phụ trách, kể cả sau bàn giao. Chủ tin chỉ xem lý do và trạng thái trong TD02. Khi khôi phục, kiểm tra lại quyền hiện tại. Nếu tin đồng thời bị ẩn và tạm dừng, mỗi thao tác chỉ gỡ được đúng hạn chế tương ứng.

| Tình huống | Tác động |
| --- | --- |
| Nghi lừa đảo khi tuyển | Có thể tạm ẩn kèm lý do. Áp dụng giới hạn bên dưới ngay khi tạm ẩn. Quyền ứng viên theo UT-03. |
| Tin đăng hiện còn vi phạm | Ẩn tin, nêu lý do cho chủ tin, dừng nhận hồ sơ hoặc liên hệ từ tin. Không lộ nội dung, ảnh hoặc liên kết qua tìm kiếm, lịch sử, hộp thư hay bản lưu cũ. |
| Tin nhắn vi phạm | Gỡ đúng nội dung vi phạm, giữ dấu vết và bằng chứng giới hạn truy cập. Đánh giá tin đăng liên quan riêng. Không dùng quy trình khôi phục tin đăng cho tin nhắn. |
| Không vi phạm | Giữ nguyên nội dung hoặc xem xét khôi phục tin tạm ẩn nếu không còn lý do ẩn khác. |
| Khôi phục tin | Chỉ kiểm duyệt viên thực hiện, phải ghi lý do. Khôi phục trạng thái trước khi ẩn, giữ các giới hạn khác. Cơ hội quá hạn thành Đã đóng, thiếu người phụ trách theo PX-05. Không tự mở lại món đồ đã kết thúc. |

**QT-04 · Quản trị và nhật ký.** Quản trị viên có thể:
- Tra cứu tài khoản nội bộ (có hoặc không dấu) theo tên, email, mã tài khoản hoặc đơn vị.
- Rà nhanh danh sách tài khoản đang giữ quyền vận hành, các quyền đại diện sắp hết hạn trong ngày và danh sách tin chờ bàn giao (tìm theo tiêu đề, đơn vị hoặc người phụ trách cũ; có thể lọc theo người vừa mất quyền).
- Xem chi tiết quyền, cấp hoặc thu hồi quyền đại diện và quyền vận hành.

Trước khi xác nhận, hệ thống hiển thị phạm vi ảnh hưởng. Khi lưu, hệ thống chặn việc thu hồi quyền quản trị nếu thao tác đó khiến Hub không còn quản trị viên nào (kể cả khi hai quản trị viên thu hồi quyền của nhau cùng lúc). Mọi thao tác cấp/thu hồi quyền, bàn giao, kiểm duyệt và xử lý báo cáo đều ghi nhật ký gồm: người thao tác, thời gian, đối tượng, nội dung thay đổi và lý do. Nhật ký không lưu nguyên văn CV hoặc nội dung hội thoại.

<a id="dc"></a>

## DC · Điều kiện dùng chung

| Mã | Điều kiện kiểm tra |
| --- | --- |
| **DC-01** | Máy chủ quyết định thời điểm nhận thao tác. Hiển thị hạn và lịch sử theo UTC+7. Hạn 17:00 nghĩa là từ đúng 17:00 không nhận hồ sơ mới, bất kể múi giờ thiết bị. |
| **DC-02** | Các luồng P0 dùng được trên điện thoại, máy tính và bằng bàn phím. Tiêu chí bố cục, tiêu điểm và trạng thái theo [Design System, mục 7](07-Design-System.md). |
| **DC-03** | Báo lỗi sát trường nhập. Giữ văn bản trong phiên khi lỗi mạng nếu còn quyền. Kiểm tra kết quả lần gửi trước khi thử lại, tránh tạo trùng. Chỉ báo thành công sau khi lưu. Với thay đổi xung đột, chỉ ghi thao tác hợp lệ đầu tiên, trả trạng thái mới cho bên còn lại. |
| **DC-04** | Kiểm tra quyền từng bản ghi, tệp và thao tác ở máy chủ trước khi trả dữ liệu hoặc ghi thay đổi, kể cả từ liên kết cũ. Khi mất quyền, ngừng truy cập ngay và loại dữ liệu cũ khỏi DOM, trạng thái giao diện và bản lưu có thể mở lại. Nhãn, URL và vai trò hiển thị không chứng minh quyền. |
| **DC-05** | Sự kiện đo lường không chứa tên, email, CV, câu trả lời, tin nhắn, nội dung báo cáo hay từ khóa tìm kiếm. Cách tính chỉ số theo [PRD](01-PRD.md#kpi). |

<a id="open"></a>

## Quyết định còn mở

Chỉ các phần tính năng phụ thuộc vào câu hỏi nào thì mới cần chờ chốt câu hỏi đó. Không tự suy diễn câu trả lời từ dữ liệu minh họa.

| Cần chốt | Bên cần xác nhận | Liên quan |
| --- | --- | --- |
| SSO cung cấp nhóm, đơn vị và tín hiệu mất quyền nào? Ai được đăng toàn trường? Nguồn nào xác nhận đầy đủ nhóm thành viên của tài khoản kiêm nhiệm? | CNTT VinUni, đơn vị quản lý người dùng và PO | PX-01, PX-04, CH-01 |
| Ai chỉ định người nhận bàn giao và xác nhận tư cách của họ? Ai là đầu mối dự phòng khi thiếu người nhận hoặc tài khoản quản trị cuối cùng rời trường? | Đơn vị vận hành và PO | PX-05, QT-04 |
| Có chấp nhận giới hạn PDF đề xuất không? Số lượng, định dạng, dung lượng ảnh và giới hạn văn bản là bao nhiêu? | PO và đội phát triển | CH-01, CH-05, UT-01, DO-01, TN-02 |
| Thời hạn lưu, điều kiện xóa và quyền truy cập sau khi kết thúc đối với hồ sơ, các bản CV, tin nhắn, bằng chứng và nhật ký là gì? | Đơn vị phụ trách dữ liệu, CNTT và PO, trước khi nhận dữ liệu thật | UT-03, TN-04, QT-02–QT-04, DC-04 |

Các quyết định về nhóm đo và khảo sát được theo dõi riêng tại [PRD, chỉ số thành công](01-PRD.md#kpi).
