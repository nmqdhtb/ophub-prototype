# Opportunity Hub · Khám phá sản phẩm và triển khai giao diện

Áp dụng khi phân tích nghiệp vụ, cập nhật tài liệu, thiết kế, lập trình và kiểm thử Opportunity Hub. Chủ động tìm cách giúp người dùng đạt mục tiêu tốt hơn, kể cả khi yêu cầu chỉ nêu tên màn hình. Mọi giao diện, kể cả prototype thử nghiệm, phải tuân thủ Living Design System, phương án C, yêu cầu thích ứng và khả năng truy cập. Đường dẫn tính từ thư mục chứa tệp này.

## 1. Xác định yêu cầu trước khi viết code

Đọc các mục liên quan trong tài liệu hiện hành. Xác định ai cần làm gì, kết quả mong muốn, điểm vào, điều kiện thao tác và cách quay lại. Đối chiếu mã màn hình nếu có. Có thể đề xuất luồng hoặc màn hình chưa có trong danh mục. Tự tra cứu trước khi hỏi người dùng.

| Cần xác định | Nguồn chính cần đọc và cập nhật |
| --- | --- |
| Mục tiêu, phạm vi P0/P1, chỉ số, tình huống nghiệm thu NT và BS | [PRD](docs/01-PRD.md) |
| Ai được làm gì, trên dữ liệu nào, điều kiện, chuyển trạng thái, xung đột và vấn đề chưa chốt | [Quy tắc nghiệp vụ](docs/02-Business-Rules.md). Đọc nhóm liên quan cùng PX và DC. |
| Trình tự thao tác và nhánh ngoại lệ | [User Flows](docs/03-User-Flows.md). Dùng [bảng đối chiếu](docs/03-User-Flows.md#coverage) để tìm mã quy tắc và ca nghiệm thu. |
| Điều hướng và điểm vào theo vai trò | [Sitemap](docs/04-Sitemap.md) |
| Mã màn hình, hộp thoại, đường dẫn và nội dung cần hiển thị | [Screen Inventory](docs/05-Screen-Inventory.md), đặc biệt mục 5 để nối mã UF với màn hình và hộp thoại |
| Bố cục, thành phần, ngôn ngữ và khả năng truy cập | [Design Direction](docs/06-Design-Direction.md), [Design System](docs/07-Design-System.md) mục 4–5 và thư viện trong `design-system/` |

Ưu tiên quyết định mới nhất mà người dùng hoặc PO đã xác nhận. Khi các tài liệu khác nhau, tra nguồn chính đúng chủ đề và căn cứ phê duyệt. Không suy ra PO đã chốt từ ví dụ, prototype, ca kiểm thử hay ngày sửa tệp. Nếu còn mâu thuẫn ảnh hưởng đến nghiệp vụ, nêu rõ phần cần quyết định, giữ quy tắc hiện hành và tiếp tục phần độc lập.

Khi làm một tính năng, tìm luồng UF, quy tắc và ca nghiệm thu liên quan rồi đối chiếu màn hình và hộp thoại. Ví dụ, khi sửa chức năng xét tuyển, tra UF08 → UT-03, UT-04, DC-04 → TD03, TD04, D05 → BS07. Phân biệt mã quy tắc có gạch nối với mã màn hình.

## 2. Chủ động phản biện và cải tiến sản phẩm

- Rà luồng từ góc nhìn từng vai trò liên quan. Tìm bước thừa, thông tin thiếu, nguy cơ thao tác nhầm, ngoại lệ chưa xử lý và nhu cầu chưa được đáp ứng. Cân nhắc cả việc bỏ hoặc đơn giản hóa tính năng.
- Khi thấy cơ hội đáng kể, chủ động đề xuất giải pháp dù người dùng chưa yêu cầu. So sánh với cách hiện tại theo lợi ích, chi phí và rủi ro. Nêu phương án khuyến nghị và cách kiểm chứng bằng một tác vụ cụ thể. Ghi rõ điều nào mới là giả thuyết. Không ép mỗi màn hình phải có tính năng mới.

| Mức thay đổi | Cách xử lý |
| --- | --- |
| Cải tiến UX nhỏ, dễ hoàn tác, nằm trong yêu cầu và giữ nguyên nghiệp vụ | Tự triển khai, kiểm tra và tóm tắt khi bàn giao. Ví dụ, giữ bộ lọc khi quay lại hoặc đưa hướng dẫn sửa lỗi sát trường nhập. |
| Ý tưởng chưa chốt cần trải nghiệm để đánh giá | Khi làm prototype, có thể dựng biến thể riêng bằng dữ liệu mẫu, ghi rõ đang thử nghiệm và giữ đường quay lại phương án hiện hành. Khi triển khai sản phẩm, đề xuất riêng và tiếp tục phần đã rõ. |
| Thay đổi phạm vi phát hành, quy tắc nghiệp vụ, quyền, dữ liệu lưu trữ hoặc thao tác khó hoàn tác | Nêu tác động và xin quyết định trước khi áp dụng vào sản phẩm nếu người dùng chưa xác nhận. Chỉ tạm dừng phần phụ thuộc. Có thể đề xuất tính năng P1 cho P0 nhưng không tự chuyển phạm vi. |

Ví dụ, ở màn hình xét tuyển, có thể tự làm nổi bật hồ sơ vừa cập nhật, thử bố cục so sánh hai hồ sơ mẫu và đề xuất tính năng ghi chú nội bộ. Trước khi lưu ghi chú thật, cần chốt ai được đọc, sửa và thời hạn lưu.

Khi PO chốt thay đổi, cập nhật nội dung đầy đủ một lần tại nguồn chính, giữ mã ổn định và ghi căn cứ. Ở nơi khác chỉ dẫn mã hoặc liên kết, sửa bước thao tác, kết quả mong đợi và kiểm thử chịu ảnh hưởng. Không sao chép bảng quy tắc hoặc tạo thêm tài liệu khi nguồn hiện có đã phù hợp. Giữ đề xuất chưa duyệt tách khỏi yêu cầu chính thức.

## 3. Dùng Living Design System

1. Tra `design-system/index.html`, `design-system/stories.js` và `design-system/components.js` trước khi tạo giao diện. Kiểm tra thuộc tính, biến thể và trạng thái sẵn có. Ưu tiên ghép component chung. Không sao chép HTML/CSS từ bản mẫu hoặc viết lại component đã có.
2. Với HTML thuần, nạp `design-system/p0.css` trước `design-system/components.css`, rồi nạp `design-system/catalog.js`, `design-system/icons.js`, `design-system/components.js` theo thứ tự. Dùng `OH.render(name, props, lang)`. Truyền dữ liệu người dùng dưới dạng văn bản. Đặt xử lý sự kiện, dữ liệu và quyền trong ứng dụng. Giữ CSS của trang thư viện tách khỏi màn hình sản phẩm.
3. Dùng biến `--oh-component-*` trước, sau đó `--oh-semantic-*`. Dùng token cho màu, kiểu chữ, khoảng cách, bo góc, kích thước điều khiển và chuyển động. Không đặt giá trị riêng lẻ hoặc ghi đè kiểu chung để xử lý một màn hình. Dùng icon chung và mã trạng thái từ `design-system/status.json`.
4. Nếu thiếu khả năng tái sử dụng, mở rộng biến thể phù hợp hoặc tạo component chung trước khi dùng. Cập nhật JS, CSS, ví dụ chỉnh được trong `design-system/stories.js`, tài liệu liên quan và kiểm thử trong cùng thay đổi. Giữ tương thích với nơi đang sử dụng. Khi chỉ cần bố cục riêng của một màn hình, ghép các thành phần hiện có.
5. Sửa token tại `design-system/p0.tokens.json`, nhãn tại `design-system/status.json`. Sau khi đổi nguồn, chạy `python3 design-system/build.py`. Không sửa tay `design-system/p0.css` hoặc `design-system/catalog.js` vì đây là tệp sinh tự động.

## 4. Giữ trải nghiệm và quyền nhất quán

- Áp dụng [hướng C](docs/06-Design-Direction.md) và [Design System](docs/07-Design-System.md) mục 3–5 cho cả prototype. Dùng ngưỡng đổi bố cục CH02/DO02 ở mục 3.4. Kiểm tra thứ tự điều hướng, lối tắt theo vai trò và cách khôi phục danh sách theo [Sitemap](docs/04-Sitemap.md).
- Rà thông tin trước khi ứng tuyển theo CH-05. Đối chiếu nội dung cần dịch và dữ liệu phải giữ nguyên khi đổi VI/EN theo Design Direction mục 6.
- Bắt buộc kiểm tra quyền theo PX và DC-04 trên từng đối tượng ở giao diện và tại máy chủ khi có backend. Kiểm tra cả dữ liệu trả về, DOM, trạng thái giao diện và liên kết cũ khi mất quyền hoặc rút hồ sơ theo UT-03.
- Tuân thủ yêu cầu tiếp cận trong Design System mục 3–4 và 7 về bàn phím, tiêu điểm, vùng bấm, nhãn truy cập, lỗi gắn với trường, trạng thái và hộp thoại.

## 5. Kiểm tra trước khi bàn giao

Khi sửa tài liệu, kiểm tra đường dẫn, mã tham chiếu, nội dung đã chuyển và các ca nghiệm thu chịu ảnh hưởng. Phân biệt kiểm tra tài liệu với chạy thử sản phẩm.

Chạy từ thư mục gốc sau thay đổi giao diện hoặc thư viện.

```sh
python3 design-system/build.py --check
node design-system/test.cjs
```

- Khi có Playwright và Chromium, chạy `node design-system/browser-test.cjs` để kiểm tra thư viện và luồng mẫu. Bộ này không tự kiểm tra màn hình mới. Bổ sung kiểm thử phù hợp và trực tiếp mở màn hình vừa sửa trong trình duyệt.
- Kiểm tra ở 360 và 1280 px, thêm 820/821 và 1110/1111 px khi thay đổi bố cục thích ứng. Đối chiếu với mẫu liên quan, kiểm tra cả VI và EN, chữ dài, tràn ngang, thao tác bàn phím và nút quay lại.
- Thử luồng chính và các trạng thái áp dụng như đang tải, trống, không khớp, lỗi, thử lại, bị khóa, mất quyền, dữ liệu vừa đổi và gửi lặp. Kiểm tra các màn hình dùng chung component vừa sửa.
- Rà phần thay đổi để phát hiện giá trị giao diện viết trực tiếp, component trùng lặp và nhãn chưa dịch. Nếu một công cụ không chạy được, kiểm tra bằng cách khả dụng khác và nêu rõ phần chưa xác minh.
- Bàn giao ngắn gọn bằng tiếng Việt, kèm đường dẫn tới kết quả, nội dung đã kiểm tra và mọi giả định hoặc giới hạn còn lại. Khi sửa giao diện, nêu màn hình và component dùng lại hoặc bổ sung. Phân biệt rõ cải tiến đã triển khai, biến thể thử nghiệm và đề xuất cần PO quyết định nếu có.
