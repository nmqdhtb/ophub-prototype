// Fictional accounts and posts for an offline student session on 4 March 2027.
if(!window.hubSession?.locked)window.studentDemo = (() => {
  const me = {id:'ml', name:'Minh Linh', email:'minh.linh@example.org'};
  const jobs = [
    ['urban','research','Trợ lý nghiên cứu dữ liệu đô thị','Viện Kỹ thuật và Khoa học Máy tính',15,'VinUni',true,
      'Cùng nhóm nghiên cứu lập bản đồ giao thông công cộng và xác định những khu vực ở Hà Nội còn khó tiếp cận xe buýt.',
      'Biết Python hoặc R và có thể tham gia hai buổi mỗi tuần.','Được hướng dẫn phân tích dữ liệu và trình bày kết quả tại seminar của viện.'],
    ['design','internship','Thực tập sinh thiết kế sản phẩm','Trung tâm Chuyển đổi số',10,'VinUni',true,
      'Phỏng vấn sinh viên, thử nghiệm nguyên mẫu và cải thiện trải nghiệm đặt phòng tự học trên điện thoại.',
      'Có một sản phẩm thiết kế để giới thiệu khi phỏng vấn.','Làm việc trực tiếp với nhóm phát triển sản phẩm trong tám tuần.'],
    ['summer','exchange','Chương trình trao đổi hè tại Singapore','Phòng Hợp tác quốc tế',22,'Singapore',false,
      'Tham gia khóa học về đô thị bền vững. Làm việc cùng sinh viên quốc tế để so sánh không gian công cộng tại hai thành phố.',
      'Đã hoàn thành năm học đầu tiên và có thể học bằng tiếng Anh.','Hỗ trợ chỗ ở trong hai tuần học tại Singapore.'],
    ['tour','activity','Đại sứ sinh viên VinUni Open Day','Phòng Công tác sinh viên',18,'VinUni',false,
      'Đón tiếp học sinh và gia đình, dẫn đoàn tham quan thư viện, giảng đường và khu sinh hoạt của sinh viên.',
      'Tham gia tập huấn và có mặt vào hai sáng thứ Bảy trong tháng 4.','Nhận chứng nhận tình nguyện sau chương trình.'],
    ['library','job','Trợ lý thư viện bán thời gian','Thư viện VinUni',27,'VinUni',true,
      'Hỗ trợ bạn đọc tìm học liệu và sắp xếp không gian tự học vào buổi tối.',
      'Có thể trực ít nhất một buổi tối mỗi tuần.','Được hướng dẫn sử dụng hệ thống quản lý thư viện và nhận thù lao theo ca.'],
    ['climate','research','Trợ lý dự án khí hậu và sức khỏe','Viện Khoa học Sức khỏe',12,'Hà Nội',false,
      'Tổng hợp tài liệu khoa học về tác động của nắng nóng đến sức khỏe cộng đồng.',
      'Đọc được bài báo khoa học bằng tiếng Anh.','Làm việc với nhóm nghiên cứu liên ngành.'],
    ['media','internship','Thực tập sinh truyền thông','Phòng Truyền thông',20,'Hà Nội',true,
      'Viết bài giới thiệu các dự án sinh viên và hỗ trợ tổ chức phỏng vấn.','Có kinh nghiệm biên tập bài viết.','Được hướng dẫn sản xuất nội dung cho các kênh truyền thông của trường.'],
    ['ai','research','Trợ lý nghiên cứu AI trong y tế','Viện Khoa học Sức khỏe',17,'VinUni',true,
      'Chuẩn hóa dữ liệu cho dự án ứng dụng trí tuệ nhân tạo trong y tế.','Biết Python và thống kê cơ bản.','Tham gia sinh hoạt học thuật của phòng nghiên cứu.'],
    ['green','activity','Tình nguyện viên Green Campus','CLB Môi trường',9,'VinUni',false,
      'Hỗ trợ ngày hội đổi giấy lấy cây tại khuôn viên trường.','Có mặt sáng Chủ nhật.','Nhận chứng nhận tham gia hoạt động.']
  ].map(([id,category,title,org,day,location,required,text,requirements,benefits],i)=>({
    // Illustrative flags only. No publication or deadline threshold is inferred.
    isNew:id==='urban',urgent:id==='green',
    id,category,title,org,day,location,required,text,requirements,benefits,
    contact:['Ngọc Anh','Khánh Vy','Hải Nam'][i%3],all:category==='activity',open:true,visible:true,owner:'staff'+i
  }));
  const applications = [
    ['media','submitted',3],['ai','reviewing',2],['green','selected',1]
  ].map(([job,code,day],i)=>({job,code,day,owner:me.id,number:103-i,
    events:[{code:'submitted',day,time:'09:30'},...(code==='submitted'?[]:[{code,day:day+1,time:'09:00'}])],
    intro:'Em mong được tham gia và học hỏi kinh nghiệm từ nhóm.',cv:job!=='green',time:'09:30'}));
  const itemPhotos = {
    lamp:['Đèn bàn màu đen cạnh chậu cây nhỏ','Black desk lamp next to a small plant'],
    book:['Kính lúp trên trang sách có công thức toán','Magnifying glass over a page of equations'],
    economics:['Giáo trình đang mở với các đoạn được đánh dấu','Open textbook with highlighted passages'],
    calculator:['Máy tính khoa học Casio trên mặt bàn gỗ','Casio scientific calculator on a wooden desk'],
    drawing:['Compa, bút chì và thước kẻ','Drawing compass, pencils and ruler']
  };
  const items = [
    ['lamp','Đèn học để bàn','ma',0,'Ký túc xá A','Đèn có ba mức sáng, vẫn hoạt động tốt.','DeskLamp','open','room'],
    ['book','Giáo trình Giải tích 1','gb',1,'Sảnh thư viện','Sách có ghi chú bằng bút chì. Mình muốn đổi lấy sách Thống kê.','BookOpen','open','books'],
    ['economics','Giáo trình Kinh tế vi mô','ml',0,'Thư viện','Sách còn mới, chỉ ghi chú ở chương đầu.','BookOpen','open','books'],
    ['calculator','Máy tính cầm tay','gb',2,'Thư viện','Mình cần máy tính khoa học để học thống kê.','Calculator','open','study'],
    ['drawing','Bộ dụng cụ vẽ kỹ thuật','ml',1,'Ký túc xá B','Muốn đổi lấy sổ vẽ A4.','PenTool','reserved','study']
  ].map(([id,title,owner,kind,location,text,icon,code,group])=>({id,title,owner,kind,location,text,icon,code,group,visible:true,
    src:itemPhotos[id]?`prototype/art/items/${id}.jpg`:'',alt:itemPhotos[id]}));
  const peers = [
    {id:'ma',name:'Mai Anh',email:'mai.anh@vinuni.edu.vn',unit:'CECS',tone:'internship',unread:true,messages:[{text:'Mình gặp nhau ở sảnh ký túc xá lúc 5 giờ nhé?',time:'10:15'}]},
    {id:'gb',name:'Gia Bảo',email:'gia.bao@vinuni.edu.vn',unit:'CBM',tone:'job',unread:false,messages:[{text:'Cảm ơn bạn, hẹn gặp ở thư viện!',time:'08:45'}]},
    {id:'ha',name:'Hà An',email:'ha.an@vinuni.edu.vn',unit:'CAS',tone:'activity',messages:[]}
  ];
  return {me,jobs,items,applications,peers};
})();
