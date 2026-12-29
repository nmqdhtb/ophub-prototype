// Each entry defines the editable example, controls and links to its token families.
window.hubStories = t => {
  const entry=(title,icon,family,help,props,choices={})=>({title,icon,family,help,props,choices});
  const states=hubCatalog.states;
  const kinds=['primary','accent','secondary','outline','text','danger'];
  const opportunity='Trợ lý nghiên cứu dữ liệu đô thị';
  const fieldStates={disabled:false};
  const roles=[t('Sinh viên','Student'),t('Giảng viên','Faculty'),t('CBNV','Staff')];
  const columns=[t('Cơ hội','Opportunity'),t('Hồ sơ','Applications')];
  return {
    Button:entry(t('Nút bấm','Buttons'),'CircleDot','button',t('Mỗi vùng chỉ nên có một hành động chính. Dùng động từ cụ thể cho thao tác khó hoàn tác.','Use one primary action per area and specific verbs for irreversible actions.'),
      {kind:'primary',label:t('Ứng tuyển','Apply'),icon:'ArrowUpRight',tile:false,inlineTile:false,category:'job',note:t('3 tin mở','3 open'),disabled:false,busy:false,instance:''},{category:[...Object.keys(OH.categories),'gift','swap'],instance:['','home-search','opportunities-apply'],kind:kinds,icon:['','ArrowUpRight','Plus','Check','Bookmark','Send','ArrowRight']}),
    StatusBadge:entry(t('Nhãn trạng thái','Status badges'),'CheckCircle2','badge',t('Trạng thái luôn có chữ. Phân loại cơ hội và kết quả ứng tuyển dùng hai nhóm màu riêng.','Always include a label. Categories and application outcomes use separate color families.'),
      {group:'application',code:'submitted',icon:''},{group:[...Object.keys(states),'category'],icon:['','CircleCheck','Clock','Info']}),
    TextField:entry(t('Trường nhập liệu','Text fields'),'Pencil','field',t('Giữ nhãn khi nhập và hướng dẫn cách sửa ngay bên dưới trường.','Keep labels visible during input. Put corrective guidance under the field.'),
      {kind:'search',label:t('Tìm kiếm','Search'),placeholder:t('Tìm cơ hội, đơn vị…','Search opportunities or units…'),value:'',error:'',readOnly:false,...fieldStates},{kind:['text','search','textarea','date']}),
    OpportunityRow:entry(t('Hàng cơ hội','Opportunity row'),'BriefcaseBusiness','row',t('Giữ hạn nộp hiển thị khi tên dài. Chỉ đánh dấu hàng đang mở cạnh khung chi tiết.','Keep deadlines visible with long titles. Highlight the row shown in the detail pane.'),
      {category:'research',title:opportunity,org:'VinUniversity',date:t('15/03','Mar 15'),audience:t('Sinh viên','Students'),matchText:'',selected:false,featured:false,isNew:false,urgent:false,deadlineFirst:false,draft:false,applicationCode:''},{category:Object.keys(OH.categories),applicationCode:['',...Object.keys(states.application)]}),
    InlineAlert:entry(t('Thông báo','Inline alerts'),'Info','feedback',t('Mô tả sự việc và bước tiếp theo. Lỗi khẩn cấp dùng role="alert".','Describe what happened and the next step. Urgent errors use role="alert".'),
      {kind:'success',text:t('Đã nộp hồ sơ thành công.','Application submitted.')},{kind:['success','info','warning','attention']}),
    Dialog:entry(t('Hộp thoại','Dialogs'),'Layers3','dialog',t('Nêu rõ đối tượng và hệ quả. Hủy được chọn trước. Nhấn Escape để quay lại.','State the subject and consequences. Cancel receives focus first. Escape dismisses the dialog.'),
      {title:t('Rút hồ sơ?','Withdraw application?'),details:[[t('Hồ sơ','Application'),'UT-103'],[t('Cơ hội','Opportunity'),opportunity]],cancelLabel:t('Giữ hồ sơ','Keep application'),text:t('Bạn sẽ không thể nộp lại cho cơ hội này.','You cannot reapply for this opportunity.'),label:t('Rút hồ sơ','Withdraw'),danger:true}),
    TokenField:entry(t('Trường token','Token field'),'Paint','field',t('Chọn màu hoặc nhập mã HEX. Dùng thanh trượt và ô số cho kích thước.','Use a color picker or HEX value. Use a slider and numeric input for dimensions.'),
      {kind:'color',label:t('Màu chính','Primary'),value:hubCatalog.tokens['base.color.crimson'].value,disabled:false},{kind:['color','dimension']}),
    Card:entry(t('Thẻ nội dung','Card'),'Layers3','card',t('Nhóm nội dung có cùng mục đích. Bật list cho thẻ chứa các hàng dữ liệu.','Group related content. Enable list for cards that contain data rows.'),
      {title:t('Ứng tuyển của tôi','My applications'),text:t('Chưa có hồ sơ.','No applications yet.'),list:false,band:true,tone:'internship',icon:'ClipboardList',instance:''},{tone:['',...Object.keys(OH.categories)],instance:['','home-applications','home-posts']}),
    IconButton:entry(t('Nút biểu tượng','Icon buttons'),'Bookmark','button',t('Cung cấp tên truy cập mô tả thao tác. Vùng bấm tối thiểu 44 × 44 px.','Give the action an accessible name. Keep a minimum 44 × 44 px target.'),
      {icon:'Bookmark',label:t('Lưu cơ hội','Save opportunity'),kind:'outline',selected:false,disabled:false},{icon:Object.keys(hubIcons),kind:kinds}),
    SelectField:entry(t('Danh sách chọn','Select fields'),'ChevronDown','field',t('Chọn một giá trị bằng cách bấm vào ô hoặc mũi tên.','Choose one value by clicking the field or its arrow.'),
      {label:t('Vai trò','Role'),value:roles[0],options:roles,...fieldStates},{value:roles}),
    Choice:entry(t('Ô lựa chọn','Choices'),'Check','field',t('Dùng radio để chọn một và checkbox để xác nhận độc lập.','Use radio buttons for one selection and checkboxes for independent choices.'),
      {kind:'checkbox',label:t('Tôi đã đọc quy định đăng tin.','I have read the posting rules.'),checked:false,...fieldStates},{kind:['checkbox','radio']}),
    FileField:entry(t('Chọn tệp','File fields'),'UploadCloud','field',t('Chọn tệp cục bộ để thử giao diện. Ứng dụng cần kiểm tra tệp ở máy chủ khi tích hợp.','Local selection only. Validate files on the server during integration.'),
      {kind:'pdf',pickerLabel:t('Chọn tệp','Choose file'),label:t('Tệp đính kèm','Attachment'),error:'',...fieldStates},{kind:['pdf','image']}),
    FilterBar:entry(t('Thanh lọc','Filter bar'),'SlidersHorizontal','field',t('Kết hợp từ khóa không dấu và loại cơ hội. Thử “du lieu” trong danh sách mẫu.','Combine accent-insensitive search and category. Try “du lieu” on the sample data.'),
      {query:'',placeholder:'',searchOnly:false,fieldInstance:'',buttonInstance:''},{fieldInstance:['','home-query'],buttonInstance:['','home-search']}),
    ItemRow:entry(t('Hàng đồ cũ','Item row'),'PackageOpen','row',t('Nếu tin bị ẩn, loại bỏ ảnh, tên, chủ tin và liên kết.','When hidden, remove the image, title, owner and link.'),
      {label:t('Cho tặng','Giveaway'),title:'Giáo trình Kinh tế học',owner:'Minh Linh',location:'KTX',src:'',matchText:'',tile:false,gift:true,wanted:false,hidden:false,category:'job',icon:'BookOpen'},{src:['','../prototype/art/items/economics.jpg'],category:Object.keys(OH.categories)}),
    CaseRow:entry(t('Hàng hồ sơ','Application row'),'ClipboardList','row',t('Khi hồ sơ đã rút, bên tuyển chỉ thấy nhãn trạng thái.','Recruiters see only the status once an application is withdrawn.'),
      {title:'Nguyễn Hà An',date:'15/03/2027',code:'reviewing',summary:false,ownApplication:false,icon:'FileText',category:'exchange',group:'application',src:''},{category:Object.keys(OH.categories),group:['application','item'],code:Object.keys(states.application),src:['','../prototype/art/items/economics.jpg']}),
    ConversationRow:entry(t('Hàng hội thoại','Conversation row'),'MessagesSquare','row',t('Dùng chữ kèm dấu chấm để báo tin chưa đọc.','Pair the unread indicator with a text label.'),
      {title:'Nguyễn Hà An',initials:'HA',tone:'internship',time:'09:45',text:'Bạn còn cuốn sách này không?',unread:true},{tone:Object.keys(OH.categories)}),
    MessageBubble:entry(t('Bong bóng chat','Message bubbles'),'MessageSquare','chat',t('Giữ nguyên nội dung tin nhắn khi chuyển ngôn ngữ.','Keep original messages when switching languages.'),
      {text:'Mình gặp ở thư viện nhé!',outgoing:true}),
    Composer:entry(t('Soạn tin nhắn','Composer'),'Send','chat',t('Khi chặn, khóa gửi và giữ lịch sử. Tin thử chỉ hiển thị tại đây.','Disable sending when blocked and retain history. Test messages stay in this preview.'),
      {text:'',blocked:false}),
    AppShell:entry(t('Khung ứng dụng','App shell'),'House','nav',t('Năm mục chung giữ nguyên thứ tự. Thử đổi ngôn ngữ và bật unread để kiểm tra nhãn và dấu chưa đọc.','Keep five destinations in order. Switch languages and enable unread to check labels and the indicator.'),
      {active:'opportunities',current:roles[0],roles,branded:true,sidebar:true,compact:false,displayName:'Minh Linh',palette:'fresh',initials:'ML',unread:false},{palette:['fresh','classic',''],active:['home','opportunities','items','messages','personal'],current:roles}),
    RoleSwitcher:entry(t('Chuyển vai trò','Role switcher'),'Users','field',t('Chỉ truyền các vai trò còn hiệu lực. Khi chuyển vai trò, ứng dụng phải xóa dữ liệu của vai trò cũ.','Pass only valid roles. Clear previous role data when switching.'),
      {current:roles[0],roles,disabled:false},{current:roles}),
    DataTable:entry(t('Bảng dữ liệu','Data table'),'ClipboardList','row',t('Chọn tiêu đề cột để sắp xếp. Trên màn hình hẹp, mỗi giá trị đi kèm tên cột.','Select a header to sort. Narrow screens show field names beside values.'),
      {title:t('Tin phụ trách','Managed posts'),columns,rows:[['Thiết kế sản phẩm',8],['Dữ liệu đô thị',12],['Trao đổi hè',4]],sort:columns[1],descending:true},{sort:columns}),
    DetailPanel:entry(t('Chi tiết cơ hội','Opportunity details'),'FileText','action',t('Hiện điều kiện trước nút chính. Sau khi nộp, ứng viên có thể mở lại hồ sơ.','Show requirements before the action. After submission, let applicants review their application.'),
      {category:'research',title:opportunity,org:'VinUniversity',deadline:'15/03/2027 · 17:00 (UTC+7)',location:'Hà Nội',audience:t('Sinh viên','Students'),required:true,code:'',draft:false,closed:false,hidden:false,unavailableReason:''},{category:Object.keys(OH.categories),code:['',...Object.keys(states.application)]}),
    MediaPreview:entry(t('Xem trước ảnh','Media preview'),'Monitor','media',t('Chọn ảnh để xem bản đầy đủ. Chỉ dùng đường dẫn ảnh được phép xem và mô tả nội dung cho người đọc màn hình.','Select the image for a full preview. Use authorized image URLs with descriptive alt text.'),
      {kind:'cover',icon:'BookOpen',category:'job',src:'campus.svg',caption:'',alt:t('Minh họa tháp đồng hồ VinUni','Illustration of the VinUni clock tower'),removed:false},{kind:['cover','item'],src:['campus.svg',''],category:Object.keys(OH.categories)}),
    ListState:entry(t('Trạng thái danh sách','List states'),'Inbox','action',t('Phân biệt danh sách trống và tìm kiếm không khớp để đề xuất thao tác phù hợp.','Offer different actions for empty lists and unmatched searches.'),
      {kind:'noResults',hint:'',actionLabel:''},{kind:['loading','empty','noResults','error']}),
    AccessState:entry(t('Quyền truy cập','Access states'),'Ban','action',t('Ẩn nội dung riêng tư trước khi báo hết phiên hoặc mất quyền.','Remove private content before displaying an access error.'),
      {kind:'forbidden'},{kind:['expired','forbidden','unavailable']})
  };
};
