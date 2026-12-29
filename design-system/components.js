/* Opportunity Hub UI. Requires catalog.js and icons.js. All content props are plain text. */
window.OH = (() => {
  const {states,tokens} = window.hubCatalog;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = name => Object.hasOwn(hubIcons,name)
    ? `<svg aria-hidden="true" class="oh-icon" viewBox="0 0 24 24">${hubIcons[name]}</svg>` : '';
  const categories = {
    research:['Nghiên cứu','Research','FlaskConical'], internship:['Thực tập','Internship','PenTool'],
    exchange:['Trao đổi','Exchange','PlaneTakeoff'], activity:['Ngoại khóa','Extracurricular','Users'],
    job:['Việc làm','Job','BriefcaseBusiness']
  };
  function tone(key) {
    const prefix = 'semantic.'+key;
    if(!tokens[prefix+'.text']) throw new Error('Unknown tone '+key);
    return `style="--oh-fg:var(${tokens[prefix+'.text'].css});--oh-bg:var(${tokens[prefix+'.surface'].css})"`;
  }
  const attr = (key,value) => value == null ? '' : ` ${key}="${escape(value)}"`;
  const options = (values,current) => values.map(value =>
    `<option${attr('value',value)}${current===value?' selected':''}>${escape(value)}</option>`).join('');
  const uid = (()=>{let i=0;return ()=>'oh-'+(++i)})();
  function render(name,p={},lang='vi'){
    const en=lang==='en', t=(vi,eng)=>en?eng:vi;
    const instance=group=>Object.hasOwn(hubCatalog.instances,p.instance)&&hubCatalog.instances[p.instance][0]===group
      ?attr('data-oh-instance',p.instance):'';
    const child=(component,props)=>render(component,props,lang);
    const label=escape(p.label), text=escape(p.text), title=escape(p.title);
    const disabled=p.disabled?' disabled':'', pressed=attr('aria-pressed',p.selected);
    const meta = value => `<span class="oh-meta">${escape(value)}</span>`;
    const thumbnail = fallback => p.src?`<img class="oh-photo" src="${escape(p.src)}" alt="" loading="lazy">`:icon(fallback);
    const row = (thumb,top,bottom) => `<button type="button" class="oh-row"${pressed}${disabled}>${thumb}<span class="oh-stack">${top}<strong>${title}</strong>${meta(bottom)}${p.matchText?`<span class="oh-match oh-meta">${icon('Search')}${escape(p.matchText)}</span>`:''}</span></button>`;
    const action=(label,kind='primary',extra={})=>child('Button',{label,kind,...extra});
    switch(name){
      case 'Card': {
        // Only application render functions supply nested markup. Data props stay plain text.
        const body=typeof p.renderBody==='function'?p.renderBody():`<p>${text}</p>`;
        const heading=p.path?`<button type="button" class="panel-title"${attr('data-go',p.path)}>${icon(p.icon)}${title}${icon('ChevronRight')}</button>`:`${icon(p.icon)}${title}`;
        return `<section class="oh-card${p.list?' oh-list-card panel':''}${p.band?' oh-band':''}"${instance('card')} ${p.band&&Object.hasOwn(categories,p.tone)?tone('category.'+p.tone):''}><h2>${heading}</h2>${body}</section>`;
      }
      case 'Button':
      case 'IconButton': {
        const compact=name==='IconButton';
        const kind=escape(p.kind || (compact?'outline':'primary'));
        const a11y=compact ? attr('aria-label',p.label)+attr('title',p.label) : '';
        const state=p.busy?' disabled aria-busy="true"':disabled;
        if(!compact&&p.tile&&!p.busy){
          const tint=p.category==='gift'?'feedback.success':'category.'+(p.category==='swap'||Object.hasOwn(categories,p.category)?p.category:'job');
          return `<button type="button" class="oh-tile${p.inlineTile?' oh-inline-tile':''}" ${tone(tint)}${attr('id',p.id)}${disabled}${pressed}><span class="oh-thumb">${icon(p.icon)}</span><strong>${label}</strong>${meta(p.note)}</button>`;
        }
        const glyph=p.busy?icon('RefreshCw'):icon(p.icon);
        return `<button type="${p.submit?'submit':'button'}" class="oh-btn oh-${kind}${compact?' oh-compact':''}"${a11y}${pressed}${state}${attr('id',p.id)}${instance(kind)}>${compact?'':p.busy?t('Đang lưu…','Saving…'):label}${glyph}</button>`;
      }
      case 'StatusBadge': {
        const group=p.group||'application', code=p.code||'submitted';
        const record=group==='category'?categories[code]:states[group]?.[code];
        if(!Array.isArray(record))throw new Error('Unknown status '+group+'.'+code);
        const key=group==='category'?'category.'+code:'feedback.'+record[2];
        return `<span class="oh-badge" ${tone(key)}>${p.icon?icon(p.icon):''}${escape(record[+en])}</span>`;
      }
      case 'TokenField': {
        const color=p.kind==='color', unit=color?'':'px';
        const bounds=color?'':attr('min',p.min)+attr('max',p.max);
        const raw=color?(/^#[0-9a-f]{6}$/i.test(p.value)?p.value:'#000000'):parseInt(p.value,10)||0;
        const id=uid();
        return `<div class="oh-token-field${color?' oh-color':''}"><label for="${id}">${label}</label>
          <input type="${color?'color':'range'}" aria-label="${label}"${bounds} value="${raw}"${disabled}>
          <span><input id="${id}" type="${color?'text':'number'}"${attr('name',p.name)}${bounds} value="${raw}" ${color?'maxlength="7" spellcheck="false"':''}${disabled}>${unit}</span></div>`;
      }
      case 'Choice':
        return `<label class="oh-choice"><input type="${p.kind==='radio'?'radio':'checkbox'}"${attr('name',p.name)}${attr('value',p.value)}${p.checked?' checked':''}${disabled}>${label}</label>`;
      case 'SelectField':
      case 'FileField':
      case 'TextField': {
        const hint=p.error||p.hint, id=hint?uid():null;
        const common=disabled+attr('aria-label',p.accessibleName)+attr('name',p.name)+attr('placeholder',p.placeholder)+
          (p.error?' aria-invalid="true"':'')+attr('aria-describedby',id)+(p.readOnly?' readonly':'');
        let input;
        if(name==='SelectField')input=`<select${common}>${options(p.options,p.value)}</select>${icon('ChevronDown')}`;
        else if(name==='FileField')input=`<input type="file" accept="${p.kind==='image'?'image/png,image/jpeg':'application/pdf'}"${common}>`;
        else if(p.kind==='textarea')input=`<textarea rows="3"${common}>${escape(p.value)}</textarea>`;
        else input=`<input type="${['search','date'].includes(p.kind)?p.kind:'text'}"${attr('value',p.value)}${common}>`;
        if(name==='FileField'&&p.pickerLabel)input=`<span class="oh-file-picker oh-btn oh-outline">${escape(p.pickerLabel)}${input}</span>`;
        return `<div class="oh-field"${instance('field')}><label>${label}<span>${p.kind==='search'?icon('Search'):''}${input}</span></label>${hint?`<div id="${id}" class="oh-meta"${p.error?' role="alert"':''}>${escape(hint)}</div>`:''}</div>`;
      }
      case 'FilterBar':
        if(p.searchOnly)return `<form role="search" class="oh-search">${child('TextField',{kind:'search',name:'q',value:p.query,instance:p.fieldInstance,accessibleName:t('Tìm cơ hội','Search opportunities'),placeholder:p.placeholder||t('Tìm cơ hội, đơn vị…','Search opportunities or units…')})}${action(t('Tìm ngay','Search'),'accent',{submit:true,instance:p.buttonInstance})}</form>`;
        return `<form class="oh-flex">${child('TextField',{kind:'search',label:t('Từ khóa','Keyword'),name:'q',value:p.query,placeholder:p.placeholder||t('Tìm cơ hội…','Search opportunities…')})}${child('SelectField',{name:'category',label:t('Loại','Category'),options:[t('Tất cả','All'),...Object.values(categories).map(c=>c[+en])]})}${action(t('Tìm ngay','Search'),'accent',{submit:true})}</form>`;
      case 'OpportunityRow': {
        const c=categories[p.category];
        const progress=p.applicationCode?child('StatusBadge',{code:p.applicationCode}):
          p.draft?meta(t('Đang viết','In progress')):'';
        const caption=`<span class="oh-category" ${tone('category.'+p.category)}>${escape(c[+en])}</span>`;
        const flag=p.urgent?t('Hạn gấp','Due soon'):p.isNew?t('Mới','New'):'';
        const marker=flag?`<span class="oh-highlight">${flag}</span>`:'';
        const category=progress||marker?`<span class="oh-row-progress">${caption}${progress}${marker}</span>`:caption;
        if(p.deadlineFirst)return `<button type="button" class="oh-row oh-deadline"${pressed}${disabled}>
          <span class="oh-calendar"><span>${t('Hạn nộp','Due')}</span>${escape(p.date)}</span>
          <span class="oh-stack">${category}
          <strong>${title}</strong>${meta(p.org)}</span>${icon('ChevronRight')}</button>`;
        if(p.featured)return `<button type="button" class="oh-row oh-featured" data-category="${escape(p.category)}" ${tone("category."+p.category)}>
          <span class="oh-thumb" ${tone('category.'+p.category)}>${icon(c[2])}</span>
          <span class="oh-stack">${category}
          <strong>${title}</strong>${meta(p.org)}</span>
          <span class="oh-due">${icon('CalendarDays')}${meta(t('Hạn ','Due ')+p.date)}</span>${icon('ChevronRight')}</button>`;
        return row(`<span class="oh-thumb" ${tone('category.'+p.category)}>${icon(c[2])}</span>`,
          `<span class="oh-between">${category}${meta(t('Hạn ','Due ')+p.date)}</span>`,[p.org,p.audience].filter(Boolean).join(' · '));
      }
      case 'ItemRow':
        if(p.hidden)return child('AccessState',{kind:'unavailable'});
        if(p.tile)return `<button type="button" class="oh-row oh-listing${p.gift||p.wanted?'':' oh-swap'}" ${tone('category.'+(Object.hasOwn(categories,p.category)?p.category:'job'))}>
          <span class="oh-art"><span ${tone(p.gift?'feedback.success':p.wanted?'feedback.attention':'category.research')}>${label}</span>${thumbnail(p.icon||'BookOpen')}</span>
          <span class="oh-stack"><strong>${title}</strong>${meta(p.location+' · '+p.owner)}</span></button>`;
        return row(`<span class="oh-thumb oh-item" ${tone('category.'+(Object.hasOwn(categories,p.category)?p.category:'job'))}>${thumbnail(p.icon||'BookOpen')}</span>`,meta(p.label),p.owner+' · '+p.location);
      case 'CaseRow': {
        if(p.group==='item'&&p.hidden)return child('AccessState',{kind:'unavailable'});
        const leading=(p.icon||p.group==='item'&&p.src)?`<span class="oh-thumb" ${tone('category.'+(Object.hasOwn(categories,p.category)?p.category:'exchange'))}>${p.group==='item'?thumbnail(p.icon):icon(p.icon)}</span>`:'';
        const badge=child('StatusBadge',{group:p.group,code:p.code});
        if(p.code==='withdrawn'&&!p.ownApplication)return `<div class="oh-row">${badge}</div>`;
        if(p.summary)return `<button type="button" class="oh-row">${leading}<span class="oh-stack"><strong>${title}</strong><span class="oh-summary">${badge}${meta(p.date)}</span></span></button>`;
        return `<button class="oh-row" type="button"${pressed}>${leading}<span class="oh-stack"><strong>${title}</strong>${meta(p.date)}</span>${badge}</button>`;
      }
      case 'ConversationRow': {
        const tint=Object.hasOwn(categories,p.tone)?p.tone:'exchange';
        const unread=p.unread?`<span class="oh-highlight">${t('● Chưa đọc','● Unread')}</span>`:'';
        return `<button type="button" class="oh-row oh-person"${pressed}>
          <span class="oh-thumb oh-contact" aria-hidden="true" ${tone('category.'+tint)}>${escape(p.initials)||icon('UserRound')}</span>
          <span class="oh-stack">
            <span class="oh-person-heading"><strong>${title}</strong>${unread}${p.time?meta(p.time):''}</span>
            ${meta(p.text)}
          </span></button>`;
      }
      case 'RoleSwitcher':
        return child('SelectField',{name:'role',label:t('Vai trò','Role'),options:p.roles,value:p.current,disabled:p.disabled});
      case 'AppShell': {
        const nav=[
          ['home','House',t('Trang chủ','Home')],['opportunities','BriefcaseBusiness',t('Cơ hội','Opportunities')],
          ['items','PackageOpen',t('Đồ cũ','Items')],['messages','MessagesSquare',t('Tin nhắn','Messages')],
          ['personal','UserRound',t('Cá nhân','Profile')]
        ];
        const links=`<nav aria-label="Opportunity Hub">${nav.map(([id,glyph,caption])=>{
          const unread=id==='messages'&&p.unread;
          return `<button type="button" data-section="${id}"${p.sidebar?attr('title',caption):''}${p.active===id?' aria-current="page"':''}${unread?attr('aria-label',caption+t(', có tin chưa đọc',', unread messages')):''}>${icon(glyph)}<span>${caption}${unread?'<i class="oh-unread"></i>':''}</span></button>`;
        }).join('')}</nav>`;
        const role=p.roles?.length>1?child('RoleSwitcher',p):escape(p.current);
        if(!p.branded)return `<div class="oh-shell"><div class="oh-between"><strong>Opportunity Hub</strong>${role}</div>${links}</div>`;
        const find=t('Tìm cơ hội','Search opportunities'), logout=t('Đăng xuất','Sign out');
        const expand=t('Mở rộng thanh điều hướng','Expand sidebar'), collapse=t('Thu gọn thanh điều hướng','Collapse sidebar');
        const classic=p.palette==='classic';
        const current=classic?t('Cổ điển','Classic'):t('Tươi sáng','Fresh');
        const target=classic?t('Tươi sáng','Fresh'):t('Cổ điển','Classic');
        const hint=t(`Bảng màu ${current}. Chuyển sang ${target}`,`${current} colors. Switch to ${target}`);
        const switcher=classic||p.palette==='fresh'?
          `<button type="button" data-palette-toggle="${classic?'fresh':'classic'}" title="${hint}" aria-label="${hint}">${icon('Paint')}<span>${current}</span></button>`:'';
        const brand=`<button type="button" class="oh-hub" aria-label="MyVinUni · Opportunity Hub" title="MyVinUni · Opportunity Hub" data-section="home"><svg aria-hidden="true" viewBox="0 0 42 42"><rect width="42" height="42" rx="11" fill="currentColor"/><path d="M11 13L21 30L31 13" stroke="var(--oh-semantic-text-inverse)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="21" cy="12" r="3" fill="var(--oh-semantic-action-accent)"/></svg><span><b>MyVinUni</b> <span aria-hidden="true">›</span> Opportunity Hub<small class="oh-tagline">${t('Cộng đồng VinUni gắn kết','VinUni community')}</small><small class="oh-short-brand">MyVinUni${p.roles?.length>1?'':' · '+role}</small></span></button>`;
        const user=`<div class="oh-user"><div class="oh-rail-tools">${switcher}
          ${p.sidebar?`<button type="button" class="oh-rail-toggle" aria-expanded="${!p.compact}" data-expand="${expand}" data-collapse="${collapse}" aria-label="${p.compact?expand:collapse}" title="${p.compact?expand:collapse}">${icon('PanelLeft')}</button>`:''}
          <button type="button" data-language aria-label="${t('Chuyển sang tiếng Anh','Switch to Vietnamese')}">${icon('Globe')}${t('EN','VI')}</button></div>
          <span class="oh-role">${p.sidebar?'<strong class="oh-rail-name">'+escape(p.displayName)+'</strong>':''}${role}</span>
          <button type="button" class="oh-avatar"${p.sidebar?attr('title',[p.displayName,p.current].filter(Boolean).join(' · ')):''} data-section="personal" aria-label="${t('Cá nhân','Account')}">${escape(p.initials)}</button>
        </div>`;
        const rail=p.sidebar?`<div class="oh-rail" data-compact="${!!p.compact}">
          <div class="oh-rail-scroll">
            ${brand}
            <form class="oh-rail-search" role="search" aria-label="${find}">${child('TextField',{kind:'search',name:'sidebarQuery',accessibleName:find,placeholder:t('Tìm cơ hội','Search…')})}</form>
            <button type="button" data-rail-find aria-label="${find}" title="${find}">${icon('Search')}</button>
            ${links}
            ${user}
            <div class="oh-rail-end"><button type="button" data-rail-logout aria-label="${logout}" title="${logout}">${icon('LogOut')}<span>${logout}</span></button></div>
          </div>
        </div>`:brand+links+user;
        return `<div class="oh-shell oh-branded${p.sidebar?' oh-sidebar':''}${p.dock?' oh-dock':''}"${instance('nav')}>${rail}</div>`;
      }
      case 'DataTable': {
        const columns=p.columns;
        const collator=new Intl.Collator(en?'en':'vi',{numeric:true});
        const index=columns.indexOf(p.sort);
        const rows=p.rows.slice();
        if(index>=0)rows.sort((a,b)=>collator.compare(a[index],b[index])*(p.descending?-1:1));
        return `<div class="oh-table"><table><caption>${title} (${rows.length})</caption><thead><tr>${columns.map((col,i)=>`<th scope="col"${index===i?attr('aria-sort',p.descending?'descending':'ascending'):''}><button type="button" data-column="${i}">${escape(col)}${icon(index!==i?'ArrowUpDown':p.descending?'ChevronDown':'ChevronUp')}</button></th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${columns.map((col,i)=>`<td data-label="${escape(col)}">${escape(row[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      }
      case 'DetailPanel': {
        if(p.hidden)return child('AccessState',{kind:'unavailable'});
        const badge=child('StatusBadge',{group:'category',code:p.category});
        const state=p.code?child('StatusBadge',{code:p.code}):child('StatusBadge',{group:'opportunity',code:p.closed?'closed':'open'});
        const facts=[[t('Hạn nộp','Apply by'),p.deadline],[t('Địa điểm','Location'),p.location||t('Chưa cung cấp','Not provided')],
          ['CV',p.required?t('Bắt buộc','Required'):t('Tùy chọn','Optional')],[t('Đối tượng','Open to'),p.audience]];
        const apply=action(p.code?t('Xem hồ sơ','View application'):p.draft?t('Viết tiếp hồ sơ','Resume application'):t('Ứng tuyển','Apply'),'primary',{id:p.actionId,instance:p.buttonInstance,icon:'ArrowUpRight'});
        return `<article class="oh-detail"><div class="oh-between">${badge}${state}</div><h2>${title}</h2>${meta(p.org)}<dl>${facts.map(([k,v],i)=>`<div><dt>${icon(['CalendarClock','MapPin','FileText','Users'][i])}${k}</dt><dd>${escape(v)}</dd></div>`).join('')}</dl>${p.unavailableReason&&!p.code?child('InlineAlert',{kind:'warning',text:p.unavailableReason}):p.closed&&!p.code?meta(t('Đã hết hạn ứng tuyển.','Applications have closed.')):apply}${text?`<p>${text}</p>`:''}</article>`;
      }
      case 'MediaPreview': {
        if(p.removed)return child('AccessState',{kind:'unavailable'});
        if(!p.src&&p.kind!=='item')return '';
        const id=uid();
        const image=p.src?`<img src="${escape(p.src)}" alt="${escape(p.alt)}">`:icon('PackageOpen');
        const caption=[t('Xem ảnh đầy đủ','View full image'),p.caption].filter(Boolean).map(escape).join(' · ');
        const expand=p.kind==='item'?`<span class="oh-expand" aria-hidden="true">${escape(p.caption)}${icon('Expand')}</span>`:'';
        if(!p.src)return `<div class="oh-media oh-item-cover oh-placeholder" ${tone('category.'+(Object.hasOwn(categories,p.category)?p.category:'job'))}>${icon(p.icon)||image}${meta(t('Minh họa nhóm đồ','Category illustration'))}</div>`;
        return `<button type="button" class="oh-media${p.kind==='item'?' oh-item-cover':''}" aria-label="${caption} · ${escape(p.alt)}" commandfor="${id}" command="show-modal">${image}${expand}</button><dialog class="oh-dialog oh-full" id="${id}" aria-label="${caption}"><form method="dialog">${image}<button class="oh-btn oh-outline" autofocus>${t('Đóng','Close')}</button></form></dialog>`;
      }
      case 'MessageBubble':
        return `<div class="oh-chat${p.outgoing?' oh-out':''}">${text}</div>`;
      case 'Composer':
        return `<form class="oh-flex">${child('TextField',{name:'message',instance:p.fieldInstance,label:t('Tin nhắn','Message'),value:p.text,disabled:p.blocked,placeholder:t('Nhập tin nhắn…','Type a message…')})}${action(t('Gửi','Send'),'primary',{icon:'Send',submit:true,instance:p.buttonInstance,disabled:p.blocked})}</form>${p.blocked?meta(t('Bạn không thể gửi tin nhắn trong cuộc trò chuyện này.','You can’t send messages in this conversation.')):''}`;
      case 'InlineAlert': {
        const kind=p.kind||'info', glyph={info:'Info',warning:'AlertTriangle',success:'CircleCheck',attention:'CircleAlert'}[kind];
        return `<div class="oh-alert" role="${kind==='attention'?'alert':'status'}" ${tone('feedback.'+kind)}>${icon(glyph)}<span>${text}</span></div>`;
      }
      case 'ListState':
      case 'AccessState': {
        const [symbol,vi,eng,vAction,eAction]={
          loading:['RefreshCw','Đang tải…','Loading…'],
          empty:['Inbox','Chưa có tin nào.','No posts yet.','Tạo tin','Create post'],
          noResults:['Search','Không có tin phù hợp.','No matches.','Xóa bộ lọc','Clear filters'],
          error:['CircleAlert','Không tải được dữ liệu.','Unable to load data.','Thử lại','Retry'],
          expired:['Clock','Phiên đăng nhập đã hết hạn.','Your session has expired.','Đăng nhập lại','Sign in'],
          forbidden:['Ban','Bạn không còn quyền truy cập.','You no longer have access.','Về danh sách','Back to list'],
          unavailable:['Ban','Nội dung không còn khả dụng.','Content unavailable.']
        }[p.kind];
        return `<div class="oh-empty" role="status">${icon(symbol)}${t(vi,eng)}${p.hint?meta(p.hint):''}${vAction?action(p.kind==='noResults'&&p.actionLabel?p.actionLabel:t(vAction,eAction),'outline'):''}</div>`;
      }
      case 'Dialog': {
        const id=uid();
        const details=p.details?.length?`<dl>${p.details.map(([key,value])=>
          `<div><dt>${escape(key)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>`:'';
        return `<dialog class="oh-dialog oh-confirm${p.danger?' oh-confirm-danger':''}" aria-labelledby="${id}"><form method="dialog">
          <h2 id="${id}">${title}</h2>
          <div class="oh-confirm-body" tabindex="0" role="region" aria-labelledby="${id}">${details}${text?`<p>${text}</p>`:''}</div>
          <div class="oh-between"><button autofocus class="oh-btn oh-outline" value="cancel">${escape(p.cancelLabel||t('Hủy','Cancel'))}</button><button class="oh-btn oh-${p.danger?'danger':'primary'}" value="confirm">${label}</button></div>
        </form></dialog>`;
      }
      default: throw new Error('Unknown component '+name);
    }
  }
  function readTokenField(el){
    const [picker,input]=el.closest('.oh-token-field').querySelectorAll('input');
    const color=picker.type==='color';
    const value=color?el.value.trim().toUpperCase():el.valueAsNumber;
    const valid=color?/^#[0-9A-F]{6}$/.test(value):Number.isInteger(value)&&el.validity.valid;
    input.setAttribute('aria-invalid',String(!valid));
    if(!valid)return null;
    if(el!==input)input.value=value;
    if(el!==picker)picker.value=value;
    return value;
  }
  return Object.freeze({render,readTokenField,escape,icon,categories});
})();
