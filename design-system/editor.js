(() => {
'use strict';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const {escape:esc,icon}=OH;
const groups=hubEditorFields;
const fields=Object.assign({},...Object.values(groups));
const slots=hubCatalog.instances;
const localGroups={};
for(const [key,{parent}] of Object.entries(hubCatalog.instanceTokens)){
  const id=key.split('.')[1];
  const spec=[...fields[parent].slice(0,-1),{inherit:parent}];
  fields[key]=spec;
  (localGroups[id]??={})[key]=spec;
}
const keys=Object.keys(fields);
const serverURL='http://127.0.0.1:4179/design-system/editor.html';
const offline=location.protocol==='file:';
const media=matchMedia('(max-width:820px)');
let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'vi';
let tokens={...hubCatalog.tokens,...hubCatalog.instanceTokens}, revision='', prior={}, draft={}, undo=[], redo=[], invalid=new Set();
let device=media.matches?390:1280, screen='home', zoom=0, comparing=false, busy=false;
let notifyTimer, batch=null;
media.addEventListener('change',()=>{device=media.matches?390:1280;$('#d'+device)?.click()});
const t=(vi,en)=>lang==='en'?en:vi;
const title=k=>t(...fields[k]);
const ui=(name,props)=>OH.render(name,props,lang);
const action=(id,label,kind='text',icon)=>ui('Button',{id,kind,label,icon});
const tool=(id,glyph,label,selected)=>ui('IconButton',{id,label,kind:'text',icon:glyph,selected});
const entries=Object.entries;
const editCount=()=>Object.keys(draft).length;
const names={
  colors:['Paint','Màu sắc','Colors'],
  type:['TypeStyle','Kiểu chữ','Typography'],
  space:['Spacing','Khoảng cách','Spacing'],
  radius:['Corners','Bo góc','Corner radius'],
  sizes:['SlidersHorizontal','Kích thước','Sizing']
};
const palettes=[
  ['Đỏ VinUni','VinUni red','#C83538','#AD292E','#902328'],
  ['Cam đất','Rust','#AF4618','#96370F','#762C10'],
  ['Xanh ngọc','Teal','#087461','#095F51','#05483D'],
  ['Xanh dương','Blue','#155AC4','#114AA2','#0F3979'],
  ['Tím','Violet','#6A41B8','#563399','#44277D'],
  ['Xanh navy','Navy','#192F59','#122138','#0C1728']
];
const screens={
  home:['Trang chủ sinh viên','Student home'],
  opportunities:['Cơ hội','Opportunities'],
  'opportunities/urban':['Chi tiết cơ hội','Opportunity details'],
  applications:['Ứng tuyển của tôi','My applications'],
  posts:['Tin của tôi','My posts'],
  items:['Đồ cũ','Campus exchange'],
  messages:['Tin nhắn','Messages'],
  personal:['Cá nhân','Profile'],
  components:['Thư viện thành phần','Component library']
};
let writing=new URLSearchParams(location.search).get('mode')==='text';
const copyKeys=[];
for(const [id,[,vi,en]] of entries(hubCopy)){
  for(const locale of ['vi','en']){
    const key='copy.'+locale+'.'+id;
    copyKeys.push(key);
    fields[key]=[vi,en];
    tokens[key]={type:'text',value:locale==='vi'?vi:en};
  }
}
const isCopy=k=>copyKeys.includes(k);
const onlyCopy=()=>editCount()>0&&Object.keys(draft).every(isCopy);
const raw=(k,v)=>isCopy(k)?v:tokens[k].type==='dimension'?parseInt(v,10):v.replace(/^"|"$/g,'');
const format=(k,v)=>tokens[k].type==='dimension'?v+'px':tokens[k].type==='fontFamily'&&v!=='system-ui'?JSON.stringify(v):v;
const base=k=>raw(k,tokens[k].value);
const families={
  button:['Nút bấm','Button'],card:['Thẻ nội dung','Card'],nav:['Thanh điều hướng','Navigation'],
  field:['Trường nhập liệu','Input field'],row:['Hàng dữ liệu','Data row'],thumb:['Ảnh thu nhỏ','Thumbnail'],
  badge:['Nhãn trạng thái','Status badge'],chat:['Bong bóng tin nhắn','Message bubble']
};
const variants={
  button:['Tất cả nút','All buttons'],primary:['Chính','Primary'],accent:['Nổi bật','Accent'],secondary:['Phụ','Secondary'],
  outline:['Viền','Outline'],text:['Văn bản','Text'],danger:['Nguy hiểm','Danger']
};
const states={
  normal:['Mặc định','Default'],hover:['Rê chuột','Hover'],pressed:['Nhấn','Pressed'],
  focus:['Tiêu điểm','Focus'],disabled:['Vô hiệu hóa','Disabled'],loading:['Đang tải','Loading']
};
const family=key=>Object.hasOwn(variants,key)?'button':key;
const componentName=key=>t(...families[family(key)])+(key!==family(key)?' · '+t(...variants[key]):'');
const componentNames=()=>Object.fromEntries(Object.keys({...families,...variants}).map(key=>[key,componentName(key)]));
let components=new URLSearchParams(location.search).get('mode')==='components',picking=components;
let selection='primary',sampleState='normal',lastVariant='primary',lastGlobal='colors';
let slot='',local=false;
const isLocal=k=>k.startsWith('instance.');
const slotLabel=id=>t(...slots[id].slice(1));
const onlyLocal=()=>editCount()>0&&Object.keys(draft).every(isLocal);
const scopeFields=()=>local?localGroups[slot]:groups[selection];
const custom=k=>k in draft?draft[k]!==null:!tokens[k].ref;
const overrides=id=>Object.keys(localGroups[id]||{}).filter(custom);
const eligible=(id,key)=>Object.hasOwn(slots,id)&&slots[id][0]===key?id:'';
function setSlot(id,own=false){
  slot=id;local=!!id&&own;
}
function syncScope(){
  const bar=$('#instance-scope');
  if(!bar)return;
  bar.hidden=!slot;
  if(!slot)return;
  const n=overrides(slot).length;
  $('#slot-name').textContent=slotLabel(slot);
  $('#slot-badge').textContent=n?t(`${n} thuộc tính riêng`,`${n} overridden`):t('Kế thừa','Inherited');
  $('#scope-shared').setAttribute('aria-pressed',String(!local));
  $('#scope-instance').setAttribute('aria-pressed',String(local));
  $('#scope-instance').title=slotLabel(slot);
  if(local)$('#reset-instance').disabled=!n&&!invalid.size;
}
const inherited=k=>fields[k]?.at(-1)?.inherit;
function resolve(k,changes=draft){
  if(Object.hasOwn(changes,k))return changes[k]===null?resolve(inherited(k),changes):changes[k];
  return tokens[k].ref?resolve(tokens[k].ref,changes):base(k);
}
function scopeTitle(k){
  if(isCopy(k))return t('Nội dung','Text')+' · '+k.split('.')[1].toUpperCase()+' · '+title(k);
  if(isLocal(k))return slotLabel(k.split('.')[1])+' · '+title(k);
  const owner=Object.keys(groups).find(key=>!names[key]&&k in groups[key]);
  return (owner?componentName(owner)+' · ':'')+title(k);
}
function choose(id,label,items,value){
  return `<label class="choose">${label}<select id="${id}" aria-label="${label}">${entries(items).map(([key,name])=>
    `<option value="${key}"${value===key?' selected':''}>${t(...name)}</option>`).join('')}</select></label>`;
}
function componentPanel(){
  const button=family(selection)==='button';
  $('#fields').innerHTML=`<div class="inspector${local?' editing-one':''}">
    <div class="pick-info">${icon(picking?'Pointer':'Pencil')}<span>${picking?
      t('Chọn trực tiếp trên bản xem trước. Esc để dùng thử.','Pick in the preview. Esc to interact.'):
      t('Bật Click to Edit để chọn trên trang.','Turn on Click to Edit to pick on the page.')}</span></div>
    ${choose('component',t('Thành phần','Component'),families,family(selection))}
    ${button?choose('variant',t('Biến thể','Variant'),variants,selection):''}
    <div id="instance-scope" hidden>
      <div class="scope-switch" role="group" aria-label="${t('Phạm vi chỉnh sửa','Edit scope')}">
        ${action('scope-shared',t('Dùng chung','Shared'))}
        ${action('scope-instance',button?t('Chỉ nút này','This button'):t('Chỉ mục này','This instance'))}
      </div>
      <div class="slot-caption"><strong id="slot-name"></strong><span id="slot-badge" role="status"></span></div>
    </div>
    ${button?`<div class="sample-area"><div id="sample" inert></div>
      ${choose('state',t('Trạng thái mẫu','Sample state'),states,sampleState)}</div>`:''}
    <div class="scope-note"><strong>${local?t('Thuộc tính riêng','Instance properties'):selection==='button'?t(...variants.button):componentName(selection)}</strong>
    <span id="matches" role="status"></span></div>
    ${local?`<div class="local-tools">${action('reset-instance',t('Đặt lại tùy chỉnh riêng','Reset overrides'),'text','RefreshCw')}</div>`:''}
    <small class="scope-help">${local?t('Thuộc tính chưa chỉnh sẽ theo kiểu chung.','Unchanged properties follow the shared style.'):selection==='button'?t('Các biến thể giữ thuộc tính đã chỉnh riêng.','Variants keep their individual overrides.'):t('Các thuộc tính đang kế thừa sẽ cùng thay đổi.','Changes apply wherever this style is inherited.')}</small>
    <div class="properties">${Object.keys(scopeFields()).map(field).join('')}</div>
    <button type="button" id="clear-scope">${icon('Undo')}${t('Bỏ thay đổi nhóm này','Discard group edits')}</button>
  </div>`;
  $('#component').onchange=e=>switchMode(true,picking,e.target.value==='button'?lastVariant:e.target.value,'component');
  if(button){
    $('#variant').onchange=e=>switchMode(true,picking,e.target.value,'variant');
    $('#state').onchange=e=>{sampleState=e.target.value;renderSample()};
  }
}
function renderSample(){
  const sample=$('#sample');
  if(!sample)return;
  const kind=selection==='button'?'primary':selection;
  for(const key of keys.filter(k=>k.startsWith('component.button.'))){
    sample.style.setProperty(tokens[key].css,format(key,comparing?base(key):current(key)));
  }
  if(local)for(const k of Object.keys(scopeFields())){
    sample.style.setProperty(tokens[inherited(k)].css,format(k,comparing?base(k):current(k)));
  }
  const label=local?slotLabel(slot).split(' · ').at(-1):kind==='danger'?t('Xóa','Delete'):t('Tiếp tục','Continue');
  sample.innerHTML=ui('Button',{kind,label,
    icon:local?'':kind==='danger'?'CircleAlert':'ArrowRight',busy:sampleState==='loading',disabled:sampleState==='disabled'});
  sample.firstElementChild.classList.add('is-'+sampleState);
}
function switchMode(edit,pick,key=selection,focus){
  if(!components)lastGlobal=$('[data-group][open]')?.dataset.group||'colors';
  if(key!==selection){sampleState='normal';setSlot('')}
  writing=false;components=edit;picking=pick;selection=key;
  if(family(key)==='button')lastVariant=key;
  if(edit&&document.body.classList.contains('expanded'))toggleExpand();
  invalid.clear();batch=null;
  renderFields(lastGlobal);$('#fields').scrollTop=0;sync();
  if(focus)$('#'+focus)?.focus({preventScroll:true});
}
function syncInspector(){
  $('#global').setAttribute('aria-pressed',String(!components));
  $('#components').setAttribute('aria-pressed',String(components));
  $('#pick').setAttribute('aria-pressed',String(picking));
  if(!components)return;
  renderSample();syncScope();
  $('#clear-scope').disabled=!Object.keys(scopeFields()).some(k=>k in draft||invalid.has(k));
  $$('[data-inherit]').forEach(btn=>{
    const k=btn.dataset.inherit;
    const linked=!custom(k);
    const status=btn.closest('[data-key]').querySelector('.local-state');
    if(status){
      status.textContent=linked?t('Kế thừa','Inherited'):t('Chỉnh riêng','Overridden');
      status.classList.toggle('own',!linked);
    }
    btn.disabled=linked;
    const label=linked?t('Đang kế thừa','Inherited'):local?t('Đặt lại tùy chỉnh riêng','Reset override'):t('Dùng lại giá trị chung','Restore inheritance');
    btn.title=label+' · '+inherited(k);
    btn.setAttribute('aria-label',label+' · '+title(k));
  });
  if(local)$('#matches').textContent=t('1 vị trí','1 instance');
  else if(!picking)$('#matches').textContent=t('Dùng chung','Shared style');
}

const current=k=>resolve(k);
const valid=(k,v)=>{
  if(isCopy(k))return typeof v==='string'&&!!v.trim()&&v===v.trim()&&v.length<=(k.includes('.nav')?32:120)&&!/[\u0000-\u001f\u007f]/.test(v);
  const [, ,min,max]=fields[k];
  if(tokens[k].type==='color')return typeof v==='string'&&/^#[0-9A-F]{6}$/.test(v);
  return Array.isArray(min)?min.includes(v):Number.isInteger(v)&&v>=min&&v<=max;
};
const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
const clean=values=>Object.fromEntries(entries(values).filter(([k,v])=>Object.hasOwn(fields,k)&&
  (v===null?inherited(k)&&!tokens[k].ref:valid(k,v)&&(v!==base(k)||tokens[k].ref&&resolve(tokens[k].ref,values)!==v))));
const channel=!offline&&'BroadcastChannel' in window?new BroadcastChannel('opportunity-hub-theme'):null;

const color=current;
function brightness(hex){
  return [1,3,5].reduce((sum,i,n)=>{
    const c=parseInt(hex.slice(i,i+2),16)/255;
    return sum+[.2126,.7152,.0722][n]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  },0);
}
function audit(){
  const instancePairs=Object.keys(hubCatalog.instanceContrast).filter(pair=>
    pair.split('/').some(k=>isLocal(k)&&custom(k)));
  return [...Object.keys(hubCatalog.contrast),...instancePairs].map(pair=>{
    const [fg,bg]=pair.split('/');
    const a=brightness(color(fg)),b=brightness(color(bg));
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    const min=hubCatalog.instanceContrast[pair]??(fg.startsWith('semantic.border.')||['component.row.marker','component.nav.unread','component.button.outline-border','component.field.border'].includes(fg)?3:4.5);
    return {fg,bg,ratio,min,ok:ratio>=min};
  }).sort((a,b)=>Number(a.ok)-Number(b.ok)||a.ratio-b.ratio);
}
function notify(message){
  clearTimeout(notifyTimer);$('#toast').textContent=message;
  notifyTimer=setTimeout(()=>$('#toast').textContent='',3800);
}
function field(k){
  const value=current(k),[,,min,max]=fields[k];
  const control=Array.isArray(min)?
    ui('SelectField',{label:title(k),name:k,options:min,value}):
    ui('TokenField',{kind:tokens[k].type,label:title(k),name:k,value,min,max});
  const link=components&&inherited(k)?`<button class="inherit" data-inherit="${k}" type="button">${icon('RefreshCw')}</button>`:'';
  const content=local&&components?control.replace('</label>','<small class="local-state"></small></label>'):control;
  return `<div class="property" data-key="${k}" title="${k}">${content}${link}</div>`;
}
function groupHTML([group,list]){
  const [glyph,vi,en]=names[group];
  const all=Object.keys(list);
  const main=['base.color.blue','base.color.crimson','base.color.ink','base.color.body','base.color.tint'];
  const extra=all.filter(k=>!main.includes(k));
  const content=group!=='colors'?all.map(field).join(''):main.map(field).join('')+
    `<details class="more"><summary>${t('Thêm','More')} ${extra.length} ${t('màu','colors')}${icon('ChevronDown')}</summary>
      <div class="extra">${extra.map(field).join('')}</div></details>`;
  const palette=group!=='colors'?'':`<div class="palette" aria-label="${t('Bộ màu nhấn','Accent palettes')}">${palettes.map(([vi,en,hex],index)=>
    `<button type="button" data-palette="${index}" title="${t(vi,en)}" aria-label="${t(vi,en)}"><span style="background:${hex}">${icon('Check')}</span></button>`).join('')}</div>`;
  return `<details data-group="${group}"><summary>${icon(glyph)}${t(vi,en)}<span></span>${icon('ChevronDown')}</summary>
    <div class="group">${palette}${content}</div></details>`;
}
function renderFields(open='colors'){
  if(components){componentPanel();return}
  const more=$('.more')?.open;
  $('#fields').innerHTML=entries(groups).filter(([key])=>names[key]).map(groupHTML).join('');
  $('.more').open=!!more;
  if(open)$('[data-group="'+open+'"]').open=true;
  $$('[data-group]').forEach(section=>{
    section.ontoggle=()=>{
      if(!section.open)return;
      $$('[data-group]').forEach(other=>{if(other!==section)other.open=false});
      if(!media.matches)$('#fields').scrollTop=0;
    };
  });
}
function shell(){
  document.documentElement.lang=lang;
  $('#top').innerHTML=`<a class="brand" href="index.html?lang=${lang}" title="Design System">
    <svg aria-hidden="true" viewBox="0 0 42 42"><g fill="var(--oh-semantic-action-primary)"><path d="M2 7l10 -5 9 17L30 2l10 5 -14 23H16Z"/><path d="M18 32h6l-3 8Z"/></g><path fill="currentColor" d="M3 19l9 2 7 17L6 31ZM39 19l-9 2 -7 17 13 -7Z"/></svg><span>Design System</span></a>
    ${icon('ChevronRight')}<h1>${t('Trình chỉnh sửa','Visual editor')}</h1>
    <span id="count" role="status"></span>${action('lang',t('EN','VI'),'text','Globe')}<div class="history">${tool('undo','Undo',t('Hoàn tác','Undo'))}${tool('redo','Redo',t('Làm lại','Redo'))}</div>
    ${action('save',t('Áp dụng toàn hệ thống','Apply globally'),'primary','Check')}`;
  $('#panel-top').innerHTML=`${action('global',t('Toàn cục','Global'),'text','SlidersHorizontal')}${action('components',t('Thành phần','Components'),'text','Layers3')}`;
  $('#panel-bottom').innerHTML=`<button id="health"></button><div class="manage">${action('reset',t('Đặt lại','Reset'),'text','RefreshCw')}${action('previous',t('Bản trước','Previous'),'text','Clock')}</div>`;
  const open=$('[data-group][open]')?.dataset.group;
  renderFields(open);
  $('#toolbar').innerHTML=`<label class="screen">${icon('Layers3')}<select id="screen" aria-label="${t('Màn hình xem trước','Preview screen')}">${entries(screens).map(([key,s])=>`<option value="${key}">${t(...s)}</option>`).join('')}</select></label>
   <div class="devices">${tool('d1280','Monitor',t('Máy tính','Desktop')+' · 1280 px',device===1280)}${tool('d768','Tablet',t('Máy tính bảng','Tablet')+' · 768 px',device===768)}${tool('d390','Smartphone',t('Điện thoại','Mobile')+' · 390 px',device===390)}</div>
   <div class="comparison">${action('write',t('Sửa chữ','Edit text'),'text','Pencil')}<button id="pick" class="oh-btn oh-text" aria-label="Click to Edit" title="Click to Edit · Esc">${icon('Pointer')}<span>Click to Edit</span></button>${action('compare',t('So sánh','Compare'),'text','Compare')}${tool('expand','Expand',t('Mở rộng hoặc thu gọn','Expand or collapse'),document.body.classList.contains('expanded'))}</div>`;
  $('#write').setAttribute('aria-label',t('Sửa chữ','Edit text'));
  $('#write').title=t('Sửa chữ','Edit text');
  $('#screen').value=screen;
  $('#zoom').innerHTML=`<span id="version"></span><span id="width"></span><select id="scale" aria-label="${t('Thu phóng','Zoom')}"><option value="0"></option><option value=".75">75%</option><option value="1">100%</option><option value="1.25">125%</option></select>`;
  $('#scale').value=String(zoom);
  $('#screen').onchange=e=>{
    screen=e.target.value;if(screen==='components')writing=false;sync();setSlot('');
    if(components)refresh();
    loadFrame();
  };
  $('#scale').onchange=e=>{zoom=Number(e.target.value);fit()};
  sync();fit();
}
function loadFrame(){
  const prototype=screen!=='components';
  const path=prototype?'../prototype/index.html':'index.html';
  const frame=document.createElement('iframe');
  frame.title=t('Bản xem trước','Preview');
  frame.addEventListener('load',send);
  frame.src=path+'?oh-preview=1&lang='+lang+'#'+screen;
  $('#canvas').replaceChildren(frame);
  fit();
}
function fit(){
  const stage=$('#stage'),frame=$('iframe');
  if(!frame||!$('#scale'))return;
  const padding=Number.parseFloat(getComputedStyle(stage).paddingLeft);
  const fullW=Math.max(0,stage.offsetWidth-padding*2),fullH=Math.max(0,stage.offsetHeight-padding*2);
  const minH=device===390?640:540;
  const fitFactor=Math.max(.12,Math.min(1,fullW/device));
  const fits=!zoom&&minH*fitFactor<=fullH;
  stage.style.overflow=fits?'hidden':'';
  const w=fits?fullW:Math.max(0,stage.clientWidth-padding*2);
  const h=fits?fullH:Math.max(0,stage.clientHeight-padding*2);
  const factor=zoom||Math.max(.12,Math.min(1,w/device));
  const height=Math.max(minH,Math.min(1100,Math.floor(h/factor)));
  const canvas=$('#canvas');
  canvas.style.width=Math.floor(device*factor)+'px';canvas.style.height=Math.floor(height*factor)+'px';
  frame.style.width=device+'px';frame.style.height=height+'px';
  frame.style.transform='scale('+factor+')';
  $('#scale').options[0].textContent=t('Vừa khung','Fit')+' · '+Math.round(100*Math.min(1,(zoom?fullW:w)/device))+'%';
  $('#width').textContent=`${device} × ${height} px`;
}
function send(){
  const copy=Object.fromEntries(copyKeys.map(k=>[k,comparing?base(k):current(k)]));
  const picker={writing:writing&&!comparing,enabled:picking,key:selection,names:componentNames(),slot,label:local?slotLabel(slot):''};
  const values=Object.fromEntries(keys.map(k=>[k,format(k,comparing?base(k):current(k))]));
  $('iframe')?.contentWindow?.postMessage({type:'oh-preview',values,picker,copy},offline?'*':location.origin);
}
window.addEventListener('message',e=>{
  if(e.source!==$('iframe')?.contentWindow||(!offline&&e.origin!==location.origin))return;
  const {type,key,count}=e.data||{};
  if(type==='oh-copy'&&writing&&!busy&&!comparing&&isCopy(key)&&valid(key,e.data.value)){
    change({...draft,[key]:e.data.value});sync();return;
  }
  if(type==='oh-exit'&&writing){writing=false;sync();$('#write').focus();return}
  if(type==='oh-ready'){send();return}
  if(type==='oh-exit'&&picking){switchMode(true,false,selection,'pick');return}
  if(type==='oh-selection'&&picking&&Object.hasOwn(componentNames(),key)){
    const id=eligible(e.data.slot,key);
    const own=id&&(local||overrides(id).length>0);
    if(key!==selection)sampleState='normal';
    selection=key;
    setSlot(id,own);
    switchMode(true,true,key);return;
  }
  if(type==='oh-count'&&picking&&key===selection&&Number.isInteger(count)&&$('#matches')){
    const id=eligible(e.data.slot,key);
    if(id!==slot){
      const wasLocal=local;
      setSlot(id);
      if(wasLocal){refresh();return}
      syncScope();
    }
    if(local)return;
    $('#matches').textContent=count?t(`${count} trên trang`,`${count} on page`):t('Không có trên trang','None on page');
    return;
  }
  if(type!=='oh-screen')return;
  const id=e.data.hash.slice(1);
  if(id!==screen&&slot){
    setSlot('');
    if(components)refresh();
  }
  if(Object.hasOwn(screens,id)){screen=id;$('#screen').value=id}
  send();
});
function sync(){
  const count=editCount(),checks=audit(),bad=checks.filter(c=>!c.ok).length;
  if(!count)comparing=false;
  document.body.classList.toggle('before',comparing);
  $('#count').textContent=count?count+t(' thay đổi',' changes'):t('Chưa thay đổi','No changes');
  $('#count').classList.toggle('dirty',!!count);
  $('#undo').disabled=!undo.length&&!invalid.size;
  $('#redo').disabled=!redo.length;
  $('#reset').disabled=!count&&!invalid.size;
  $('#previous').disabled=!Object.keys(prior).length;
  $('#previous').title=Object.keys(prior).length?t('Xem thử bản trước khi lưu','Preview previous version'):t('Chưa có bản trước','No previous version');
  $('#write').disabled=screen==='components';
  $('#write').setAttribute('aria-pressed',String(writing));
  const saveText=onlyCopy()?t('Lưu nội dung','Save text'):onlyLocal()?t('Lưu tùy chỉnh riêng','Save overrides'):t('Áp dụng toàn hệ thống','Apply globally');
  $('#save').firstChild.textContent=saveText;
  $('#save').disabled=busy||invalid.size>0||bad>0||!count;
  $('#compare').disabled=!count;
  $('#compare').setAttribute('aria-pressed',String(comparing));
  $('#version').textContent=comparing||!count?t('Bản đang dùng','Current version'):t('Bản thử','Draft');
  $('#version').classList.toggle('draft',!!count&&!comparing);
  $('#health').classList.toggle('problem',!!(bad||invalid.size));
  $('#health').innerHTML=icon(bad||invalid.size?'CircleAlert':'CircleCheck')+
    (invalid.size?t('Kiểm tra giá trị nhập','Check input values'):
      bad?bad+t(' cặp màu chưa đạt',' failed contrasts'):
      `${t('Tương phản','Contrast')} · ${checks.length}/${checks.length} ${t('đạt','pass')}`)+icon('ChevronRight');
  $$('[data-group]').forEach(section=>{
    const n=Object.keys(groups[section.dataset.group]).filter(k=>k in draft).length;
    section.querySelector('summary span').textContent=n||'';
  });
  $$('[data-key]').forEach(el=>el.classList.toggle('changed',el.dataset.key in draft));
  syncInspector();
  $$('[data-palette]').forEach((el,i)=>el.setAttribute('aria-pressed',String(current('base.color.crimson')===palettes[i][2])));
  send();
}
function refresh(){
  const open=$('[data-group][open]')?.dataset.group;
  const y=$('#fields').scrollTop;
  invalid.clear();batch=null;
  renderFields(open);$('#fields').scrollTop=y;
  sync();
}
function change(values,grouped=false){
  const next=clean(values);
  if(!same(next,draft)){
    if(!grouped){undo.push(draft);if(undo.length>100)undo.shift()}
    draft=next;redo=[];comparing=false;
  }
}
$('#fields').addEventListener('input',e=>{
  const el=e.target, property=el.closest('[data-key]');
  if(!property)return;
  const k=property.dataset.key;
  const value=el.tagName==='SELECT'?el.value:OH.readTokenField(el);
  if(value===null||!valid(k,value))invalid.add(k);
  else{
    invalid.delete(k);
    const before=draft;
    const reset=inherited(k)&&resolve(inherited(k))===value;
    change({...draft,[k]:reset?null:value},batch===el);
    if(draft!==before)batch=el;
  }
  sync();
});
$('#fields').addEventListener('change',()=>batch=null);
$('#fields').addEventListener('focusout',()=>batch=null);
function step(from,to){
  if(invalid.size){refresh();return}
  if(!from.length)return;
  to.push(draft);draft=from.pop();comparing=false;refresh();
}
function dialog(title,body,submit,onaccept){
  $('#modal').innerHTML=ui('Dialog',{title,label:submit||t('Đóng','Close')});
  const d=$('#modal dialog');
  d.querySelector('.oh-confirm-body').replaceChildren(body);
  if(!submit){
    d.querySelector('[value=confirm]').remove();
    d.querySelector('[value=cancel]').textContent=t('Đóng','Close');
  }
  d.addEventListener('close',()=>{if(d.returnValue==='confirm')onaccept?.()},{once:true});
  d.showModal();
}
function health(){
  const body=document.createElement('div');
  body.className='report';
  body.innerHTML=[...invalid].map(k=>`<p>${esc(title(k))} · ${tokens[k].type==='color'?t('Nhập mã dạng #C83538','Use a hex code like #C83538'):fields[k].slice(2,4).join(' – ')+' px'}</p>`).join('')+
    audit().map(c=>`<div class="pair ${c.ok?'':'problem'}"><span style="background:${color(c.bg)};color:${color(c.fg)}">Aa</span><code>${c.fg}<br>${c.bg}</code><b>${c.ok?'✓':'!'} ${c.ratio.toFixed(2)} / ${c.min}</b></div>`).join('');
  dialog(t('Kiểm tra tương phản','Contrast checks'),body);
}
function review(){
  if($('#save').disabled)return;
  const body=document.createElement('div');
  body.className='report';
  const restore=same(prior,draft);
  const msg=offline?t('Mở bản trên máy để lưu. Nếu chưa chạy dịch vụ, mở Start Editor.command trong thư mục design-system.','Open the local service to save. If it is stopped, open Start Editor.command in design-system.'):
    onlyCopy()?t('Lưu chữ trên prototype theo ngôn ngữ bên dưới. Các nhãn dùng chung sẽ đổi ở mọi màn hình liên quan.','Save prototype text in the languages below. Shared labels change on all related screens.'):
    onlyLocal()?t('Chỉ cập nhật các vị trí liệt kê bên dưới. Kiểu chung được giữ nguyên.','Only the listed instances will change. Shared styles stay the same.'):
    t('Cập nhật tệp token, thư viện và các màn hình dùng chung. Bạn có thể khôi phục phiên bản liền trước.','Update project tokens, the library and shared screens. The previous version can be restored.');
  body.innerHTML=`<p>${msg}</p>`+entries(draft).map(([k,v])=>
    `<div class="pair"><strong>${esc(scopeTitle(k))}</strong><code>${esc(tokens[k].value)} → ${esc(format(k,current(k)))}${v===null?t(' (kế thừa)',' (inherited)'):''}</code></div>`).join('');
  const label=offline?t('Mở để lưu','Open to save'):restore?t('Khôi phục','Restore'):t('Áp dụng','Apply');
  dialog(restore?t('Khôi phục bản trước?','Restore previous version?'):onlyLocal()?t('Lưu tùy chỉnh riêng?','Save overrides?'):t('Áp dụng toàn hệ thống?','Apply globally?'),body,label,()=>{
    if(offline){window.open(serverURL+'?lang='+lang+'#draft='+encodeURIComponent(JSON.stringify(draft)),'_blank','noopener');return}
    save(restore);
  });
}
function adopt(data){
  revision=data.revision;tokens={...tokens,...data.tokens};
  prior=Object.fromEntries(entries(data.previous).map(([k,v])=>[k,v===null?null:raw(k,v)]));
}
async function save(restore){
  if(busy)return;
  busy=true;sync();$('main').inert=true;$('#top').inert=true;
  try{
    if(!revision)throw new Error('offline');
    const reply=await fetch('/api/theme',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({revision,restore,changes:draft})});
    if(!reply.ok)throw new Error(String(reply.status));
    const scoped=onlyLocal(),textOnly=onlyCopy();
    adopt(await reply.json());
    draft={};undo=[];redo=[];comparing=false;
    channel?.postMessage('applied');
    refresh();
    notify(textOnly?t('Đã lưu nội dung.','Text saved.'):scoped?t('Đã lưu chỉnh sửa riêng.','Overrides saved.'):t('Đã cập nhật toàn hệ thống.','Applied across the project.'));
  }catch(error){
    const body=document.createElement('p');
    body.textContent=error.message==='409'?t('Nội dung hoặc kiểu đã thay đổi ở nơi khác. Mở lại trình chỉnh sửa để xem bản mới. Bản thử hiện tại chưa được ghi.','Text or styles changed elsewhere. Reopen the editor to see the latest version. Your draft was not written.'):
      t('Kiểm tra dịch vụ Start Editor.command và các giá trị đã nhập. Bản thử vẫn còn trong cửa sổ này.','Check Start Editor.command and your changes. Your draft remains in this window.');
    dialog(t('Chưa thể lưu','Could not save'),body);
  }finally{
    busy=false;$('main').inert=false;$('#top').inert=false;sync();
  }
}
function toggleExpand(){
  const active=document.body.classList.toggle('expanded');
  $('#expand').setAttribute('aria-pressed',String(active));
  fit();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||busy)return;
  if(b.hasAttribute('data-palette')){
    const colors=palettes[b.dataset.palette].slice(2);
    const updates=Object.fromEntries(['crimson','crimson-hover','crimson-press'].map((k,i)=>['base.color.'+k,colors[i]]));
    change({...draft,...updates});refresh();$('[data-palette="'+b.dataset.palette+'"]').focus({preventScroll:true});return;
  }
  if(/^d\d+$/.test(b.id)){
    device=Number(b.id.slice(1));zoom=0;$('#scale').value='0';
    $$('.devices button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
    fit();return;
  }
  if(b.dataset.inherit){
    const k=b.dataset.inherit;
    change({...draft,[k]:null});refresh();
    $('[data-key="'+k+'"] input')?.focus({preventScroll:true});return;
  }
  switch(b.id){
    case 'global':switchMode(false,false);break;
    case 'components':switchMode(true,true);break;
    case 'write':
      if(picking)switchMode(components,false);
      writing=!writing;comparing=false;sync();
      if(writing)notify(t('Chọn chữ có viền. Enter để giữ, Esc để hủy.','Select outlined text. Enter to keep, Esc to cancel.'));
      break;
    case 'pick':switchMode(true,!picking);break;
    case 'scope-shared':case 'scope-instance':
      if(!slot)break;
      local=b.id==='scope-instance';refresh();$('#fields').scrollTop=0;
      $('#'+b.id).focus({preventScroll:true});break;
    case 'reset-instance':
      if(!local)break;
      change({...draft,...Object.fromEntries(Object.keys(scopeFields()).map(k=>[k,null]))});
      refresh();$('#scope-instance').focus({preventScroll:true});break;
    case 'clear-scope':change(Object.fromEntries(entries(draft).filter(([k])=>!(k in scopeFields()))));refresh();break;
    case 'lang':lang=t('en','vi');invalid.clear();shell();loadFrame();$('#lang').focus();break;
    case 'undo':step(undo,redo);break;
    case 'redo':step(redo,undo);break;
    case 'compare':comparing=!comparing;sync();break;
    case 'reset':change({});refresh();break;
    case 'previous':change(prior);refresh();notify(t('Bản trước đang được xem thử.','Previewing the previous version.'));break;
    case 'save':review();break;
    case 'health':health();break;
    case 'expand':toggleExpand();break;
  }
});
document.addEventListener('keydown',e=>{
  if($('dialog[open]')||busy)return;
  if(e.key==='Escape'&&writing){writing=false;sync();$('#write').focus();return}
  if(e.key==='Escape'&&picking){switchMode(true,false,selection,'pick');return}
  if(e.key==='Escape'&&document.body.classList.contains('expanded'))toggleExpand();
  if(!e.ctrlKey&&!e.metaKey)return;
  if(e.key.toLowerCase()==='s'){e.preventDefault();review()}
  if(e.key.toLowerCase()==='z'&&!e.target.matches('input,textarea')){
    e.preventDefault();e.shiftKey?step(redo,undo):step(undo,redo);
  }
});
async function start(){
  const initial=new URLSearchParams(location.search).get('instance');
  if(components&&initial?.startsWith('home-')&&Object.hasOwn(slots,initial)){
    selection=slots[initial][0];
    if(family(selection)==='button')lastVariant=selection;
    setSlot(initial,true);
  }
  if(!offline){
    try{
      const response=await fetch('/api/theme');
      if(!response.ok)throw new Error();
      adopt(await response.json());
      if(location.hash.startsWith('#draft=')){
        draft=clean(JSON.parse(decodeURIComponent(location.hash.slice(7))));
        history.replaceState(null,'',location.pathname+location.search);
      }
    }catch{notify(t('Chưa kết nối dịch vụ lưu token.','Token service unavailable.'))}
  }
  shell();loadFrame();
  let fitFrame=0;
  new ResizeObserver(()=>{
    if(fitFrame)return;
    fitFrame=requestAnimationFrame(()=>{fitFrame=0;fit()});
  }).observe($('#stage'));
  window.addEventListener('beforeunload',event=>{
    if(!editCount()&&!busy)return;
    event.preventDefault();event.returnValue=true;
  });
}
start();
})();
