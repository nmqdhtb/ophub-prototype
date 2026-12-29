# Sáu chân dung và bản đồ hành trình người dùng

[So sánh và ưu tiên cải tiến](03-hanh-trinh.md) · [Bằng chứng](01-nguon.md) · [Kịch bản thử A–G](02-thuc-dia.md)

[Sinh viên](#sv) · [Giảng viên](#gv) · [CBNV](#nv) · [Đại diện](#dd) · [Kiểm duyệt viên](#kd) · [Quản trị viên](#qt)

**Cách đọc:** Mỗi chân dung dưới đây là một giả thuyết về hành vi trong một tình huống cụ thể (tên nhân vật là giả định). Câu hỏi nội tâm và cảm xúc là dự đoán của nhóm thiết kế, chưa lấy từ phỏng vấn thực tế. Một người thực tế có thể chuyển qua lại nhiều vai trò trong cùng một ngày. Các bước đi theo [luồng P0](../03-User-Flows.md), không phải nhật ký sử dụng sản phẩm thật. Cột cuối gợi ý các ý tưởng có thể thử thêm trên nền [màn hình hiện có](../05-Screen-Inventory.md). Mã trong ngoặc dẫn tới [sổ nguồn](01-nguon.md).

<a id="sv"></a>

## 1. Sinh viên · An cần biết có đáng dành thời gian nộp

**Hoàn cảnh.** An tìm việc nghiên cứu giữa hai tiết học, thường bắt đầu bằng liên kết bạn gửi trên điện thoại. An có hai buổi trống mỗi tuần, đọc được tin tiếng Anh nhưng muốn thao tác bằng tiếng Việt. Điều khiến An bỏ qua một tin hấp dẫn có thể là không biết phải tới phòng thí nghiệm lúc nào.

**Tiêu chí thành công.** Chọn được tin phù hợp hoặc có đủ căn cứ để bỏ qua. Nếu đã nộp, tự tìm lại đúng bản và biết còn làm được gì. Cách xoay xở giả định là chụp màn hình để nhớ hạn và hỏi bạn xem đã nộp thành công chưa.

**Căn cứ.** S1 gợi ý tách công sức tìm kiếm khỏi khả năng tham gia. S2 gợi ý thử mạng gián đoạn. V1 có số giờ nhưng số giờ chưa cho biết lịch cụ thể.

| Chặng và điểm chạm | Hành động, câu hỏi | Cảm xúc dự đoán và điểm vướng | Điều nên thử |
|---|---|---|---|
| 1 · AC01 → CH02 | Mở liên kết từ nhóm lớp. Mình đang ở đúng tin nào? | Háo hức rồi mất định hướng nếu hai tin cùng tên | Giữ tên đơn vị sát tiêu đề khi trở về sau SSO |
| 2 · CH01 ↔ CH02 | So hai tin. Mười giờ mỗi tuần có trùng lịch không? | Phân vân vì tổng giờ không cho biết ca trực | Gom đối tượng, hạn, địa điểm và điều kiện CV ở đầu. Dùng nguyên văn thông tin lịch do chủ tin cung cấp |
| 3 · UT01 → D01 | Chọn tệp. Có đúng đơn vị và CV không? | Căng thẳng vì từng dùng nhiều bản CV | Đặt tên tệp và nơi nhận cạnh nhau ở bước xem lại |
| 4 · UT01 → UT03 | Mạng ngắt ngay sau gửi. Mình có lỡ hạn không? | **Lo nhất** vì bấm lại có thể tạo bản trùng theo suy nghĩ của An | Phân biệt đang kiểm tra với đã lưu. Khi có bản ghi, đưa thẳng về mã và giờ nhận |
| 5 · H01 → UT02 → UT03 | Quay lại sau một ngày. Vì sao không sửa được? | Bối rối khi tin còn mở nhưng hồ sơ đã được xét | Nêu điều kiện vừa thay đổi và thao tác còn hợp lệ ngay bên trạng thái |
| 6 · UT04 hoặc D02 | Chỉ muốn thay CV. Có cần rút trước không? | Có nguy cơ mất cơ hội nếu chọn rút | Tách sửa và rút. Khi có thể sửa, chỉ đường sửa trước khi xác nhận rút không thể nộp lại |

**Bài A.** Cho An hai tin có số giờ bằng nhau, chỉ một tin nói rõ lịch. Sau khi máy chủ lưu lúc 16:59, ngắt phản hồi tới 17:01. Ghi người dùng có tìm đúng mã và giải thích vì sao vẫn được ghi nhận. Lặp lại khi chưa lưu để kiểm tra có hiểu lời báo lỗi. Nếu An hiểu đủ dữ kiện nhưng lịch không phù hợp, loại trường hợp này khỏi lỗi tìm kiếm.

**Đối chiếu** · UF01, UF02, UF03, UF04, UF04a · CH-05, TK-04, UT-02, UT-03, DC-01, DC-03 · NT-05, NT-06, BS02, BS04, BS09.

<a id="gv"></a>

## 2. Giảng viên · Minh cần quyết định dựa trên đúng hồ sơ

**Hoàn cảnh.** Minh phụ trách hai nhóm nghiên cứu, tranh thủ đọc CV giữa các buổi hướng dẫn rồi quay lại để quyết định. Trong cùng một ngày Minh có thể đọc nhiều hồ sơ mang tên tệp giống nhau. Điều Minh cần nhớ là đã đọc bản nào và hành động nào làm thay đổi quyền của ứng viên.

**Tiêu chí thành công.** Quay lại đúng tin, quyết định trên bản còn hiệu lực, không vô tình khóa sửa. Cách xoay xở giả định là để nhiều thẻ trình duyệt mở. Thẻ cũ trở thành rủi ro khi hồ sơ thay đổi.

**Căn cứ.** V1 cho thấy một tình huống tuyển trợ lý có CV. S3 chỉ gợi ý thử thao tác không hướng dẫn. Nguy cơ xét bản cũ xuất phát từ BS07, chưa biết tần suất.

| Chặng và điểm chạm | Hành động, câu hỏi | Cảm xúc dự đoán và điểm vướng | Điều nên thử |
|---|---|---|---|
| 1 · H01 → TD02 | Chọn đợt tuyển. Đây là tin kỳ nào? | Vội, dễ nhầm hai tiêu đề giống nhau | Đặt đơn vị và hạn cạnh tên tin trước khi vào danh sách |
| 2 · TD03 | Lọc Đã nộp. Ai cần mình xử lý? | Dễ hiểu Đã nộp là chưa từng mở | Giải thích bộ lọc thể hiện trạng thái xử lý, không suy ra lịch sử đọc |
| 3 · TD04 | Mở CV. Ứng viên còn sửa được chứ? | Phân vân giữa đọc thử và bắt đầu xét | Ngay cạnh nút nêu tác động khóa sửa, không thêm bước xác nhận cho việc đọc |
| 4 · TD04 → D05 | Quay lại sau giờ dạy. Tệp vẫn cùng tên, có gì đổi? | **Dễ quyết định sai nhất** nếu chỉ dựa vào tên tệp | Khi dữ liệu đổi, dẫn về phần cần đọc lại. Không giữ quyết định cũ để xác nhận bằng một lần bấm |
| 5 · D05 → TD03 | Ứng viên rút khi hộp thoại đang mở. Mình có cần xử lý tiếp? | Giật mình khi mất nội dung | Đóng hộp thoại, thông báo chung và trở về danh sách hợp lệ. Không nhắc lại danh tính |
| 6 · TD03 → TD02 | Kiểm tra số còn lại. Vì sao kết quả tìm theo tên trống? | Có thể tưởng hồ sơ thất lạc | Tách số theo bộ lọc khỏi tổng trạng thái, không tiết lộ khớp tên đã rút |

**Bài B.** Hai bản có cùng tên tệp nhưng khác nội dung. So một lượt chỉ đọc với lượt bắt đầu xét. Yêu cầu Minh dự đoán quyền sửa của An trước khi bấm. Nếu dự đoán đúng nhưng chọn nhầm bản, ưu tiên làm rõ bản thay đổi thay vì thêm hướng dẫn về trạng thái.

**Đối chiếu** · UF04a, UF08 · UT-03, UT-04, DC-04 · NT-07, BS03, BS07, BS10.

<a id="nv"></a>

## 3. Cán bộ nhân viên · Hương cần công bố đúng đợt tuyển

**Hoàn cảnh.** Hương nhận nội dung từ người giám sát, soạn tin cho đơn vị và trả lời khi sinh viên hỏi lúc nào có thể nộp. Người giám sát muốn nhận đến khi đủ người. Hương phải xác định hạn và chuẩn bị cho trường hợp yêu cầu thay đổi sau khi tin đã mở.

**Tiêu chí thành công.** Biết ai đang giữ bước tiếp theo, sửa đúng tin, giữ nguyên hồ sơ đợt trước. Cách xoay xở giả định là lưu bản sao nội dung ở ngoài và tạo lại từ đầu khi không tìm thấy tin trả sửa.

**Căn cứ.** V2 minh họa công việc qua nhiều người. V1 cho thấy cách mô tả hạn khác quy ước P0. S4 gợi ý thử quay lại sau gián đoạn.

| Chặng và điểm chạm | Hành động, câu hỏi | Cảm xúc dự đoán và điểm vướng | Điều nên thử |
|---|---|---|---|
| 1 · H01 → TD01 | Nhận đề bài chưa có ngày kết thúc. Có thể soạn trước không? | Ngại mất công khi thiếu một trường | Phân biệt dữ liệu cần để gửi duyệt với phần còn có thể để trống khi lưu nháp |
| 2 · TD01 → D03 | Xem như ứng viên. Có thể ghi đến khi đủ người không? | Lúng túng giữa yêu cầu của đơn vị và hạn trên hệ thống | Gợi ý xác nhận hạn với đơn vị và khả năng đóng sớm. Không tự điền ngày |
| 3 · TD02 → CN02 | Vừa gửi duyệt. Đã chia sẻ cho sinh viên được chưa? | Dễ báo tin quá sớm | Nêu người thực hiện bước tiếp theo và tình trạng nhận hồ sơ |
| 4 · TD02 → TD01 | Bị trả do quá hạn. Tạo tin mới hay sửa? | Sốt ruột vì phải tìm lại lý do | Giữ lý do gần biểu mẫu, đưa đến trường hạn khi lý do xác định rõ, gửi lại cùng mã |
| 5 · TD02 | Khi đã mở, đơn vị đổi liên hệ rồi yêu cầu đổi hạn | **Dễ nhầm nhất** vì cùng là sửa tin nhưng hậu quả khác nhau | Tách sửa liên hệ khỏi tạo đợt mới. Trước khi tạo lại, nêu tin cũ đóng và hồ sơ ở nguyên |
| 6 · D04 → TD03 | Đủ người nhưng còn hồ sơ chưa xét. Đóng có làm mất hồ sơ? | Áy náy vì có người đang sửa | Nêu rõ dừng nhận và sửa, hồ sơ cũ vẫn xét được. Cho quay lại danh sách sau đóng |

**Bài C.** Giao ba thay đổi lần lượt là sửa hạn khi Cần sửa, sửa số liên hệ khi Đang mở và đổi hạn sau công bố. Đếm số lần tạo nháp thừa và yêu cầu Hương chỉ ra nơi còn giữ hồ sơ cũ. Nếu vướng vì chưa được đơn vị xác nhận ngày, ghi là vấn đề phối hợp công việc.

**Đối chiếu** · UF05, UF06, UF07 · CH-01–CH-04, QT-01 · NT-03, NT-04, NT-15, BS05, BS08.

<a id="dd"></a>

## 4. Sinh viên đại diện · Linh cần kết thúc nhiệm kỳ mà không bỏ sót việc

**Hoàn cảnh.** Linh vừa tìm cơ hội cho mình vừa đăng tuyển cho CLB. Hai đại diện chia nhau phụ trách hai tin. Khi gần bàn giao, Linh nghĩ theo danh sách việc của ban điều hành, còn Hub xác định quyền theo từng tin và người đăng.

**Tiêu chí thành công.** Chỉ xử lý tin thuộc trách nhiệm của mình, biết việc nào cần đơn vị hỗ trợ trước khi quyền hết hạn, tiếp tục dùng tài khoản cá nhân sau đó. Cách xoay xở giả định là chuyển liên kết cho người kế nhiệm và nghĩ rằng họ mở được.

**Căn cứ.** V3 cho thấy có quy trình bàn giao công việc CLB. PX-05 quy định chuyển người phụ trách cơ hội riêng. Cần kiểm tra xem người tham gia có coi hai quy trình là một hay không.

| Chặng và điểm chạm | Hành động, câu hỏi | Cảm xúc dự đoán và điểm vướng | Điều nên thử |
|---|---|---|---|
| 1 · CN01 → H01 | Đang ở vai trò sinh viên, mở liên kết quản lý. Mình có cần tài khoản khác? | Bối rối khi mục Tuyển chọn biến mất | Nêu vai trò đích và đường quay lại khi hủy chuyển |
| 2 · TD01 → D03 | Soạn tin khi còn đại diện hai đơn vị. Tin đứng tên ai? | Sợ chọn nhầm đơn vị | Ghép người đăng, đơn vị và hạn quyền trong phần rà soát nội bộ |
| 3 · TD02 → TD03 | Đồng đại diện gửi liên kết tin khác. Vì sao mình không thấy ứng viên? | Dễ tưởng lỗi đồng bộ | Nêu phạm vi tin tự đăng tại lối vào. Trang từ chối không xác nhận thông tin riêng của tin khác |
| 4 · H01 → CN02 | Rà việc trước khi hết nhiệm kỳ. Hạn tin sau hạn quyền có ý nghĩa gì? | **Căng thẳng nhất** khi hai mốc trông như nhau | Đặt hai nhãn ngày cạnh nhau và giải thích khi nào cần đơn vị phối hợp |
| 5 · TD04 → AC02 hoặc AC03 | Quyền vừa hết khi đang xem CV. Đại diện mới có tiếp tục được không? | Hụt hẫng vì đang làm dở | Xóa dữ liệu cũ ngay. Chỉ hướng dẫn về phần còn quyền, không đưa đường dẫn quản trị cho Linh |
| 6 · H01 → UT02 | Quay về hồ sơ riêng. Đổi vai trò có làm mất đơn đã nộp? | Nhẹ nhõm nếu nhận ra đúng tài khoản | Giữ lối về hồ sơ cá nhân. Việc chọn người tiếp nhận thuộc quản trị viên |

**Bài D.** Dùng hai tin cùng CLB khác tác giả và hai ngày hết hạn khác nhau. Trước khi quyền hết, yêu cầu Linh vẽ người có thể tiếp tục xét. Sau khi hết quyền, thử liên kết cũ và tìm hồ sơ cá nhân. Nếu Linh hiểu quyền nhưng không biết báo cho ai, cần làm rõ kênh hỗ trợ với đơn vị thay vì thêm cảnh báo.

**Đối chiếu** · UF01a, UF05, UF08, UF14, UF15 · PX-01, PX-02, PX-05, DC-04 · NT-02, NT-08, BS06, BS13.

<a id="kd"></a>

## 5. Kiểm duyệt viên · Phương cần kết luận có căn cứ khi nội dung đã đổi

**Hoàn cảnh.** Phương luân phiên duyệt cơ hội mới và xử lý phản ánh. Một món đồ được báo cáo vì có nội dung mua bán. Trước khi Phương tiếp nhận, chủ tin đã sửa mô tả. Phương cần xác định điều người báo cáo đã thấy và tin hiện còn hiển thị thế nào.

**Tiêu chí thành công.** Chỉ nhận vụ độc lập, giải thích được kết luận bằng bằng chứng hợp lệ và dự đoán đúng tác động lên nội dung. Cách xoay xở giả định là mở tin hiện tại ở thẻ khác rồi dùng nó thay cho bản bị báo cáo.

**Căn cứ.** S5, S6 gợi ý kiểm tra an toàn của cả người báo cáo và người xử lý. R2 gợi ý thử nhiều loại vi phạm. Tình huống hai phiên bản lấy từ BS18.

| Chặng và điểm chạm | Hành động, câu hỏi | Cảm xúc dự đoán và điểm vướng | Điều nên thử |
|---|---|---|---|
| 1 · H01 → KD01 hoặc KD03 | Chọn việc cần xử lý. Đây là đề nghị công bố hay phản ánh? | Vội khi cả hai hàng đều có tin mới | Dùng động từ phân biệt duyệt trước công bố và xử lý phản ánh |
| 2 · KD03 → KD04 | Nhận vụ. Có ai vừa nhận trước mình? | Mất phương hướng khi trạng thái đổi | Nếu tranh chấp, báo kết quả hợp lệ và trở về hàng chờ. Chặn xung đột trước khi trả bằng chứng |
| 3 · KD04 | Bản hiện tại không còn giá bán. Người gửi phản ánh nhầm? | **Bất định nhất** vì hai bản khác nhau | Gắn nhãn bản lúc báo cáo và bản hiện tại, đặt thời điểm cạnh từng bản. Trên điện thoại đọc nối tiếp |
| 4 · KD04 → D10 | Chọn kết luận, lý do và hành động. Kết luận có làm tin tự mở lại? | Lo xử lý sai đối tượng | Tóm tắt riêng kết luận vụ và tác động lên tin trước khi ghi |
| 5 · D10 → KD04 | Chủ tin vừa sửa lần nữa. Căn cứ cũ còn dùng được chứ? | Bực vì phải xem lại | Khi có xung đột, giữ bằng chứng gốc theo quyền, chỉ rõ phần hiện tại cần kiểm tra lại |
| 6 · KD03 | Quay về hàng chờ. Vì sao vụ đã kết thúc mà tin vẫn ẩn? | Nghi ngờ thao tác thất bại | Tách trạng thái vụ khỏi trạng thái tin, chỉ giải thích lý do được phép thấy |

**Bài E.** Thử một vụ đồ cũ đã sửa và một báo cáo tin nhắn chỉ chọn một câu. Yêu cầu Phương chỉ ra chính xác phần được phép dùng. Thử riêng luồng KD01 → KD02 → D09 với tin vừa quá hạn. Nếu Phương phân biệt hai phiên bản nhưng không biết hành động nào tương xứng, cần hướng dẫn nghiệp vụ thay vì mở rộng bằng chứng.

**Đối chiếu** · UF06, UF12, UF13 · PX-03, QT-01–QT-04, DC-04 · NT-04, NT-11, NT-12, BS11, BS18, BS19.

<a id="qt"></a>

## 6. Quản trị viên · Khánh cần biết công việc nào còn dang dở sau thu hồi

**Hoàn cảnh.** Khánh nhận yêu cầu đổi người phụ trách. Một đại diện có hai cơ hội đang ở hai trạng thái. Người thay thế trong CLB đã được chỉ định, nhưng không thuộc nhóm đủ điều kiện nhận bàn giao các cơ hội cũ. Khánh có quyền quản trị, không có quyền kiểm duyệt riêng.

**Tiêu chí thành công.** Thu hồi đúng phạm vi, giải quyết từng tin trong quyền hạn, biết khi nào phải để việc chờ. Cách xoay xở giả định là đánh dấu xong ngay khi quyền cũ biến mất trên tài khoản.

**Căn cứ.** V3 giải thích vì sao yêu cầu từ CLB có thể gộp nhiều việc. R1 gợi ý kiểm tra tác động của lựa chọn mặc định, S4 chỉ phản ánh bối cảnh làm việc chung.

| Chặng và điểm chạm | Hành động, câu hỏi | Cảm xúc dự đoán và điểm vướng | Điều nên thử |
|---|---|---|---|
| 1 · QT01 → QT02 | Hai người trùng tên. Đúng người và đơn vị chưa? | Thận trọng vì thay đổi hiệu lực ngay | Giữ thông tin phân biệt tài khoản đã được phép xem suốt bước xác nhận |
| 2 · QT02 → D11 | Thu hồi quyền của một đơn vị. Quyền nào còn lại? | Lo ảnh hưởng nhiệm vụ khác | Hiển thị phần thay đổi và phạm vi ảnh hưởng, tránh đánh dấu sẵn thao tác |
| 3 · D11 → QT02 → QT03 | Đã thu hồi. Mình còn việc gì? | Dễ yên tâm quá sớm | Tách thông báo thu hồi thành công khỏi bước xem tin đang chờ bàn giao |
| 4 · QT03 → QT04 | Chọn người được chỉ định. Có thể chọn đại diện mới hay chính mình? | **Khó nhất** khi người được đề nghị không hợp lệ | Nêu tiêu chí trước danh sách. Không chọn sẵn, không tiết lộ ai từng ứng tuyển hay nội dung CV |
| 5 · QT04 → D12 | Không có ai hợp lệ hoặc người khác vừa bàn giao | Áp lực phải hoàn tất bằng mọi giá | Cho phép trở về hàng chờ, duy trì tạm dừng khi chưa có người. Kiểm tra lại lúc ghi |
| 6 · QT03 → QT02 | Đã bàn giao một tin, tin khác còn ẩn. Có cần mở lại không? | Nghi ngờ nếu số tin mở không tăng | Tách kết quả đổi người khỏi trạng thái công bố, đối chiếu nhật ký trong phạm vi được phép |

**Bài F.** Dùng một tin còn hạn và một tin bị ẩn. Đưa hai người được đơn vị chỉ định, một người từng ứng tuyển, một CBNV hợp lệ. Lặp lại với danh sách không ai hợp lệ và tình huống hai quản trị viên thao tác đồng thời. Thành công bao gồm chủ động để tin chờ khi cần. Nếu Khánh hiểu đúng nhưng không có nhân sự phù hợp, ghi nhận phụ thuộc tổ chức.

**Đối chiếu** · UF14, UF15 · PX-03, PX-05, QT-04, DC-03, DC-04 · NT-08, BS13, BS14, BS17, BS19.

[Trở về bảng ưu tiên và các bài thử liên vai trò](03-hanh-trinh.md)
