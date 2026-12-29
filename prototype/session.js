// UF01 · Offline SSO simulation. No real credentials or external redirect.
window.hubSession=(()=>{
'use strict';
const url=new URL(location.href),params=url.searchParams;
const key='oh.demo.session',memberKey='oh.demo.member',paletteKey='oh.student.palette';
const $=s=>document.querySelector(s);
function read(k){try{return sessionStorage.getItem(k)}catch{return null}}
function save(k,v){try{sessionStorage.setItem(k,v);return true}catch{return false}}
const session=read(key);
const signedOut=session==='out';
const stale=performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&session&&history.state?.sessionId!==session;
const entry=params.get('state');
// Opening the prototype itself always starts at the account chooser.
const start=!entry&&!params.get('account')&&!url.hash;
let mode=start||signedOut||stale?'login':entry==='expired'?'expired':entry==='login'||url.hash==='#login'?'login':null;
const accounts=[
 ['student','ml','Minh Linh','student'],['faculty','staff0','Nguyễn Ngọc Anh','faculty'],
 ['staff','staff6','Trần Hải Nam','staff'],['reviewer','demo-review','Thu Hà','staff'],
 ['backup','demo-backup','Minh Đức','staff'],['admin','admin01','Phạm Quỳnh Chi','staff'],
 ['deputy','staff20','Lê Hồng Phúc','staff'],['mentor','staff21','Đỗ Mai An','faculty'],
 ['former','sv02','Vũ Hà My','student'],['club','sv03','Lê Gia Hân','student'],
 ['advisor','staff22','Phan Minh Tú','staff']
];
const identities=accounts.map(([key])=>key);
// Keep one person per primary role. Secondary identities remain available to
// permissions, handover and conflict scenarios through explicit demo links.
function samples(assigned){
 const seen=new Set(),result=[];
 for(const key of ['student','faculty','advisor','reviewer','admin','club','staff','backup','deputy','mentor','former']){
   const [,id,name,base]=accounts.find(row=>row[0]===key);
   const roles=['admin','moderator','rep'].filter(type=>assigned({id},type)).concat(base);
   if(seen.has(roles[0]))continue;
   seen.add(roles[0]);
   result.push({key,id,name,roles});
 }
 return result;
}
function loginSamples(){
 let events=[];
 try{const data=JSON.parse(read('oh.access.v1.default'));if(Array.isArray(data))events=data}catch{}
 const {assigned}=demoAccess(events);
 return samples(assigned);
}
const loginAccounts=mode?loginSamples():[];
function accountOptions(){
 return loginAccounts.map(({id,name,roles})=>{
   const captions=roles.map(type=>t(...demoAccess.labels[type]));
   const club=id==='sv03'&&roles.includes('rep');
   const label=club?t('Đại diện CLB','Club rep'):captions[0];
   return {label:label+' · '+name,summary:name+' · '+captions.join(', ')+(club?' · '+demoAccess.club:'')};
 });
}
function showRoles(){
 const description=$('#sso-roles');
 if(!description)return;
 const option=accountOptions()[selected];
 description.hidden=!option;
 description.textContent=option?.summary||'';
}
const current=session&&!signedOut?read(memberKey):null;
const requested=params.get('account')?.split('-')[0]||current;
let selected=signedOut?0:Math.max(0,loginAccounts.findIndex(row=>row.key===requested));
let lang=params.get('lang')==='en'?'en':'vi',help=false;
const t=(vi,en)=>lang==='vi'?vi:en;
const ui=(name,props)=>OH.render(name,props,lang);
const btn=(id,label,kind='outline',icon)=>ui('Button',{id,label,kind,icon});
const root=document.documentElement;
function clear(){
 for(const node of document.querySelectorAll('#header,#modal,#ecosystem-bar,main,footer'))node.replaceChildren();
 document.title='Opportunity Hub';
}
function changePage(target,state={}){
 clear();
 history.replaceState(state,'',target.href);
 location.reload();
}
function logout(language){
 const target=new URL(location.href);
 target.search='';target.searchParams.set('lang',language);target.hash='login';
 save(memberKey,'');save(key,'out');
 changePage(target);
}
function authenticate(){
 if(selected>=loginAccounts.length){
   mode=['external','inactive','unknown','cancel','error'][selected-loginAccounts.length];
   return draw();
 }
 const id=crypto.randomUUID();
 if(!save(memberKey,loginAccounts[selected].key)||!save(key,id)){mode='storage';return draw()}
 const target=new URL(location.href);
 target.search='';target.searchParams.set('account',loginAccounts[selected].key);
 target.searchParams.set('lang',lang);
 if(!/^#(?:home|personal|roles|admin|moderation|recruiting|applications|apply|edit|posts|items|opportunities|messages)(?:\/[a-z0-9-]+)*$/i.test(target.hash))target.hash='home';
 changePage(target,{sessionId:id,afterLogin:true});
}
function draw(){
 root.lang=lang;
 const fresh=root.dataset.palette==='fresh';
 const choices=[...accountOptions().map(x=>x.label),...[t('Ngoài VinUni','External account'),t('Tài khoản hết hiệu lực','Inactive account'),t('Chưa xác minh vai trò','Unverified role'),t('Hủy tại SSO','Cancel at SSO'),t('Lỗi kết nối','Connection error')]];
 const problems={
  external:t('Chỉ thành viên VinUni mới có thể truy cập Hub. Hãy chọn tài khoản VinUni.','Only VinUni members can access the Hub. Choose a VinUni account.'),
  inactive:t('Tài khoản đã hết hiệu lực. Chọn tài khoản VinUni đang hoạt động.','This account is inactive. Choose an active VinUni account.'),
  unknown:t('Chưa xác minh được vai trò của bạn. Nếu lỗi tiếp diễn, liên hệ bộ phận CNTT qua MyVinUni.','We couldn’t verify your role. If this continues, contact IT through MyVinUni.'),
  cancel:t('Bạn đã hủy đăng nhập. Liên kết vẫn được giữ.','Sign-in cancelled. Your destination is saved.'),
  error:t('Không thể kết nối với VinUni SSO. Kiểm tra kết nối mạng rồi thử lại.','Can’t reach VinUni SSO. Check your connection and try again.'),
  storage:t('Hãy cho phép trình duyệt lưu phiên rồi thử lại.','Enable browser session storage and try again.')
 };
 const denied=['external','inactive','unknown'].includes(mode);
 const title=denied?t('Không thể truy cập','Access unavailable'):t('Đăng nhập VinUni','VinUni sign-in');
 const info=t('Mô phỏng SSO · Không nhập mật khẩu thật.','Simulated SSO · No real passwords.');
 const prompt=t('Chọn tài khoản hoặc tình huống mẫu','Choose a demo account or scenario');
 document.title=title+' · Opportunity Hub';
 $('#header').innerHTML=`<div class="session-bar"><strong>Opportunity Hub</strong><div>${btn('session-theme',fresh?t('Tươi trẻ','Fresh'):t('Cổ điển','Classic'),'text','Paint')}${btn('session-lang',t('EN','VI'),'text','Globe')}</div></div>`;
 $('main').innerHTML=`<section class="hiring role-page session-panel"><div class="hire-hero"><div>
 <p class="meta">MyVinUni · Opportunity Hub</p><h1>${title}</h1>
 <p>${url.hash&& !['#login','#home'].includes(url.hash)?t('Sau khi đăng nhập, bạn sẽ trở lại liên kết nếu có quyền truy cập.','After sign-in, you’ll return to your link if you have access.'):t('Khám phá cơ hội và sẻ chia đồ dùng trong cộng đồng VinUni.','Explore opportunities and share items with the VinUni community.')}</p></div></div>
 <div class="oh-card hire-card">
 ${mode==='expired'?ui('AccessState',{kind:'expired'}):`${problems[mode]?ui('InlineAlert',{kind:'warning',text:problems[mode]}):''}
 ${ui('SelectField',{name:'sso-account',label:prompt,options:choices,value:choices[selected]})}
 <p class="meta" id="sso-roles" role="status"></p>
 ${btn('sso-continue',t('Tiếp tục với VinUni SSO','Continue with VinUni SSO'),'primary','ArrowRight')}
 <p class="meta">${info}</p>`}
 ${btn('sso-help',help?t('Ẩn hướng dẫn','Hide help'):t('Cần hỗ trợ đăng nhập?','Need help signing in?'),'text')}
 ${help?ui('InlineAlert',{kind:'info',text:t('Chọn tài khoản nội bộ đang hoạt động. Nếu vẫn gặp lỗi, liên hệ bộ phận hỗ trợ CNTT của VinUni qua MyVinUni.','Choose an active internal account. If the issue persists, contact VinUni IT support through MyVinUni.')}):''}
 </div></section>`;
 showRoles();
 $('#sso-help').setAttribute('aria-expanded',String(help));
 $('main').focus({preventScroll:true});
}
if(mode){
 if(read(paletteKey)==='fresh')root.dataset.palette='fresh';
 draw();
 document.addEventListener('change',e=>{
   if(e.target.name!=='sso-account')return;
   selected=e.target.selectedIndex;
   if(mode==='login')return showRoles();
   // The previous warning describes the previous selection only.
   mode='login';
   draw();
   $('[name=sso-account]').focus({preventScroll:true});
 });
 document.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.id==='sso-continue')return authenticate();
   if(b.id==='session-lang')lang=t('en','vi');
   else if(b.id==='session-theme'){
     root.dataset.palette=root.dataset.palette==='fresh'?'classic':'fresh';save(paletteKey,root.dataset.palette);
   }else if(b.id==='sso-help')help=!help;
   else if(mode==='expired')mode='login';
   else return;
   draw();if(b.id)document.getElementById(b.id)?.focus();
 });
 window.addEventListener('popstate',()=>location.reload());
}else{
 window.addEventListener('pagehide',event=>{if(event.persisted)clear()});
 window.addEventListener('pageshow',event=>{if(event.persisted&&read(key)!==session)location.reload()});
}
if(!mode&&session&&identities.includes(requested)&&requested!==current)save(memberKey,requested);
return {samples,locked:!!mode,member:current,logout,stamp(){
 if(session&&history.state?.sessionId!==session)history.replaceState({...history.state,sessionId:session},'');
}};
})();
