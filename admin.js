// The demo sign-in picker shares the grant rules without loading member records or posts.
window.demoAccess=function(events,scope){
 const today=demoAccess.today;
 const seed=[
  {id:'a1',uid:'admin01',type:'admin'},
  ...['demo-review','demo-backup'].map(uid=>({id:uid,uid,type:'moderator'})),
  {id:'club01',uid:'sv03',type:'rep',scope:demoAccess.club,start:'2027-02-01',end:today},
  {id:'r1',uid:'sv02',type:'rep',scope,start:'2027-02-01',end:'2027-03-03'}
 ];
const grants=seed.concat(events.filter(e=>e.action==='grant'));
const revoked=g=>events.find(e=>e.action==='revoke'&&e.id===g.id);
const expired=g=>g.end<today||events.some(e=>e.action==='expire'&&e.id===g.id);
const valid=g=>!revoked(g)&&!expired(g);
const current=g=>valid(g)&&(!g.start||g.start<=today);
const assigned=(u,k)=>grants.some(g=>g.uid===u.id&&g.type===k&&current(g));
 return {grants,revoked,valid,current,assigned,expired};
};
demoAccess.club='CLB Môi trường';
demoAccess.today='2027-03-04';
demoAccess.labels={student:['Sinh viên','Student'],faculty:['Giảng viên','Faculty'],staff:['CBNV','Staff'],assignment:['Phân công','Assignment'],admin:['Quản trị viên','Administrator'],moderator:['Kiểm duyệt viên','Moderator'],rep:['Đại diện','Representative']};
// QT01–QT04. One tab, one simulated SSO directory and an append-only decision log.
window.createAccess=function(ctx,people,account){
'use strict';
const {t,ui,esc,button,jump,bind,title,back,blocked,confirm,render,focusMain,norm,sessionKey}=ctx;
const {jobs,me}=studentDemo;
const $=s=>document.querySelector(s);
const {today,labels}=demoAccess;
const suffix=sessionKey.split('.').at(-1);
const storage='oh.access.v1.'+suffix,postKey='oh.recruiting.v1.'+suffix;
const raw=k=>sessionStorage.getItem(k);
const areas=[jobs.find(j=>j.id==='urban').org,jobs.find(j=>j.id==='media').org,'CLB Công nghệ',demoAccess.club];
const role=k=>t(...labels[k]);
const staff=['CBNV','Staff'];
Object.assign(people,{
 admin:{id:'admin01',name:'Phạm Quỳnh Chi',initials:'QC',group:3,email:'quynh.chi@vinuni.edu.vn',unit:'MyVinUni',role:staff},
 deputy:{id:'staff20',name:'Lê Hồng Phúc',initials:'HP',group:3,email:'hong.phuc@vinuni.edu.vn',base:'urban',role:staff},
 mentor:{id:'staff21',name:'Đỗ Mai An',initials:'MA',group:2,email:'mai.an@vinuni.edu.vn',base:'media',role:people.faculty.role},
 club:{id:'sv03',name:'Lê Gia Hân',initials:'GH',group:1,email:'gia.han@vinuni.edu.vn',role:people.student.role,unit:'CECS'},
 advisor:{id:'staff22',name:'Phan Minh Tú',initials:'MT',group:3,email:'minh.tu@vinuni.edu.vn',role:staff,unit:demoAccess.club,base:'green'},
 former:{id:'sv02',name:'Vũ Hà My',initials:'HM',group:1,email:'ha.my@vinuni.edu.vn',role:people.student.role,unit:'CECS'}
});
const directory=Object.values(people);
const person=id=>directory.find(u=>u.id===id);
const unit=u=>u.unit||jobs.find(j=>j.id===u.base)?.org||(u.group===1?'CECS':'MyVinUni');
let baseline,postBaseline,events=[],failed=false;
try{baseline=raw(storage);postBaseline=raw(postKey);events=JSON.parse(baseline)||[]}catch{failed=true}
const {grants,revoked,valid,current,assigned,expired:termEnded}=demoAccess(events,areas[0]);
const lost=u=>events.find(e=>e.action==='loss'&&e.uid===u?.id);
const sessions={};
for(const [k,u] of Object.entries(people)){
 if(['reviewer','backup'].includes(k))u.role=staff;
 u.moderator=assigned(u,'moderator');
 const opts={...u,moderator:false,base:lost(u)?null:u.base};
 const primary=k==='club'?'rep':k==='admin'?'admin':['reviewer','backup'].includes(k)?'moderator':'';
 if(!primary)sessions[k]=opts;
 else sessions[k+'-member']=opts;
 for(const type of ['moderator','admin']){
   if(assigned(u,type))sessions[primary===type?k:k+'-'+type]={...opts,base:null,[type]:true,role:labels[type]};
 }
 for(const g of grants.filter(g=>g.uid===u.id&&g.type==='rep'&&current(g))){
   sessions[g.id==='club01'?k:k+'-rep-'+areas.indexOf(g.scope)]={...opts,base:'rep',grant:g.id,until:g.end,unit:g.scope,role:labels.rep.map(s=>s+' · '+g.scope)};
 }
}
// Keep all member and role sessions for permission checks and direct links.
const choices={};
for(const k of [...Object.keys(people),...Object.keys(sessions)])if(Object.hasOwn(sessions,k))choices[k]=sessions[k];
const member=Object.keys(people).find(k=>account===k||account?.startsWith(k+'-'));
const fallback=member&&Object.hasOwn(choices,member)?member:member?member+'-member':'student';
const memory=id=>'oh.role.'+suffix+'.'+id;
const requested=Object.hasOwn(choices,account)?account:fallback;
let key=requested,remembered=false;
try{
 const saved=raw(memory(choices[requested].id));
 if((!new URLSearchParams(location.search).has('account')||history.state?.afterLogin)&&choices[saved]?.id===choices[requested].id){key=saved;remembered=true}
}catch{}
const user={...choices[key]};
function selectRole(next){
 if(me.active===false||!Object.hasOwn(choices,next)||choices[next].id!==me.id||me.id!==user.id||!guard())return false;
 const selected=choices[next];
 for(const prop of ['base','moderator','admin','grant','unit','until']){
   delete user[prop];delete me[prop];
 }
 Object.assign(user,selected);Object.assign(me,selected);
 try{sessionStorage.setItem(memory(user.id),next)}catch{}
 draft={};where='';error=bad='';
 return true;
}
const involved=(j,id)=>j?.owner===id||j?.author===id||!!j?.pastOwners?.includes(id);
let records,api;
function prepare(list,base){
 records??=list;
 if(!list.some(j=>j.id==='green')){
   const job=jobs.find(j=>j.id==='green'),author=people.club;
   list.push({...job,owner:author.id,grant:'club01',contact:author.name,email:author.email,
     groups:[1,2,3],end:'2027-03-09',time:'17:00',code:'open',version:1,events:[]});
 }
 if(!list.some(j=>j.id==='campus-data')){
   list.push({...base,id:'campus-data',owner:'sv02',grant:'r1',contact:person('sv02').name,email:person('sv02').email,
    title:'Cộng tác viên dự án dữ liệu Campus',events:[]});
 }
 for(const j of list){
   for(const e of events.filter(e=>e.action==='transfer'&&e.post===j.id&&e.seq>(j.transferSeq||0))){
     const next=person(e.to);
     j.author??=j.owner;
     j.pastOwners=[...new Set([...(j.pastOwners||[]),j.owner])];
     Object.assign(j,{owner:next.id,contact:next.name,email:next.email,grant:null,transferSeq:e.seq,paused:false});
     j.version++;
   }
   const owner=person(j.owner);
   if(j.grant&&!grants.some(g=>g.id===j.grant&&g.uid===j.owner&&g.scope===j.org&&current(g))||owner&&lost(owner))j.paused=true;
 }
}
// Clear already rendered details and dialogs before a stale role can act.
function guard(){
 if(failed)return !user.admin;
 if(user.admin&&(me.id!==user.id||me.active===false||me.admin===false)){
   $('#modal')?.replaceChildren();
   if($('.admin')){render();focusMain()}
   return false;
 }
 try{if(raw(storage)===baseline)return true}catch{}
 document.querySelector('#modal')?.replaceChildren();
 document.querySelector('main')?.replaceChildren();
 location.reload();return false;
}
window.addEventListener('focus',guard);
setInterval(guard,300);
document.addEventListener('click',e=>{if(!failed&&(!user.admin||$('.admin'))&&!guard()){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('submit',e=>{if(!failed&&(!user.admin||$('.admin'))&&!guard()){e.preventDefault();e.stopImmediatePropagation()}},true);
const path=()=>location.hash.slice(1).split('/');
const users='admin/users',queue='admin/transfers';
const waiting=()=>records.filter(j=>j.paused);
const allowed=()=>user.admin&&me.id===user.id&&me.admin!==false&&me.active!==false&&assigned(user,'admin')&&!failed;
const panel=(heading,body)=>`<section class="oh-card hire-card"><h2>${esc(heading)}</h2>${body}</section>`;
const note=(text,kind='info')=>ui('InlineAlert',{text,kind});
const field=(name,label,options,value)=>ui('SelectField',{name,label,options,value});
const line=s=>`<p class="meta">${esc(s)}</p>`;
const name=u=>u.name+' · '+u.id;
const period=g=>g.type==='assignment'?g.scope:g.scope?g.scope+' · '+[g.start,g.end].map(d=>d.split('-').reverse().join('/')).join(' – '):'Opportunity Hub';
const desc=g=>role(g.type)+' · '+period(g);
function why(j){
 const loss=lost(person(j.owner)),revocation=grants.find(g=>g.id===j.grant);
 if(loss)return t('Ngừng phân công','Assignment ended')+' · '+loss.reason;
 if(revocation&&revoked(revocation))return t('Đã thu hồi quyền','Access revoked')+' · '+revoked(revocation).reason;
 return t('Hết hạn đại diện','Representation expired');
}
const state=j=>ui('StatusBadge',{group:'overlay',code:'paused'})+
 '<span class="meta">'+t('Trước đó · ','Previously · ')+t(...hubCatalog.states.opportunity[j.code].slice(0,2))+'</span>';
const listLabel=()=>t('Tài khoản','Accounts');
const queueLabel=()=>t('Cần bàn giao','Awaiting handover')+(ownerFilter()?'':' ('+waiting().length+')');
const tabs=k=>`<div class="mod-tabs">${jump(users,listLabel(),k==='users'?'primary':'outline','Users')}${jump(queue,queueLabel(),k==='transfers'?'primary':'outline','ArrowRight')}</div>`;
let draft={},where='',error='',bad='';
function termError(uid){
 const {start,end,scope}=draft;
 if(!start)return ['start',t('Chọn ngày bắt đầu.','Choose a start date.')];
 if(!end)return ['end',t('Chọn ngày kết thúc nhiệm kỳ.','Choose the term end date.')];
 if(end<start||end<today||end.length!==10||start.length!==10)return ['end',t('Ngày kết thúc không được trước hôm nay hoặc ngày bắt đầu.','End date must be on or after today and the start date.')];
 if(!areas.includes(scope)||grants.some(g=>g.uid===uid&&valid(g)&&g.scope===scope&&g.start<=end&&start<=g.end))return ['start',t('Tài khoản này đã có quyền đại diện tại đơn vị trong thời gian đã chọn. Chọn khoảng thời gian khác.','This account already represents the unit for part or all of this period. Choose different dates.')];
}
function fieldError(k){
 if(k!==bad)return '';
 if(k==='reason')return t('Nhập lý do để tiếp tục.','Enter a reason to continue.');
 if(k==='to')return t('Chọn người đủ điều kiện.','Select an eligible recipient.');
 return termError(path()[2])?.[1]||'';
}
const reason=()=>ui('TextField',{name:'admin-reason',kind:'textarea',label:t('Lý do (bắt buộc)','Reason (required)'),value:draft.reason,error:fieldError('reason')});
const search=()=>history.state?.adminQuery||'';
const roleFilter=()=>path()[1]==='users'?(history.state?.adminRole||''):'';
const endingToday=u=>grants.some(g=>g.uid===u.id&&g.type==='rep'&&current(g)&&g.end===today);
const roleFilters=()=>[
 ['',t('Tất cả quyền','All access'),()=>true],
 ['rep',role('rep'),u=>assigned(u,'rep')],
 ['expiring',t('Hết hạn hôm nay','Ending today'),endingToday],
 ['moderator',role('moderator'),u=>assigned(u,'moderator')],
 ['admin',role('admin'),u=>assigned(u,'admin')]
];
const ownerFilter=()=>path()[1]==='transfers'?person(history.state?.adminOwner):null;
const operations=u=>['admin','moderator'].filter(k=>assigned(u,k)).map(role).join(' · ');
const userRoles=u=>[assigned(u,'rep')?role('rep'):'',operations(u)].filter(Boolean).join(' ');
const userRow=(u,compact=false)=>bind(ui('ConversationRow',{
 initials:u.initials,tone:u.group===1?'research':'job',title:name(u),
 time:compact?'':assigned(u,'rep')?role('rep'):operations(u),text:compact?operations(u):unit(u)+' · '+u.email
}),users+'/'+u.id);
function expiringToday(){
 const terms=grants.filter(g=>g.type==='rep'&&current(g)&&g.end===today&&person(g.uid));
 if(!terms.length)return '';
 return panel(t('Quyền đại diện hết hạn hôm nay','Representative access ending today'),terms.map(g=>
   bind(ui('ConversationRow',{title:person(g.uid).name,initials:person(g.uid).initials,tone:'research',text:g.scope}),users+'/'+g.uid)
 ).join(''));
}
function results(k){
 const q=norm(search()),rf=roleFilter();
 const matchRole=roleFilters().find(([key])=>key===rf)?.[2]||(()=>true);
 const data=k==='users'?directory.filter(u=>matchRole(u)&&norm([u.name,u.email,u.id,unit(u),userRoles(u)].join(' ')).includes(q)):
 waiting().filter(j=>(!ownerFilter()||j.owner===ownerFilter().id)&&norm([j.title,j.org,person(j.owner).name,j.owner].join(' ')).includes(q));
 if(!data.length)return (q||rf)?note(t('Không có kết quả. Thử đổi từ khóa hoặc bộ lọc.','No matches. Try changing the search term or filter.'))+
  button('admin-clear',rf?t('Xóa lọc','Clear filters'):t('Xóa tìm kiếm','Clear search'),'outline','RefreshCw'):note(ownerFilter()?t('Đã bàn giao hết tin của tài khoản này.','All posts for this member have been transferred.'):t('Đã bàn giao hết các tin.','No handovers pending.'));
 return data.map(x=>k==='users'?userRow(x):
 panel(x.title||t('Chưa đặt tên','Untitled'),`<div class="mod-meta">${state(x)}</div>`+line(x.org+' · '+person(x.owner).name)+line(why(x))+line(effect(x))+jump(queue+'/'+x.id,t('Bàn giao','Hand over'),'outline'))).join('');
}
const verbs=()=>({expire:t('Mô phỏng hết hạn','Simulate expiry'),grant:t('Cấp quyền','Grant access'),revoke:t('Thu hồi','Revoke'),loss:t('Mất tư cách phụ trách','Assignment ended'),transfer:t('Bàn giao','Hand over')});
const log=list=>panel(t('Nhật ký thay đổi','Change history'),list.length?list.slice().reverse().map(e=>
 `<div class="admin-row"><strong>${esc(verbs()[e.action]+' · '+(e.post?e.title:desc(e)))}</strong>
 ${e.post?line(person(e.uid).name+' → '+person(e.to).name):''}${line(e.reason)}${line(e.actor+' · '+e.at)}</div>`).join(''):line(t('Chưa có thay đổi trong phiên mẫu.','No changes in this demo session.')));
const adminCount=()=>directory.filter(u=>assigned(u,'admin')).length;
const last=()=>t('Cần cấp quyền cho quản trị viên khác trước khi thu hồi quyền cuối cùng.','Assign another administrator before revoking the last one.');
const types=u=>[...(u.group===1?['rep']:[]),...['moderator','admin'].filter(k=>!assigned(u,k))];
function accessPage(u){
 const grantsForUser=grants.filter(g=>g.uid===u.id&&valid(g));
 const rights=grantsForUser.map(g=>{
   const pending=g.start>today;
   return `<div class="admin-row"><strong>${role(g.type)}</strong>${line(period(g))}${pending?line(t('Chưa có hiệu lực','Scheduled')):''}
    ${g.type==='admin'&&adminCount()===1?note(last(),'warning'):button('admin-revoke-'+g.id,verbs().revoke,'outline')}</div>`;
 }).join('');
 const options=types(u);
 draft.type??=options[0];draft.scope??=areas[0];draft.start??=today;
 const date=(key,label)=>ui('TextField',{kind:'date',name:'admin-'+key,label,value:draft[key],error:fieldError(key)});
 const grant=options.length?panel(verbs().grant,field('admin-type',t('Vai trò','Role'),options.map(role),role(draft.type))+
  (draft.type==='rep'?field('admin-scope',t('Đơn vị đại diện','Represented unit'),areas,draft.scope)+
  `<div class="hire-pair">${date('start',t('Bắt đầu','Start'))}${date('end',t('Đến hết','Through'))}</div>`+
  line(t('Tính trọn ngày theo UTC+7. Hôm nay 04/03/2027.','Both dates are inclusive (UTC+7). Today is 4 March 2027.')):
  line(draft.type==='admin'?t('Quản lý quyền và bàn giao trong Hub.','Manage Hub access and handovers.'):t('Duyệt tin và xử lý báo cáo độc lập.','Review posts and handle reports independently.')))+
  button('admin-grant',t('Xem lại quyền sẽ cấp','Review access'))):'';
 const count=waiting().filter(j=>j.owner===u.id).length;
 const expired=grants.filter(g=>g.uid===u.id&&termEnded(g)&&!revoked(g)).map(g=>line(t('Đã hết hạn · ','Expired · ')+desc(g))).join('');
 const activity=log(events.filter(e=>e.uid===u.id||e.to===u.id));
 const simulate=grantsForUser.some(g=>g.id==='club01')?
 panel(t('Tình huống mẫu','Demo scenario'),line(t('Thử kết thúc nhiệm kỳ CLB Môi trường. Chỉ quyền đại diện mẫu này hết hiệu lực.','End the Environment Club term for this demo grant only.'))+button('admin-expire-club01',verbs().expire,'outline')):u.base&&!lost(u)?panel(t('Tình huống mẫu','Demo scenario'),line(t('Mô phỏng đơn vị báo ngừng phân công. Tài khoản nội bộ vẫn được giữ.','Simulate the unit ending this assignment. Membership is retained.'))+button('admin-loss',verbs().loss,'outline')):'';
 return title(u.name,'Users')+line([u.id,u.email,unit(u),t(...u.role)].join(' · '))+
 (count?jump(queue,t('Xem tin cần bàn giao','View pending handovers')+' ('+count+')','primary'):'')+
 `<div class="hire-layout"><div class="admin-stack">${panel(t('Quyền hiện có','Current access'),
 (u.base?line(lost(u)?verbs().loss:t('Tuyển chọn theo phân công','Recruiting by assignment'))+rights:rights||line(t('Chỉ có quyền thành viên.','Member access only.')))+expired)}
 ${simulate}</div><div class="admin-stack admin-grant">${grant}</div>${activity}</div>`;
}
function candidates(j){
 return directory.filter(u=>u.base&&!lost(u)&&unit(u)===j.org&&u.id!==user.id&&u.id!==j.owner&&
 !api.hasApplied(u.id,j.id)&&j.reviewer!==u.id&&!j.reviewers?.includes(u.id)&&!api.handled(j.id,u.id));
}
function effect(j){
 if(j.visible===false||jobs.find(x=>x.id===j.id)?.visible===false)return t('Tin tiếp tục bị ẩn.','Post remains hidden.');
 if(j.code==='pending')return t('Sau bàn giao, tin vẫn chờ duyệt.','The post stays pending after handover.');
 if(j.code==='open')return t('Nhận lại hồ sơ đến ','Submissions resume until ')+api.deadline(j)+'.';
 if(j.code==='closed')return t('Chỉ xét hồ sơ đã nhận.','Existing applications only.');
 return t('Tiếp tục soạn, chưa công bố.','Editing resumes without publishing.');
}
function transferPage(j){
 const list=candidates(j);
 const history=events.filter(e=>e.post===j.id||e.uid===j.owner&&(e.action==='loss'||j.grant&&e.id===j.grant));
 const choose=t('Chọn người tiếp nhận','Choose a recipient');
 if(draft.to&&!list.some(x=>x.id===draft.to))delete draft.to;
 if(list.length===1&&draft.to===undefined)draft.to=list[0].id;
 return title(j.title||t('Chưa đặt tên','Untitled'),'BriefcaseBusiness')+
 `<div class="hire-layout">${panel(j.org,`<div class="mod-meta">${state(j)}</div>`+line(t('Phụ trách trước · ','Previous owner · ')+name(person(j.owner)))+note(why(j),'warning')+line(effect(j)))}
 ${panel(verbs().transfer,list.length?line(list.length===1?t('Đã chọn sẵn người duy nhất đủ điều kiện. Kiểm tra trước khi xác nhận.','The only eligible recipient is preselected. Check before confirming.'):t('Chỉ hiện người được đơn vị chỉ định và không có xung đột.','Only designated recipients without conflicts are listed.'))+
 ui('SelectField',{name:'admin-to',label:t('Người nhận','Recipient'),options:[choose,...list.map(name)],value:draft.to?name(person(draft.to)):choose,error:fieldError('to')})+
 reason()+button('admin-transfer',t('Xem lại bàn giao','Review handover')):note(t('Chưa có người đủ điều kiện. Tin tiếp tục tạm dừng.','No eligible recipient. This post stays paused.'),'warning'))}</div>`+
 (history.length?log(history):'');
}
function screen(home=false){
 if(failed)return ui('ListState',{kind:'error'});
 if(!allowed())return blocked();
 const [,k,id,extra]=path();
 const owner=ownerFilter();
 const remaining=owner?waiting().filter(j=>j.owner===owner.id).length:waiting().length;
 const received=records.filter(j=>j.owner===people.advisor.id&&j.transferSeq&&!j.paused);
 const inspect=k==='transfers'&&!id&&owner?.id===people.club.id&&received.some(j=>j.pastOwners?.at(-1)===owner.id)&&!remaining?
   '<div class="demo-step">'+line(t('Kiểm tra bằng tài khoản mẫu nhận bàn giao','Check with the receiving demo account'))+
   button('club-recipient',t('Chuyển sang Phan Minh Tú','Switch to Phan Minh Tú'),'outline','Users')+'</div>':'';
 if(where!==location.hash){where=location.hash;draft={};error=bad=''}
 const flash=history.state?.adminFlash;
 if(flash)history.replaceState({...history.state,adminFlash:null,adminLanguage:null},'');
 let html;
 if(home)html=`<div class="hire-hero"><div>${line(role('admin')+' · '+user.name)}${title(t('Quản trị Opportunity Hub','Hub administration'))}
 ${line(t('Quản lý quyền và phân công người phụ trách cơ hội.','Manage access and assign opportunity owners.'))}</div>${tabs('users')}</div>`+
 `<div class="hire-layout"><div class="admin-stack">${results('transfers')}${expiringToday()}</div>
 ${panel(t('Quyền vận hành','Operational access'),directory.filter(operations).map(u=>userRow(u,true)).join(''))}</div>`+api.switcher(true);
 else if(!['users','transfers'].includes(k)||extra)return blocked();
 else if(id){
   const obj=k==='users'?person(id):waiting().find(j=>j.id===id);
   if(!obj)return blocked();
   html=back()+(k==='users'?accessPage(obj):transferPage(obj));
 }else{
   const rf=roleFilters(),opts=rf.map(([,label,fn])=>label+' ('+directory.filter(fn).length+')');
   const idx=Math.max(0,rf.findIndex(([key])=>key===roleFilter()));
   const searchBox=ui('TextField',{name:'admin-search',kind:'search',value:search(),label:k==='users'?t('Tìm theo tên, email, mã, đơn vị hoặc quyền','Search name, email, ID, unit or access'):t('Tìm theo tin, đơn vị hoặc người phụ trách','Search posts, units or owners')});
   const toolbar=k==='users'?`<div class="hire-pair">${searchBox}${field('admin-role',t('Lọc theo quyền','Filter by access'),opts,opts[idx])}</div>`:(owner&&!remaining?'':searchBox);
   html=`<div class="tracking-head">${title(t('Quản trị','Administration'),'Users')}${tabs(k)}</div>`+
   (ownerFilter()?`<div class="mod-tabs">${line(owner.name+' · '+remaining+t(' tin còn chờ',' still pending'))}${button('admin-all',t('Toàn Hub','All Hub posts')+' ('+waiting().length+')','outline','RefreshCw')}</div>`:'')+
   toolbar+`<div class="admin-results" aria-live="polite">${results(k)}</div>`+inspect;
 }
 return `<div class="hiring admin">${flash?note(flash,'success'):''}${error&&!bad?note(error,'warning'):''}${html}</div>`;
}
function invalid(text,k=''){
 error=text;bad=k;render();
 const field=k&&$('[name=admin-'+k+']');
 if(field)ctx.focusInvalid(field);else focusMain();
 return true;
}
function input(el){
 if(!el.name?.startsWith('admin-')||!allowed())return false;
 const [,k,id]=path(),prop=el.name.slice(6);
 if(prop==='search'){
   history.replaceState({...history.state,adminQuery:el.value},'');
   $('.admin-results').innerHTML=results(k);
 }else if(prop==='role'){
   history.replaceState({...history.state,adminRole:roleFilters()[el.selectedIndex]?.[0]||''},'');
   $('.admin-results').innerHTML=results(k);
 }else if(prop==='type'){
   draft.type=types(person(id))[el.selectedIndex];error=bad='';render();$('[name=admin-type]').focus();
 }else if(prop==='to')draft.to=candidates(waiting().find(j=>j.id===id))[el.selectedIndex-1]?.id||'';
 else draft[prop]=el.value;
 if(bad&&(prop===bad||(['start','end'].includes(bad)&&['scope','start','end'].includes(prop)))){
   const field=$('[name=admin-'+bad+']');
   const issue=bad==='to'||bad==='reason'?null:termError(id);
   if(issue&&issue[0]===bad){
     error=issue[1];
     field.closest('.oh-field').querySelector('[role=alert]').textContent=error;
   }else if(!['reason','to'].includes(bad)||draft[bad]?.trim()){
     field.removeAttribute('aria-invalid');
     field.removeAttribute('aria-describedby');
     field.closest('.oh-field').querySelector('[role=alert]')?.remove();
     bad=error='';
   }
 }
 return true;
}
function click(b){
 if(!b.id.startsWith('admin-')||!allowed())return false;
 if(b.id==='admin-all'){
   history.replaceState({...history.state,adminOwner:null,adminQuery:''},'');
   render();$('[name=admin-search]').focus();return true;
 }
 if(b.id==='admin-clear'){
   history.replaceState({...history.state,adminQuery:'',adminRole:''},'');
   render();$('[name=admin-search]')?.focus();return true;
 }
 const [,k,id]=path(),[,action,...parts]=b.id.split('-');
 const j=k==='transfers'&&waiting().find(j=>j.id===id);
 const u=person(j?j.owner:id);
 if(!u)return true;
 const e={seq:events.length+1,uid:u.id,actor:user.name,actorId:user.id,action,at:'04/03/2027 · 10:30 UTC+7'};
 const required=t('Nhập lý do để tiếp tục.','Enter a reason to continue.');
 let impact,details=[[t('Tài khoản','Account'),name(u)+' · '+unit(u)]];
 const changed=t('Dữ liệu đã đổi. Tải lại để kiểm tra.','Data changed. Reload to review.');
 if(action==='transfer'){
   if(!j||!candidates(j).some(x=>x.id===draft.to))return invalid(t('Chọn người đủ điều kiện.','Select an eligible recipient.'),'to');
   if(!draft.reason?.trim())return invalid(required,'reason');
   Object.assign(e,{post:j.id,title:j.title||j.id,to:draft.to,reason:draft.reason.trim(),version:j.version});
   details=[[j.org,e.title],[t('Bàn giao từ','From'),name(u)],[t('Người nhận','To'),name(person(e.to))],[t('Lý do','Reason'),e.reason]];
   impact=effect(j)+' '+t('Giữ nguyên hồ sơ và kết quả.','Applications and decisions are preserved.');
 }else{
   if(action==='grant'){
     if(!types(u).includes(draft.type))return invalid(changed);
     Object.assign(e,{id:'g'+e.seq,type:draft.type});
     if(e.type==='rep'){
       const {start,end,scope}=draft;
       const issue=termError(u.id);
       if(issue)return invalid(issue[1],issue[0]);
       Object.assign(e,{scope,start,end});
     }
   }else if(action==='revoke'||action==='expire'){
     const g=grants.find(x=>x.uid===u.id&&x.id===parts.join('-')&&valid(x));
     if(!g||action==='expire'&&g.id!=='club01')return invalid(changed);
     if(g.type==='admin'&&adminCount()<=1)return invalid(last());
     Object.assign(e,{...g,action,seq:e.seq,actor:user.name,actorId:user.id,at:e.at});
     if(action==='expire')e.reason=t('Hết nhiệm kỳ đại diện CLB (mô phỏng).','Club term ended (simulation).');
   }else if(action==='loss'&&u.base&&!lost(u))Object.assign(e,{type:'assignment',scope:unit(u)});
   else return true;
   details.push([t('Phạm vi','Scope'),desc(e)]);
   const affected=records.filter(x=>x.owner===u.id&&!x.paused&&(action==='loss'||x.grant===e.id));
   const count=affected.length;
   if(count)details.push([t('Tin ảnh hưởng','Affected posts'),affected.map(x=>x.title||x.id).join(' · ')]);
   impact=action==='grant'?(e.type==='rep'?t('Trong nhiệm kỳ, người đại diện chỉ quản lý tin do mình đăng.','During this term, the representative can only manage their own posts.'):t('Có hiệu lực ngay trong vai trò được cấp.','Effective immediately in the granted role.')):
    e.type==='rep'||action==='loss'?(count?count+t(' tin sẽ tạm dừng. Người phụ trách mất quyền xem hồ sơ ngay.',count===1?' post will pause. The owner immediately loses access to applications.':' posts will pause. The owner immediately loses access to applications.'):t('Quyền phụ trách sẽ kết thúc ngay. Không có tin nào cần tạm dừng.','Access ends immediately. No posts need to be paused.')):
    t('Mất quyền này ngay, kể cả phiên đang mở.','Access ends immediately, including open sessions.');
 }
 const modKey='oh.moderation.v1.'+suffix,modSnapshot=raw(modKey);
 confirm({title:verbs()[action],details,text:impact,label:action==='loss'?t('Ngừng phân công','End assignment'):verbs()[action],danger:['loss','revoke','expire'].includes(action)},()=>{
   if(!guard()||!allowed()||!e.reason?.trim())return;
   if(raw(postKey)!==postBaseline||raw(modKey)!==modSnapshot)return invalid(changed);
   if(action==='revoke'&&e.type==='admin'&&adminCount()<=1)return invalid(last());
   if(j&&(!j.paused||j.version!==e.version||!candidates(j).some(x=>x.id===e.to)))return invalid(changed);
   try{sessionStorage.setItem(storage,JSON.stringify([...events,e]))}
   catch{return invalid(t('Chưa lưu được. Vui lòng thử lại.','Save failed. Try again.'))}
   const self=e.uid===user.id&&action==='revoke'&&e.type==='admin';
   const dest=self?'home':j?queue:users+'/'+id;
   const feedback=j?t('Đã bàn giao cho ','Handed over to ')+person(e.to).name+' · '+e.title:
     action==='expire'?t('Quyền đại diện đã hết hạn. Chọn từng tin để bàn giao.','Term ended. Select each post to hand it over.'):
     (action==='grant'?t('Đã cấp quyền','Access granted'):action==='loss'?t('Đã ngừng phân công','Assignment ended'):t('Đã thu hồi quyền','Access revoked'))+' · '+u.name;
   history.replaceState({...history.state,adminLanguage:t('vi','en'),adminFlash:feedback,adminQuery:j?'':history.state?.adminQuery},'','#'+dest);
   if(self){const url=new URL(location.href);url.searchParams.set('account',Object.keys(choices).find(k=>choices[k].id===user.id&&!choices[k].admin));location.replace(url.href)}
   else {scrollTo(0,0);location.reload()}
 });
 if(!j&&action!=='expire'){
   const body=$('#modal .oh-confirm-body');
   body.insertAdjacentHTML('beforeend','<div class="admin-note">'+ui('TextField',{name:'decision-note',kind:'textarea',label:t('Lý do (bắt buộc)','Reason (required)' )})+'</div>');
   const box=body.querySelector('textarea'),ok=$('#modal [value=confirm]');
   ok.disabled=true;
   box.oninput=()=>{e.reason=box.value.trim();ok.disabled=!e.reason};
   box.focus();
 }
 return true;
}
const sampleKeys=hubSession.samples(assigned).map(({id,roles})=>Object.keys(choices).find(k=>{
 const u=choices[k];
 return u.id===id&&(u.admin?'admin':u.moderator?'moderator':u.grant?'rep':'member')===(roles.length>1?roles[0]:'member');
})).filter(Boolean);
return {user,key,sampleKeys,firstRole:!remembered&&Object.values(choices).filter(u=>u.id===user.id).length>1,choices,selectRole,updatedPosts(){postBaseline=raw(postKey)},lost,prepare,involved,guard,connect(data){api=data;return {screen,click,input}}};
};
