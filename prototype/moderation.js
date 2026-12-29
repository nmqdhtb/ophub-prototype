// KD01–KD04. Storage is scoped to this offline tab, not an authorization boundary.
window.createModeration=function(ctx){
'use strict';
const {hiring:h,t,ui,esc,button,jump,bind,back,title,blocked,confirm,render,focusMain,norm,key}=ctx;
const {me,jobs,items,peers,applications}=studentDemo;
const $=s=>document.querySelector(s);
const path=()=>location.hash.slice(1).split('/');
const inbox='moderation/reports',approvals='moderation/opportunities';
const storage='oh.moderation.v1.'+key.split('.').at(-1);
const states=Object.keys(hubCatalog.states.report);
const kinds=['opportunities','items','messages'];
const labels=()=>[t('Cơ hội','Opportunity'),t('Đồ cũ','Items'),t('Tin nhắn','Message')];
const kind=k=>labels()[kinds.indexOf(k)];
const reasons=()=>[t('Chọn lý do','Choose a reason'),t('Mua bán đồ cũ','Selling items'),t('Lừa đảo','Fraud'),t('Quấy rối','Harassment'),t('Thông tin sai lệch','Misleading information'),t('Khác','Other')];
const state=c=>t(...hubCatalog.states.report[c].slice(0,2));
const badge=code=>ui('StatusBadge',{group:'report',code});
const alert=(text,kind='warning')=>ui('InlineAlert',{text,kind});
const panel=(heading,body)=>`<section class="oh-card hire-card"><h2>${heading}</h2>${body}</section>`;
const data=(pairs)=>`<dl class="hire-details">${pairs.filter(([,v])=>v).map(([k,v])=>`<div><dt class="meta">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const target=(section,id)=>section==='items'?items.find(i=>i.id===id):section==='opportunities'?jobs.find(j=>j.id===id):null;
const actor=id=>h.accounts.find(u=>u.id===id);
const clock=list=>630+list.length+list.reduce((n,c)=>n+c.events.length,0);
const when=number=>'04/03/2027 · '+String(Math.floor(number/60)).padStart(2,'0')+':'+String(number%60).padStart(2,'0');
const code=n=>'BC-'+String(n).padStart(4,'0');
const link=r=>inbox+'/'+r.code;
const isMessage=r=>r.section==='messages';
const available=()=>h.moderator&&me.id===h.user.id&&me.active!==false&&me.moderation!==false;
const independent=(r,uid)=>uid!==r.sender&&uid!==r.owner&&
 !(r.section==='opportunities'&&(h.hasApplied(uid,r.id)||h.involved(target(r.section,r.id),uid)));
const eligible=r=>!!r&&available()&&independent(r,me.id);
const actions=()=>({
 claim:t('Nhận xử lý','Take case'),transfer:t('Tiếp nhận lại','Reassign to me'),
 temporary:t('Tạm ẩn cơ hội','Temporarily hide'),hide:t('Ẩn tin','Hide post'),
 remove:t('Gỡ tin nhắn','Remove message'),keep:t('Giữ bản hiện tại','Keep current version'),
 clear:t('Không vi phạm','No violation'),restore:t('Khôi phục tin','Restore post'),
 release:t('Bỏ tạm ẩn','Lift temporary hold')
});
const types=()=>({opportunities:t('Duyệt cơ hội','Approvals'),reports:t('Báo cáo vi phạm','Reports')});
function seed(){
 const sample=[
 ['opportunities','urban','staff0',2,'Đề nghị kiểm tra thông tin liên hệ trước khi nhận thêm hồ sơ.',[['Cơ hội','Trợ lý nghiên cứu dữ liệu đô thị'],['Đơn vị','Viện Kỹ thuật và Khoa học Máy tính'],['Liên hệ','Nguyễn Ngọc Anh · ngoc.anh@vinuni.edu.vn']]],
 ['items','book','gb',1,'Bản đăng trước có đề nghị trả tiền.',[['Trao đổi · Sách','Giáo trình Giải tích 1'],['Khu vực','Sảnh thư viện'],['Mô tả','Đổi lấy sách Thống kê hoặc bán 100.000 đồng.']]],
 ['messages','ma','ma',3,'Vui lòng kiểm tra lời nhắn này.',[['Mai Anh · 10:15','Mình gặp nhau ở sảnh ký túc xá lúc 5 giờ nhé?']]]
 ];
 return sample.map(([section,id,owner,reason,note,details],n)=>({
  code:code(n+1),section,id,owner,sender:'ml',reason,note,at:when(628-n*5),status:'new',events:[],
  evidence:{details,src:section==='items'?'prototype/art/items/book.jpg':''},messageId:section==='messages'?'ml.ma.0':''
 }));
}
const initial=seed();
let failed=false,notice='',seen=null;
function read(){
 try{return JSON.parse(sessionStorage.getItem(storage))||structuredClone(initial)}catch{failed=true;return structuredClone(initial)}
}
function save(list){
 try{sessionStorage.setItem(storage,JSON.stringify(list));failed=false;return true}catch{failed=true;return false}
}
const holds=(list,r)=>list.filter(x=>x.section===r.section&&x.id===r.id&&x.hold);
const removed=(list,r)=>isMessage(r)&&list.some(x=>x.messageId===r.messageId&&x.removed);
const originals=new Map();
function apply(list){
 for(const [section,records] of [['items',items],['opportunities',jobs]]){
  for(const obj of records){
   const bans=holds(list,{section,id:obj.id});
   if(bans.length){
    if(!originals.has(obj))originals.set(obj,obj.visible);
    obj.visible=false;
    obj.moderationReason=bans[0].events.at(-1).note;
   }else if(originals.has(obj)){
    obj.visible=originals.get(obj);delete obj.moderationReason;originals.delete(obj);
   }
  }
 }
 for(const p of peers)p.messages.forEach((msg,n)=>{
   msg.key=msg.key||me.id+'.'+p.id+'.'+n;
   if(!msg.outgoing&&list.some(x=>x.removed&&x.messageId===msg.key)){
     msg.removed=true;delete msg.itemId;msg.text=t('Tin nhắn đã được gỡ.','Message removed.');
   }
 });
}
apply(read());
function file(section,id,reason,note,evidence,message){
 const obj=target(section,id),list=read();
 if(me.active===false||(!obj&&section!=='messages')||obj?.owner===me.id||message?.removed)return;
 const r={section,id,owner:obj?.owner||id,sender:me.id,reason,note,evidence:structuredClone(evidence),
  at:when(clock(list)),code:code(list.length+1),messageId:message?.key||'',status:'new',events:[]};
 if(!save([r,...list]))return;
 return r.code;
}
function current(r){
 const obj=target(r.section,r.id);
 if(!obj)return null;
 const details=r.section==='items'?[[t('Tên đồ','Item'),obj.title],[t('Khu vực','Area'),obj.location],[t('Mô tả','Description'),obj.text]]:
 [[obj.org,obj.title],[t('Mô tả','Description'),obj.text],[t('Yêu cầu','Requirements'),obj.requirements],[t('Quyền lợi','Benefits'),obj.benefits],[t('Liên hệ','Contact'),[obj.contact,obj.email,obj.extra].filter(Boolean).join(' · ')]];
 return {details,src:obj.image||obj.src,version:obj.version,owner:obj.owner,paused:obj.paused,code:obj.code,open:obj.open,updated:obj.updated};
}
const rights=r=>!r.assignee||actor(r.assignee)?.moderator&&independent(r,r.assignee)&&!r.released;
function choices(r,list){
 if(!eligible(r))return [];
 if(r.status==='new')return ['claim'];
 if(r.status==='processing'&&!rights(r))return ['transfer'];
 if(r.status!=='processing')return r.hold?['restore']:[];
 if(r.assignee!==me.id)return [];
 if(isMessage(r))return removed(list,r)?['clear','keep']:['remove','clear'];
 const opts=['hide','keep','clear'];
 if(r.section==='opportunities'&&r.reason===2&&!r.hold)opts.unshift('temporary');
 return opts;
}
// Labels are localized presentation, not part of the reviewed version.
function snapshot(list,r){
 const version=current(r);
 if(version){
   version.org=target(r.section,r.id).org;
   version.details=version.details.map(([,value])=>value);
 }
 return {r,version,holds:holds(list,r).map(x=>x.code),removed:removed(list,r)};
}
const statusName=(r,list)=>{
 const obj=target(r.section,r.id);
 if(holds(list,r).length)return t('Bị ẩn','Hidden');
 if(!obj)return t('Không khả dụng','Unavailable');
 if(obj.paused)return t('Tạm dừng','Paused');
 const code=r.section==='items'?obj.code:obj.open?'open':'closed';
 return t(...hubCatalog.states[r.section==='items'?'item':'opportunity'][code].slice(0,2));
};
function tabs(selected,list){
 const entries=[[approvals,types().opportunities,h.queue().length],[inbox,types().reports,list.length]];
 return `<div class="mod-tabs">${entries.map(([dest,name,count])=>bind(ui('Button',{label:name+' · '+count,kind:dest===selected?'primary':'outline',selected:dest===selected}),dest)).join('')}</div>`;
}
function approvalList(compact=false){
 const now='2027-03-04T10:30';
 const list=h.queue().sort((a,b)=>(a.end+a.time).localeCompare(b.end+b.time));
 return panel(t('Chờ duyệt','Pending approval')+' · '+list.length,list.map(j=>bind(ui('CaseRow',{
   group:'opportunity',code:j.code,category:j.category,icon:OH.categories[j.category][2],title:j.title,summary:true,
   date:[j.contact,h.ownerRole(j),...(compact?[]:[j.org,t('Gửi ','Sent ')+(j.events.at(-1)?.at||when(600))]),j.end+'T'+j.time<=now?t('Quá hạn','Expired'):t('Hạn ','Due ')+h.deadline(j)].join(' · ')
 }),'recruiting/'+j.id)).join('')||alert(t('Không còn cơ hội chờ duyệt.','No pending opportunities.'),'info'));
}
function reportRow(r){
 return bind(ui('CaseRow',{group:'report',code:r.status,icon:({items:'PackageOpen',opportunities:'BriefcaseBusiness',messages:'MessagesSquare'})[r.section],
 category:({items:'exchange',opportunities:'job',messages:'internship'})[r.section],
 title:r.code+' · '+reasons()[r.reason],date:[kind(r.section),r.at,r.assignee?actor(r.assignee)?.name:''].filter(Boolean).join(' · '),summary:true}),link(r));
}
const filters=()=>history.state?.caseFilters||{};
function results(list){
 const f=filters(),q=norm(f.query||'');
 const found=list.filter(r=>(!f.status||r.status===f.status)&&(!f.kind||f.kind===r.section)&&(!q||norm(r.code+' '+reasons()[r.reason]).includes(q)));
 return found.map(reportRow).join('')||alert(t('Không có báo cáo phù hợp.','No matching reports.'),'info');
}
function queue(list){
 const f=filters();
 const all=t('Mọi nội dung','All content');
 return `<div class="mod-stats">${states.map((s,n)=>ui('Button',{id:'case-filter-'+s,tile:true,icon:['Flag','Search','Ban','CheckCircle2'][n],
 category:['job','exchange','internship','gift'][n],label:String(list.filter(x=>x.status===s).length),note:state(s),selected:f.status===s})).join('')}</div>
 <section class="oh-card hire-card">
 <div class="hire-filters">${ui('TextField',{name:'case-query',kind:'search',value:f.query||'',accessibleName:t('Tìm báo cáo','Find reports'),placeholder:t('Mã báo cáo hoặc lý do…','Report ID or reason…')})}
 ${ui('SelectField',{name:'case-type',accessibleName:t('Loại nội dung','Content type'),options:[all,...labels()],value:f.kind?kind(f.kind):all})}
 ${button('case-reset',t('Xóa lọc','Reset'),'text','RefreshCw')}</div>
 <div id="mod-results" aria-live="polite">${results(list)}</div></section>`;
}
function home(list){
 const fresh=list.filter(r=>r.status==='new');
 const pending=list.filter(r=>r.status==='processing'&&(r.assignee===me.id||!rights(r)));
 const summary=[fresh.length+t(' báo cáo mới',' new reports')];
 if(pending.length)summary.push(pending.length+t(' cần tiếp tục',' to continue'));
 const work=(title,rows)=>panel(title+' · '+rows.length,rows.map(reportRow).join(''));
 return `<div class="hire-hero"><div><p class="meta">${h.role()} · VinUni</p>${title(t('Chào ','Welcome, ')+me.name+'!')}
 <p>${summary.join(' · ')}</p></div>${tabs('',list)}</div>
 <div class="mod-home">${approvalList(true)}<div class="admin-stack">
 ${pending.length?work(t('Tiếp tục xử lý','Continue handling'),pending):''}
 ${fresh.length?work(t('Báo cáo mới','New reports'),fresh):pending.length?'':alert(t('Không có báo cáo cần xử lý.','No reports need attention.'),'info')+jump(inbox,types().reports)}
 </div></div>${h.switcher(true)}`;
}
const outcomes=()=>({
 temporary:t('Tạm ẩn để xác minh lừa đảo','Temporarily hide for fraud review'),
 hide:t('Có vi phạm · Ẩn tin','Violation · Hide post'),
 keep:t('Có vi phạm · Giữ bản đã sửa','Violation · Keep corrected version'),
 remove:t('Có vi phạm · Gỡ tin nhắn','Violation · Remove message'),
 clear:t('Không vi phạm','No violation'),restore:t('Khôi phục tin','Restore post')
});
function evidenceBlock(heading,record,at){
 const image=record?.src?ui('MediaPreview',{kind:'item',src:record.src,alt:record.details[0][1],caption:t('Xem ảnh','View image')}):'';
 return panel(heading,`<p class="meta">${esc(at)}</p>${image}${record?data(record.details):alert(t('Tin không còn khả dụng.','Post unavailable.'))}`);
}
function caseFile(r,list,draft={}){
 if(!eligible(r))return blocked();
 const opts=choices(r,list),direct=opts[0],other=holds(list,r).filter(x=>x!==r).length;
 const limited=isMessage(r),owner=actor(r.assignee);
 const display=outcomes();
 if(limited)display.keep=t('Có vi phạm · Đã gỡ trước đó','Violation · Already removed');
 if(r.hold){
   display.keep=t('Có vi phạm · Bỏ tạm ẩn bản đã sửa','Violation · Release corrected post');
   display.clear=t('Không vi phạm · Bỏ tạm ẩn','No violation · Release hold');
 }
 const person=owner?owner.name:t('Chưa phân công','Unassigned');
 seen=snapshot(list,r);
 let decisions='';
 if(['claim','transfer'].includes(direct))decisions=button('mod-'+direct,actions()[direct],'primary','UserRoundCheck');
 else if(opts.length){
   const labels=opts.map(x=>display[x]);
   const prompt=t('Chọn cách xử lý','Choose action');
   const selected=labels[draft.choice-1];
   decisions=`<form id="mod-decision" class="hire-card">
    ${direct==='restore'?`<strong>${display.restore}</strong>`:ui('SelectField',{name:'case-action',label:t('Hành động','Action'),options:[prompt,...labels],value:selected||prompt})}
    <p class="meta" id="decision-summary" role="status">${esc(selected||'')}</p>
    ${ui('TextField',{kind:'textarea',name:'case-note',value:draft.note,label:t('Lý do xử lý','Decision reason'),placeholder:t('Nêu căn cứ cho quyết định…','Explain the decision…'),hint:t('Không nêu tên hoặc thông tin nhận diện người báo cáo.','Leave out the reporter’s name and any identifying details.')})}
    ${ui('Button',{submit:true,id:'mod-review',label:t('Xem lại quyết định','Review decision'),disabled:!draft.note?.trim()||(!selected&&direct!=='restore')})}</form>`;
 }else if(r.status==='processing')decisions=alert(t('Vụ việc đang được người khác xử lý.','Another moderator is handling this case.'),'info');
 const currentInfo=current(r);
 const history=r.events.slice().reverse().map(e=>[actions()[e.action]+' · '+e.actor,e.at+' · '+e.note]);
 const summary=`<div class="tracking-head">${title(r.code+' · '+kind(r.section),'Flag')}${badge(r.status)}</div>
 <div class="mod-meta"><strong>${reasons()[r.reason]}</strong><span>${esc(r.at)} · UTC+7</span><span>${t('Phụ trách','Assigned to')} · ${esc(person)}</span></div>
 ${r.note?`<p class="oh-card mod-note">${esc(r.note)}</p>`:''}`;
 const review=`<div class="${limited?'hire-card':'mod-compare'}">
 ${evidenceBlock(limited?t('Tin nhắn được báo cáo','Reported message'):t('Khi báo cáo','As reported'),r.evidence,r.at)}
 ${limited?alert(t('Chỉ hiện tin nhắn được chọn. Gỡ tin nhắn không ảnh hưởng đến tin đăng.','Only the selected message is shown. Removal leaves listings intact.'),'info'):
 evidenceBlock(t('Nội dung hiện tại','Current post'),currentInfo,statusName(r,list)+' · '+(currentInfo?.updated||t('Đối chiếu lúc ','Checked at ')+when(clock(list))))}</div>`;
 const canClaim=['claim','transfer'].includes(direct);
 const shortcut=opts.length&&!canClaim?button('jump-decision',direct==='restore'?actions().restore:t('Đến phần xử lý','Go to decision'),'text','ArrowRight'):'';
 return `<div class="mod-shortcuts">${back()}${shortcut}</div>${summary}
 ${canClaim?decisions:''}
 <div class="mod-layout">${review}
 <aside class="hire-side">
 ${decisions&&!canClaim?panel(t('Xử lý báo cáo','Handle report'),(other?alert(t('Tin vẫn bị ẩn vì còn hạn chế khác, kể cả khi bạn bỏ tạm ẩn ở đây.','Other restrictions will keep this post hidden even if you lift this hold.')):'')+decisions):''}
 ${history.length?panel(t('Nhật ký xử lý','Case history'),data(history)):''}
 ${jump(inbox,t('Danh sách báo cáo','All reports'),'outline','ArrowRight')}</aside></div>`;
}
function screen(start=false){
 const previous=seen;
 const pending=$('#mod-decision');
 const choice=pending?.querySelector('select')?.selectedIndex;
 const note=pending?.querySelector('textarea')?.value;
 seen=null;
 if(!available())return blocked();
 const list=read().filter(eligible),[,tab,code]=path();
 let html;
 if(start)html=home(list);
 else if(tab==='reports'&&code){
   const r=list.find(x=>x.code===code);
   const keep=pending&&previous&&r&&same(previous,snapshot(list,r));
   html=caseFile(r,list,keep?{choice,note}:{});
 }
 else html=`${back()}${title(t('Kiểm duyệt','Moderation'),'Flag')}${tabs(tab==='reports'?inbox:approvals,list)}${tab==='reports'?queue(list):approvalList()+h.switcher()}`;
 const approved=h.approvalNotice();const msg=notice||(approved?alert(approved,'success'):'');notice='';
 return `<div class="hiring moderation">${failed?alert(t('Không thể đọc hoặc lưu báo cáo. Kiểm tra cài đặt lưu trữ của trình duyệt rồi thử lại.','Can’t read or save reports. Check your browser’s storage settings and try again.')):''}${msg}${approved?h.approvedStep():''}${html}</div>`;
}
function refresh(text,tone){
 notice=text?alert(text,tone):'';render();focusMain();
}
function decide(action,note){
 const ref=seen;
 if(!ref)return;
 const list=read(),r=list.find(x=>x.code===ref.r.code);
 if(!eligible(r)||!choices(r,list).includes(action)||!same(snapshot(list,r),ref))return refresh(t('Dữ liệu đã thay đổi. Hãy kiểm tra lại.','Content changed. Review it again.'));
 const claim=action==='claim'||action==='transfer';
 if(!claim&&!note)return;
 const effects={
  claim:t('Bạn sẽ là người phụ trách vụ việc này.','You will be assigned to this case.'),
  transfer:t('Giữ nguyên lịch sử của người phụ trách trước.','Previous case history will be retained.'),
  remove:t('Chỉ gỡ tin nhắn đã chọn. Không thể khôi phục tin nhắn.','Only this message will be removed. This cannot be undone.'),
  hide:t('Thành viên sẽ không thể xem hoặc nhắn tin từ tin đăng này.','Members won’t be able to view this listing or start a chat from it.'),
  temporary:t('Ứng viên không thể nộp hồ sơ mới. Người tuyển tạm thời không thể xem hồ sơ. Báo cáo vẫn đang xử lý.','Applicants can’t apply and recruiters temporarily lose access to applications. The report stays open.'),
  restore:t('Giữ nguyên hạn, trạng thái trước khi ẩn và mọi giới hạn khác.','Deadlines, prior status and other restrictions still apply.')
 };
 if(action==='hide'&&r.section==='opportunities')effects.hide=t('Ẩn cơ hội, dừng nhận hồ sơ và khóa quyền xét tuyển.','Hide this opportunity, stop submissions and lock candidate access.');
 const violation=['keep','remove','hide'].includes(action);
 const result=claim||action==='temporary'?'processing':action==='restore'?r.status:violation?'violation':'cleared';
 const label=r.hold&&['keep','clear'].includes(action)?actions().release:actions()[action];
 confirm({title:label+'?',details:[[r.code,kind(r.section)+' · '+reasons()[r.reason]],
  [t('Bằng chứng','Evidence'),r.evidence.details[0][1]],[t('Kết luận / trạng thái','Outcome / status'),state(result)],
  ...(note?[[t('Lý do','Reason'),note]]:[])],text:effects[action]||'',label,danger:['hide','remove','temporary'].includes(action)},()=>{
   const all=read(),latest=all.find(x=>x.code===r.code);
   if(!eligible(latest)||!choices(latest,all).includes(action)||!same(snapshot(all,latest),ref))
     return refresh(t('Vụ việc hoặc nội dung vừa thay đổi. Chưa lưu quyết định. Xem lại trước khi xác nhận.','The case or content changed. Your decision wasn’t saved. Review the changes before confirming.'));
   if(claim){latest.assignee=me.id;latest.released=false}
   if(action==='remove')latest.removed=true;
   if(!claim)latest.hold=action==='hide'||action==='temporary';
   latest.status=result;
   latest.events.push({action,actorId:me.id,actor:me.name,at:when(clock(all)),note:note||effects[action]});
   if(!save(all)){
     $('#mod-decision')?.insertAdjacentHTML('afterbegin',alert(t('Không thể lưu. Vui lòng thử lại.','Unable to save. Try again.')));
     if(claim)refresh();
     return;
   }
   apply(all);
   refresh(label+' · '+state(result),'success');
   if(claim&&$('#mod-decision')){
     const target=$('.mod-layout h2');
     target.tabIndex=-1;target.focus({preventScroll:true});
   }
 });
}
function filter(f){
 history.replaceState({...history.state,caseFilters:f},'');
}
function click(b){
 if(!available()||!b.closest('.moderation'))return false;
 if(b.id==='jump-decision'){
   const input=$('[name=case-action]')||$('[name=case-note]');
   input.focus({preventScroll:true});input.closest('section').scrollIntoView({block:'center'});return true;
 }
 if(b.id.startsWith('case-filter-')||b.id==='case-reset'){
   const s=b.id.slice(12);
   filter(b.id==='case-reset'?{}:{...filters(),status:filters().status===s?'':s});
   render();$(b.id==='case-reset'?'[name=case-query]':'#'+b.id)?.focus();return true;
 }
 if(['mod-claim','mod-transfer'].includes(b.id)){decide(b.id.slice(4),'');return true}
 return false;
}
function input(el){
 if(!available()||!el.closest('.moderation'))return false;
 if(el.closest('#mod-decision')){
   if(el.name==='case-action')$('#decision-summary').textContent=el.selectedIndex?el.value:'';
   $('#mod-review').disabled=!$('[name=case-note]').value.trim()||$('[name=case-action]')?.selectedIndex===0;
 }else if(el.name==='case-query'||el.name==='case-type'){
   filter({...filters(),query:$('[name=case-query]').value,kind:kinds[$('[name=case-type]').selectedIndex-1]});
   $('#mod-results').innerHTML=results(read().filter(eligible));
 }
 return true;
}
function submit(){
 if(!seen||!available())return;
 const list=read(),r=list.find(x=>x.code===seen.r.code);
 if(!eligible(r))return refresh();
 const index=$('[name=case-action]')?.selectedIndex??1;
 decide(choices(r,list)[index-1],$('[name=case-note]').value.trim());
}
if(h.moderator||h.roles().length>1)setInterval(()=>{
 if(!h.moderator)return;
 if(!failed){
   const cases=read();let changed=false;
   for(const r of cases)if(r.status==='processing'&&r.assignee===h.user.id&&!r.released&&!eligible(r)){
     r.released=true;changed=true;
   }
   if(changed)save(cases);
 }
 if(!$('.moderation'))return;
 if(!available()||seen&&!eligible(read().find(r=>r.code===seen.r.code))){
   $('#modal').replaceChildren();refresh();
 }
},500);
return {file,screen,click,input,submit,reasons,handled:(job,uid=me.id)=>read().some(r=>r.section==='opportunities'&&r.id===job&&(r.assignee===uid||r.events.some(e=>e.actorId===uid)))};
};
