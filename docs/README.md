# VinUni Opportunity Hub · Danh mục tài liệu P0

**Bản làm việc cho quý I/2027 · Phương án C đã chốt · Bảng màu mặc định: Cổ điển (`classic`)**

[Mở trang tổng hợp tài liệu (HTML độc lập)](index.html) · [Mở Prototype P0](../prototype/index.html) · [Living Design System](../design-system/index.html) · [Visual Editor](../design-system/editor.html) · [Bản đồ Persona & Journey](ux-research/Persona-Journey.html)

Đây là mục lục chung cho bộ tài liệu sản phẩm, nghiệp vụ, thiết kế và nghiên cứu người dùng của **VinUni Opportunity Hub P0**. Khi tra cứu hoặc cập nhật, hãy luôn đối chiếu **nguồn chính** của từng chủ đề bên dưới thay vì sao chép sang nhiều tệp.

## 1. Nguồn chính theo chủ đề

| Thứ tự và tài liệu | Vai trò của tài liệu | Tệp tương tác / minh họa đi kèm |
| --- | --- | --- |
| **[01 · PRD P0](01-PRD.md)** | Kết quả cần đạt, phạm vi phát hành P0, cách đo KPI ([mục 3](01-PRD.md#kpi)) và 40 ca nghiệm thu `NT-01..21`, `BS01..19` ([mục 4](01-PRD.md#acceptance)). | — |
| **[02 · Quy tắc nghiệp vụ](02-Business-Rules.md)** | 35 quy tắc `PX`, `CH`, `UT`, `DO`, `TN`, `TK`, `QT`, `DC`, phân biệt quyết định **PO**, quy ước triển khai P0 và [câu hỏi còn mở](02-Business-Rules.md#open). | [status.json](../design-system/status.json) (22 mã và nhãn trạng thái VI/EN) |
| **[03 · User Flows](03-User-Flows.md)** | 17 luồng thao tác `UF01`–`UF15` (gồm `UF01a`, `UF04a`), nhánh ngoại lệ và [bảng đối chiếu quy tắc – nghiệm thu](03-User-Flows.md#coverage). | — |
| **[04 · Sitemap](04-Sitemap.md)** & **[05 · Screen Inventory](05-Screen-Inventory.md)** | Cấu trúc điều hướng 5 mục chung + mục theo vai trò, 6 biến thể `H01`, 31 màn hình, 12 nhóm hộp thoại `D01`–`D12` và bộ trạng thái giao diện. | — |
| **[06 · Design Direction](06-Design-Direction.md)** | Định hướng thị giác phương án **C** (tinh gọn, ưu tiên dữ liệu), ngôn ngữ màu sắc, chữ, ảnh cộng đồng, bố cục thích ứng và song ngữ VI/EN. | [Prototype P0](../prototype/index.html) |
| **[07 · Design System](07-Design-System.md)** | Đặc tả token (`p0.tokens.json`), hai chế độ bảng màu (**Cổ điển** mặc định và **Tươi sáng**), 24 component giao diện P0 (+ `TokenField`), bàn giao Figma & frontend. | [Living Design System](../design-system/index.html), [Visual Editor](../design-system/editor.html) |
| **[Nghiên cứu UX](ux-research/README.md)** | Tổng hợp nguồn khảo sát ([01-nguon.md](ux-research/01-nguon.md)), kịch bản thực địa 35 phút ([02-thuc-dia.md](ux-research/02-thuc-dia.md)), 8 giả thuyết cải tiến ([03-hanh-trinh.md](ux-research/03-hanh-trinh.md)) và 6 chân dung ([04-persona.md](ux-research/04-persona.md)). | [Persona-Journey.html](ux-research/Persona-Journey.html) (36 chặng VI/EN, có bản in A3) |

## 2. Lối đọc nhanh theo mục đích

- **Nắm phạm vi và quyết định đã chốt:** Đọc [01-PRD.md](01-PRD.md) → các mục gắn nhãn **PO** và [Quyết định còn mở](02-Business-Rules.md#open) trong `02-Business-Rules.md`.
- **Thiết kế hoặc lập trình một màn hình:** Tra mã luồng ở [03-User-Flows.md](03-User-Flows.md) → quy tắc ở [02-Business-Rules.md](02-Business-Rules.md) → mã màn hình/hộp thoại ở [05-Screen-Inventory.md](05-Screen-Inventory.md) → thành phần và token ở [07-Design-System.md](07-Design-System.md) và [design-system/README.md](../design-system/README.md).
- **Kiểm thử và nghiệm thu:** Đối chiếu [bộ ca NT/BS](01-PRD.md#acceptance) với [bảng độ phủ luồng](03-User-Flows.md#coverage) và chạy thử trực tiếp trên [Prototype P0](../prototype/index.html).
- **Tổ chức khảo sát và thử nghiệm người dùng:** Bắt đầu từ [ux-research/README.md](ux-research/README.md) → [02-thuc-dia.md](ux-research/02-thuc-dia.md) → đối chiếu giả thuyết tại [03-hanh-trinh.md](ux-research/03-hanh-trinh.md) và [04-persona.md](ux-research/04-persona.md).

## 3. Xem trực tiếp và kiểm tra tính nhất quán

- **Đọc ngoại tuyến:** Mở trực tiếp [docs/index.html](index.html) trong trình duyệt (không cần máy chủ).
- **Xem ngay bản mới khi sửa `.md`:** Chạy lệnh dưới đây (hoặc mở `docs/Start Docs Studio.command` trên macOS). Máy chủ không tự quét ngầm; mỗi khi bạn bấm **Tải lại (`⌘R` / `F5`)** tại `http://127.0.0.1:4180/index.html`, hệ thống sẽ kiểm tra các tệp `.md` vừa sửa, tự cập nhật `docs/index.html` và hiển thị bản mới nhất:

```sh
python3 -B docs/serve-docs.py --open
```

- **Kiểm tra tính nhất quán sau khi cập nhật:**

```sh
python3 design-system/build.py --check
node design-system/test.cjs
python3 docs/ux-research/visual/build.py
python3 docs/build-portal.py
```

Khi môi trường có Playwright và Chromium, chạy thêm `node design-system/browser-test.cjs`, `node docs/ux-research/visual/test.cjs` và bộ kiểm thử `prototype/*-test.cjs`.
