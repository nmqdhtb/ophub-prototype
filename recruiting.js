// Offline accounts are separate people. A switch reloads the page, never grants the author approval rights.
window.createRecruiting=function(ctx){
'use strict';
const {t,ui,esc,readImage,button,jump,bind,back,title,blocked,confirm,render,focusMain,go,norm,types,sessionKey}=ctx;
const {me,jobs,applications,peers}=studentDemo;
const $=s=>document.querySelector(s);
const account=new URLSearchParams(location.search).get('account')||hubSession.member;
const users={
 student:{...me,group:1,role:['Sinh viên','Student'],initials:'ML'},
 faculty:{id:'staff0',group:2,name:'Nguyễn Ngọc Anh',email:'ngoc.anh@vinuni.edu.vn',role:['Giảng viên','Faculty'],initials:'NA',base:'urban'},
 staff:{id:'staff6',group:3,name:'Trần Hải Nam',email:'hai.nam@vinuni.edu.vn',role:['CBNV','Staff'],initials:'HN',base:'media'},
 reviewer:{moderator:true,id:'demo-review',group:3,name:'Thu Hà',email:'thu.ha@vinuni.edu.vn',role:['Kiểm duyệt viên','Moderator'],initials:'TH'},
 backup:{moderator:true,id:'demo-backup',group:3,name:'Minh Đức',email:'minh.duc@vinuni.edu.vn',role:['Kiểm duyệt viên','Moderator'],initials:'MĐ'}
};
const access=createAccess(ctx,users,account);
const {user,choices,sampleKeys,involved}=access;
let key=access.key,moderator=!!user.moderator,admin=!!user.admin;
let active=!!user.base||moderator||admin;
const role=()=>t(...user.role);
const workspace=()=>admin?t('Quản trị','Administration'):moderator?t('Kiểm duyệt','Moderation'):t('Tuyển chọn','Recruiting');
const id=()=>location.hash.split('/')[1],step=()=>location.hash.split('/')[2],aid=()=>location.hash.split('/')[3];
const path=j=>'recruiting/'+j.id;
const pool=j=>path(j)+'/applications';
const states=hubCatalog.states;
const status=(code,group='opportunity')=>states[group][code][+(t('vi','en')==='en')];
const badge=(code,group='opportunity')=>ui('StatusBadge',{group,code});
const category=k=>t(...types[k].slice(0,2));
const audiences=()=>[1,2,3].map(n=>t(...Object.values(users)[n-1].role));
const audience=j=>j.groups.map(n=>audiences()[n-1]).join(', ');
const unit=u=>u.unit||jobs.find(j=>j.id===u.base)?.org;
const now='2027-03-04T10:30',stamp='04/03/2027 · 10:30 (UTC+7)';
const day=s=>s?new Intl.DateTimeFormat(t('vi-VN','en-GB'),{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(s+'T00:00:00+07:00')):'—';
const deadline=j=>day(j.end)+' · '+j.time+' (UTC+7)';
const storage='oh.recruiting.v1.'+sessionKey.split('.').at(-1);
const appKey=u=>sessionKey.replace('.ml.','.'+u.id+'.');
let failed=false;
function read(k,base){
 try{const a=JSON.parse(sessionStorage.getItem(k));if(Array.isArray(a))return a}catch{failed=true}
 return structuredClone(base);
}
function write(k,value){
 try{sessionStorage.setItem(k,JSON.stringify(value));if(k===storage)access.updatedPosts()}catch{failed=true}
}
const studentSeed=structuredClone(applications);
const owners=[users.faculty,users.staff];
const seed=owners.flatMap(u=>{
 const j=jobs.find(j=>j.id===u.base);
 const live={...j,contact:u.name,email:u.email,groups:[1],end:'2027-03-'+j.day,time:'17:00',code:'open',events:[],version:1};
 const revision=u.base==='urban';
 return [live,{...live,id:u.base+'-next',open:false,title:revision?'Trợ lý nghiên cứu bản đồ số':'Cộng tác viên bản tin sinh viên',code:revision?'revision':'draft',reason:revision?'Vui lòng nêu rõ số buổi làm việc mỗi tuần.':''}];
});
const records=read(storage,seed);
const ownerRole=j=>{
 const account=Object.values(users).find(u=>u.id===j.owner);
 return account?.base?t(...account.role):t('Đại diện đơn vị','Unit representative');
};
function prepareReviewQueue(){
 for(const [n,base] of [seed[0],seed[2]].entries()){
   if(!admin&&!moderator&&!access.lost(owners[n]))continue;
   const id='review-'+base.id;
   if(records.some(j=>j.id===id))continue;
   records.push({...base,id,open:false,code:'pending',isNew:false,
    title:n?'Thực tập sinh nội dung đa phương tiện':'Trợ lý nghiên cứu giao thông bền vững',
    events:[{action:'pending',at:'04/03/2027 · 0'+(8+n)+':15 (UTC+7)',actor:base.contact}]});
 }
}
prepareReviewQueue();
access.prepare(records,seed[0]);
const expired=j=>j.end+'T'+j.time<=now;

const editable=j=>['draft','revision'].includes(j.code);
const live=j=>['open','closed'].includes(j.code);
for(const j of records){
 if(j.code==='open'&&j.end+'T'+j.time<=now)j.code='closed';
 const original=jobs.find(x=>x.id===j.id);
 if(live(j)){
   const data={...j,open:j.code==='open',day:Number(j.end.slice(-2)),visible:j.visible!==false};
   delete data.events;delete data.reason;
   if(original)Object.assign(original,data);
   else jobs.push(data);
 }else if(original)original.visible=false;
}
jobs.sort((a,b)=>(b.published||0)-(a.published||0));
Object.assign(me,user);
if(user.id!==users.student.id){
 applications.length=0;
 for(const p of peers){p.messages=[];p.unread=false}
 peers.push({...users.student,unit:'CECS',tone:'job',messages:[]});
}
const candidates=read(storage+'.sample',owners.flatMap(u=>[
 {number:201,name:'Lê Mai Phương',code:'submitted',intro:'Em đã làm việc trong nhóm dự án cộng đồng trong hai học kỳ. Em có thể tham gia ba buổi mỗi tuần.',skills:'Python · Excel · Power BI'},
 {number:202,name:'Phạm Quốc Bảo',code:'reviewing',intro:'Em muốn áp dụng kinh nghiệm nghiên cứu và trình bày dữ liệu vào dự án.',skills:'Figma · PowerPoint · Excel'},
 {number:203,name:'Vũ Minh Trang',code:'selected',intro:'Em đã có kinh nghiệm điều phối nhóm sinh viên.',skills:'Excel · SQL'},
 {number:204,code:'withdrawn'}
].map(a=>({...a,job:u.base,owner:'demo'+a.number,version:1,day:3,time:'09:20',cv:true,events:[]}))));
if(!candidates.some(a=>a.job==='green')){
 const applicants=[
  {name:'Trương Nhật An',code:'submitted',intro:'Em có thể phụ trách bàn đổi giấy lấy cây vào sáng Chủ nhật.',skills:'Điều phối sự kiện · Excel',cv:true},
  {name:'Đào Khánh Vy',code:'reviewing',intro:'Em muốn hỗ trợ phân loại giấy và chăm sóc cây giống.',skills:'Truyền thông · Tình nguyện',cv:false},
  {code:'withdrawn'}
 ];
 applicants.forEach((a,i)=>candidates.push({...a,job:'green',owner:'demo'+(301+i),number:301+i,version:1,day:3,time:'09:15',events:[]}));
}
const asJob=j=>jobs.find(x=>x.id===j.id);
const readable=j=>j&&j.owner===me.id&&me.id===user.id&&me.base&&(!user.grant||user.grant===j.grant)&&me.active!==false&&!j.paused&&
 (!live(j)||asJob(j)?.owner===me.id&&!asJob(j).paused);
const hidden=j=>j.code==='hidden'||j.visible===false||(live(j)&&!asJob(j)?.visible);
const managed=j=>readable(j)&&!hidden(j);
const canRead=j=>{
 if(!managed(j)||!live(j)||j.locked)return false;
 const published=asJob(j);
 return published?.visible&&!published.paused&&!published.locked&&published.owner===me.id;
};
const reviewable=j=>j&&moderator&&me.id===user.id&&me.moderation!==false&&!applications.some(a=>a.job===j.id)&&me.active!==false&&!involved(j,me.id)&&j.code==='pending'&&!j.paused&&j.visible!==false;
const find=()=>records.find(j=>j.id===id());
const allowed=j=>moderator?reviewable(j):readable(j);
const getApps=u=>read(appKey(u),u.id==='ml'?studentSeed:[]);
function rows(j){
 if(!canRead(j))return [];
 const out=[];
 function add(a,u){
   if(a.job!==j.id)return;
   if(a.code==='withdrawn'){out.push({code:'withdrawn'});return}
   out.push({...a,name:u?.name||a.name,email:u?.email,ref:a.owner+'-'+a.number});
 }
 for(const a of candidates)add(a);
 for(const u of Object.values(users)){
   if(u.id===me.id)continue;
   for(const a of getApps(u))if(a.owner===u.id)add(a,u);
 }
 return out;
}
const sample=()=>t('Tài khoản mẫu','Demo account');
function personalLinks(){
 return `<div class="personal-links">${jump('applications',t('Ứng tuyển của tôi','My applications'),'outline','ClipboardList')}${jump('posts',t('Tin đồ cũ của tôi','My exchange posts'),'outline','PackageOpen')}</div>`;
}
const demoOptions=()=>sampleKeys.map(k=>accountLabel(choices[k]));
const suggestedAccount=()=>sampleKeys.find(k=>choices[k].id===user.id)||sampleKeys[0];
const demoValue=()=>accountLabel(choices[suggestedAccount()]);
const accountLabel=u=>u.grant?(u.grant==='club01'?t('Đại diện CLB','Club rep'):t('Đại diện','Representative'))+' · '+u.name:t(...u.role)+' · '+u.name;
function switcher(home=false){
 return (home?personalLinks():'')+`<div class="hire-switch">${ui('SelectField',{label:sample(),name:'demo-account',options:demoOptions(),value:demoValue()})}${ui('Button',{id:'change-demo',label:t('Chuyển tài khoản','Switch account'),kind:'outline',icon:'Users',disabled:sampleKeys.includes(key)})}</div>`;
}
// AC02 changes capabilities, keeping the same member's conversation and drafts in memory.
function roles(){return Object.keys(choices).filter(k=>choices[k].id===user.id)}
function syncRoleURL(){
 if(roles().length<2)return;
 const url=new URL(location.href);
 if(url.searchParams.get('account')===key)return;
 url.searchParams.set('account',key);
 history.replaceState(history.state,'',url.href);
}
function changeRole(target,dest){
 if(!access.selectRole(target))return refresh();
 key=target;moderator=!!user.moderator;admin=!!user.admin;active=!!user.base||moderator||admin;
 form=null;shown=seen=flash='';
 prepareReviewQueue();
 const url=new URL(location.href);
 url.searchParams.set('account',target);url.searchParams.set('lang',t('vi','en'));url.hash=dest;
 history.replaceState({from:history.state?.from,previous:history.state?.previous},'',url.href);
 ctx.normalizeApproval();render();focusMain();
}
function rolePage(options=roles(),dest='home'){
 if(me.active===false||me.id!==user.id)return blocked();
 if(roles().length<2)return dest==='home'?jump('home',t('Trang chủ','Home')):blocked();
 const initial=history.state?.chooseRole;
 const ordered=initial?[key,...options.filter(k=>k!==key)]:options;
 const pick=ordered.map(k=>{
   const u=choices[k],caption=t(...u.role);
   const detail=u.until?t('Đăng tin và xét tuyển đến hết ','Post and review through ')+day(u.until)+' · UTC+7':u.admin?t('Quyền tài khoản và bàn giao','Access and handovers'):u.moderator?t('Duyệt tin và báo cáo','Review posts and reports'):u.base?unit(u):t('Hoạt động cá nhân','Personal activity');
   return k===key&&!history.state?.chooseRole?lineCurrent(caption):button('role-'+k,caption,initial&&k===key?'primary':'outline','ArrowRight')+'<p class="meta">'+esc(detail)+'</p>';
 }).join('');
 return '<div class="hiring role-page">'+(history.state?.chooseRole?title(t('Chọn vai trò','Choose role'),'Users'):back()+title(t('Chuyển vai trò','Switch role'),'Users'))+
   panel(esc(user.name),(dest==='home'?'':warning(t('Chọn vai trò phù hợp để tiếp tục mở liên kết.','Choose a role to continue to this link.')))+pick)+'</div>';
}
const lineCurrent=caption=>ui('InlineAlert',{kind:'info',text:t('Đang dùng · ','Current · ')+caption});
function roleGate(page,id){
 if(!['recruiting','moderation','admin'].includes(page)||roles().length<2)return '';
 const j=page==='recruiting'&&find();
 const owner=j&&j.owner===user.id&&!j.paused;
 const fits=u=>page==='admin'?u.admin:page==='moderation'?u.moderator:
   owner?u.base&&(!j.grant||j.grant===u.grant):
   j&&j.code==='pending'&&!step()?u.moderator:!id||id==='new'?u.base:false;
 if(fits(user)||page==='recruiting'&&!id&&moderator)return '';
 const options=roles().filter(k=>fits(choices[k]));
 return options.length?rolePage(options,location.hash.slice(1)):'';
}
function changeAccount(target=sampleKeys[$('[name=demo-account]').selectedIndex],destination='home'){
 if(!target)return;
 if(target===key)return;
 if(choices[target]?.id===me.id)return changeRole(target,'home');
 const url=new URL(location.href);
 url.search='';url.searchParams.set('lang',t('vi','en'));
 url.searchParams.set('account',target);
 url.hash=destination;location.assign(url.href);
}
const create=()=>jump('recruiting/new',t('Đăng cơ hội','Post opportunity'),'accent','Plus');
const all=()=>jump('recruiting',t('Tin cơ hội','My openings'),'outline','BriefcaseBusiness');
const workPath=()=>admin?'admin/users':moderator?'moderation/opportunities':'recruiting';
const workIcon=()=>admin?'Users':moderator?'Flag':'BriefcaseBusiness';
const entry=()=>active?`<div class="hire-links">${jump(workPath(),workspace(),'primary',workIcon())}${moderator||admin?'':create()}</div>`:'';
const tabs=jobsTab=>{
 const jobsName=t('Cơ hội','Opportunities'),itemName=t('Đồ cũ','Items');
 const tab=(path,label,icon,selected)=>bind(ui('Button',{label,icon,selected,kind:selected?'primary':'outline'}),path);
 return `<div class="hire-links hire-tabs">${tab('recruiting',jobsName,'BriefcaseBusiness',jobsTab)}${tab('posts',itemName,'PackageOpen',!jobsTab)}</div>`;
};
const route=()=>location.hash.startsWith('#recruiting');
const pending=a=>['submitted','reviewing'].includes(a.code);
const need=j=>rows(j).filter(pending).length;
const card=(j,meta)=>hidden(j)?bind(ui('CaseRow',{group:'opportunity',title:status('hidden'),code:'hidden',date:j.reason||'',summary:true}),path(j)):bind(ui('CaseRow',{group:'opportunity',title:j.title||t('Chưa đặt tiêu đề','Untitled'),icon:types[j.category][2],category:j.category,code:j.code,date:meta,summary:true}),path(j));
const warning=msg=>ui('InlineAlert',{kind:'warning',text:msg});
const panel=(head,body)=>`<section class="oh-card hire-card"><h2>${head}</h2>${body}</section>`;
let flash='',seen='',shown='',form=null;
function refresh(text='',kind='success'){
 flash=text&&{kind,text};render();focusMain();
}
function replace(dest,text='',kind='success'){
 flash=text&&{kind,text};
 history.replaceState({...history.state},'','#'+dest);render();focusMain();
}
// Demo-only shortcuts switch identities through the normal account loader.
// The destination still checks its own role and record permissions.
let approvedClubId='';
function clubStep(stage,jobId){
 const j=records.find(x=>x.id===jobId);
 if(!j||j.grant!=='club01'||j.paused||hidden(j)||me.active===false)return;
 if(stage==='review'&&managed(j)&&j.code==='pending'){
   const reviewer=['reviewer','backup'].find(k=>choices[k]?.moderator&&!involved(j,choices[k].id)&&!getApps(choices[k]).some(a=>a.job===j.id));
   if(reviewer)return [reviewer,path(j),t('Duyệt tin với ','Review as ')+choices[reviewer].name];
 }
 if(stage==='apply'&&moderator&&j.id===approvedClubId&&j.code==='open'&&j.groups.includes(1)&&!getApps(users.student).some(a=>a.job===j.id))
   return ['student','opportunities/'+j.id,t('Ứng tuyển với Minh Linh','Apply as Minh Linh')];
 if(stage==='pool'&&j.id!=='green'&&user.id===users.student.id&&choices.club?.grant===j.grant&&applications.some(a=>a.job===j.id&&a.owner===me.id&&a.code==='submitted'))
   return ['club',pool(j),t('Xét hồ sơ với Gia Hân','Review as Gia Hân')];
}
function demoLink(stage,jobId){
 const next=clubStep(stage,jobId);
 return next?`<div class="demo-step"><span class="meta">${t('Đổi tài khoản mẫu','Switch demo account')}</span>${button('demo-'+stage,next[2],'outline','Users')}</div>`:'';
}
function accountLink(){
 return button('switch-demo',t('Đổi tài khoản mẫu','Switch demo account'),'text','Users');
}
const filters=()=>history.state?.recruitFilter||{};
const options=(group,keys,current,name,caption)=>ui('SelectField',{name,accessibleName:caption,options:[caption,...keys.map(k=>status(k,group))],value:keys.includes(current)?status(current,group):caption});
function jobList(list){
 return list.length?list.map(j=>card(j,moderator?j.org+' · '+j.contact:live(j)?day(j.end)+' · '+rows(j).length+t(' hồ sơ',' applications'):j.org)).join(''):`<p class="meta">${t('Không có tin phù hợp.','No matching posts.')}</p>`;
}
const usersById=uid=>Object.values(users).find(u=>u.id===uid);
function dashboard(home=false){
 const list=records.filter(allowed),published=list.filter(canRead);
 const count=published.reduce((n,j)=>n+need(j),0);
 const todo=list.filter(j=>editable(j)||j.code==='pending');
 const empty=home&&!list.length;
 const emptyHint=t('Đăng cơ hội đầu tiên hoặc chờ quản trị viên bàn giao tin. Tin nhận bàn giao và hồ sơ cần xét sẽ hiện tại đây.','Post your first opportunity or wait for an administrator to transfer one. Received posts and pending applications will appear here.');
 const work=j=>{
   const main=user.group===3?path(j):pool(j);
   const previous=usersById(j.pastOwners?.at(-1));
   const assigned=previous?'<p class="meta">'+esc(t('Nhận bàn giao từ ','Handed over by ')+previous.name)+'</p>':'';
   const shortcut=user.group===3?jump(pool(j),t('Ứng viên','Candidates')+' ('+rows(j).length+')','outline','Users'):jump(path(j),t('Quản lý tin','Manage post'),'outline','BriefcaseBusiness');
   return `<div class="hire-work"><div>${bind(ui('CaseRow',{title:j.title,icon:types[j.category][2],category:j.category,group:'opportunity',code:j.code,date:need(j)+t(' hồ sơ chờ xét',' pending reviews')+' · '+t('Hạn ','Due ')+day(j.end),summary:true}),main)}${assigned}</div><div class="hire-actions">${need(j)&&!j.transferSeq?button('resume-'+j.id,t('Xét hồ sơ','Review next'),'primary','FileText'):''}${shortcut}</div></div>`;
 };
 const received=list.filter(j=>j.transferSeq&&!hidden(j)).length;
 const incoming=published.filter(j=>j.transferSeq&&need(j)>0);
 if(received)published.sort((a,b)=>Number(incoming.includes(b))-Number(incoming.includes(a)));
 const resume=incoming.length?panel(t('Tiếp tục xét tuyển','Continue reviewing'),incoming.map(j=>{
   const first=rows(j).find(pending);
   return first?`<div class="handover-review"><strong>${esc(j.title)}</strong><p class="meta">${need(j)} ${t('hồ sơ chờ xét','pending reviews')}</p>${button('resume-'+j.id,t('Mở hồ sơ chờ xét','Open pending application'),'outline','FileText')}</div>`:'';
 }).join('')):'';
 const head=home?`<div class="hire-hero"><div><p class="meta">${user.grant?esc(role())+' · '+t('Đến hết ','Through ')+day(user.until):role()+' · '+esc(unit(user)||'VinUni')}</p>${title(t('Chào ','Welcome, ')+me.name+'!')}<p>${empty?emptyHint:moderator?list.length+t(' tin chờ duyệt',' pending posts'):count+t(' hồ sơ chờ xét · ',' pending reviews · ')+list.filter(j=>j.code==='open').length+t(' cơ hội đang mở',' open opportunities')}${received?' · '+received+t(' tin nhận bàn giao',' transferred posts'):''}</p></div><div class="hire-links">${moderator?accountLink():all()+create()}</div></div>`:
 `${back()}<div class="tracking-head">${title(workspace(),'BriefcaseBusiness')}${moderator||admin?'':create()}</div>`;

 if(empty)return head+termNotice()+switcher(true);
 if(home)return head+termNotice()+`<div class="hire-layout">${panel(user.group===3?t('Cơ hội của đơn vị','Unit opportunities'):t('Ứng viên theo cơ hội','Candidates by opportunity'),published.map(work).join('')||t('Chưa có tin nào được công bố.','No published posts.'))}
 <div class="admin-stack">${resume}${!todo.length&&(resume||published.length)?'':panel(t('Nháp, cần sửa và chờ duyệt','Drafts, revisions and pending posts'),todo.length?jobList(todo):t('Chưa có tin cần hoàn tất.','No posts to finish.'))}`+
 (user.grant==='club01'&&choices.admin?panel(t('Thử bàn giao khi hết hạn','Test a handover after expiry'),'<p class="meta">'+t('Lưu bản nháp trước khi chuyển. Vào tài khoản quản trị để mô phỏng hết hạn rồi bàn giao từng tin.','Save drafts first. Switch to the administrator to simulate expiry and hand over each post.')+'</p>'+button('club-expiry',t('Chuyển sang quản trị viên','Switch to administrator'),'outline','Users')):'')+'</div></div>'+switcher(true);
 return `${head}<div class="opening-toolbar">${tabs(true)}
 ${options('opportunity',Object.keys(states.opportunity),filters().code,'opening-status',t('Tất cả trạng thái','All statuses'))}</div>
 <div class="oh-card hire-card"><div id="hire-jobs">${jobList(list.filter(j=>!filters().code||j.code===filters().code))}${filters().code?button('clear-openings',t('Xem mọi trạng thái','Show all statuses'),'text','RefreshCw'):''}</div></div>`;
}
const optional=()=>({partner:t('Đối tác','Partner'),places:t('Số lượng','Openings'),mode:t('Hình thức làm việc','Work arrangement'),guidance:t('Hướng dẫn bổ sung','Additional instructions')});
const fields=()=>({
 ...optional(),
 title:t('Tiêu đề cơ hội','Opportunity title'),text:t('Mô tả công việc','Description'),requirements:t('Yêu cầu tham gia','Requirements'),
 benefits:t('Quyền lợi (tùy chọn)','Benefits (optional)'),location:t('Địa điểm (tùy chọn)','Location (optional)'),
 extra:t('Email liên hệ bổ sung (tùy chọn)','Additional contact email (optional)'),end:t('Hạn nhận hồ sơ','Closing date'),time:t('Giờ (UTC+7)','Time (UTC+7)')});
const cv=j=>j.required?t('Bắt buộc CV','CV required'):t('CV tùy chọn','CV optional');
const note=j=>j.code==='revision'?warning(j.reason):'';
const stampOf=x=>JSON.stringify(x);
function termNotice(){
 return user.until===demoAccess.today?warning(t('Quyền đại diện hết hạn cuối hôm nay (UTC+7). Tin sẽ tạm dừng đến khi bàn giao.','Your term ends tonight (UTC+7). Posts then pause until handover.')):'';
}
function editor(j){
 if(!user.base||me.active===false||(id()!=='new'&&(!managed(j)||!editable(j))))return blocked();
 if(form?.id!==id())form={id:id(),original:stampOf(j),data:j?structuredClone(j):{
  category:user.grant?'activity':user.group===2?'research':'internship',groups:[1],org:unit(user),grant:user.grant,contact:user.name,email:user.email,owner:user.id,
  title:'',text:'',requirements:'',benefits:'',extra:'',location:'',end:'',time:'17:00',required:true,version:0,events:[],visible:true
 },errors:{}};
 const d=form.data,e=form.errors;
 const current=check(d);
 for(const k of Object.keys(e)){
   if(k==='image')e[k]=t('Chọn ảnh JPG hoặc PNG tối đa 2 MB.','Choose a JPG or PNG up to 2 MB.');
   else if(current[k])e[k]=current[k];
   else delete e[k];
 }
 const field=(k,kind,placeholder)=>ui('TextField',{name:'hire-'+k,label:fields()[k],value:d[k],kind,error:e[k],placeholder,
   hint:k==='end'?t('Hôm nay 04/03/2027','Today is 4 March 2027'):undefined});
 return `${back()}<div class="tracking-head">${title(j?t('Sửa cơ hội','Edit opportunity'):t('Đăng cơ hội','Post opportunity'),'BriefcaseBusiness')}${badge(j?.code||'draft')}</div>${j?note(j):''}${termNotice()}
 <form id="hire-form" novalidate class="hire-layout">
 ${panel(t('Thông tin cơ hội','Opportunity details'),
 field('title','text',user.grant?t('Ví dụ, Ngày hội xanh','Example, Green Day'):t('Ví dụ, Trợ lý nghiên cứu dữ liệu','For example, Data research assistant'))+
 `<div class="hire-pair">${ui('SelectField',{name:'hire-category',label:t('Loại cơ hội','Category'),options:Object.keys(types).map(category),value:category(d.category)})}${dl([[t('Đơn vị đăng','Posting unit'),d.org]])}</div>`+
 field('text','textarea')+field('requirements','textarea')+field('location')+
 `<details class="hire-extra" ${form.expanded||e.places||e.image?'open':''}><summary>${t('Thông tin bổ sung và ảnh','More details and image')}</summary><div class="hire-card">
 ${field('benefits','textarea')}${field('partner')}<div class="hire-pair">${field('places')}${field('mode')}</div>${field('guidance','textarea')}
 ${ui('FileField',{name:'hire-image',label:t('Ảnh minh họa','Illustration'),kind:'image',pickerLabel:t('Chọn ảnh','Choose photo'),hint:'JPG, PNG · ≤ 2 MB',error:e.image})}
 ${d.image?picture(d)+button('hire-remove',t('Gỡ ảnh','Remove image'),'text'):''}</div></details>`)}

 <aside class="hire-side">
 ${panel(t('Điều kiện ứng tuyển','Application settings'),`<fieldset class="hire-groups" ${e.groups?'aria-invalid="true" aria-describedby="audience-error"':''}><legend>${t('Đối tượng','Eligible applicants')}</legend>
 ${audiences().map((label,n)=>ui('Choice',{name:'hire-audience',value:String(n+1),label,checked:d.groups.includes(n+1)})).join('')}
 ${e.groups?'<div id="audience-error">'+warning(e.groups)+'</div>':''}</fieldset>
 <div class="hire-pair">${field('end','date')}${field('time','text','17:00')}</div>
 ${ui('Choice',{name:'hire-required',checked:d.required,label:t('Yêu cầu nộp CV','Require a CV')})}`)}
 ${panel(t('Người phụ trách','Contact'),`<div><strong>${esc(d.contact)}</strong><p class="meta">${esc(d.email)}</p></div>${field('extra')}`)}
 <div class="hire-buttons">${button('hire-save',t('Lưu nháp','Save draft'),'outline','Pencil')}${ui('Button',{submit:true,id:'hire-preview',label:t('Xem trước','Preview'),icon:'ArrowRight'})}</div>
 </aside></form>`;
}
function picture(j){
 return j.image?`<img class="listing-picture" alt="${esc(j.title)}" src="${esc(j.image)}">`:'';
}
async function photo(file){
 if(!file||!form)return;
 const current=form,token=current.reading={};
 current.expanded=true;
 for(const b of document.querySelectorAll('.hire-buttons button'))b.disabled=true;
 try{
   const src=await readImage(file);
   if(current.reading!==token)return;
   current.data.image=src;delete current.errors.image;
 }catch{
   if(current.reading===token)current.errors.image=t('Chọn ảnh JPG hoặc PNG tối đa 2 MB.','Choose a JPG or PNG up to 2 MB.');
 }finally{
   if(current.reading===token){
     delete current.reading;
     if(current===form&&$('#hire-form')){render();$('[name=hire-image]').focus()}
   }
 }
}
function extras(j){
 return Object.entries(optional()).filter(([k])=>j[k]).map(([k,v])=>[v,j[k]]);
}
const extraDetails=j=>picture(j)+(extras(j).length?dl(extras(j)):'');
const validEmail=s=>!s||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
function check(j){
 const e={};
 if(!j.title.trim())e.title=t('Nhập tiêu đề cơ hội.','Enter an opportunity title.');
 if(!j.text.trim())e.text=t('Mô tả công việc ứng viên sẽ làm.','Describe what the applicant will do.');
 if(!j.requirements.trim())e.requirements=t('Nêu yêu cầu ứng viên cần đáp ứng.','List the requirements for applicants.');
 if(!j.groups.length)e.groups=t('Chọn ít nhất một nhóm được ứng tuyển.','Choose at least one group that can apply.');
 if(!j.end)e.end=t('Chọn ngày hết hạn nhận hồ sơ.','Choose a closing date.');
 else if(j.end+'T'+j.time<=now)e.end=t('Chọn thời điểm sau ','Choose a deadline after ')+stamp;
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(j.time))e.time=t('Nhập giờ dạng 17:00.','Use HH:MM, e.g. 17:00.');
 if(j.places&&!/^[1-9][0-9]*$/.test(j.places))e.places=t('Nhập số nguyên từ 1 trở lên.','Enter a whole number of 1 or more.');
 if(!validEmail(j.extra))e.extra=t('Nhập email hợp lệ.','Enter a valid email.');
 return e;
}
function details(j){
 const f=fields();
 return [[category(j.category),j.title],[t('Đơn vị','Unit'),j.org],[f.text,j.text],[f.requirements,j.requirements],[t('Quyền lợi','Benefits'),j.benefits],
 [t('Địa điểm','Location'),j.location||t('Chưa cung cấp','Not provided')],[t('Đối tượng','Audience'),audience(j)],[f.end,j.end?deadline(j):'—'],['CV',cv(j)],
 ...extras(j),[t('Liên hệ','Contact'),[j.contact,j.email,j.extra].filter(Boolean).join(' · ')]].filter(([,v])=>v);
}
const dl=pairs=>`<dl class="hire-details">${pairs.map(([k,v])=>`<div><dt class="meta">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
function log(j,action){
 j.updated=stamp;j.version++;j.events.push({action,actor:me.name,at:stamp});
 write(storage,records);
}
function submit(send){
 const current=form;
 if(!current||current.reading||!$('#hire-form'))return;
 current.expanded=$('.hire-extra').open;
 const d=current.data;
 for(const k of Object.keys(fields()))d[k]=(d[k]||'').trim();
 const save=()=>{
   const old=find();
   if(!user.base||me.active===false||current!==form||current.id!==id()||stampOf(old)!==current.original||
    (id()!=='new'&&(!managed(old)||!editable(old)))||d.org!==unit(user)){
     form=null;return refresh(t('Chưa lưu thay đổi. Kiểm tra lại nội dung và quyền sửa tin.','Changes weren’t saved. Check the post and your editing access.'),'attention');
   }
   if(send&&Object.keys(check(d)).length)return submit(true);
   const j={...d,id:old?.id||'job-'+crypto.randomUUID(),open:false,code:send?'pending':'draft'};
   if(old)Object.assign(old,j);else records.unshift(j);
   log(old||j,j.code);form=null;
   const msg=send?t('Đã gửi duyệt. Tin chưa công bố.','Submitted for review. Not yet published.'):t('Đã lưu nháp.','Draft saved.');
   if(history.state?.previous===path(j)){flash={kind:'success',text:msg};return history.back()}
   replace(path(j),msg);
 };
 if(!send)return save();
 current.errors=check(d);
 const error=Object.keys(current.errors)[0];
 if(error){
   render();
   const field=$('#hire-form [name=hire-'+(error==='groups'?'audience':error)+']');
   ctx.focusInvalid(field);return;
 }
 confirm({title:t('Xem trước cơ hội','Preview opportunity'),details:details(d),label:t('Gửi duyệt','Submit for review'),cancelLabel:t('Sửa lại','Edit')},save);
 if(d.image)$('#modal .oh-confirm-body').insertAdjacentHTML('afterbegin',picture(d));
}
function manage(j){
 if(!allowed(j))return blocked();
 if(!moderator&&!managed(j))return back()+badge('hidden')+warning(asJob(j)?.moderationReason||j.reason||t('Tin đã bị ẩn.','This post is hidden.'));
 const published=live(j),apps=rows(j);
 const actions=moderator?(expired(j)?warning(t('Đã quá hạn nhận hồ sơ. Chọn “Yêu cầu chỉnh sửa” để người đăng cập nhật hạn.','The deadline has passed. Select “Request changes” so the author can update it.')):button('hire-approve',t('Duyệt và công bố','Approve and publish')))+button('hire-return',t('Yêu cầu chỉnh sửa','Request changes'),'outline'):
 editable(j)?jump(path(j)+'/edit',t('Tiếp tục soạn','Continue editing'),'primary','Pencil'):
 j.code==='pending'?'<p class="meta">'+t('Tin chưa hiển thị. Rút về nháp nếu cần sửa nội dung.','Not published yet. Return to draft to make changes.')+'</p>'+button('hire-recall',t('Rút về nháp','Return to draft'),'outline')+(demoLink('review',j.id)||accountLink()):
 (canRead(j)?jump(pool(j),t('Xem ứng viên','View candidates')+' ('+apps.length+')','primary','Users'):'')+
 (j.code==='open'?button('hire-contact',t('Sửa liên hệ','Edit contact'),'outline','Pencil')+button('hire-close',t('Đóng sớm','Close early'),'text'):'')+
 button('hire-copy',t('Tạo tin mới từ tin này','Duplicate as draft'),'outline');
 const history=j.events.slice().reverse().map(e=>[e.action==='contact'?t('Đã sửa liên hệ','Contact updated'):status(e.action),e.actor+' · '+e.at]);
 return `${back()}<div class="tracking-head">${title(j.title||t('Tin chưa đặt tên','Untitled'),'BriefcaseBusiness')}${badge(j.code)}</div>
 ${note(j)}<div class="hire-layout${moderator?' mod-approval':''}">
 <aside class="hire-side">${panel(published?t('Tuyển chọn','Recruiting'):t('Thao tác','Actions'),
 (j.author?dl([[t('Người đăng gốc','Original author'),Object.values(users).find(u=>u.id===j.author)?.name]]):'')+
 (moderator?dl([[t('Phụ trách','Responsible person'),j.contact+' · '+ownerRole(j)],[t('Gửi duyệt','Submitted'),j.events.at(-1)?.at],[t('Hạn nhận','Deadline'),deadline(j)]]):'')+
 (canRead(j)?`<p>${need(j)} ${t('hồ sơ chờ xét','pending reviews')}</p>`:'')+actions)}
 ${history.length?panel(t('Lịch sử tin','Activity'),dl(history)):''}</aside>
 ${panel(t('Thông tin cơ hội','Opportunity details'),picture(j)+dl(details(j)))}</div>`;
}
const actionMap={
 recall:['pending','draft','Rút về nháp','Return to draft'],
 approve:['pending','open','Duyệt và công bố','Approve and publish'],
 return:['pending','revision','Yêu cầu chỉnh sửa','Request changes'],
 close:['open','closed','Đóng sớm','Close early'],
 contact:['open','open','Sửa liên hệ','Edit contact'],
 copy:['published','draft','Tạo bản nháp mới','Create new draft']
};
function update(action){
 const j=find(),[from,to,vi,en]=actionMap[action],version=stampOf(j);
 const valid=()=>j===find()&&allowed(j)&&(moderator?['approve','return'].includes(action):managed(j)&&!['approve','return'].includes(action))&&(from==='published'?live(j):j.code===from);
 if(!valid())return refresh();
 const reason=action==='return',contact=action==='contact',copy=action==='copy',close=action==='close'||copy&&j.code==='open';
 const effects=[close?t('Tin gốc sẽ đóng ngay. Ứng viên không thể nộp hoặc sửa hồ sơ. Bạn vẫn có thể xét hồ sơ đã nhận.','The original post will close immediately. Applicants can’t submit or edit applications. You can still review existing applications.'):null,
 copy?t('Bản nháp mới không chứa hồ sơ đã nhận và cần được duyệt trước khi công bố.','The new draft won’t include existing applications. It needs approval before publication.'):null].filter(Boolean);
 let value=contact?j.extra||'':reason&&expired(j)?t('Vui lòng cập nhật hạn nhận hồ sơ.','Please update the closing date.'):'';
 confirm({title:t(vi,en),details:[[j.org,j.title]],text:effects.join(' '),danger:close,label:copy&&close?t('Đóng tin và tạo nháp','Close post and create draft'):contact?t('Lưu liên hệ','Save contact'):t(vi,en)},()=>{
  if(moderator){
    const latest=read(storage,null);
    if(latest)access.prepare(latest,seed[0]);
    const current=latest?.find(x=>x.id===j.id);
    if(latest&&(!current&&!j.id.startsWith('review-')||current&&stampOf(current)!==version)){
      if(current)records.splice(records.indexOf(j),1,current);else records.splice(records.indexOf(j),1);
      return refresh(t('Lượt duyệt đã thay đổi. Xem lại tin trước khi quyết định.','The submission changed. Review the latest post before deciding.'),'attention');
    }
    if(latest)for(const x of latest)if(x.id!==j.id){
      const index=records.findIndex(v=>v.id===x.id);
      if(index<0)records.push(x);else records[index]=x;
    }
  }
  if(!valid()||stampOf(j)!==version)return refresh(t('Tin vừa thay đổi. Kiểm tra bản mới trước khi thử lại.','The post changed. Review the latest version before trying again.'),'attention');
  if(contact&&!validEmail(value)||reason&&!value)return;
  if(copy){
    if(close){j.code='closed';j.open=false;log(j,'closed');Object.assign(asJob(j),{open:false,code:'closed'})}
    const draft={...j,id:'job-'+crypto.randomUUID(),open:false,code:'draft',events:[],version:0,end:'',published:0};
    for(const k of ['reviewer','reviewers','pastOwners','author','transferSeq'])delete draft[k];delete draft.reason;
    records.unshift(draft);log(draft,'draft');go(path(draft)+'/edit');return;
  }
  if(contact)j.extra=value;
  if(reason)j.reason=value;
  j.code=to;
  if(to==='open'&&j.end+'T'+j.time<=now){j.code='revision';j.reason=t('Cần cập nhật hạn nhận hồ sơ.','Update the deadline.')}
  j.open=j.code==='open';
  if(moderator){j.reviewer=me.id;j.reviewers=[...new Set([...(j.reviewers||[]),me.id])]}
  if(action==='approve'&&j.open){j.published=Date.now();j.reason='';j.day=Number(j.end.slice(-2))}
  log(j,contact?'contact':j.code);
  const original=jobs.find(x=>x.id===j.id);
  const published={...j};
  delete published.events;delete published.reason;
  if(original)Object.assign(original,published);else if(j.open)jobs.unshift(published);
  if(moderator){
    approvedClubId=j.open&&j.grant==='club01'?j.id:'';
    return replace('moderation/opportunities',status(j.code)+' · '+j.title);
  }
  refresh(contact?t('Đã cập nhật liên hệ.','Contact updated.'):status(j.code));
 });
 if(reason||contact){
   const body=$('#modal .oh-confirm-body');
   body.insertAdjacentHTML('beforeend',ui('TextField',{name:'hire-dialog',label:reason?t('Nội dung cần sửa (bắt buộc)','Changes needed (required)'):fields().extra,kind:reason?'textarea':'text',value}));
   const input=body.querySelector('[name=hire-dialog]');
   const hint=document.createElement('p');
   hint.id='contact-error';hint.setAttribute('role','alert');hint.className='meta';
   body.append(hint);input.setAttribute('aria-describedby',hint.id);
   const validate=()=>{
     value=input.value.trim();
     hint.textContent=contact&&!validEmail(value)?t('Nhập email hợp lệ.','Enter a valid email.'):'';
     input.setAttribute('aria-invalid',String(!!hint.textContent));
     $('#modal [value=confirm]').disabled=reason?!value:!validEmail(value);
   };
   input.oninput=validate;validate();input.focus();
 }
}
const poolFilter=()=>filters().job===id()?filters():{};
const appCodes=Object.keys(states.application);
function matches(j){
 const f=poolFilter(),q=norm(f.q||'');
 return rows(j).filter(a=>(!q||a.code!=='withdrawn'&&norm(a.name).includes(q))&&(!f.code||a.code===f.code));
}
function results(j){
 const list=matches(j);
 if(!list.length)return ui('InlineAlert',{kind:'info',text:rows(j).length?
   t('Không có hồ sơ phù hợp. Thử tìm tên khác hoặc đổi bộ lọc trạng thái.','No matches. Try another name or status.'):
   t('Chưa có hồ sơ ứng tuyển.','No applications yet.')});
 return `<p class="meta">${list.length} ${t('hồ sơ',list.length===1?'application':'applications')}</p>`+
 list.map(a=>a.code==='withdrawn'?ui('CaseRow',{code:a.code}):
 bind(ui('CaseRow',{title:a.name,icon:'UserRound',category:j.category,date:day('2027-03-'+String(a.day).padStart(2,'0'))+' · '+(a.cv?t('Có CV','CV attached'):t('Không có CV','No CV')),code:a.code,summary:true}),pool(j)+'/'+a.ref)).join('');
}
function applicants(j){
 if(!canRead(j))return blocked();
 const list=rows(j),f=poolFilter();
 return `${back()}<div class="tracking-head">${title(t('Danh sách ứng viên','Candidates'),'Users')}${badge(j.code)}</div>
 <div class="hire-context">${jump(path(j),j.title,'text','BriefcaseBusiness')}<p class="meta">${esc(j.org)} · ${deadline(j)}</p></div>
 ${j.transferSeq?ui('InlineAlert',{kind:'info',text:t('Tin đã bàn giao. Hồ sơ và kết quả cũ được giữ nguyên.','Handover complete. Existing applications and decisions are preserved.')}):''}
 <div class="hire-stats">${appCodes.map(code=>ui('Button',{tile:true,category:({submitted:'job',reviewing:'exchange',selected:'gift',declined:'internship',withdrawn:'job'})[code],icon:({submitted:'FileText',reviewing:'Search',selected:'CheckCircle2',declined:'X',withdrawn:'ArrowLeft'})[code],id:'filter-'+code,selected:f.code===code,label:String(list.filter(a=>a.code===code).length),note:status(code,'application')})).join('')}</div>
 <section class="oh-card hire-card"><div class="hire-filters">
 ${ui('TextField',{name:'candidate-query',kind:'search',accessibleName:t('Tên ứng viên','Candidate name'),placeholder:t('Tìm tên ứng viên…','Search by name…'),value:f.q||''})}
 ${options('application',appCodes,f.code,'candidate-status',t('Tất cả trạng thái','All statuses'))}
 ${button('reset-candidates',t('Xóa lọc','Reset'),'text','RefreshCw')}</div>
 <div id="hire-results" aria-live="polite">${results(j)}</div></section>
 ${user.grant==='club01'&&choices.admin?button('club-expiry',t('Thử bàn giao với quản trị viên','Test handover as administrator'),'outline','Users'):''}`;
}
function candidate(j){
 return rows(j).find(a=>a.ref&&a.ref===aid());
}
function nextPending(j){
 return canRead(j)&&matches(j).find(pending);
}
const signature=a=>stampOf([a.version,a.intro,a.cv,a.cvName,a.code,a.owner,a.number]);
function review(j){
 if(!canRead(j))return blocked();
 const a=candidate(j);
 if(!a)return back()+warning(t('Hồ sơ không còn khả dụng.','Application no longer available.'))+jump(pool(j),t('Về danh sách','Back to candidates'));
 seen=signature(a);shown=a.ref;
 const finished=badge(a.code,'application')+'<p class="meta">'+t('Kết quả đã chốt.','This decision is final.')+'</p>'+
   (pending(a)?'':nextPending(j)?button('next-candidate',t('Xét hồ sơ tiếp theo','Review next application'),'primary','ArrowRight'):
    jump(pool(j),t('Về danh sách ứng viên','Back to candidates'),'outline','Users'));
 const actions=(a.code==='submitted'?button('start-review',t('Bắt đầu xét','Start review'),'outline','Search'):'')+
 button('choose-selected',t('Chọn ứng viên','Select candidate'),'primary','Check')+button('choose-declined',t('Không chọn','Do not select'),'text','X');
 const history=(a.events||[]).slice().reverse().map(e=>[e.code==='edited'?t('Đã cập nhật','Updated'):status(e.code,'application'),day('2027-03-'+String(e.day).padStart(2,'0'))+' · '+e.time]);
 return `${back()}<div class="tracking-head">${title(a.name,'UserRound')}${badge(a.code,'application')}</div>
 <div class="hire-context">${jump(pool(j),j.title,'text','Users')}<p class="meta">${esc(j.org)}</p></div>
 <div class="hire-layout">${panel(t('Hồ sơ ứng tuyển','Application'),dl([
 [t('Ngày nộp','Submitted'),day('2027-03-'+String(a.day).padStart(2,'0'))+' · '+a.time],
 ...(a.email?[[t('Email','Email'),a.email]]:[]),[t('Lời giới thiệu','Introduction'),a.intro],['CV',a.cv?a.cvName||'CV · '+a.name:t('Không đính kèm','Not attached')]])+
 (a.cv?button('read-cv',t('Xem CV mẫu','View demo CV'),'outline','FileText'):''))}
 <aside class="hire-side">${panel(t('Xét tuyển','Decision'),pending(a)?actions:finished)}
 ${history.length?panel(t('Lịch sử hồ sơ','History'),dl(history)):''}</aside></div>`;
}
function invalidate(j){
 $('#modal')?.replaceChildren();
 if(!canRead(j))return refresh();
 if(!candidate(j))return replace(pool(j),t('Hồ sơ không còn khả dụng. Chọn hồ sơ khác để tiếp tục.','This application is no longer available. Choose another application.'),'attention');
 refresh(t('Hồ sơ vừa được cập nhật. Đọc lại bản mới trước khi chốt kết quả.','The application has changed. Review the latest version before deciding.'),'attention');
}
function decide(code){
 const j=find(),a=candidate(j),version=seen;
 if(!a||a.ref!==shown||signature(a)!==seen)return invalidate(j);
 if(code==='cv'){
   if(!a.cv)return;
   confirm({title:t('CV mẫu','Demo CV'),details:[[j.title,a.name],[t('Kỹ năng minh họa','Sample skills'),a.skills||'Excel · PowerPoint'],[t('Kinh nghiệm minh họa','Sample experience'),t('Cộng tác viên dự án sinh viên, 2026.','Student project contributor, 2026.')]],
    text:t('Nội dung minh họa. Tệp PDF cá nhân không được lưu trong bản mẫu.','Illustrative only. Personal PDF files are not stored in the demo.'),label:t('Đóng','Close')},()=>{});
   $('#modal [value=cancel]').hidden=true;return;
 }
 if(!pending(a)||code==='reviewing'&&a.code!=='submitted')return;
 const commit=()=>{
   const current=candidate(j);
   if(find()!==j||!current||current.ref!==a.ref||signature(current)!==version)return invalidate(find());
   const u=Object.values(users).find(x=>x.id===current.owner);
   const data=u?getApps(u):candidates;
   const original=data.find(v=>v.owner===a.owner&&v.job===j.id&&v.number===a.number);
   if(!original||signature(original)!==version)return invalidate(j);
   original.code=code;
   original.events=[...original.events||[],{code,actor:user.id,day:4,time:'10:30'}];
   write(u?appKey(u):storage+'.sample',data);
   refresh(status(code,'application')+' · '+current.name);
 };
 if(code==='reviewing')return commit();
 confirm({title:t('Chốt kết quả?','Finalize decision?'),details:[[j.title,a.name],[t('Kết quả','Decision'),status(code,'application')]],
  text:t('Ứng viên sẽ thấy kết quả. Không thể thay đổi sau khi xác nhận.','The applicant will see this decision. It cannot be changed.'),danger:code==='declined',label:t('Chốt kết quả','Confirm decision')},commit);
}
function screen(home=false){
 shown='';seen='';
 if(admin||!active||me.active===false||moderator&&me.moderation===false)return blocked();
 const j=find();
 let html;
 if(home||!id())html=dashboard(home);
 else if(!moderator&&(id()==='new'||step()==='edit'))html=editor(j);
 else if(step()==='applications')html=aid()?review(j):applicants(j);
 else html=manage(j);
 const msg=flash;flash='';
 return `<div class="hiring">${failed?warning(t('Trình duyệt không thể đọc hoặc lưu dữ liệu. Kiểm tra cài đặt lưu trữ rồi thử lại.','Browser storage is unavailable. Check your storage settings and try again.')):''}${msg&&(!id()||allowed(j))?ui('InlineAlert',msg):''}${html}</div>`;
}
function applyFilter(values){
 history.replaceState({...history.state,recruitFilter:{...filters(),...values}},'');
}
function accountMenu(){
 let target=suggestedAccount();
 confirm({title:sample(),text:t('Lưu nháp trước khi chuyển. Dữ liệu chưa lưu sẽ mất khi đổi tài khoản.','Save drafts first. Switching discards unsaved changes.'),label:t('Chuyển tài khoản','Switch account')},()=>changeAccount(target));
 const body=$('#modal .oh-confirm-body');
 body.insertAdjacentHTML('afterbegin',ui('SelectField',{name:'switch-account',label:t('Chọn tài khoản','Choose account'),options:demoOptions(),value:demoValue()}));
 const select=body.querySelector('select');
 const update=()=>{
   target=sampleKeys[select.selectedIndex];
   $('#modal [value=confirm]').disabled=target===key;
 };
 select.onchange=update;
 update();
 select.focus();
}
function click(b){
 if(b.id.startsWith('role-')&&b.closest('.role-page')){
   const dest=location.hash==='#roles'?'home':location.hash.slice(1);
   changeRole(b.id.slice(5),dest);return true;
 }
 if(['demo-review','demo-apply','demo-pool'].includes(b.id)){
   const stage=b.id.slice(5);
   const next=clubStep(stage,stage==='apply'?approvedClubId:id());
   if(next)changeAccount(next[0],next[1]);
   else refresh();
   return true;
 }
 if(b.id==='club-recipient'&&admin&&choices.advisor?.base&&records.some(j=>j.owner===choices.advisor.id&&j.transferSeq&&!j.paused)){
   changeAccount('advisor');return true;
 }
 if(b.id.startsWith('resume-')&&b.closest('.handover-review,.hire-work')){
   const j=records.find(x=>x.id===b.id.slice(7));
   const next=j&&canRead(j)&&rows(j).find(pending);
   if(next)go(pool(j)+'/'+next.ref);else refresh();
   return true;
 }
 if(b.id==='club-expiry'){
   changeAccount('admin','admin/users/sv03');return true;
 }
 if(b.id==='account-menu'||b.id==='switch-demo'){accountMenu();return true}
 if(b.id==='change-demo'){changeAccount();return true}
 if(admin||!route()||!active)return false;
 const k=b.id;
 if(k==='hire-remove'){delete form.data.image;delete form.errors.image;render();$('[name=hire-image]').focus();return true}
 if(k==='next-candidate'){
   const j=find(),a=candidate(j);
   if(!a||signature(a)!==seen||pending(a)){invalidate(j);return true}
   const next=nextPending(j);
   if(next)replace(pool(j)+'/'+next.ref);
   else go(pool(j));
   return true;
 }
 if(k==='clear-openings'){applyFilter({code:''});render();$('[name=opening-status]').focus();return true}
 if(k==='hire-save')submit(false);
 else if(k.startsWith('hire-')&&Object.hasOwn(actionMap,k.slice(5)))update(k.slice(5));
 else if(k==='read-cv')decide('cv');
 else if(k==='start-review')decide('reviewing');
 else if(['choose-selected','choose-declined'].includes(k))decide(k.slice(7));
 else if(k.startsWith('filter-')||k==='reset-candidates'){
    const code=k.slice(7);
    applyFilter({job:id(),code:k==='reset-candidates'||poolFilter().code===code?'':code,q:k==='reset-candidates'?'':poolFilter().q});
    render();$(k==='reset-candidates'?'[name=candidate-query]':'#'+k)?.focus();
 }else return false;
 return true;
}
function input(el){
 if(el.name==='demo-account'){
   $('#change-demo').disabled=sampleKeys[el.selectedIndex]===key;
   return true;
 }
 if(!route())return false;
 if(el.closest('#hire-form')){
   form.expanded=$('.hire-extra').open;
   const k=el.name.slice(5),d=form.data;
   if(k==='audience')d.groups=[...document.querySelectorAll('[name=hire-audience]:checked')].map(v=>Number(v.value));
   else if(k==='category')d.category=Object.keys(types)[el.selectedIndex];
   else if(k==='required')d.required=el.checked;
   else if(Object.hasOwn(fields(),k))d[k]=el.value;
   if(k==='time'&&form.errors.end&&!check(d).end){
     delete form.errors.end;
     const date=$('[name=hire-end]');
     date.removeAttribute('aria-invalid');
     date.removeAttribute('aria-describedby');
     date.closest('.oh-field').querySelector('[role=alert]')?.remove();
   }
   if(form.errors[k]){
     delete form.errors[k];el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');el.closest('.oh-field')?.querySelector('[role=alert]')?.remove();
   }
   if(k==='audience'&&d.groups.length){
     delete form.errors.groups;
     $('#audience-error')?.remove();
     const group=el.closest('fieldset');
     group.removeAttribute('aria-invalid');
     group.removeAttribute('aria-describedby');
   }
   return true;
 }
 if(el.name==='candidate-query'){
   applyFilter({job:id(),q:el.value});
   if(canRead(find()))$('#hire-results').innerHTML=results(find());else refresh();
 }else if(el.name==='candidate-status'||el.name==='opening-status'){
   const apps=el.name==='candidate-status';
   applyFilter({job:id(),code:Object.keys(states[apps?'application':'opportunity'])[el.selectedIndex-1]||''});
   render();$('[name='+el.name+']')?.focus();
 }else return false;
 return true;
}
function guard(){
 if(!active||!$('.hiring')||$('.moderation')||!route()&&location.hash!=='#home'&&location.hash)return;
 const j=find();
 if(me.active===false||moderator&&me.moderation===false||id()&&id()!=='new'&&(!allowed(j)||hidden(j)||step()==='applications'&&!canRead(j))&&$('.hire-layout,.hire-stats')){
   $('#modal')?.replaceChildren();form=null;return refresh();
 }
 if(!shown)return;
 const a=candidate(j);
 if(!a||signature(a)!==seen)invalidate(j);
}
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
if(active||roles().length>1){
 window.addEventListener('focus',guard);
 setInterval(guard,500);
}
function approvalNotice(){const msg=flash?.text;flash='';return msg}
return {get active(){return active},get admin(){return admin},get moderator(){return moderator},
 workPath,workIcon,roles,rolePage,roleGate,syncRoleURL,access,involved,user,role,accounts:Object.values(users),ownerRole,queue:()=>records.filter(reviewable),approvalNotice,demoLink,approvedStep:()=>demoLink('apply',approvedClubId),
 hasApplied:(uid,id)=>getApps({id:uid}).some(a=>a.owner===uid&&a.job===id),screen,workspace,switcher,entry,tabs,click,input,submit,photo,extraDetails,deadline,day};
};
