(() => {
'use strict';
if(hubSession.locked)return;
const {me,jobs,applications,items,peers}=studentDemo;
const {escape:esc,icon,categories}=OH;
const $=q=>document.querySelector(q);
const main=$('main');
const mobile=matchMedia('(max-width:820px)');
const params=new URLSearchParams(location.search);
let lang=(history.state?.adminLanguage||params.get('lang'))==='en'?'en':'vi';
let scenario=params.get('state');
const t=(vi,en)=>lang==='en'?en:vi;
const ui=(name,props)=>OH.render(name,props,lang);
const bind=(html,path)=>html.replace(' ',` data-go="${esc(path)}" `);
const button=(id,label,kind='primary',icon)=>ui('Button',{id,label,kind,icon,instance:({clear:'opportunities-clear',review:'application-review',withdraw:'application-withdraw'})[id]});
const jump=(path,label,kind='text',icon='ArrowRight',instance)=>bind(ui('Button',{label,kind,icon,instance}),path);
const label=k=>categories[k][+(lang==='en')];
const itemKinds=()=>[t('Cho tặng','Giveaway'),t('Trao đổi','Swap'),t('Cần tìm','Wanted')];
const itemKind=i=>itemKinds()[i.kind];
const student=()=>t('Sinh viên','Student');
const appTitle=()=>t('Ứng tuyển của tôi','My applications');
const postTitle=()=>t('Tin của tôi','My posts');
const date=(day,year=false)=>lang==='en'?`Mar ${day}${year?', 2027':''}`:`${String(day).padStart(2,'0')}/03${year?'/2027':''}`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').trim();
const route=()=>location.hash.slice(1).split('/')[0]||'home';
const currentId=()=>location.hash.split('/')[1];
const record=id=>applications.find(a=>a.owner===me.id&&a.job===id);
// Fixed clock and isolated scenarios make deadline and access cases reproducible.
const studentKey='oh.student.phase1.v1.'+me.id+'.'+(['hidden','closed','paused','conflict','ineligible','empty','declined'].includes(scenario)?scenario:'default');
const hiring=createRecruiting({t,ui,esc,readImage,button,jump,bind,types:categories,norm,sessionKey:studentKey,
  normalizeApproval,focusInvalid,back:()=>back(),title:(...args)=>title(...args),blocked:()=>blocked(),focusMain:()=>focusMain(),go,confirm,render});
const sessionKey=studentKey.replace('.ml.','.'+me.id+'.');
const dueDate=j=>j.end||'2027-03-'+String(j.day).padStart(2,'0');
const byDeadline=(a,b)=>(dueDate(a)+(a.time||'17:00')).localeCompare(dueDate(b)+(b.time||'17:00'));
const deadlineText=j=>j.end?hiring.deadline(j):date(j.day,true)+' · 17:00\u00a0(UTC+7)';
if(scenario==='empty')applications.length=0;
if(scenario==='declined'&&record('green')){
  const a=record('green');
  a.code=a.events.at(-1).code='declined';
}
const initialApplications=structuredClone(applications);
let sessionAvailable=true;
function persist(){
  try{sessionStorage.setItem(sessionKey,JSON.stringify(applications.filter(a=>a.owner===me.id)))}
  catch{sessionAvailable=false}
}
try{
  const saved=JSON.parse(sessionStorage.getItem(sessionKey));
  if(Array.isArray(saved)&&saved.every(a=>a?.owner===me.id&&jobs.some(j=>j.id===a.job)
    &&Object.hasOwn(hubCatalog.states.application,a.code)&&Number.isInteger(a.number)
    &&typeof a.intro==='string'&&/^\d{2}:\d{2}$/.test(a.time)&&Number.isInteger(a.day))
    &&new Set(saved.map(a=>a.job)).size===saved.length)applications.splice(0,applications.length,...saved);
}catch{sessionAvailable=false}
for(const j of jobs){
  if(!['urban','media'].includes(j.id))continue;
  if(scenario==='hidden')j.visible=false;
  if(scenario==='closed')j.open=false;
  if(scenario==='paused')j.paused=true;
  if(scenario==='conflict')j.conflict=true;
  if(scenario==='ineligible')j.groups=[2,3];
}
const audienceGroups=j=>j.groups||(j.all?[1,2,3]:[1]);
const audienceName=j=>audienceGroups(j).length===3?t('Mọi thành viên','All members'):
  audienceGroups(j).map(n=>['',student(),t('Giảng viên','Faculty'),t('CBNV','Staff')][n]).join(', ');
const jobById=id=>jobs.find(j=>j.id===id&&j.visible&&!j.paused);
const open=j=>j?.visible&&!j.paused&&j.open&&(j.end?j.end+'T'+j.time>'2027-03-04T10:30':j.day>=4)&&scenario!=='empty';
function restriction(j){
  if(!open(j))return t('Tin đã ngừng nhận hồ sơ.','Applications have closed.');
  if(hiring.involved(j,me.id)||j.reviewers?.includes(me.id)||j.conflict||j.reviewer===me.id||moderation.handled(j.id))return t('Bạn đã tham gia xử lý tin này nên không thể ứng tuyển.','You helped manage or review this post and cannot apply.');
  if(!audienceGroups(j).includes(hiring.user.group))return hiring.active?t('Cơ hội này không dành cho nhóm thành viên của bạn.','This opportunity isn’t open to your member group.'):t('Cơ hội này không nhận hồ sơ sinh viên.','This opportunity is not open to students.');
  return '';
}
const eligible=j=>!restriction(j);
const available=i=>i.visible&&i.code==='open';
const drafts=new Map();
const messages=new Map(),attachedItems=new Map();
let recipientQuery='';
// Keep names and email searches in page memory only, separate for each visit.
const recipientSearches=new Map();
let searchVisit=0;
const itemDefaults=()=>({q:'',kind:0,group:0});
const filters=()=>({q:'',category:'',categories:[],org:'',audience:0,day:0,sort:0,from:'',to:'',expanded:false});
let filter={...filters(),...history.state?.filter}, searchDraft=history.state?.searchDraft||'', itemFilter={...itemDefaults(),...history.state?.itemFilter}, statusFilter=history.state?.statusFilter||'';
const text=(title,body,glyph)=>`<section class="description"><h3>${glyph?icon(glyph):''}${esc(title)}</h3><p>${esc(body)}</p></section>`;
const fact=(glyph,value)=>`<p class="fact">${icon(glyph)}<span>${esc(value)}</span></p>`;
const title=(s,glyph)=>`<h1>${glyph?`<span class="section-icon">${icon(glyph)}</span>`:''}${esc(s)}</h1>`;
const itemTone=i=>({books:'exchange',study:'internship',room:'job'})[i.group]||'job';
function blocked(kind='unavailable'){
  const section=route();
  const list=({apply:'opportunities',edit:'applications',recruiting:hiring.moderator?'moderation/opportunities':'recruiting'})[section]||section;
  const canReturn=currentId()&&(['applications','opportunities','items','messages','posts'].includes(list)||section==='recruiting'&&hiring.active&&!hiring.admin);
  return ui('AccessState',{kind})+(canReturn?jump(list,t('Về danh sách','Back to list'),'outline','ArrowLeft'):'')+jump('home',t('Trang chủ','Home'));
}
const backLabel=()=>t('Quay lại','Back');
const back=()=>button('back',backLabel(),'text','ArrowLeft');
const byOwner=owner=>owner===me.id?t('Bạn','You'):peers.find(p=>p.id===owner)?.name||hiring.accounts.find(u=>u.id===owner)?.name;
const focusMain=()=>{main.focus({preventScroll:true});scrollTo(0,0)};
function focusInvalid(field){
  field.focus({preventScroll:true});
  const group=field.closest('.oh-field,fieldset')||field;
  group.scrollIntoView({block:'nearest'});
}
const savePosition=()=>{
  const buttons=[...main.querySelectorAll('button')];
  const focus=document.activeElement.matches('.welcome [role=search] input')?'home-query':
    buttons.indexOf(document.activeElement);
  history.replaceState({...history.state,y:scrollY,postFilter,focus,focusId:main.contains(document.activeElement)?document.activeElement.id:'',focusPath:document.activeElement.dataset.go,filter,itemFilter,homeSoonest,searchDraft,statusFilter},'');
};
function go(path,nextFilter){
  // A return link should not create another copy of the previous detail or list.
  const here=location.hash.slice(1)||'home';
  if(!nextFilter&&path===history.state?.previous&&(
    (route()==='moderation'&&path.startsWith('moderation/'))||
    (route()==='recruiting'&&path.startsWith('recruiting'))||
    (route()==='posts'&&path==='posts')||
    (here==='posts'&&path==='recruiting'||here==='recruiting'&&path==='posts')||
    (route()==='applications'&&(path==='applications'||path==='opportunities/'+currentId()))||
    (route()==='opportunities'&&path==='applications/'+currentId())||
    (route()==='messages'&&path.startsWith('items/'))||
    (currentId()&&path===route()&&['items','opportunities','messages'].includes(path))
  ))return history.back();
  if(path===here&&!nextFilter){
    if($('.mailbox'))$('[name=message]')?.focus();
    else if($('.browse.opened .detail h2')){
      const title=$('.detail h2');
      title.tabIndex=-1;title.focus();title.scrollIntoView({block:'nearest'});
    }else focusMain();
    return;
  }
  savePosition();
  if(path==='opportunities'||(path.startsWith('opportunities/')&&route()!=='opportunities')){
    filter=nextFilter||{...filters(),sort:+(route()==='home'&&homeSoonest)};
  }
  if(path==='items'||(path.startsWith('items/')&&route()!=='items'&&path!=='items/new'&&!path.endsWith('/edit')))itemFilter=nextFilter||itemDefaults();
  if(path==='messages/new')recipientQuery='';
  if(path==='applications')statusFilter='';
  if(path==='posts')postFilter='';
  const state=history.state||{};
  const recruitFilter=route()==='recruiting'&&path.startsWith(here+'/')?state.recruitFilter:undefined;
  const transferDetail=here==='admin/transfers'&&path.startsWith(here+'/');
  const adminOwner=path==='admin/transfers'&&here.startsWith('admin/users/')?here.split('/')[2]:
    transferDetail?state.adminOwner:undefined;
  const adminQuery=transferDetail?state.adminQuery:undefined;
  history.pushState({from:route(),previous:here,recruitFilter,adminQuery,adminOwner,recipientVisit:path==='messages/new'?++searchVisit:undefined,filter,itemFilter,homeSoonest,searchDraft,statusFilter},'','#'+path);
  render();
  if(path==='messages/new'&&$('[name=recipient]')){scrollTo(0,0);$('[name=recipient]').focus();return}
  const heading=$('.browse.opened .detail h2');
  if(!heading){
    if($('.mailbox')){
      if((here==='messages/new'||messages.get(currentId())?.trim())&&$('[name=message]:enabled')){
        scrollTo(0,0);$('[name=message]').focus();return;
      }
      const name=$('.thread-title :is(h1,h2)');
      name.tabIndex=-1;
      name.focus({preventScroll:true});
      scrollTo(0,0);
      return;
    }
    return focusMain();
  }
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  if(mobile.matches||history.state.from!==route())scrollTo(0,0);
  else if(heading.getBoundingClientRect().top<0||heading.getBoundingClientRect().bottom>innerHeight)
    $('.detail').scrollIntoView({block:'start'});
}
function returnToList(){
  if(history.state?.from)return history.back();
  const parent={apply:'opportunities/',edit:'applications/'};
  const path=route()==='admin'&&location.hash.split('/').length===3?'admin/'+currentId():hiring.moderator&&route()==='recruiting'&&currentId()?'moderation/opportunities':route()==='moderation'&&location.hash.split('/').length===3?'moderation/reports':route()==='recruiting'&&currentId()?location.hash.slice(1).split('/').slice(0,-1).join('/'):route()==='items'&&location.hash.endsWith('/edit')?'posts/'+currentId():parent[route()]&&currentId()?parent[route()]+currentId():
    currentId()&&['items','opportunities','messages','applications','posts'].includes(route())?route():'home';
  history.replaceState({filter,itemFilter,homeSoonest,searchDraft,statusFilter},'','#'+path);
  render();focusMain();
}
function normalizeApproval(){
  const match=location.hash.match(/^#moderation\/opportunities\/([a-z0-9-]+)$/);
  if(hiring.moderator&&match)history.replaceState(history.state,'','#recruiting/'+match[1]);
}
if(history.state?.afterLogin){
  const first=hiring.access.firstRole&&route()==='home';
  history.replaceState({...history.state,afterLogin:false,chooseRole:first},'',first?'#roles':location.href);
}
normalizeApproval();
history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
  hiring.syncRoleURL();
  normalizeApproval();
  $('dialog[open]')?.close();
  const state=history.state||{};
  postFilter=state.postFilter||'';filter={...filters(),...state.filter};itemFilter={...itemDefaults(),...state.itemFilter};
  homeSoonest=!!state.homeSoonest;statusFilter=state.statusFilter||'';searchDraft=state.searchDraft||'';
  if(route()==='messages'&&currentId()==='new')recipientQuery=recipientSearches.get(state.recipientVisit)||'';
  const returningWithFeedback=(notice&&route()==='applications'&&notice.id===currentId())||(postNotice&&route()==='posts');
  render();
  if(returningWithFeedback)return focusMain();
  const button=state.focusId?document.getElementById(state.focusId):main.querySelectorAll('button')[state.focus];
  const target=state.focusPath && button?.dataset.go!==state.focusPath
    ? [...main.querySelectorAll('[data-go]')].find(b=>b.dataset.go===state.focusPath)
    : state.focus==='home-query'?$('main [role=search] input'):
    button;
  const restored=target&&main.contains(target)&&target.getClientRects().length?target:main;
  restored.focus({preventScroll:true});
  scrollTo(0,state.y||0);
  if(restored!==main){
    const rect=restored.getBoundingClientRect();
    const limit=mobile.matches?$('header nav')?.getBoundingClientRect().top:innerHeight;
    if(rect.top<0||rect.bottom>(limit||innerHeight))restored.scrollIntoView({block:'center'});
  }
});
// Explain results that only match the description, without repeating visible text.
function descriptionMatch(entry,query){
  const term=norm(query);
  if(!term||norm(entry.title).includes(term)||norm(entry.org||'').includes(term))return '';
  return norm(entry.text).includes(term)?entry.text:'';
}
function jobRow(job,featured=false,selected=false){
  return bind(ui('OpportunityRow',{...job,matchText:featured?'':descriptionMatch(job,filter.q),applicationCode:record(job.id)?.code,draft:hasDraft(job.id),audience:audienceName(job),date:job.published?hiring.day(job.end):date(job.day,featured),featured,selected:featured||mobile.matches?null:selected}),'opportunities/'+job.id);
}
function applicationRow(a,compact=false){
  const j=jobById(a.job);
  const name=j?.title||t('Tin không còn khả dụng','Post unavailable');
  const when=t('Nộp ','Sent ')+date(a.day,!compact);
  const meta=compact||!j?when:`${j.org} · ${when}`;
  const content=ui('CaseRow',{icon:j?categories[j.category][2]:'',category:j?.category,title:name,date:meta,code:a.code,summary:compact||mobile.matches,ownApplication:true});
  return bind(content,'applications/'+a.job);
}
function ownRecords(isApps,compact){
  return isApps?applications.filter(a=>a.owner===me.id&&(compact||!statusFilter||a.code===statusFilter)):items.filter(i=>i.owner===me.id&&i.visible&&i.code!=='hidden'&&(compact||!postFilter||postFilter===i.code));
}
function myList(isApps,compact=false){
  const data=scenario==='empty'&&isApps?[]:ownRecords(isApps,compact).slice(0,compact?3:undefined);
  if(!data.length&&isApps&&!compact&&statusFilter)return `<div class="empty">${t('Không có hồ sơ ở trạng thái này.','No applications with this status.')}${button('all-status',t('Xem tất cả','Show all'),'outline')}</div>`;
  if(!data.length&&!isApps&&!compact&&!postFilter&&items.some(i=>i.owner===me.id&&i.moderationReason))return '';
  if(!data.length&&!isApps&&!compact&&postFilter)return `<div class="empty">${t('Không có tin ở trạng thái này.','No posts with this status.')}${button('reset-post-filter',t('Xem tất cả','Show all'),'outline')}</div>`;
  if(!data.length)return `<div class="empty">${isApps?t('Bạn chưa nộp hồ sơ nào.','No applications yet.'):t('Bạn chưa có tin đồ cũ.','No posts yet.')}${isApps?jump('opportunities',t('Tìm cơ hội','Find opportunities')):compact?jump('items/new',t('Đăng tin đồ cũ','Post an item'),'outline','Plus'):''}</div>`;
  return data.map(obj=>isApps?applicationRow(obj,compact):bind(ui('CaseRow',{
    group:'item',src:obj.src,icon:obj.icon,category:itemTone(obj),title:obj.title||untitled(),date:[itemKind(obj),obj.location].filter(Boolean).join(' · '),code:obj.code,summary:compact||mobile.matches
  }),'posts/'+obj.id)).join('');
}
const statusKeys=['',...Object.keys(hubCatalog.states.application)];
function tracking(){
  const records=applications.filter(a=>a.owner===me.id);
  const options=statusKeys.map(k=>(k?hubCatalog.states.application[k][+(lang==='en')]:t('Tất cả','All'))+
    ' ('+records.filter(a=>!k||a.code===k).length+')');
  return `<div class="tracking">${back()}<div class="tracking-head">${title(appTitle(),'ClipboardList')}
    ${scenario!=='empty'&&records.length?ui('SelectField',{label:t('Trạng thái','Status'),name:'applicationStatus',options,value:options[statusKeys.indexOf(statusFilter)]}):''}</div>
    ${draftLinks()}<section class="tracking-list" aria-live="polite">${myList(true)}</section></div>`;
}
function shortcut(isApps){
  const path=isApps?'applications':'posts';
  return ui('Card',{list:true,band:true,tone:isApps?'internship':'job',path,instance:'home-'+path,title:isApps?appTitle():postTitle(),icon:isApps?'ClipboardList':'PackageOpen',
    renderBody:()=>isApps?myList(true,true):''});
}
let homeSoonest=!!history.state?.homeSoonest;
function discovery(feed){
  const types=['job','internship','research','exchange','activity'].map(k=>
    [k,'category-'+k,k==='exchange'?t('Trao đổi QT','Exchange'):k==='activity'?t(label(k),'Activities'):label(k),categories[k][2],feed.filter(j=>j.category===k).length]);
  const tiles=types.filter(a=>a[4]).map(([category,id,label,icon,n])=>
    ui('Button',{tile:true,inlineTile:true,id,label,icon,category,note:t(n+' tin mở',n+' open')})).join('');
  return tiles?`<div class="discovery" role="group" aria-label="${t('Khám phá theo nhóm','Explore by category')}">${tiles}</div>`:'';
}
function campusSharing(){
  const listings=items.filter(available).slice(0,4);
  if(!listings.length)return '';
  const cards=listings.map(i=>bind(ui('ItemRow',{
    ...i,tile:!mobile.matches,category:itemTone(i),label:itemKind(i),gift:i.kind===0,wanted:i.kind===2,owner:byOwner(i.owner)
  }),'items/'+i.id)).join('');
  return `<section class="campus-sharing" aria-labelledby="campus-title">
    <div class="heading"><h2 id="campus-title">${t('Đồ cũ','Item exchange')}</h2>
      ${jump('items',t('Xem tất cả','View all'))}</div>
    <div class="campus-listings${mobile.matches?' inbox-rows':''}">${cards}</div>
  </section>`;
}
function home(){
  const feed=jobs.filter(open);
  if(homeSoonest)feed.sort(byDeadline);
  const info=feed.length?t(`${feed.length} cơ hội đang mở`,feed.length===1?'1 open opportunity':`${feed.length} open opportunities`):t('Chưa có cơ hội đang mở','No open opportunities yet');
  const greeting=title(t(`Chào ${me.name}!`,`Hi, ${me.name}!`));
  const search=ui('FilterBar',{searchOnly:true,placeholder:mobile.matches?t('Tìm cơ hội…','Find opportunities…'):'',query:searchDraft,fieldInstance:'home-query',buttonInstance:'home-search'});
  const all=jump('opportunities',t('Tất cả','All'),'text','ArrowRight','home-all')
    .replace(/>([^<]+)<svg/,'><span>$1</span><svg')
    .replace('<button ',`<button aria-label="${t('Xem tất cả cơ hội','View all opportunities')}" `);
  const orderOptions=[t('Mới nhất','Newest'),t('Gần hạn','Due soon')];
  const order=feed.length?ui('SelectField',{name:'homeOrder',accessibleName:t('Sắp xếp cơ hội','Sort opportunities'),options:orderOptions,value:orderOptions[+homeSoonest]}):'';
  const heading=t('Cơ hội','Opportunities');
  const rows=feed.length?feed.slice(0,5).map(j=>jobRow(j,true)).join(''):
    `<div class="empty">${t('Quay lại sau để xem tin mới.','Check back later for new posts.')}</div>`;
  const more=feed.length>5?jump('opportunities',t('Xem tất cả ','View all ')+info,'primary','ArrowRight'):'';
  const list=`<section class="feed"><div class="heading"><h2>${heading}</h2>${order}${feed.length?all:''}</div>${rows}${more}</section>`;
  const overview=`<div class="heading"><h2>${t('Hoạt động của bạn','Your activity')}</h2></div>${draftLinks()}`;
  const personal=`<aside>${overview}${shortcut(true)}${shortcut(false)}</aside>`;
  const tiles=discovery(feed);
  return `<section class="welcome">
    <div class="intro"><div class="salute">${greeting}<span class="campus-date"> · ${esc(hiring.role())} · MyVinUni</span></div>
      <strong class="motto">${t('Khám phá cơ hội tại <em>VinUni</em>','Explore opportunities at <em>VinUni</em>')}</strong>
      <p class="open-count">${info}</p>
    </div>
    ${search}
    <div class="community" aria-hidden="true">
      <img src="${communityArt()}" alt="">
      <span>${icon('BriefcaseBusiness')}${t('Thực tập','Internships')}</span>
      <span>${icon('FlaskConical')}${t('Nghiên cứu','Research')}</span>
      <span>MyVinUni</span>
    </div></section>
    ${tiles}<div class="home-layout portal">${list}${personal}${campusSharing()}</div>`;
}
function select(name,label,options,index){
  return ui('SelectField',{name,label,options,value:options[index]});
}
const jobTypes=Object.keys(categories);
const jobUnits=()=>[...new Set(jobs.filter(open).map(j=>j.org))];
const jobTypesChosen=(f=filter)=>f.categories?.length?f.categories:f.category?[f.category]:[];
const jobRangeInvalid=(f=filter)=>Boolean(f.from&&f.to&&f.from>f.to);
const jobRangeError=()=>t('Chọn ngày kết thúc từ ngày bắt đầu trở đi.','Choose an end date on or after the start date.');
const jobAudiences=()=>[t('Tất cả','All'),student(),t('Giảng viên','Faculty'),t('CBNV','Staff')];
function jobTypeOption(count){
  return count>1?t(`${count} loại đã chọn`,`${count} selected`):t('Chọn nhiều…','Multi-select…');
}
function jobSummary(){
  const selected=jobTypesChosen();
  const parts=selected.length>1?selected.map(key=>['category-'+key,label(key)]):[];
  if(filter.org)parts.push(['org',filter.org]);
  if(filter.audience)parts.push(['audience',jobAudiences()[filter.audience]]);
  const format=value=>new Intl.DateTimeFormat(t('vi-VN','en-GB'),{timeZone:'Asia/Ho_Chi_Minh'}).format(new Date(value+'T00:00:00+07:00'));
  if(filter.from)parts.push(['from',t('Từ ','From ')+format(filter.from)]);
  if(filter.to)parts.push(['to',t('Đến ','To ')+format(filter.to)]);
  return parts.map(([key,value])=>button('remove-'+key,value,'outline','X')
    .replace('<button ',`<button aria-label="${esc(t('Bỏ lọc ','Remove filter ')+value)}" `)).join('');
}
function resultCount(n){
  return n+' '+t('kết quả',n===1?'result':'results');
}
function jobCount(){
  return jobRangeInvalid()?'':resultCount(scenario==='empty'?0:results().length);
}
function applyLabel(){
  const count=jobCount();
  return count?t('Xem '+count,'Show '+count):t('Xem kết quả','Show results');
}
function jobFilters(){
  const chosen=jobTypesChosen();
  const types=[t('Tất cả','All'),...jobTypes.map(label),jobTypeOption(chosen.length)];
  const units=jobUnits();
  const typeIndex=chosen.length>1?types.length-1:jobTypes.indexOf(chosen[0])+1;
  const expanded=filter.expanded||jobRangeInvalid();
  const toggle=button('filter-more',t('Bộ lọc','Filters'),'outline','SlidersHorizontal')
    .replace('<button ',`<button aria-expanded="${expanded}" aria-controls="job-advanced" `);
  const endDate=ui('TextField',{name:'to',kind:'date',label:t('Đến ngày','Through'),value:filter.to})
    .replace('<input ',`<input aria-describedby="job-range-error" aria-invalid="${jobRangeInvalid()}" `);
  return `<form id="filters" class="job-query" aria-label="${t('Tìm và lọc cơ hội','Search and filter opportunities')}">
    <div class="job-query-bar">
      ${ui('TextField',{name:'q',instance:'opportunities-query',label:t('Từ khóa','Keyword'),kind:'search',placeholder:t('Tìm cơ hội, đơn vị…','Search opportunities or units…'),value:filter.q})}
      ${select('category',t('Loại cơ hội','Category'),types,typeIndex)}
      ${select('sort',t('Sắp xếp','Sort'),[t('Mới nhất','Newest'),t('Hạn gần nhất','Deadline first')],filter.sort)}
      <div class="job-query-actions">${toggle}<span class="meta" role="status" id="job-count">${jobCount()}</span>${button('clear',t('Xóa lọc','Reset'),'text')}</div>
    </div>
    <div id="job-advanced" ${expanded?'':'hidden'}>
      <fieldset class="job-query-types">
        <legend>${t('Loại cơ hội · Có thể chọn nhiều','Categories · Select any number')}</legend>
        <div>${jobTypes.map(key=>ui('Choice',{name:'categories',value:key,label:label(key),checked:chosen.includes(key)})).join('')}</div>
      </fieldset>
      <div class="job-query-fields">
        ${select('org',t('Đơn vị đăng','Posting unit'),[t('Tất cả','All'),...units],units.indexOf(filter.org)+1)}
        ${select('audience',t('Đối tượng','Audience'),jobAudiences(),filter.audience)}
        ${ui('TextField',{name:'from',kind:'date',label:t('Hạn nộp từ ngày','Deadline from'),value:filter.from})}
        ${endDate}
      </div>
      <p class="meta" id="job-range-error" role="alert">${jobRangeInvalid()?jobRangeError():''}</p>
      <div class="job-query-foot">
        <p class="meta">${t('Tính cả ngày đầu và ngày cuối theo giờ Việt Nam (UTC+7).','Includes both dates in Vietnam time (UTC+7).')}</p>
        ${button('filter-apply',applyLabel(),'secondary','ArrowRight')}
      </div>
    </div>
    <p class="meta" id="job-filter-summary" ${expanded?'hidden':''}>${jobSummary()}</p>
  </form>`;
}
function results(f=filter){
  if(jobRangeInvalid(f))return [];
  const chosen=jobTypesChosen(f),query=norm(f.q);
  // Fixtures are newest first. Deadlines are calendar days in March 2027, UTC+7.
  const found=jobs.filter(j=>{
    if(!open(j)||chosen.length&&!chosen.includes(j.category))return false;
    if(f.org&&f.org!==j.org)return false;
    if(f.audience&&!audienceGroups(j).includes(f.audience))return false;
    const deadline=dueDate(j);
    if(f.from&&deadline<f.from||f.to&&deadline>f.to)return false;
    return !query||[j.title,j.text,j.org].some(value=>norm(value).includes(query));
  });
  if(f.sort)found.sort(byDeadline);
  return found;
}
function showJobFilters(expanded){
  filter.expanded=expanded;
  $('#job-advanced').hidden=!expanded;
  $('#filter-more').setAttribute('aria-expanded',String(expanded));
  $('#job-filter-summary').hidden=expanded;
}
function filterInput(el){
  const fields=el.form.elements;
  switch(el.name){
    case 'category':{
      if(el.selectedIndex===jobTypes.length+1){
        showJobFilters(true);
        fields.categories[0].focus();
      }else{
        filter.categories=[];
        filter.category=jobTypes[el.selectedIndex-1]||'';
        for(const choice of fields.categories)choice.checked=choice.value===filter.category;
      }
      break;
    }
    case 'categories':
      filter.categories=Array.from(fields.categories).filter(c=>c.checked).map(c=>c.value);
      filter.category=filter.categories.length===1?filter.categories[0]:'';
      break;
    case 'q':case 'from':case 'to':filter[el.name]=el.value;break;
    case 'org':filter.org=el.selectedIndex?el.value:'';break;
    case 'audience':case 'sort':filter[el.name]=el.selectedIndex;break;
    default:return;
  }
  const chosen=jobTypesChosen();
  fields.category.options[jobTypes.length+1].textContent=jobTypeOption(chosen.length);
  fields.category.selectedIndex=chosen.length>1?jobTypes.length+1:jobTypes.indexOf(chosen[0])+1;
  fields.to.setAttribute('aria-invalid',String(jobRangeInvalid()));
  $('#job-range-error').textContent=jobRangeInvalid()?jobRangeError():'';
  $('#job-filter-summary').innerHTML=jobSummary();
  $('#job-count').textContent=jobCount();
  $('#filter-apply').firstChild.textContent=applyLabel();
  updateList();
}
function filterClick(b){
  if(b.closest('#job-filter-summary')){
    const key=b.id.slice('remove-'.length);
    const fields=b.form.elements;
    const index=[...b.parentElement.children].indexOf(b);
    if(key.startsWith('category-')){
      const choice=[...fields.categories].find(c=>c.value===key.slice('category-'.length));
      choice.checked=false;
      filterInput(choice);
    }else{
      const field=fields[key];
      if(field.tagName==='SELECT')field.selectedIndex=0;
      else field.value='';
      filterInput(field);
    }
    const remaining=$('#job-filter-summary').children;
    (remaining[Math.min(index,remaining.length-1)]||$('#filter-more')).focus();
    return true;
  }
  if(b.id!=='filter-more'&&b.id!=='filter-apply')return false;
  if(jobRangeInvalid())$('#filters [name=to]').focus();
  else{
    showJobFilters(!filter.expanded);
    if(b.id==='filter-apply'){
      const resultsArea=$('#results');
      resultsArea.tabIndex=-1;
      resultsArea.focus({preventScroll:true});
      resultsArea.scrollIntoView({block:'nearest'});
    }
  }
  return true;
}

function jobDetail(j){
  const a=record(j.id);
  if(!jobById(j.id)||(!open(j)&&!a))return blocked();
  return ui('DetailPanel',{...j,deadline:deadlineText(j),
    audience:audienceName(j),code:a?.code,draft:hasDraft(j.id),closed:!open(j),unavailableReason:restriction(j),
    actionId:'apply',buttonInstance:a?'opportunities-view':'opportunities-apply'})+
    '<div class="oh-card job-notes">'+hiring.extraDetails(j)+text(t('Yêu cầu','Requirements'),j.requirements,'ClipboardList')+text(t('Quyền lợi','Benefits'),j.benefits,'CheckCircle2')+
    text(t('Liên hệ','Contact'),[j.contact,j.email,j.extra,j.org].filter(Boolean).join(' · '),'UserRound')+
    '<div class="job-actions">'+shareControl()+(j.owner!==me.id?reportAction():jump('recruiting/'+j.id,t('Quản lý tin','Manage post')))+'</div></div>';
}
function shareControl(){
  return `<div class="share">${button('share',t('Sao chép liên kết','Copy link'),'outline','Share2')}<span role="status"></span></div>`;
}
async function shareListing(){
  const detail=$('.detail'),id=detail.dataset.id;
  const section=route()==='posts'?'items':route();
  const visible=section==='items'?items.some(i=>i.id===id&&available(i)&&(route()!=='posts'||i.owner===me.id)):jobById(id);
  if(!visible)return render();
  const link=new URL(location.href);
  link.search='';link.hash=section+'/'+id;
  const status=detail.querySelector('.share span');
  try{
    await navigator.clipboard.writeText(link.href);
    status.textContent=t('Đã sao chép','Copied');
  }catch{
    status.innerHTML=ui('TextField',{label:t('Sao chép liên kết','Copy link'),value:link.href,readOnly:true});
    status.querySelector('input').select();
  }
}
const groups=['room','books','study'];
const groupNames=()=>[t('Gia dụng','Household'),t('Sách','Books'),t('Học tập','Study supplies')];
const groupName=i=>groupNames()[groups.indexOf(i.group)];
// DO03 / DO04. Keep unsaved edits separate from the public record.
const itemKey=sessionKey+'.items';
const changes=new Map();
let postFilter=history.state?.postFilter||'', postNotice='', savedItems=true;
const ownItem=id=>items.find(i=>i.id===id&&i.owner===me.id&&i.visible&&i.code!=='hidden');
const editable=i=>i&&['draft','open'].includes(i.code);
const postCodes=['',...Object.keys(hubCatalog.states.item).filter(k=>k!=='hidden')];
const postLabel=code=>hubCatalog.states.item[code][+(lang==='en')];
const newPost=()=>jump('items/new',t('Đăng tin','Post item'),'accent','Plus');
const untitled=()=>t('Chưa đặt tên','Untitled');
const noSales=()=>t('Chỉ cho tặng hoặc trao đổi đồ, không thu tiền. Liên hệ qua tin nhắn trên Hub.','Give away or swap items for free. Contact members only through Hub messages.');
const postFields=()=>[t('Tình trạng món đồ','Item condition'),t('Tình trạng và món muốn đổi lấy','Condition and desired swap'),t('Món cần tìm và cách muốn nhận','What you need and how to receive it')];
const postHints=()=>[t('Ví dụ, đèn còn tốt, có ba mức sáng.','For example, works well with three light settings.'),t('Ví dụ, sách còn mới, muốn đổi lấy sổ A4.','For example, like-new textbook for an A4 notebook.'),t('Ví dụ, cần máy tính khoa học, mong được tặng.','For example, looking for a free scientific calculator.')];
const snapshot=value=>JSON.stringify(value);
try{
  const saved=hiring.accounts.flatMap(u=>{
    const stored=JSON.parse(sessionStorage.getItem(itemKey.replace('.'+me.id+'.','.'+u.id+'.'))||'[]');
    return stored.filter(i=>i?.owner===u.id&&(u.id===me.id||i.code!=='draft'));
  });
  for(const i of saved.reverse()){
    if(!/^(item-[a-z0-9-]+|economics|drawing)$/.test(i.id)
      ||!Object.hasOwn(hubCatalog.states.item,i.code)||![0,1,2].includes(i.kind)
      ||![i.title,i.location,i.text,i.src].every(x=>typeof x==='string')
      ||(i.src&&!/^art\/items\/(economics|drawing)\.jpg$|^data:image\/(png|jpeg);base64,/.test(i.src)))continue;
    const old=items.find(x=>x.id===i.id&&x.owner===i.owner);
    if(old)Object.assign(old,i);
    else if(!items.some(x=>x.id===i.id))items.unshift(i);
  }
}catch{savedItems=false}
for(const u of hiring.accounts){
  if(u.id!==me.id&&!peers.some(p=>p.id===u.id)&&items.some(i=>i.owner===u.id)){
    peers.push({...u,messages:[],tone:'job',unit:'VinUni'});
  }
}
const moderation=createModeration({hiring,t,ui,esc,button,jump,bind,back,title,blocked,confirm,render,focusMain,norm,key:studentKey});
const admin=hiring.access.connect({deadline:hiring.deadline,switcher:hiring.switcher,hasApplied:hiring.hasApplied,handled:moderation.handled});
function storeItems(){
  try{
    sessionStorage.setItem(itemKey,JSON.stringify(items.filter(i=>i.owner===me.id).map(({moderationReason,...i})=>moderationReason?{...i,visible:true}:i)));
    savedItems=true;
  }catch{
    savedItems=false;
    // Keep the last successful snapshot if the tab has reached its quota.
  }
}
function postsIndex(){
  const codes=postCodes;
  const own=items.filter(i=>i.owner===me.id&&(i.visible||i.moderationReason));
  const labels=codes.map(k=>(k?postLabel(k):t('Tất cả trạng thái','All statuses'))+' ('+
    own.filter(i=>!k||i.visible&&i.code===k).length+')');
  return `<div class="tracking post-index">${back()}<div class="tracking-head posts-head">${title(postTitle(),'PackageOpen')}${newPost()}</div>
    ${hiring.user.base?hiring.tabs(false):''}<div class="post-toolbar">${ui('SelectField',{name:'postFilter',accessibleName:t('Trạng thái tin','Listing status'),options:labels,value:labels[codes.indexOf(postFilter)]})}
    ${jump('items',t('Xem đồ cũ','Browse items'))}</div>
    <div class="held-posts" ${postFilter?'hidden':''}>${items.filter(i=>i.owner===me.id&&i.moderationReason).map(i=>bind(ui('CaseRow',{group:'item',code:'hidden',title:t('Tin bị ẩn','Hidden listing'),date:i.moderationReason,summary:true}),'posts/'+i.id)).join('')}</div>
    <section class="tracking-list" aria-live="polite">${myList(false)}</section></div>`;
}
function postEditor(id){
  const old=ownItem(id);
  if(id!=='new'&&!editable(old)){changes.delete(id);return blocked()}
  if(!changes.has(id))changes.set(id,{data:old?{...old}:{kind:0,group:'',title:'',location:'',text:'',src:''},version:snapshot(old),errors:{}});
  const d=changes.get(id),i=d.data;
  if(d.version!==snapshot(old))return stalePost(id);
  const currentErrors=listingErrors(i);
  for(const k of Object.keys(d.errors)){
    if(k==='photo')d.errors[k]=t('Chọn ảnh JPG hoặc PNG hợp lệ, tối đa 2 MB.','Choose a valid JPG or PNG up to 2 MB.');
    else if(currentErrors[k])d.errors[k]=currentErrors[k];
    else delete d.errors[k];
  }
  const options=[t('Chọn nhóm','Select a group'),...groupNames()];
  const field=(key,label,props={})=>ui('TextField',{label,name:'listing-'+key,value:i[key],error:d.errors[key],...props});
  const editing=old?.code==='open';
  return `<div class="post-editor">${back()}
    <div class="tracking-head">${title(editing?t('Sửa tin đồ cũ','Edit listing'):t('Đăng tin đồ cũ','Post an item'),'PackageOpen')}${old?ui('StatusBadge',{group:'item',code:old.code}):''}</div>
    <form id="listing-form" class="post-layout" novalidate>
      <section class="oh-card post-fields">
        <div class="post-kinds" role="group" aria-label="${t('Loại tin','Listing type')}">${itemKinds().map((label,n)=>ui('Button',{id:'listing-kind-'+n,label,kind:n===i.kind?'primary':'text',selected:n===i.kind})).join('')}</div>
        ${field('title',t('Tên món đồ','Item name'),{placeholder:t('Ví dụ, Đèn học để bàn','For example, Desk lamp')})}
        <div class="post-pair">${ui('SelectField',{name:'listing-group',label:t('Nhóm đồ','Item group'),options,value:options[groups.indexOf(i.group)+1],error:d.errors.group})}
        ${field('location',t('Khu vực giao nhận','Pickup area'),{placeholder:t('Ví dụ, Sảnh thư viện','For example, Library lobby')})}</div>
        ${field('text',postFields()[i.kind],{kind:'textarea',placeholder:postHints()[i.kind]})}
      </section>
      <aside class="oh-card post-photo">${photoControls(d)}</aside>
      <div class="post-decisions">${editing?'':button('save-listing',t('Lưu nháp','Save draft'),'outline','Pencil')}
      ${ui('Button',{id:'preview-listing',submit:true,label:t('Xem trước','Preview'),icon:'ArrowRight'})}</div>
    </form></div>`;
}
function photoControls(d){
  const i=d.data;
  return `${ui('FileField',{kind:'image',label:t('Ảnh món đồ (tùy chọn)','Item photo (optional)'),name:'listing-photo',pickerLabel:i.src?t('Đổi ảnh','Change photo'):t('Chọn ảnh','Choose photo'),hint:'JPG, PNG · ≤ 2 MB',error:d.errors.photo})}
    ${i.src?`<img class="listing-picture" src="${esc(i.src)}" alt="${esc(i.title||t('Ảnh đã chọn','Selected photo'))}">${button('remove-photo',t('Gỡ ảnh','Remove photo'),'text')}`:''}
    <div class="post-note">${icon('MessagesSquare')}<p>${noSales()}</p></div>`;
}
async function readImage(file){
    if(!['image/png','image/jpeg'].includes(file.type)||file.size>2*1024*1024)throw Error();
    const src=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
    });
    const image=new Image();image.src=src;await image.decode();
    return src;
}
async function readPhoto(file,id,d){
  if(!file||!checkEditor(id,d))return;
  const token=d.reading={};
  const form=$('#listing-form');
  for(const b of form.querySelectorAll('.post-decisions button'))b.disabled=true;
  try{
    const src=await readImage(file);
    if(d.reading!==token)return;
    d.data.src=src;delete d.data.alt;delete d.errors.photo;
  }catch{
    if(d.reading!==token)return;
    d.errors.photo=t('Chọn ảnh JPG hoặc PNG hợp lệ, tối đa 2 MB.','Choose a valid JPG or PNG up to 2 MB.');
  }finally{
    if(d.reading===token){
      delete d.reading;
      if($('#listing-form')&&currentId()===id&&changes.get(id)===d){
        $('.post-photo').innerHTML=photoControls(d);
        for(const b of $('.post-decisions').querySelectorAll('button'))b.disabled=false;
        $('[name=listing-photo]').focus();
      }
    }
  }
}
function stalePost(id){
  changes.delete(id);
  return ui('InlineAlert',{kind:'warning',text:t('Tin đã thay đổi. Mở lại để xem bản hiện tại.','This post changed. Reopen the latest version.')})+jump('posts',postTitle());
}
function checkEditor(id,d){
  if(!d||changes.get(id)!==d||scenario==='expired'||route()!=='items'||currentId()!==id)return false;
  const old=ownItem(id);
  if((id!=='new'&&!editable(old))||d.version!==snapshot(old)){
    changes.delete(id);main.innerHTML=old?stalePost(id):blocked();focusMain();return false;
  }
  return true;
}
function savePost(id,d,publish){
  if(!checkEditor(id,d)||d.reading)return;
  const old=ownItem(id);
  if(!publish&&old?.code==='open')return;
  if(!publish){
    d.errors=contactErrors(d.data);
    const first=Object.keys(d.errors)[0];
    if(first){render();focusInvalid($('[name=listing-'+first+']'));return}
  }
  const updating=old?.code==='open';
  const i={...d.data,id:old?.id||'item-'+crypto.randomUUID(),owner:me.id,visible:true,code:publish?'open':'draft'};
  for(const k of ['title','text','location'])i[k]=i[k].trim();
  i.icon=({room:'DeskLamp',books:'BookOpen',study:'PenTool'})[i.group]||'PackageOpen';
  i.updated='04/03/2027 · 10:30';
  i.timeline=[...old?.timeline|| (old?[old.code]:[]),updating?'edited':i.code];
  if(updating)Object.assign(old,i);
  else{
    if(old)items.splice(items.indexOf(old),1);
    items.unshift(i);
  }
  changes.delete(id);storeItems();postFilter='';
  postNotice=publish?(updating?t('Đã cập nhật tin.','Listing updated.'):t('Đã đăng tin. Mọi người có thể nhắn tin cho bạn.','Published. Members can now message you.')):t('Đã lưu nháp. Chỉ bạn xem được tin này.','Draft saved. Only you can see this post.');
  if(old&&history.state?.previous==='posts/'+id)return history.back();
  history.replaceState({...history.state,postFilter},'','#posts/'+i.id);
  render();focusMain();
}
const hasContactInfo=v=>/\S+@\S+\.\S+|(?:\+84|0)(?:[ .-]?\d){9}\b/.test(v);
const contactMessage=()=>t('Bỏ email hoặc số điện thoại. Hãy liên hệ qua Hub.','Remove contact details. Use Hub messages.');
function contactErrors(i){
  const errors={};
  for(const k of ['title','location','text']){
    if(i[k]?.trim()&&hasContactInfo(i[k]))errors[k]=contactMessage();
  }
  return errors;
}
function listingErrors(i){
  const errors={};
  const missing={
    title:t('Nhập tên món đồ.','Enter the item name.'),
    group:t('Chọn nhóm đồ.','Select an item group.'),
    location:t('Nhập khu vực giao nhận.','Enter a pickup area.'),
    text:[t('Mô tả tình trạng món đồ.','Describe the item’s condition.'),
      t('Mô tả tình trạng món đồ và món bạn muốn đổi lấy.','Describe the item’s condition and what you want in return.'),
      t('Cho biết bạn cần món gì và muốn nhận bằng cách nào.','Describe what you need and how you’d like to receive it.')][i.kind]
  };
  for(const k of Object.keys(missing)){
    if(!i[k].trim())errors[k]=missing[k];
    else if(hasContactInfo(i[k]))errors[k]=contactMessage();
  }
  return errors;
}
function previewPost(){
  const id=currentId(),d=changes.get(id);
  if(!checkEditor(id,d)||d.reading)return;
  const i=d.data;
  d.errors=listingErrors(i);
  const first=Object.keys(d.errors)[0];
  if(first){
    render();
    focusInvalid($('[name=listing-'+first+']'));
    return;
  }
  const editing=ownItem(id)?.code==='open';
  confirm({title:t('Xem trước tin','Preview listing'),details:[
    [itemKind(i)+' · '+groupName(i),i.title],[t('Khu vực giao nhận','Pickup area'),i.location],[postFields()[i.kind],i.text]],
    label:editing?t('Lưu thay đổi','Save changes'):t('Đăng tin','Publish'),cancelLabel:t('Sửa lại','Edit')},()=>savePost(id,d,true));
  const body=$('#modal .oh-confirm-body');
  if(i.src)body.insertAdjacentHTML('afterbegin',`<img class="listing-picture" src="${esc(i.src)}" alt="${esc(i.title)}">`);
  body.insertAdjacentHTML('beforeend',ui('Choice',{name:'no-sale',label:t('Tôi xác nhận không mua bán hoặc thu phí.','I confirm this listing involves no sales or fees.')}));
  const agree=body.querySelector('input');
  agree.required=true;
  $('#modal [value=cancel]').formNoValidate=true;
  body.tabIndex=0;
  $('#modal [value=confirm]').disabled=true;
  agree.onchange=()=>$('#modal [value=confirm]').disabled=!agree.checked;
}
const nextCodes={draft:[],open:['reserved','completed','cancelled'],reserved:['open','completed','cancelled'],completed:[],cancelled:[]};
function managePost(i){
  const draft=i.code==='draft';
  const steps=i.timeline||[i.code];
  const notice=postNotice;postNotice='';
  const names={reserved:t('Đánh dấu đã hẹn','Mark reserved'),open:t('Mở lại','Reopen'),completed:t('Hoàn tất','Complete'),cancelled:t('Hủy tin','Cancel listing')};
  return `<div class="post-editor detail" data-id="${esc(i.id)}">${back()}
    <div class="tracking-head">${title(t('Quản lý tin','Manage listing'),'PackageOpen')}${jump('posts',postTitle())}</div>
    ${notice?ui('InlineAlert',{kind:'success',text:notice}):''}
    ${savedItems?'':ui('InlineAlert',{kind:'warning',text:t('Không lưu được tin trong trình duyệt. Thay đổi sẽ mất khi tải lại trang.','Tab storage unavailable. Posts will reset on reload.')})}
    <div class="post-layout">${itemDetail(i,true)}
    <aside class="oh-card post-controls">
      ${editable(i)?jump('items/'+i.id+'/edit',draft?t('Tiếp tục soạn','Continue editing'):t('Sửa tin','Edit listing'),draft?'primary':'outline','Pencil'):''}
      ${i.code==='reserved'?`<p class="meta">${t('Đang khóa sửa khi Đã hẹn. Chọn Mở lại nếu cần sửa nội dung.','Editing is locked while reserved. Select Reopen to edit details.')}</p>`:''}
      ${nextCodes[i.code].map((key,n)=>button('post-state-'+key,names[key],['primary','outline','text'][n])).join('')}
      <div class="post-history"><h2>${t('Lịch sử tin','Listing history')}</h2>
      ${steps.map(k=>k==='edited'?fact('Pencil',t('Đã chỉnh sửa','Edited')):ui('StatusBadge',{group:'item',code:k})).join(icon('ArrowRight'))}</div>
    </aside></div></div>`;
}
function transition(id,code){
  const old=ownItem(id);
  if(!old||!nextCodes[old.code].includes(code))return render();
  const version=snapshot(old),previous=old.code;
  const text=code==='open'?t('Tin sẽ nhận liên hệ trở lại.','Members can contact you again.'):code==='reserved'?t('Tin sẽ ẩn khỏi danh sách. Bạn có thể mở lại nếu lịch hẹn thay đổi.','The listing will no longer appear in search results. You can reopen it if plans change.'):t('Bạn không thể mở lại sau bước này. Hội thoại cũ vẫn được giữ.','This cannot be undone. Existing chats remain available.');
  confirm({title:code==='cancelled'?t('Hủy tin này?','Cancel this listing?'):t('Chuyển sang ','Change status to ')+postLabel(code)+'?',details:[[itemKind(old),old.title]],text,label:code==='cancelled'?t('Hủy tin','Cancel listing'):t('Xác nhận','Confirm'),cancelLabel:t('Quay lại','Back'),danger:code==='cancelled'},()=>{
    if(old!==ownItem(id)||snapshot(old)!==version){main.innerHTML=ownItem(id)?stalePost(id):blocked();return focusMain()}
    old.code=code;old.timeline=[...old.timeline||[previous],code];
    changes.delete(id);storeItems();render();focusMain();
  });
}

function itemResults({q,kind,group}=itemFilter){
  return items.filter(i=>available(i)&&(!kind||kind===i.kind+1)&&(!group||i.group===groups[group-1])
    &&norm(i.title+' '+i.text).includes(norm(q)));
}
function itemFilters(){
  const all=t('Tất cả','All');
  return `<form id="item-filters" class="job-query-bar" role="search" aria-label="${t('Tìm và lọc đồ cũ','Search and filter items')}">
    ${ui('TextField',{label:t('Tìm đồ cũ','Search items'),placeholder:t('Tên hoặc mô tả món đồ…','Item name or description…'),kind:'search',value:itemFilter.q,name:'item',instance:'items-query'})}
    ${select('kind',t('Loại tin','Listing type'),[all,...itemKinds()],itemFilter.kind)}
    ${select('group',t('Nhóm đồ','Item group'),[all,...groupNames()],itemFilter.group)}
    <div class="job-query-actions"><span class="meta" role="status" id="item-count">${resultCount(itemResults().length)}</span>
      ${button('clear-items',t('Xóa lọc','Reset'),'text')}</div></form>`;
}
function itemDetail(i,mine=false){
  if(!i?.visible||(!available(i)&&!mine))return blocked();
  return `<article class="oh-card item-sheet">
    ${ui('MediaPreview',{kind:'item',src:i.src,alt:i.alt?t(...i.alt):i.title,caption:i.alt?t('Ảnh minh họa','Sample photo'):t('Xem ảnh','View photo'),icon:i.icon,category:itemTone(i)})}
    <div class="oh-between"><strong class="item-kind">${esc(itemKind(i))} · ${esc(groupName(i)||t('Chưa chọn nhóm','No group yet'))}</strong>${ui('StatusBadge',{group:'item',code:i.code})}</div>
    <h2>${esc(i.title||untitled())}</h2>
    <div class="item-facts">${i.location?fact('MapPin',i.location):''}${fact('UserRound',byOwner(i.owner))}</div>
    <p>${esc(i.text)}</p>
    <div class="item-actions">${mine?'':i.owner===me.id?jump('posts/'+i.id,t('Quản lý tin','Manage listing'),'primary','PackageOpen'):
      canMessage(peers.find(p=>p.id===i.owner))?jump('messages/'+i.owner,t('Nhắn tin','Message'),'primary','MessagesSquare','items-message'):
      ui('InlineAlert',{kind:'warning',text:t('Không thể nhắn tin tới thành viên này.','Messaging is unavailable for this member.')})}${available(i)?shareControl():''}${!mine&&i.owner!==me.id?reportAction():''}</div></article>`;
}
function widerSearch(isJobs){
  const q=isJobs?filter.q:itemFilter.q;
  if(!norm(q))return null;
  const next=isJobs?{...filters(),q,sort:filter.sort}:{...itemDefaults(),q};
  const count=isJobs?results(next).length:itemResults(next).length;
  return count?{next,count}:null;
}
function split(isJobs,id){
  if(isJobs&&jobRangeInvalid())return '';
  if(isJobs&&scenario==='empty')return ui('InlineAlert',{text:t('Chưa có cơ hội đang mở.','No open opportunities yet.')})+jump('home',t('Trang chủ','Home'));
  if(isJobs&&id){
    const job=jobById(id);
    if(!job||(!open(job)&&!record(id)))return ui('AccessState',{kind:'unavailable'})+
      jump('opportunities',t('Về danh sách','Back to list'))+
      (record(id)?jump('applications/'+id,t('Xem hồ sơ','View application')):'');
    if(!open(job))return `<div class="detail narrow" data-id="${job.id}">${jobDetail(job)}</div>`;
  }
  if(!isJobs&&id&&!items.some(i=>i.id===id&&available(i)))return ui('AccessState',{kind:'unavailable'})+jump('items',t('Về danh sách','Back to list'));
  if(!isJobs&&!id&&!items.some(available))return ui('InlineAlert',{text:t('Chưa có tin đồ cũ đang mở.','No open listings yet.')})+jump('home',t('Trang chủ','Home'));
  const list=isJobs?results():itemResults();
  if(id&&!list.some(i=>i.id===id))return blocked();
  if(!list.length){
    const typed=norm(isJobs?filter.q:itemFilter.q);
    const wider=widerSearch(isJobs);
    const suggestion=wider?t('Giữ từ khóa và bỏ các điều kiện lọc để xem thêm kết quả.','Keep your search terms and remove the filters to see more results.'):typed?t('Thử từ khóa ngắn hơn hoặc kiểm tra chính tả.','Try a shorter search term or check the spelling.'):
      t('Thử bỏ một điều kiện hoặc chọn nhóm khác.','Try removing a filter or choosing another group.');
    return `<div id="no-results">${ui('ListState',{kind:'noResults',hint:suggestion,actionLabel:wider?t('Xem ','Show ')+resultCount(wider.count):''})}</div>`;
  }
  const selected=list.find(i=>i.id===id)||list[0];
  const rows=list.map(i=>isJobs?jobRow(i,false,i===selected):bind(ui('ItemRow',{...i,matchText:descriptionMatch(i,itemFilter.q),category:itemTone(i),label:itemKind(i)+' · '+groupName(i),owner:byOwner(i.owner),selected:mobile.matches?null:i===selected}),'items/'+i.id)).join('');
  const details=isJobs?jobDetail(selected):itemDetail(selected);
  return `<div class="master ${id?'opened':''}"><section class="list">${rows}</section>
    <section class="detail" data-id="${selected.id}">${details}</section></div>`;
}
function browse(isJobs,id){
  const name=isJobs?t('Cơ hội','Opportunities'):t('Đồ cũ','Item exchange');
  return `<div class="browse ${id?'opened':''}">${id?back():''}<div class="tools">${isJobs?title(name,'BriefcaseBusiness'):`<div class="post-heading">${title(name,'PackageOpen')}<div class="post-links">${jump('posts',postTitle(),'text')}${newPost()}</div></div>`}
    ${isJobs?jobFilters():itemFilters()}</div>
    <div id="results">${split(isJobs,id)}</div></div>`;
}
const sampleCV=hiring.active?'CV_'+me.name.replaceAll(' ','_')+'.pdf':'CV_Minh_Linh.pdf';
const appCV=a=>a?.cv?(a.cvName||sampleCV):'';
const appTime=e=>date(e.day,true)+' · '+e.time+' (UTC+7)';
const mayWithdraw=a=>a?.owner===me.id&&['submitted','reviewing'].includes(a.code);
function appEvents(a){
  if(a.events?.length)return a.events;
  const events=[{code:'submitted',day:a.day,time:a.time}];
  if(a.code!=='submitted')events.push({code:a.code});
  return events;
}
function addAppEvent(a,code){
  const events=appEvents(a);
  // The sample session starts on March 4, 2027 at 10:30 (UTC+7).
  const minute=30+events.length;
  a.events=[...events,{code,day:4,time:String(10+Math.floor(minute/60))+':'+String(minute%60).padStart(2,'0')}];
}
let notice;
function showRecord(id,message){
  drafts.delete(id);
  notice={id,message};
  if(route()==='edit'&&history.state?.previous==='applications/'+id)return history.back();
  history.replaceState({...history.state,filter},'','#applications/'+id);
  render();focusMain();
}
function staleRecord(id){
  showRecord(id,t('Hồ sơ đã thay đổi. Bản sửa chưa được lưu. Hãy xem lại phiên bản mới nhất.','Your application changed. Your edits were not saved. Review the latest version.'));
}
function application(a){
  if(!a||a.owner!==me.id||scenario==='expired')return blocked();
  const feedback=notice?.id===a.job?notice.message:'';notice=null;
  const j=jobById(a.job),editable=canSend(a.job,true);
  const lock=editable?'':a.code==='withdrawn'?t('Bạn đã rút hồ sơ. Bạn không thể nộp lại cho cơ hội này.','You withdrew this application and cannot reapply.'):
    a.code==='reviewing'?t('Hồ sơ đang được xem xét. Bạn không thể sửa nhưng vẫn có thể rút hồ sơ.','Your application is under review. You can still withdraw it, but you can’t edit it.'):
    a.code==='submitted'?restriction(j)+' '+t('Bạn vẫn có thể rút hồ sơ.','You can still withdraw.'):
    t('Đã có kết quả. Bạn không thể sửa hoặc rút hồ sơ.','A decision has been made. You can no longer edit or withdraw.');
  const timeline=appEvents(a).slice().reverse().map(e=>`<li>
    <strong>${esc(e.code==='edited'?t('Đã cập nhật hồ sơ','Application updated'):hubCatalog.states.application[e.code][+(lang==='en')])}</strong>
    <span class="meta">${esc(e.time?appTime(e):t('Chưa có thời điểm cập nhật','Update time unavailable'))}</span></li>`).join('');
  return `<div class="app-view">${back()}${title(t('Hồ sơ ứng tuyển','Application'))}
    ${feedback?ui('InlineAlert',{kind:'info',text:feedback}):''}
    ${j?hiring.demoLink('pool',j.id):''}
    <div class="application-layout">
    ${ui('Card',{band:true,tone:j?.category,icon:j?categories[j.category][2]:'FileText',title:j?.title||t('Tin không còn khả dụng','Post unavailable'),renderBody:()=>`
      <div class="app-body">
        ${j?fact('Building2',j.org):''}
        <div class="app-line">${ui('StatusBadge',{code:a.code})}<strong>UT-${esc(a.number)}</strong></div>
        <p class="meta">${t('Ngày nộp','Submitted')} · ${esc(appTime(a))}</p>
        ${lock?ui('InlineAlert',{kind:'info',text:lock}):''}
        ${text(t('Ứng viên','Applicant'),me.name+' · '+me.email,'UserRound')}
        ${text(t('Lời giới thiệu','Introduction'),a.intro?.trim()?a.intro:t('Không có','None'),'NotebookPen')}
        ${text('CV',appCV(a)||t('Không đính kèm','No attachment'),'FileText')}
        <div class="actions">${editable?jump('edit/'+j.id,hasDraft(j.id)?t('Sửa tiếp hồ sơ','Resume editing'):t('Sửa hồ sơ','Edit application'),'primary','Pencil'):''}
        ${mayWithdraw(a)?button('withdraw',t('Rút hồ sơ','Withdraw'),'text','Undo'):''}</div>
      </div>`})}
    <div class="record-side oh-card"><section class="app-history"><h2>${icon('Clock3')}${t('Lịch sử hồ sơ','Application history')}</h2>
      <ol>${timeline}</ol></section><div class="actions">${jump('applications',appTitle())}${j?jump('opportunities/'+j.id,t('Xem cơ hội','View opportunity'),'outline'):''}</div></div></div></div>`;
}
function canSend(id,editing){
  const a=record(id),j=jobById(id);
  return !!j&&scenario!=='expired'&&eligible(j)&&(editing?a?.code==='submitted':!a);
}
function cvError(d){
  if(d.error==='type')return t('Hãy lưu CV dưới dạng PDF rồi chọn tệp .pdf.','Save your CV as a PDF, then select the .pdf file.');
  if(d.error==='size')return t('Chọn tệp CV có nội dung và dung lượng tối đa 10 MB.','Choose a CV file that isn’t empty and is no larger than 10 MB.');
  if(d.error==='missing')return t('Chọn CV dạng PDF hoặc dùng CV mẫu để tiếp tục.','Choose a PDF or use the sample CV to continue.');
  return '';
}
const hideCVActions=d=>d.error==='missing'||(!d.error&&(!d.cv||d.sample));
function cvClearLabel(d){
  if(!d.error)return t('Bỏ tệp','Remove file');
  return d.cv?t('Giữ CV trước','Keep previous CV'):t('Bỏ tệp không hợp lệ','Discard invalid file');
}
function cvSummary(d){
  if(d.error&&d.cv)return t('Tệp trước vẫn được giữ','Previous file retained')+' · '+appCV(d);
  return d.cv?t('CV đã chọn','Selected CV')+' · '+appCV(d):'';
}
function apply(id,editing){
  const j=jobById(id),a=record(id);
  if(!canSend(id,editing)){
    drafts.delete(id);
    return a?application(a):blocked()+(j?ui('InlineAlert',{text:restriction(j)}) : '')+jump('opportunities',t('Tìm cơ hội','Find opportunities'),'outline');
  }
  if(!drafts.has(id))drafts.set(id,{version:a?.version||1,intro:a?.intro||'',cv:!!a?.cv,cvName:appCV(a),sample:!!a?.cv&&(a.sample??!a.cvName),error:''});
  const d=drafts.get(id);
  const file=ui('FileField',{name:'cvFile',pickerLabel:t('Chọn tệp PDF','Choose PDF'),kind:'cv',label:j.required?t('CV bắt buộc','CV required'):t('CV tùy chọn','Optional CV'),
    hint:t('Một tệp PDF, tối đa 10 MB. Bản mẫu chỉ ghi tên tệp.','One PDF up to 10 MB. This demo records only the filename.')});
  return `<div class="app-view"><div class="form-title">${back()}${title(editing?t('Sửa hồ sơ','Edit application'):t('Ứng tuyển','Apply'))}</div>
    <div class="application-layout form-layout">
    ${ui('Card',{band:true,tone:j.category,icon:categories[j.category][2],title:j.title,renderBody:()=>`<div class="app-body">
      ${fact('Building2',j.org)}
      ${fact('CalendarDays',t('Hạn nộp','Deadline')+' · '+deadlineText(j))}
      <div class="app-identity">${fact('UserRound',me.name+' · '+me.email)}</div>
    </div>`})}
    <section class="oh-card app-body">
      ${ui('TextField',{label:t('Lời giới thiệu (tùy chọn)','Introduction (optional)'),kind:'textarea',name:'intro',instance:'application-intro',value:d.intro})}
      <div class="app-file">
        ${d.error?file.replace('<input ','<input aria-invalid="true" ').replace('aria-describedby="','aria-describedby="cv-error '):file}
        ${ui('Choice',{name:'cv',label:t('Dùng CV mẫu','Use sample CV')+' · '+sampleCV,checked:d.sample})}
        <p id="cv-error" role="alert">${esc(cvError(d))}</p>
        <div class="app-line"><p id="cv-status" role="status">${esc(cvSummary(d))}</p>
          <span id="cv-clear" ${hideCVActions(d)?'hidden':''}>${button('clear-cv',cvClearLabel(d),'text')}</span></div>
      </div>
      <div class="actions">${button('review',t('Xem lại','Review'))}${button('cancel-app',discardLabel(id),'text')}</div>
      <p id="draft-hint" class="meta" role="status" ${changedDraft(id)?'':'hidden'}>${t('Quay lại vẫn giữ bản nháp. Tải lại hoặc đóng trang sẽ xóa nháp.','Going back keeps your draft. Reloading or closing the page clears it.')}</p>
    </section></div></div>`;
}
function discardLabel(id){
  if(!changedDraft(id))return t('Hủy','Cancel');
  return record(id)?t('Bỏ thay đổi','Discard edits'):t('Bỏ nháp','Discard draft');
}
function syncDraftHint(){
  const id=currentId(),hint=$('#draft-hint');
  const hidden=!changedDraft(id);
  if(hint&&hint.hidden!==hidden){
    hint.hidden=hidden;
    $('#cancel-app').textContent=discardLabel(id);
  }
}
function syncCV(d,focus=false){
  const file=$('[name=cvFile]'),sample=$('[name=cv]');
  if(!file||!sample)return;
  syncDraftHint();
  sample.checked=!!d.sample;
  const hint=file.closest('.oh-field').querySelector('.oh-meta').id;
  file.setAttribute('aria-describedby',hint+(d.error?' cv-error':''));
  if(d.error)file.setAttribute('aria-invalid','true');
  else file.removeAttribute('aria-invalid');
  $('#cv-error').textContent=cvError(d);
  $('#cv-status').textContent=cvSummary(d);
  $('#cv-clear').hidden=hideCVActions(d);
  $('#clear-cv').textContent=cvClearLabel(d);
  if(focus)file.focus();
}
function applicationInput(el,key){
  const d=drafts.get(key);
  if(!d||!['intro','cv','cvFile'].includes(el.name))return false;
  if(el.name==='intro'){d.intro=el.value;syncDraftHint();return true}
  if(el.name==='cvFile'){
    const f=el.files?.[0];
    if(!f)return true;
    el.value='';
    d.error=!/\.pdf$/i.test(f.name)||(f.type&&f.type!=='application/pdf')?'type':!f.size||f.size>10000000?'size':'';
    if(!d.error)Object.assign(d,{cv:true,cvName:f.name,sample:false});
  }else{
    Object.assign(d,{cv:el.checked,cvName:el.checked?sampleCV:'',sample:el.checked,error:''});
  }
  syncCV(d);
  return true;
}
function changedDraft(id){
  const draft=drafts.get(id),saved=record(id);
  return !!draft&&(draft.intro!==(saved?.intro||'')||appCV(draft)!==appCV(saved)||
    draft.sample!==Boolean(saved?.cv&&(saved.sample??!saved.cvName)));
}
function hasDraft(id){
  return changedDraft(id)&&canSend(id,!!record(id));
}
function draftLinks(){
  const pending=jobs.filter(j=>hasDraft(j.id));
  if(!pending.length)return '';
  return `<section class="drafts"><h2>${t('Hồ sơ đang viết','Unfinished applications')}</h2>
    <p class="meta">${t('Chỉ giữ bản nháp đến khi tải lại hoặc đóng trang.','Drafts are cleared when you reload or close this page.')}</p>
    ${pending.map(j=>jump((record(j.id)?'edit/':'apply/')+j.id,j.title,'text','Pencil')).join('')}</section>`;
}
function applicationClick(b,id){
  if(b.id==='cancel-app'){
    const saved=record(id);
    const discard=()=>{
      drafts.delete(id);
      if(history.state?.from)returnToList();
      else go(record(id)?'applications/'+id:'opportunities/'+id);
    };
    if(changedDraft(id)){
      confirm({title:t('Bỏ thay đổi?','Discard changes?'),danger:true,
        text:saved?t('Hồ sơ đã nộp sẽ được giữ nguyên.','Your submitted application will stay unchanged.'):
          t('Lời giới thiệu và lựa chọn CV trong bản nháp sẽ bị xóa.','Your draft introduction and CV selection will be cleared.'),
        cancelLabel:t('Tiếp tục sửa','Keep editing'),label:t('Bỏ thay đổi','Discard changes')},discard);
    }else discard();
    return true;
  }
  if(b.id!=='clear-cv')return false;
  const d=drafts.get(id);
  if(d){
    if(d.error&&d.cv)d.error='';
    else Object.assign(d,{cv:false,cvName:'',sample:false,error:''});
    syncCV(d,true);
  }
  return true;
}
function confirm(props,handler){
  const host=$('#modal');
  if(host.querySelector('dialog[open]'))return;
  const trigger=document.activeElement,where=location.href;
  host.innerHTML=ui('Dialog',props);
  const dialog=host.querySelector('dialog');
  dialog.addEventListener('close',()=>{
    if(!dialog.isConnected)return;
    dialog.remove();
    if(location.href!==where||!hiring.access.guard())return;
    if(trigger.isConnected)trigger.focus({preventScroll:true});
    if(dialog.returnValue==='confirm')handler();
  },{once:true});
  dialog.showModal();
  const body=dialog.querySelector('.oh-confirm-body');
  if(body.scrollHeight<=body.clientHeight)body.removeAttribute('tabindex');
}
function review(id,editing){
  const d=drafts.get(id),j=jobById(id),a=record(id);
  if(!d||!canSend(id,editing))return render();
  if(d.error||j.required&&!d.cv){
    d.error=d.error||'missing';syncCV(d,true);return;
  }
  const version=d.version;
  if(editing&&(a.version||1)!==version)return staleRecord(id);
  const data={intro:d.intro,cv:d.cv,cvName:appCV(d),sample:d.sample};
  confirm({title:t('Xem lại hồ sơ','Review application'),
    details:[
      [t('Cơ hội','Opportunity'),j.title],
      [t('Đơn vị nhận','Receiving unit'),j.org],
      [t('Người phụ trách','Recruiter'),j.contact],
      [t('Ứng viên','Applicant'),me.name+' · '+me.email],
      ['CV',data.cvName||t('Không đính kèm','No attachment')],
      [t('Lời giới thiệu','Introduction'),data.intro.trim()?data.intro:t('Không có','None')]
    ],
    text:t('Người tuyển xem được các thông tin trên trong bản mẫu. Bản mẫu không gửi hồ sơ thật hay tải tệp lên.','The demo recruiter can see these details. No real application is sent or file uploaded.'),
    cancelLabel:t('Quay lại sửa','Back to edit'),
    label:editing?t('Lưu thay đổi','Save changes'):t('Nộp hồ sơ','Submit application')},()=>{
    const latest=record(id);
    if(!canSend(id,editing)||drafts.get(id)!==d||jobById(id).required&&!data.cv){render();focusMain();return}
    if(editing){
      if(latest!==a||(latest.version||1)!==version)return staleRecord(id);
      addAppEvent(a,'edited');
      Object.assign(a,data,{version:version+1});
    }else{
      const number=Math.max(100,...applications.map(entry=>entry.number))+1;
      applications.unshift({job:id,owner:me.id,code:'submitted',day:4,time:'10:30',number,version:1,...data});
    }
    drafts.delete(id);
    persist();
    showRecord(id,editing?t('Đã lưu thay đổi.','Changes saved.'):t('Đã nộp hồ sơ mẫu.','Demo application submitted.'));
  });
}
function withdraw(id){
  const a=record(id);
  if(!mayWithdraw(a)||scenario==='expired')return render();
  confirm({title:t('Rút hồ sơ?','Withdraw application?'),danger:true,
    details:[[t('Hồ sơ','Application'),'UT-'+a.number],[t('Cơ hội','Opportunity'),jobById(id)?.title||t('Tin không còn khả dụng','Post unavailable')]],
    cancelLabel:t('Giữ hồ sơ','Keep application'),
    text:t('Bạn không thể nộp lại. Người tuyển sẽ mất quyền xem hồ sơ và CV.','You cannot reapply. The recruiter will lose access to your application and CV.'),
    label:t('Rút hồ sơ','Withdraw')},()=>{
      if(scenario!=='expired'&&record(id)===a&&mayWithdraw(a)){
        addAppEvent(a,'withdrawn');a.code='withdrawn';drafts.delete(id);persist();
      }
      render();focusMain();
    });
}

// Attach only an item ID. Resolve the owner, visibility and status at use time.
const itemForPeer=(peer,id)=>items.find(i=>i.id===id&&i.owner===peer&&i.visible&&!['hidden','draft'].includes(i.code));
// D06 and D08 are independent. No report leaves the prototype.

const reportAction=()=>button('report-post',t('Báo cáo','Report'),'text','Flag');
function blockMember(){
  const peer=peers.find(p=>p.id===currentId());
  if(route()!=='messages'||!peer||!peer.messages.length||peer.id===me.id)return;
  const unblocking=!!peer.blockedByMe;
  const label=unblocking?t('Bỏ chặn','Unblock'):t('Chặn','Block');
  confirm({title:label+' '+peer.name+'?',label,danger:!unblocking,text:unblocking?
    t('Bạn có thể nhắn lại nếu người này không chặn bạn và vẫn có quyền truy cập.','Messaging resumes if the member is active and has not blocked you.'):
    t('Cả hai sẽ không thể gửi tin nhắn cho nhau. Lịch sử trò chuyện vẫn được giữ.','Neither of you can send messages to the other. Your history stays available.')},()=>{
      if(!peers.includes(peer)||peer.id!==currentId()||!peer.messages.length||!!peer.blockedByMe!==unblocking)return render();
      peer.blockedByMe=!unblocking;
      render();$('#block-peer')?.focus();
    });
}
function reportSource(section,id,message){
  if(section==='messages'){
    const p=peers.find(p=>p.id===id&&p.id!==me.id);
    if(!p?.messages.includes(message)||message.outgoing||message.removed)return;
    const item=itemForPeer(id,message.itemId);
    return {details:[[p.name+' · '+message.time,message.text],...(item?[[t('Món đồ','Item'),item.title]]:[])]};
  }
  if(section==='items'){
    const i=items.find(v=>v.id===id&&available(v)&&v.owner!==me.id);
    if(i)return {src:i.src,details:[[itemKind(i)+' · '+groupName(i),i.title],[byOwner(i.owner),i.location],[t('Mô tả','Description'),i.text]]};
  }
  if(section==='opportunities'){
    const j=jobById(id);
    if(j&&j.owner!==me.id&&(open(j)||record(id)))return {src:j.image,details:[[j.org,j.title],[t('Mô tả','Description'),j.text],[t('Yêu cầu','Requirements'),j.requirements],[t('Quyền lợi','Benefits'),j.benefits],[t('Liên hệ','Contact'),[j.contact,j.email,j.extra].filter(Boolean).join(' · ')]]};
  }
}
function reportDialog(trigger){
  const section=route(),id=trigger.closest('.detail')?.dataset.id||currentId();
  const peer=peers.find(p=>p.id===id);
  const message=section==='messages'?peer?.messages[Number(trigger.dataset.report)]:null;
  const source=()=>reportSource(section,id,message);
  let evidence=source();
  if(!evidence)return render();
  const reasons=moderation.reasons();
  let reason=0,note='';
  function reviewEvidence(changed=false){
    const latest=source();
    if(!latest){render();focusMain();return}
    if(snapshot(latest)!==snapshot(evidence)){evidence=latest;changed=true}
    confirm({title:t('Xem lại báo cáo','Review report'),label:t('Gửi báo cáo','Submit report'),
      details:[...evidence.details,[t('Lý do','Reason'),reasons[reason]],...(note?[[t('Ghi chú','Note'),note]]:[])],
      text:t('Bản mẫu lưu bằng chứng và lý do bạn cung cấp. Gửi báo cáo không tự động ẩn nội dung hay chặn thành viên.','The demo saves the evidence and your reason for reporting. Reporting won’t automatically hide content or block anyone.')},()=>{
      const current=source();
      if(!current||snapshot(current)!==snapshot(evidence))return reviewEvidence(true);
      const number=moderation.file(section,id,reason,note,evidence,message);
      if(!number)return confirm({title:t('Chưa gửi được báo cáo','Could not save report'),text:t('Kiểm tra quyền xem nội dung và cài đặt lưu trữ của trình duyệt rồi thử lại.','Check your access to this content and your browser’s storage settings, then try again.'),label:t('Thử lại','Retry')},()=>reviewEvidence());
      confirm({title:t('Đã lưu báo cáo mẫu','Demo report saved'),text:t('Mã báo cáo ','Report ID ')+number,label:t('Đóng','Close')},()=>{});
      $('#modal [value=cancel]').hidden=true;
    });
    const body=$('#modal .oh-confirm-body');
    if(evidence.src)body.insertAdjacentHTML('afterbegin',`<img class="listing-picture" src="${esc(evidence.src)}" alt="${esc(evidence.details[0][1])}">`);
    if(changed)body.insertAdjacentHTML('afterbegin',ui('InlineAlert',{kind:'warning',text:t('Nội dung đã thay đổi. Hãy kiểm tra lại trước khi gửi.','Content changed. Review it again before submitting.')}));
    body.tabIndex=0;
  }
  confirm({title:t('Báo cáo vi phạm','Report a violation'),label:t('Xem lại','Review')},()=>reviewEvidence());
  const body=$('#modal .oh-confirm-body');
  body.innerHTML=ui('SelectField',{name:'reason',label:t('Lý do','Reason'),options:reasons,value:reasons[0]})+
    ui('TextField',{name:'explanation',kind:'textarea',label:t('Mô tả (bắt buộc nếu chọn Khác)','Details (required for Other)')});
  const select=body.querySelector('select'),input=body.querySelector('textarea');
  function update(){
    reason=select.selectedIndex;note=input.value.trim();
    $('#modal [value=confirm]').disabled=!reason||(reason===5&&!note);
  }
  body.oninput=update;update();select.focus();
}

const canMessage=p=>p&&p.id!==me.id&&p.active!==false&&!p.blocked&&!p.blockedByMe;
function openItemChat(id,peer){
  const item=itemForPeer(peer,id);
  if(!item||!available(item)||!canMessage(peers.find(p=>p.id===peer))){
    render();return;
  }
  const enter=()=>{
    if(!available(item)||itemForPeer(peer,id)!==item||!canMessage(peers.find(p=>p.id===peer)))return render();
    attachedItems.set(peer,id);
    go('messages/'+peer);
    $('[name=message]')?.focus();
  };
  if(messages.get(peer)?.trim()&&attachedItems.get(peer)!==id){
    confirm({title:t('Gắn món đồ vào bản nháp?','Attach item to draft?'),
      text:t('Giữ nội dung đang soạn và dùng thẻ “'+item.title+'” thay cho thẻ trước đó (nếu có).',
        'Keep the draft text and attach “'+item.title+'”, replacing any previous item.'),
      label:t('Gắn thẻ','Attach item')},enter);
  }else enter();
}
function itemTag(peer,id,editing=false){
  if(!id)return '';
  const item=itemForPeer(peer,id),valid=item&&available(item);
  const title=!item?esc(t('Tin không còn hiển thị','Listing no longer visible')):
    valid?jump('items/'+item.id,item.title,'text','ArrowUpRight'):`<strong>${esc(item.title)}</strong>`;
  const status=item?ui('StatusBadge',{group:'item',code:item.code}):'';
  const remove=editing?button('detach',t('Gỡ tin đính kèm','Detach listing'),'outline','X'):'';
  const warning=editing&&!valid?ui('InlineAlert',{kind:'attention',
    text:t('Tin không còn mở. Gỡ tin đính kèm để gửi lời nhắn.','This listing is no longer open. Detach it to send your message.')}):'';
  return `<div class="message-item"><div class="item-link">${title}</div>${status}${remove}${warning}</div>`;
}
function syncComposer(){
  const field=$('[name=message]');
  if(!field)return;
  const id=currentId(),tag=attachedItems.get(id),item=itemForPeer(id,tag);
  const stale=!!tag&&(!item||!available(item));
  const current=$('.compose-area .message-item');
  if(current&&stale&&!current.querySelector('.oh-alert'))current.outerHTML=itemTag(id,tag,true);
  field.form.querySelector('button').disabled=field.disabled||!field.value.trim()||stale;
}
function messageBubble(message,index){
  if(message.removed)return `<div class="bubble"><p class="meta">${t('Tin nhắn đã được gỡ.','Message removed.')}</p></div>`;
  return `<div class="bubble${message.outgoing?' sent':''}">${itemTag(currentId(),message.itemId)}${ui('MessageBubble',message)}
    <span class="meta">${esc(message.time)}${message.outgoing?'':ui('IconButton',{label:t('Báo cáo tin nhắn lúc ','Report message at ')+message.time,icon:'Flag',kind:'text'}).replace('<button ',`<button data-report="${index}" `)}</span></div>`;
}
const initials=p=>p.name.split(/\s+/).map(word=>word[0]).slice(-2).join('');
const memberInfo=p=>[p.role? t(...p.role):student(),p.unit].filter(Boolean).join(' · ');
function recipientResults(){
  const q=recipientQuery.trim();
  const name=norm(q);
  if(!name)return '';
  const found=peers.filter(p=>canMessage(p)&&
    (q.includes('@')?p.email?.toLowerCase()===q.toLowerCase():norm(p.name).includes(name)));
  if(!found.length)return `<p class="recipient-hint">${t('Không tìm thấy thành viên. Thử tên khác hoặc nhập đầy đủ email VinUni.','No members found. Try another name or enter a complete VinUni email address.')}</p>`;
  return found.map(p=>bind(ui('ConversationRow',{initials:initials(p),tone:p.tone,title:p.name,text:memberInfo(p)}),'messages/'+p.id)).join('');
}
function composeNew(){
  return `<div class="tracking compose-new">${back()}
    <div class="tracking-head">${title(t('Soạn tin','New message'),'Pencil')}</div>
    <form id="recipient-search" class="oh-card" role="search">
      ${ui('TextField',{kind:'search',name:'recipient',label:t('Người nhận','To'),placeholder:t('Tên hoặc email VinUni','Name or VinUni email'),value:recipientQuery})}
      <div class="recipient-results" aria-live="polite">${recipientResults()}</div>
      <p class="meta">${t('Bạn có thể nhập tên không dấu. Kiểm tra đơn vị để tránh nhắn nhầm người.','You can omit accents. Check the person’s unit before messaging.')}</p>
    </form></div>`;
}
function firstMessageDrafts(){
  const pending=peers.filter(p=>canMessage(p)&&!p.messages.length&&messages.get(p.id)?.trim());
  if(!pending.length)return '';
  return `<section class="message-drafts" aria-labelledby="draft-title">
    <h2 id="draft-title">${icon('Pencil')}${t('Tin nhắn chưa gửi','Unsent messages')}</h2>
    <p class="meta">${t('Bản nháp sẽ mất khi tải lại hoặc đóng trang.','Reloading or closing the page clears drafts.')}</p>
    <div class="inbox-rows">${pending.map(p=>bind(ui('ConversationRow',{
      initials:initials(p),tone:p.tone,title:p.name,text:messages.get(p.id).trim()
    }),'messages/'+p.id)).join('')}</div></section>`;
}
function inbox(id){
  return `<section class="inbox"><div class="tracking-head">${title(t('Tin nhắn','Messages'),'MessagesSquare')}${button('compose-new',t('Soạn tin','New message'),'primary','Pencil')}</div>
    <div class="inbox-rows">${peers.filter(p=>p.id!==me.id&&p.messages.length).map(p=>{
      const last=p.messages.at(-1);
      const draft=p.id!==id&&canMessage(p)&&messages.get(p.id)?.trim();
      const preview=Array.from(draft||last.text);
      const text=(draft?t('Nháp · ','Draft · '):last.outgoing?t('Bạn · ','You · '):'')+preview.slice(0,80).join('')+(preview.length>80?'…':'');
      return bind(ui('ConversationRow',{initials:initials(p),tone:p.tone,title:p.name,unread:p.unread,selected:id?p.id===id:null,text,time:last.time}),'messages/'+p.id);
    }).join('')||`<p class="recipient-hint">${t('Chưa có cuộc trò chuyện. Chọn Soạn tin để bắt đầu.','No conversations yet. Select New message to get started.')}</p>`}</div></section>`;
}
function chat(id){
  if(id==='new')return composeNew();
  if(!id)return '<div class="tracking mailbox-index">'+inbox()+firstMessageDrafts()+'</div>';
  const p=peers.find(p=>p.id===id);
  if(!p||p.id===me.id||(!p.messages.length&&!canMessage(p)))return blocked();
  p.unread=false;
  const composer=p.active===false?
    ui('InlineAlert',{kind:'warning',text:t('Tài khoản này không còn nhận tin nhắn.','This account can no longer receive messages.')}):
    ui('Composer',{buttonInstance:'messages-send',fieldInstance:'messages-compose',blocked:!canMessage(p),text:messages.get(id)||''});
  return `<div class="mailbox">${mobile.matches?'':inbox(id)}
    <section class="thread"><div class="thread-title">${back()}<div class="recipient-title"><span class="contact-mark" data-tone="${esc(p.tone)}" aria-hidden="true">${esc(initials(p))}</span><div>${mobile.matches?title(p.name):'<h2>'+esc(p.name)+'</h2>'}<p class="meta">${esc(memberInfo(p))}</p></div></div>
      ${p.messages.length?button('block-peer',p.blockedByMe?t('Bỏ chặn','Unblock'):t('Chặn','Block'),'text'):''}</div>
    <div class="oh-card conversation"><div class="thread-log" role="log" tabindex="0" aria-label="${t('Tin nhắn','Messages')}">${p.messages.map(messageBubble).join('')||`<div class="recipient-hint first-message"><span class="section-icon">${icon('MessagesSquare')}</span><strong>${t('Gửi tin nhắn đầu tiên cho ','Send your first message to ')}${esc(p.name)}</strong></div>`}</div>
    <div class="compose-area">${canMessage(p)?itemTag(id,attachedItems.get(id),true):''}
      ${composer}</div></div></section></div>`;
}
function content(page,id){
  if(scenario==='expired')return ui('AccessState',{kind:'expired'});
  if(scenario==='loading'||scenario==='error')return ui('ListState',{kind:scenario});
  const gate=hiring.roleGate(page,id);
  if(gate)return gate;
  switch(page){
    case 'roles':return hiring.rolePage();
    case 'admin':return admin.screen();
    case 'moderation':return moderation.screen();
    case 'home':return hiring.admin?admin.screen(true):hiring.moderator?moderation.screen(true):hiring.active?hiring.screen(true):home();
    case 'recruiting':return hiring.moderator&&!id?moderation.screen():hiring.screen();
    case 'opportunities':return browse(true,id);
    case 'items':return id==='new'||location.hash.endsWith('/edit')?postEditor(id):browse(false,id);
    case 'applications':return id?application(record(id)):tracking();
    case 'posts':{
      if(!id)return postsIndex();
      const held=items.find(i=>i.id===id&&i.owner===me.id&&i.moderationReason);
      if(held)return back()+ui('StatusBadge',{group:'item',code:'hidden'})+ui('InlineAlert',{kind:'warning',text:held.moderationReason});
      const own=ownItem(id);
      if(!own)return blocked();
      return managePost(own);
    }
    case 'apply':case 'edit':return apply(id,page==='edit');
    case 'messages':return chat(id);
    case 'personal':return `<div class="profile">
      <div class="tracking-head">${title(t('Cá nhân','Profile'),'UserRound')}${button('logout',t('Đăng xuất','Sign out'),'text','ArrowRight')}</div>
      <section class="identity"><div><h2>${esc(me.name)}</h2>${fact('GraduationCap',hiring.role())}${fact('Mail',me.email)}</div></section>
      ${hiring.entry()}${draftLinks()}<div class="profile-lists">${[true,false].map(isApps=>{
        const path=isApps?'applications':'posts';
        const hasRecords=isApps?scenario!=='empty'&&ownRecords(true,true).length:ownRecords(false,true).length||items.some(i=>i.owner===me.id&&i.moderationReason);
        return ui('Card',{band:true,tone:isApps?'internship':'job',icon:isApps?'ClipboardList':'PackageOpen',title:isApps?appTitle():postTitle(),renderBody:()=>`<div>${myList(isApps,true)}</div>`+
          (hasRecords?jump(path,isApps?t('Xem tất cả hồ sơ','View all applications'):t('Xem tất cả tin','View all posts'),'outline','ArrowRight','profile-'+path):'')});
      }).join('')}</div>${hiring.switcher()}</div>`;
    default:return blocked();
  }
}
// Keep short previews in view without trapping the bottom of long ones.
function pinPreview(panel){
  panel.classList.toggle('pinned',panel.offsetHeight+2*parseFloat(getComputedStyle(panel).scrollMarginTop)<=innerHeight);
}
const previewSize=new ResizeObserver(([entry])=>pinPreview(entry.target));
function watchPreview(){
  previewSize.disconnect();
  const panel=$('.master .detail');
  if(panel&&!mobile.matches){pinPreview(panel);previewSize.observe(panel)}
}
window.addEventListener('resize',watchPreview);
const paletteKey='oh.student.palette';
const root=document.documentElement;
try{
  if(sessionStorage.getItem(paletteKey)==='fresh')root.dataset.palette='fresh';
}catch{ /* Tab storage is optional for local previews. */ }
const narrowRail=matchMedia('(max-width:1110px)');
let compactRail=narrowRail.matches;
function setRail(compact){
  compactRail=compact;
  const rail=$('#header .oh-rail');
  if(!rail)return;
  rail.dataset.compact=String(compact);
  const toggle=rail.querySelector('.oh-rail-toggle');
  toggle.setAttribute('aria-expanded',String(!compact));
  toggle.setAttribute('aria-label',compact?toggle.dataset.expand:toggle.dataset.collapse);
  toggle.title=toggle.getAttribute('aria-label');
}
narrowRail.addEventListener('change',()=>setRail(narrowRail.matches));
$('#header').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!compactRail&&e.target.closest('.oh-rail')&&!e.target.value){
    setRail(true);
    $('.oh-rail-toggle').focus();
  }
});
$('#header').addEventListener('submit',e=>{
  if(!e.target.matches('.oh-rail-search'))return;
  e.preventDefault();
  go('opportunities',{...filters(),q:e.target.elements.sidebarQuery.value.trim()});
});
function renderHeader(active,page){
  $('#header').innerHTML=scenario==='expired'?'':ui('AppShell',{active,instance:page==='home'?'home-nav':null,current:hiring.admin?t('Quản trị','Admin'):hiring.user.grant?t('Đại diện','Representative'):hiring.moderator?t('Kiểm duyệt','Moderator'):hiring.role(),branded:true,palette:root.dataset.palette,initials:hiring.user.initials,dock:true,sidebar:true,displayName:hiring.user.name,compact:compactRail,unread:peers.some(p=>p.unread)});
  if(scenario==='expired')return;
  const multiple=hiring.roles().length>1;
  if(hiring.active||multiple){
    const work=hiring.active&&!history.state?.chooseRole?jump(hiring.workPath(),hiring.workspace(),'text',hiring.workIcon()):'';
    const roles=multiple&&page!=='roles'?jump('roles',t('Chuyển vai trò','Switch role'),'text','UserRoundCheck'):'';
    const demo=button('account-menu',multiple?t('Tài khoản mẫu','Demo accounts'):t('Đổi tài khoản mẫu','Switch demo account'),'text','Users');
    $('.oh-rail .oh-user').insertAdjacentHTML('beforebegin',`<div class="hire-nav">${work}${roles}${demo}</div>`);
    for(const action of document.querySelectorAll('.hire-nav button'))action.title=action.textContent;
  }
}
function switchPalette(button){
  const palette=button.dataset.paletteToggle;
  root.dataset.palette=palette;
  try{sessionStorage.setItem(paletteKey,palette)}catch{ /* Keep the in-memory selection. */ }
  const art=$('.community img');
  if(art)art.src=communityArt();
  renderHeader($('nav [aria-current]')?.dataset.section,route());
  $('[data-palette-toggle]').focus({preventScroll:true});
}
const communityArt=()=>root.dataset.palette==='classic'?'prototype/art/community.svg#classic':'prototype/art/community.svg';
function render(){
  hubSession.stamp();
  const page=route();
  const active=['posts','applications','edit'].includes(page)?'personal':page==='apply'?'opportunities':page;
  document.documentElement.lang=lang;
  main.innerHTML=content(page,currentId());
  if(page==='messages'){
    syncComposer();
    const log=$('.thread-log');
    if(log)log.scrollTop=log.scrollHeight;
  }
  syncFilterControls();
  watchPreview();
  renderHeader(active,page);
  $('footer').innerHTML=`<div class="demo-footer"><span>${t('Dữ liệu mẫu · 04/03/2027','Demo data · Mar 4, 2027')} · ${sessionAvailable?t('Hồ sơ lưu trong tab này','Applications saved in this tab'):t('Chỉ lưu đến khi tải lại','Resets on reload')}</span>
    ${scenario==='expired'?'':button('reset-demo',t('Đặt lại hồ sơ mẫu','Reset applications'),'text','RefreshCw')}</div>`;
  updateTitle();
}
function updateTitle(){
  const heading=$('.browse.opened .detail h2,.thread-title :is(h1,h2),.narrow .item-sheet h2')||$('main h1');
  document.title=(heading?.textContent||'VinUni')+' · Opportunity Hub';
}
function syncFilterControls(){
  for(const select of main.querySelectorAll('.hire-filters select,[name=applicationStatus],[name=postFilter],[name=opening-status]')){
    select.classList.toggle('chosen',select.selectedIndex>0);
  }
  const reset=$('#clear,#clear-items');
  for(const [id,selector] of [['reset-candidates','.hire-stats'],['case-reset','.mod-stats']]){
    const control=$('#'+id);
    if(!control)continue;
    const group=control.closest('.hire-filters');
    control.hidden=!group.querySelector('input').value&&!group.querySelector('select').selectedIndex&&!$(selector+' [aria-pressed=true]');
  }
  if(!reset)return;
  const active=reset.id==='clear'?filter:itemFilter;
  reset.disabled=!Object.entries(active).some(([key,value])=>
    key!=='expanded'&&(Array.isArray(value)?value.length:!!value));
  // The empty state already offers a full reset unless it can broaden the search.
  if($('#no-results')&&!widerSearch(reset.id==='clear'))reset.disabled=true;
  for(const select of reset.form.querySelectorAll('select')){
    select.classList.toggle('chosen',select.selectedIndex>0);
  }
}
function updateList(){
  history.replaceState({...history.state,filter,itemFilter},'','#'+route());
  $('.browse').classList.remove('opened');
  $('#back')?.remove();
  $('#results').innerHTML=split(route()==='opportunities');
  updateTitle();
  syncFilterControls();
  watchPreview();
}
function filterPosts(index){
  postFilter=postCodes[index];
  history.replaceState({...history.state,postFilter},'');
  $('[name=postFilter]').selectedIndex=index;
  $('.held-posts').hidden=!!postFilter;
  $('.tracking-list').innerHTML=myList(false);
  syncFilterControls();
  $('[name=postFilter]').focus();
}
main.addEventListener('change',e=>{
  if(e.target.name==='hire-image')return hiring.photo(e.target.files[0]);
  if(e.target.name==='postFilter')return filterPosts(e.target.selectedIndex);
  if(e.target.name==='listing-photo')return readPhoto(e.target.files[0],currentId(),changes.get(currentId()));
  if(e.target.name==='homeOrder'){
    homeSoonest=e.target.selectedIndex===1;
    history.replaceState({...history.state,homeSoonest},'');
    render();
    $('[name=homeOrder]').focus({preventScroll:true});
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.closest('dialog')||b.type==='submit')return;
  const id=currentId();
  if(b.matches('.oh-media[commandfor]')&&!('commandForElement' in b)){
    document.getElementById(b.getAttribute('commandfor'))?.showModal();
    return;
  }
  if(b.hasAttribute('data-palette-toggle'))return switchPalette(b);
  if(admin.click(b)||moderation.click(b)||hiring.click(b))return;
  if(b.matches('.oh-rail-toggle'))return setRail(!compactRail);
  if(b.matches('[data-rail-find]')){
    setRail(false);
    $('.oh-rail-search input').focus();
    return;
  }
  if(b.id==='logout'||b.hasAttribute('data-rail-logout'))return confirm({title:t('Đăng xuất khỏi Hub?','Sign out of the Hub?'),
    text:t('Nội dung chưa lưu và hội thoại mẫu trong bộ nhớ sẽ mất. Các tin và hồ sơ đã lưu vẫn được giữ trong tab.','Unsaved changes and in-memory demo chats will be lost. Saved posts and applications stay in this tab.'),
    label:t('Đăng xuất','Sign out'),danger:true},()=>hubSession.logout(lang));
  if(b.id==='block-peer')return blockMember();
  if(b.id==='report-post'||b.hasAttribute('data-report'))return reportDialog(b);
  if(b.id==='reset-post-filter')return filterPosts(0);
  if(b.id.startsWith('post-state-'))return transition(id,b.id.slice(11));
  if(b.closest('#listing-form')){
    const d=changes.get(id);
    if(!checkEditor(id,d))return;
    if(b.id==='save-listing')return savePost(id,d,false);
    if(b.id==='remove-photo'){
      delete d.reading;delete d.data.alt;delete d.errors.photo;d.data.src='';render();$('[name=listing-photo]').focus();return;
    }
    if(b.id.startsWith('listing-kind-')){
      d.data.kind=Number(b.id.at(-1));render();$('#'+b.id).focus();return;
    }
  }
  if(applicationClick(b,id)||filterClick(b))return;
  if(b.id==='share')return shareListing();
  if(b.closest('.message-item')&&b.dataset.go){
    const item=itemForPeer(id,b.dataset.go.split('/')[1]);
    if(!item||!available(item))return render();
  }
  if(b.id==='detach'){
    attachedItems.delete(id);
    b.closest('.message-item').remove();
    syncComposer();
    $('[name=message]').focus();
    return;
  }
  if(b.closest('.message-drafts')&&!canMessage(peers.find(p=>p.id===b.dataset.go?.split('/')[1]))){
    render();focusMain();return;
  }
  if(b.closest('.recipient-results')&&!canMessage(peers.find(p=>p.id===b.dataset.go?.split('/')[1]))){
    $('.recipient-results').innerHTML=recipientResults();$('[name=recipient]').focus();return;
  }
  if(b.closest('.item-sheet')&&b.dataset.go?.startsWith('messages/')){
    return openItemChat(b.closest('.detail').dataset.id,b.dataset.go.split('/')[1]);
  }
  if(b.id==='all-status'){statusFilter='';render();$('[name=applicationStatus]')?.focus();return}
  if(b.id==='reset-demo')return confirm({title:t('Đặt lại hồ sơ mẫu?','Reset applications?'),
    text:t('Các thay đổi và bản nháp ứng tuyển trong kịch bản này sẽ bị xóa.','Changes and application drafts in this scenario will be cleared.'),
    label:t('Đặt lại','Reset'),danger:true},()=>{
      applications.splice(0,applications.length,...structuredClone(initialApplications));
      drafts.clear();persist();statusFilter='';filter=filters();searchDraft='';homeSoonest=false;
      history.replaceState({},'','#home');render();focusMain();
    });
  if(b.id.startsWith('category-'))return go('opportunities',{...filters(),category:b.id.slice(9),sort:+homeSoonest});
  if(b.hasAttribute('data-language')){
    lang=t('en','vi');
    const url=new URL(location.href);
    url.searchParams.set('lang',lang);
    history.replaceState(history.state,'',url.href);
    render();$('[data-language]').focus({preventScroll:true});return;
  }
  if(b.dataset.section||b.dataset.go){
    const path=b.dataset.section||b.dataset.go;
    go(path);return;
  }
  if(b.closest('.oh-empty')&&!b.closest('#no-results')){
    const expired=scenario==='expired';
    scenario='';history.replaceState(history.state,'',location.pathname+location.hash);
    if(expired)go('home');else{render();focusMain()}
    return;
  }
  if(b.closest('#no-results')){
    const wider=widerSearch(route()==='opportunities');
    if(wider){
      go(route(),wider.next);
      $('.list button')?.focus();
      return;
    }
  }
  if(b.id==='clear'||b.id==='clear-items'||b.closest('#no-results')){
    if(route()==='items')itemFilter=itemDefaults();
    else filter=filters();
    history.replaceState({...history.state,filter,itemFilter},'','#'+route());render();$('input[type=search]')?.focus();return;
  }
  switch(b.id){
    case 'compose-new':go('messages/new');break;
    case 'back':returnToList();break;
    case 'apply':{
      const key=$('.detail').dataset.id;
      go((record(key)?'applications/':'apply/')+key);break;
    }
    case 'review':review(id,route()==='edit');break;
    case 'withdraw':withdraw(id);break;
  }
});
main.addEventListener('input',e=>{
  const el=e.target,key=currentId();
  if(admin.input(el)||moderation.input(el)||hiring.input(el)){if(el.closest('.hire-filters'))syncFilterControls();return}
  if(el.closest('#listing-form')){
    if(el.type==='file')return;
    const d=changes.get(key),k=el.name.slice(8);
    if(!checkEditor(key,d))return;
    d.data[k]=k==='group'?groups[el.selectedIndex-1]||'':el.value;
    if(d.errors[k]){
      delete d.errors[k];el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');
      el.closest('.oh-field').querySelector('[role=alert]')?.remove();
    }
    return;
  }
  if(el.closest('#filters'))return filterInput(el);
  if(applicationInput(el,key))return;
  switch(el.name){
    case 'q':searchDraft=el.value;break;
    case 'item':case 'kind':case 'group':
      if(el.name==='item')itemFilter.q=el.value;
      else itemFilter[el.name]=el.selectedIndex;
      $('#item-count').textContent=resultCount(itemResults().length);
      updateList();break;
    case 'applicationStatus':
      statusFilter=statusKeys[el.selectedIndex];
      history.replaceState({...history.state,statusFilter},'');
      $('.tracking-list').innerHTML=myList(true);syncFilterControls();break;
    case 'recipient':
      recipientQuery=el.value;
      recipientSearches.set(history.state?.recipientVisit,recipientQuery);
      $('.recipient-results').innerHTML=recipientResults();break;
    case 'message':messages.set(key,el.value);syncComposer();break;
  }
});
// Enter moves from a live search to its results, leaving decisions to the user.
const searchResults={
  'candidate-query':['#hire-results button','#reset-candidates'],
  'case-query':['#mod-results button','#case-reset'],
  'admin-search':['.admin-results button']
};
main.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||!Object.hasOwn(searchResults,e.target.name))return;
  e.preventDefault();
  const [result,reset]=searchResults[e.target.name];
  const target=$(result)||(reset&&$(reset));
  if(target&&!target.hidden){
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  }
});
main.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='mod-decision')return moderation.submit();
  if(e.target.id==='hire-form')return hiring.submit(true);
  if(e.target.id==='listing-form')return previewPost();
  if(route()==='home'){go('opportunities',{...filters(),q:searchDraft.trim(),sort:+homeSoonest});return}
  if(e.target.id==='recipient-search'){
    $('.recipient-results').innerHTML=recipientResults();
    $('.recipient-results button')?.focus();
    return;
  }
  if(e.target.id==='item-filters')return $('.list button,#no-results button')?.focus();
  if(e.target.id==='filters'){
    if(jobRangeInvalid())return $('[name=to]').focus();
    if(filter.expanded)return filterClick($('#filter-apply'));
    return $('.list button,#no-results button')?.focus();
  }
  if(route()!=='messages')return;
  const peer=peers.find(p=>p.id===currentId()),message=messages.get(currentId())?.trim();
  if(!canMessage(peer))return render();
  if(!message)return;
  const itemId=attachedItems.get(peer.id),item=itemForPeer(peer.id,itemId);
  if(itemId&&(!item||!available(item))){
    render();
    $('#detach')?.focus();
    return;
  }
  peer.messages.push({text:message,outgoing:true,time:'10:30',itemId});
  messages.delete(peer.id);
  attachedItems.delete(peer.id);
  $('.compose-area .message-item')?.remove();
  peers.splice(peers.indexOf(peer),1);
  peers.unshift(peer);
  const sidebar=$('.mailbox .inbox');
  if(sidebar)sidebar.outerHTML=inbox(peer.id);
  const log=$('.thread-log');
  for(const [index,entry] of peer.messages.slice(0,-1).entries()){
    if(entry.itemId)log.children[index].outerHTML=messageBubble(entry,index);
  }
  log.querySelector('.recipient-hint')?.remove();
  log.insertAdjacentHTML('beforeend',messageBubble(peer.messages.at(-1)));
  const field=$('[name=message]');
  field.value='';
  syncComposer();
  field.focus();
  log.scrollTop=log.scrollHeight;
  field.form.scrollIntoView({block:'nearest'});
});
mobile.addEventListener('change',()=>{
  const search=$('main .oh-search input');
  if(search)search.placeholder=mobile.matches?t('Tìm cơ hội…','Find opportunities…'):t('Tìm cơ hội, đơn vị…','Search opportunities or units…');
  const sharing=$('.campus-sharing');
  if(sharing){
    const path=sharing.contains(document.activeElement)?document.activeElement.dataset.go:null;
    sharing.outerHTML=campusSharing();
    if(path)$('.campus-sharing [data-go="'+CSS.escape(path)+'"]')?.focus({preventScroll:true});
  }
  if(!$('.browse,.mailbox,.tracking'))return;
  const active=document.activeElement;
  const {name,id}=active;
  const path=active.dataset.go;
  const caret=active.selectionStart;
  render();
  const target=path?[...main.querySelectorAll('[data-go]')].find(el=>el.dataset.go===path):
    id?document.getElementById(id):name?main.querySelector('[name="'+CSS.escape(name)+'"]'):null;
  if(target&&main.contains(target)){
    target.focus({preventScroll:true});
    if(caret!=null)target.setSelectionRange(caret,caret);
  }
});
render();
if(scenario==='loading')setTimeout(()=>{scenario='';render()},900);
})();
