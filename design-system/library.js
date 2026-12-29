(() => {
'use strict';
const $=q=>document.querySelector(q);
const {tokens,states,contrast}=hubCatalog;
const {render,escape:esc,icon:I}=OH;
const keys=Object.keys;
const entries=Object.entries;
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replaceAll('đ','d');
const css=k=>'var('+tokens[k].css+')';
const language=new URLSearchParams(location.search);
let lang=language.get('lang')==='en'?'en':'vi', page, stories, pages, groups;
const t=(vi,en)=>lang==='en'?en:vi;
const view=(name,props)=>render(name,props,lang);
const edits={};
const icons={
  Grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  Type:'<path d="M3 7V4h18v3M12 4v16M8 20h8"/>',
  Panel:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  Palette:'<path d="M21 11C21 6 17 3 12 3a9 9 0 0 0 0 18c4 0 1-4 3-5 2-1 6 1 6-5Z"/><path stroke-width="3" d="M7 12h.01M10 8h.01M15 8h.01"/>',
  Copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/>',
  Code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  Space:'<path d="M3 4v16M21 4v16M6 12h12M9 9l-3 3 3 3m6-6 3 3-3 3"/>'
};
const icon=n=>I(n)||`<svg class="oh-icon" aria-hidden="true" viewBox="0 0 24 24">${icons[n]}</svg>`;
const mini=(act,glyph,text)=>`<button class="mini" data-act="${act}" title="${text}" aria-label="${text}">${icon(glyph)}</button>`;
const copyBtn=(s,label='')=>`<button class="copy" data-copy="${esc(s)}" title="${t('Sao chép','Copy')}" aria-label="${t('Sao chép','Copy')} ${esc(label||s.slice(0,55))}">${icon('Copy')}${esc(label)}</button>`;
const options=(a,sel)=>a.map(x=>`<option value="${esc(x)}"${x===sel?' selected':''}>${esc(x||t('Không','None'))}</option>`).join('');
const link=(k)=>`<a href="#${k}" ${page===k?'aria-current="page"':''}>${icon(pages[k][1])}${pages[k][0]}</a>`;
const section=(title,href,text)=>`<div class="section"><h2>${title}</h2>${href?`<a href="#${href}">${text}${I('ArrowRight')}</a>`:''}</div>`;
const intro=msg=>`<h1>${pages[page][0]}</h1><p class="lead">${msg}</p>`;
const foundations=['colors','type','space','icons'];
const drawer=$('#drawer'), rail=$('#rail'), search=$('#search');
function shell(){
  document.documentElement.lang=lang;
  stories=hubStories(t);
  pages={
    home:[t('Tổng quan','Overview'),'Grid'],start:[t('Bắt đầu','Get started'),'BookOpen'],
    colors:[t('Màu sắc','Colors'),'Palette'],type:[t('Kiểu chữ','Typography'),'Type'],
    space:[t('Khoảng cách','Spacing'),'Space'],icons:[t('Biểu tượng','Icons'),'Shapes'],
    tokens:['Design tokens','Layers3'],components:[t('Tất cả thành phần','All components'),'Grip'],
    ...Object.fromEntries(entries(stories).map(([k,s])=>[k,[s.title,s.icon]]))
  };
  page=Object.hasOwn(pages,location.hash.slice(1))?location.hash.slice(1):'home';
  groups=[['',['home','start']],[t('Nền tảng','Foundations'),[...foundations,'tokens']],[t('Thành phần','Components'),['components',...keys(stories)]]];
  $('#drawer').setAttribute('aria-label',t('Điều hướng','Navigation'));
  $('#search').setAttribute('aria-label',t('Tìm kiếm','Search'));
  $('#editor-link').innerHTML=I('SlidersHorizontal')+t('Chỉnh giao diện','Visual editor')+I('ArrowUpRight');
  $('#editor-link').href='editor.html?lang='+lang;
  if(window.parent!==window)$('#editor-link').target='_blank';
  $('#finder').innerHTML=I('Search')+t('Tìm kiếm…','Search…')+'<kbd>⌘ K</kbd>';
  $('#nav').innerHTML=groups.map(([title,ids])=>(title?`<h3>${title}</h3>`:'')+ids.map(link).join('')).join('');
  $('#spec').innerHTML=I('FileText')+t('Đặc tả P0','P0 specification')+I('ArrowUpRight');
  const group=groups.find(g=>g[1].includes(page))[0];
  $('#top').innerHTML=mini('nav','Panel',t('Đóng mở điều hướng','Toggle navigation'))+
    `<div class="crumb"><span>${group||'Design System'}${I('ChevronRight')}</span>${pages[page][0]}</div>
    <button data-act="lang" title="${t('English','Tiếng Việt')}">${I('Globe')}${lang.toUpperCase()} <span> / </span> ${t('EN','VI')}</button>
    <a class="proto" href="../prototype/index.html" target="_blank" rel="noopener">${t('Mở prototype','Prototype')}${I('ArrowUpRight')}</a>`;
  document.title=pages[page][0]+' · Opportunity Hub Design System';
  const active=$('#nav [aria-current]');
  if(active.offsetTop<$('#nav').scrollTop||active.offsetTop+active.offsetHeight>$('#nav').scrollTop+$('#nav').clientHeight)$('#nav').scrollTop=active.offsetTop-80;
}
function cards(list){
  return `<div class="cards">${list.map(k=>{
    const s=stories[k],p=s.props;
    let content=view(k,p);
    if(k==='AppShell')content=['House','BriefcaseBusiness','PackageOpen','MessagesSquare','UserRound'].map(I).join('');
    if(k==='DataTable')content=I('ClipboardList')+'<span>'+p.title+' · '+p.rows.length+'</span>';
    if(k==='DetailPanel')content=view('StatusBadge',{group:'category',code:p.category})+'<span>'+p.title+'</span>';
    if(k==='Button')content+=view(k,{kind:'outline',label:t('Hủy','Cancel')});
    if(k==='StatusBadge')content=['selected','reviewing','submitted','withdrawn'].map(code=>view(k,{code})).join('');
    if(k==='TextField')content=view(k,{...p,label:''});
    if(k==='Dialog')content=view('Button',{label:t('Xem lại hồ sơ','Review application'),kind:'outline',icon:'ArrowUpRight'});
    if(k==='FilterBar')content=I('Search')+view('Button',{kind:'outline',icon:'SlidersHorizontal',label:t('Bộ lọc','Filters')});
    return `<article><div class="sample dots" inert aria-hidden="true"><div class="demo d-${k}">${content}</div></div><a href="#${k}">${s.title}<small>${k}</small>${I('ArrowUpRight')}</a></article>`;
  }).join('')}</div>`;
}
function home(){
  const items=keys(stories);
  const art=[
    ['ink','crimson','blue','sky-pale','teal-pale'].map(c=>`<i style="background:${css('base.color.'+c)}"></i>`).join(''),
    'Aa <span>Bb</span> <em>Cc</em>',
    [12,20,28,40,52].map(w=>`<i style="height:${w*.78}px"></i>`).join(''),
    ['GraduationCap','BriefcaseBusiness','Bookmark','Send'].map(I).join('')
  ];
  return `<section class="hero">
    <div class="overline">VINUNI OPPORTUNITY HUB</div>
    <h1>Living Design System</h1>
    <div class="stats">${I('Layers3')} ${keys(tokens).length} tokens <b></b> ${I('Shapes')} ${items.length} ${t('thành phần','components')} <b></b> ${I('Grip')} ${keys(hubIcons).length} ${t('biểu tượng','icons')}</div>
  </section>
  ${section(groups[1][0],'tokens',t('Tra cứu token','Browse tokens'))}
  <div class="bases">${foundations.map((k,i)=>`<a href="#${k}"><div aria-hidden="true" class="art ${k}">${art[i]}</div>${pages[k][0]}${I('ArrowUpRight')}</a>`).join('')}</div>
  ${section(groups[2][0],'components',t('Xem tất cả','View all')+' ('+items.length+')')}${cards(items.slice(0,6))}`;
}
function tokenRows(list){
  return list.map(([k,v])=>`<div class="token"><span>${v.type==='color'?`<i class="swatch" style="background:${css(k)}"></i>`:''}<code>${k}${v.ref?`<small>↳ ${v.ref}</small>`:''}</code></span><code>${esc(v.value)}</code>${copyBtn(css(k))}</div>`).join('');
}
function tokenBrowser(){
  $('#main').innerHTML=intro(t('Tìm theo tên, giá trị hoặc biến CSS. Các giá trị bên dưới là mặc định trước khi áp dụng quy tắc màn hình nhỏ.','Search by name, value or CSS variable. Values shown are defaults before small-screen overrides.'))+
    `<div class="tools"><input id="q" type="search" aria-label="Token" placeholder="button, ${tokens["semantic.action.primary"].value}, radius…">
    <select id="layer" aria-label="${t('Lớp','Layer')}"><option value="">${t('Tất cả lớp','All layers')}</option>${options(['base','semantic','component'])}</select>
    <select id="kind" aria-label="${t('Kiểu','Type')}"><option value="">${t('Tất cả kiểu','All types')}</option>${options([...new Set(Object.values(tokens).map(v=>v.type))])}</select></div>
    <p role="status" id="count"></p><div id="rows"></div>`;
  const update=()=>{
    const q=norm($('#q').value.trim()).replaceAll('/','.');
    const results=entries(tokens).filter(([k,v])=>k.startsWith($('#layer').value||'')&&(!$('#kind').value||v.type===$('#kind').value)&&norm([k,v.css,v.ref,v.value].join(' ')).includes(q));
    $('#count').textContent=results.length+' tokens';
    $('#rows').innerHTML=tokenRows(results);
  };
  $('.tools').oninput=update;
  update();
}
function foundation(){
  const semantic=entries(tokens).filter(([k])=>k.startsWith('semantic.'));
  if(page==='colors'){
    const brand=[
      ['action.primary','Primary Blue',t('Điều hướng, biểu tượng, nút chính','Navigation, icons, primary actions')],
      ['action.accent','Secondary Crimson Red',t('Tìm ngay, Mới, Hạn gấp','Search, new, urgent')],
      ['text.main',t('Xanh đậm','Deep blue'),t('Tiêu đề','Headings')],
      ['surface.selected',t('Xanh nhạt','Light blue'),t('Vùng đang chọn','Selected surfaces')],
      ['feedback.attention.surface',t('Đỏ nhạt','Light red'),t('Nền nhãn nổi bật','Accent badge backgrounds')],
      ['accent.gold',t('Vàng học thuật','Academic gold'),t('Vạch nhấn trao đổi quốc tế','Exchange accent stripe')],
      ['feedback.success.text',t('Xanh lá','Green'),t('Cho tặng 0đ','Giveaways')]
    ];
    const samples=['job','internship','research','exchange','activity','gift','swap'].map(category=>{
      const [vi,en,icon]=OH.categories[category]|| (category==='gift'?['Cho tặng','Giveaway','PackageOpen']:['Trao đổi đồ','Swap items','ArrowLeftRight']);
      const key=category==='gift'?'semantic.feedback.success':'semantic.category.'+category;
      const note=tokens[key+'.surface'].value;
      return view('Button',{tile:true,label:category==='exchange'?t('Trao đổi QT','Exchange'):t(vi,en),icon,category,note}).replace('<button ',`<button data-copy="${css(key+'.surface')}" title="${t('Sao chép màu nền','Copy background color')}" `);
    }).join('');
    const groups=[...new Set(semantic.filter(([,v])=>v.type==='color').map(([k])=>k.split('.')[1]))];
    return intro(t('Chọn một màu để sao chép biến CSS theo mục đích sử dụng.','Select a color to copy its semantic CSS variable.'))+
      section('MyVinUni')+`<div class="palette">${brand.map(([key,name,note])=>{
        const k='semantic.'+key,hex=tokens[k].value;
        return `<button data-copy="${css(k)}"><i style="background:${css(k)}"></i>${name}<code>${hex}<br>RGB ${hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')}</code><small>${note}</small></button>`;
      }).join('')}</div>`+
      section(t('Màu danh mục','Category colors'))+`<div class="category-samples">${samples}</div>`+
      groups.map(group=>section(group)+`<div class="palette">${semantic.filter(([k])=>k.startsWith('semantic.'+group+'.')).map(([k,v])=>`<button data-copy="${css(k)}"><i style="background:${css(k)}"></i>${k.split('.').slice(2).join('.')}<code>${v.value}</code></button>`).join('')}</div>`).join('')+
      `<details><summary>${t('Tương phản đã kiểm tra','Verified contrast ratios')} (${keys(contrast).length})</summary>${entries(contrast).map(([k,v])=>`<div class="token"><code>${k.replace('/',' / ')}</code><b>${v}∶1</b></div>`).join('')}</details>`;
  }
  if(page==='type'){
    return intro(t('Montserrat dùng độ đậm 700–800 cho tiêu đề và 400–600 cho văn bản giao diện. Chỉnh câu mẫu để kiểm tra dấu và ngắt dòng.','Montserrat uses weights 700–800 for headings and 400–600 for interface text. Edit the sample to test accents and wrapping.'))+
      `<div class="tools"><input aria-label="${t('Câu mẫu','Sample')}" id="type-sample" value="Trợ lý nghiên cứu dữ liệu đô thị"></div>`+
      `<div class="type-row"><code>display<small>800</small></code><span style="font-size:var(--oh-semantic-type-page-size);font-weight:var(--oh-semantic-type-display-weight)">Trợ lý nghiên cứu dữ liệu đô thị</span>${copyBtn(css('semantic.type.display-weight'))}</div>`+
      semantic.filter(([k])=>k.startsWith('semantic.type.')&&k.endsWith('-size')).map(([k])=>{
        const base=k.slice(0,-5),font=['weight','size','line'].map(s=>css(base+'-'+s));
        return `<div class="type-row"><code>${base.split('.')[2]}<small>${['size','line','weight'].map(s=>tokens[base+'-'+s].value).join(' / ')}</small></code><span style="font:${font[0]} ${font[1]}/${font[2]} var(--oh-semantic-type-family)">Trợ lý nghiên cứu dữ liệu đô thị</span>${copyBtn('font: '+font[0]+' '+font[1]+'/'+font[2]+' var(--oh-semantic-type-family);')}</div>`;
      }).join('');
  }
  if(page==='space')return intro(t('Khoảng cách theo nhịp 4 px. Mỗi vạch biểu diễn kích thước thực.','Spacing follows a 4 px rhythm. Bars show actual sizes.'))+
    semantic.filter(([k])=>k.startsWith('semantic.space.')).map(([k,v])=>`<div class="type-row"><code>${k.split('.')[2]} · ${v.value}</code><i class="bar" style="width:${css(k)}"></i>${copyBtn(css(k))}</div>`).join('')+
    section(t('Bo góc và bố cục','Radii and layout'))+tokenRows(semantic.filter(([k])=>/^semantic\.(radius|layout)\./.test(k)));
  return intro(t('Chọn biểu tượng để sao chép SVG. Biểu tượng trang trí được ẩn với trình đọc màn hình.','Select an icon to copy its SVG. Decorative icons are hidden from screen readers.'))+
    `<div class="tools"><input type="search" id="iq" aria-label="Icon" placeholder="Search, Bookmark, Arrow…"></div><div class="icons">${keys(hubIcons).map(n=>`<button data-icon="${n}">${I(n)}<code>${n}</code></button>`).join('')}</div><p hidden id="none">${t('Không tìm thấy biểu tượng.','No icons found.')}</p>`;
}

const setup=`<link rel="stylesheet" href="design-system/p0.css">
<link rel="stylesheet" href="design-system/components.css">
<script src="design-system/catalog.js"></script>
<script src="design-system/icons.js"></script>
<script src="design-system/components.js"></script>
<div id="preview"></div>`;
function codeBlock(value){
  return `<div class="source"><div>${icon('Code')} ${t('Mã sử dụng','Usage')}${copyBtn(value,t('Sao chép','Copy'))}</div><pre><code>${esc(value)}</code></pre></div>`;
}
function start(){
  return intro(t('Dùng trực tiếp thư viện trong dự án HTML. Các tệp đều chạy ngoại tuyến.','Use the library in an HTML project. All files work offline.'))+
    section(t('1. Nạp thư viện','1. Load the library'))+`<p>${t('Giữ thư mục design-system cạnh tệp HTML. Đặt đoạn sau trong phần thân trang.','Keep design-system beside your HTML file. Insert the following in the body.')}</p>`+codeBlock(setup)+
    section(t('2. Chèn thành phần','2. Render a component'))+`<p>${t('Chọn thành phần, thử thuộc tính và chép mã JavaScript vào sau đoạn trên, trong thẻ script. Gắn sự kiện và kiểm tra quyền trong ứng dụng.','Choose a component and its properties. Put the JavaScript example in a script tag after the setup. Connect handlers and enforce permissions in the application.')}</p>`+
    codeBlock(snippet('Button',stories.Button.props))+
    `<a class="guide" href="../prototype/index.html">${t('Thử luồng ứng tuyển trên Prototype P0','Try the application flow in Prototype P0')} ${I('ArrowRight')}</a>`+
    section(t('3. Cập nhật token','3. Update tokens'))+`<p>${t('Chỉnh p0.tokens.json hoặc status.json rồi chạy từ thư mục gốc. Nếu kiểm tra thành công, tải lại trang để xem kết quả.','Edit p0.tokens.json or status.json, then run from the project root. Reload after checks pass.')}</p>`+codeBlock('python3 design-system/build.py\npython3 design-system/build.py --check')+
    `<div class="tools">${['p0.css','p0.tokens.json','status.json','components.js','components.css','icons.js','catalog.js'].map(k=>`<a download href="${k}">${k}</a>`).join('')}</div>`;
}
function snippet(name,props){
  const data=JSON.stringify(name==='MediaPreview'&&props.src==='campus.svg'?{...props,src:'design-system/campus.svg'}:props,null,2).replaceAll('<','\\u003c');
  return `const host = document.querySelector('#preview');\nhost.innerHTML = OH.render('${name}', ${data}, '${lang}');`+
    (name==='Dialog'?"\nhost.querySelector('dialog').showModal();":'');
}
function playground(){
  const s=stories[page], changes=edits[page]??={};
  const props={...s.props,...changes};
  if(page==='SelectField'&&!props.options.includes(props.value))props.value=s.props.value;
  if(props.roles&&!props.roles.includes(props.current))props.current=s.props.current;
  if(props.columns&&!props.columns.includes(props.sort))props.sort=s.props.sort;
  const statusGroup=()=>props.group==='category'?OH.categories:states[props.group];
  const controls=()=>entries(props).filter(([k,v])=>!Array.isArray(v)&&(k!=='src'||s.choices.src)).map(([k,v])=>{
    const opts=(page==='StatusBadge'||page==='CaseRow')&&k==='code'?keys(statusGroup()):s.choices[k];
    if(typeof v==='boolean')return `<label class="check"><input name="${k}" type="checkbox" ${v?'checked':''}>${k}</label>`;
    return `<label>${k}${opts?`<select name="${k}">${options(opts,v)}</select>`:`<input name="${k}" value="${esc(v)}">`}</label>`;
  }).join('');
  const family=s.family;
  const families=[family,...({
    StatusBadge:['feedback','category'],InlineAlert:['feedback'],Composer:['field','button'],
    FilterBar:['button'],CaseRow:['badge'],OpportunityRow:['category'],DetailPanel:['button','badge'],
    AppShell:['field'],MediaPreview:['dialog'],ListState:['button'],AccessState:['button']
  }[page]||[])];
  const related=entries(tokens).filter(([k])=>/^(component|semantic)\./.test(k)&&families.includes(k.split('.')[1]));
  $('#main').innerHTML=intro(s.help)+`<div class="lab">
    <div class="barhead"><strong>${page}</strong>${mini('reset','RefreshCw',t('Đặt lại','Reset'))}</div>
    <div class="split"><div class="stage dots"><div id="example"></div><div id="event" role="status"></div></div>
    <div id="controls">${controls()}</div></div></div>
    <div id="code"></div><a class="guide" href="#start">${t('Cách tích hợp','Integration guide')} ${I('ArrowRight')}</a>
    <div id="variants"></div>${section(t('Token liên quan','Related tokens'))}${tokenRows(related)}`;
  const updateCode=()=>$('#code').innerHTML=codeBlock(snippet(page,props));
  const msg=str=>$('#event').textContent=str;
  const demo=$('#example');
  const draw=()=>{
    if(page==='AppShell')document.documentElement.dataset.palette=props.palette==='classic'?'classic':'fresh';
    demo.innerHTML=(page==='Dialog'?view('Button',{label:t('Mở hộp thoại','Open dialog')}):'')+view(page,props);
    msg('');updateCode();
    if(page==='Dialog'){
      const d=demo.querySelector('dialog');
      demo.querySelector('button').onclick=()=>{d.returnValue='';d.showModal()};
      d.onclose=()=>msg(d.returnValue==='confirm'?t('Đã xác nhận thử.','Confirmed in preview.'):t('Đã hủy.','Cancelled.'));
    }
    if(page==='Button')$('#variants').innerHTML=section(t('Biến thể','Variants'))+`<div class="variants">${s.choices.kind.map(kind=>view('Button',{...props,kind})).join('')}</div>`;
    if(page==='StatusBadge')$('#variants').innerHTML=section(t('Bảng nhãn','Label directory'))+keys({...states,category:OH.categories}).map(group=>`<div class="variants"><code>${group}</code>${keys(group==='category'?OH.categories:states[group]).map(code=>view('StatusBadge',{group,code})).join('')}</div>`).join('');
  };
  draw();
  $('#controls').oninput=e=>{
    const el=e.target,k=el.name;
    props[k]=changes[k]=el.type==='checkbox'?el.checked:el.value;
    if(page==='TokenField'&&k==='kind'){
      props.value=changes.value=el.value==='color'?s.props.value:12;
      $('#controls [name=value]').value=props.value;
    }
    if(k==='group'){
      props.code=changes.code=keys(statusGroup())[0];
      $('#controls select[name=code]').innerHTML=options(keys(statusGroup()),props.code);
    }
    draw();
  };
  demo.oninput=e=>{
    const input=e.target;
    if(page==='TokenField'){
      const value=OH.readTokenField(input);
      if(value!==null){props.value=changes.value=value;$('#controls [name=value]').value=value;updateCode()}
      return;
    }
    if(page==='FileField'){
      const file=input.files[0];
      if(!file)return msg('');
      const ok=props.kind==='pdf'?file.type==='application/pdf'&&file.size<=10*1024*1024:['image/png','image/jpeg'].includes(file.type);
      if(!ok)input.value='';
      return msg(ok?file.name+' · '+t('Chỉ trên máy','Local only'):props.kind==='pdf'?t('Chọn PDF tối đa 10 MB.','Choose a PDF up to 10 MB.'):t('Chọn ảnh JPG hoặc PNG.','Choose a JPG or PNG.'));
    }
    if(input.name==='role'){
      changes.current=props.current=input.value;
      $('#controls [name=current]').value=input.value;
      updateCode();return;
    }
    const k={TextField:'value',Choice:'checked',SelectField:'value',Composer:'text',FilterBar:'query'}[page];
    if(!k||input.name==='category')return;
    props[k]=changes[k]=k==='checked'?input.checked:input.value;
    const field=$('#controls [name='+k+']');
    if(k==='checked')field.checked=input.checked;else field.value=input.value;
    updateCode();
  };
  demo.onsubmit=e=>{
    if(page!=='Composer'&&page!=='FilterBar')return;
    e.preventDefault();
    if(page==='Composer'){
      const val=e.target.elements.message.value.trim();
      if(!val||props.blocked)return;
      e.target.insertAdjacentHTML('beforebegin',view('MessageBubble',{text:val,outgoing:true}));
      const field=e.target.elements.message;
      field.value='';field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
    }else{
      const {q,category}=e.target.elements;
      const results=[stories.OpportunityRow.props.title,'Thực tập sinh thiết kế sản phẩm','Trao đổi hè tại Singapore','Ngày hội câu lạc bộ','Trợ lý thư viện'].filter((title,i)=>
        (!category?.selectedIndex||category.selectedIndex===i+1)&&norm(title).includes(norm(q.value.trim())));
      msg(results.join(' · ')||t('Không có tin phù hợp.','No matches.'));
    }
  };
  demo.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn||btn.type==='submit'||page==='Dialog')return;
    if(page==='MediaPreview'){
      e.preventDefault();demo.querySelector('dialog')?.showModal();return;
    }
    if(page==='AppShell'){
      if(btn.hasAttribute('data-palette-toggle')){
        changes.palette=props.palette=btn.dataset.paletteToggle;
        $('#controls [name=palette]').value=props.palette;
        draw();demo.querySelector('[data-palette-toggle]').focus();return;
      }
      if(btn.hasAttribute('data-language')){$('[data-act=lang]').click();return}
      changes.active=props.active=btn.dataset.section;
      $('#controls [name=active]').value=props.active;
      draw();demo.querySelector('[aria-current]').focus();return;
    }
    if(page==='DataTable'){
      const col=props.columns[btn.dataset.column];
      changes.descending=props.descending=props.sort===col?!props.descending:false;
      changes.sort=props.sort=col;
      $('#controls').innerHTML=controls();draw();
      demo.querySelector('[aria-sort] button').focus();return;
    }
    if('selected' in props){$('#controls [name=selected]').click();demo.querySelector('button').focus();return}
    msg(t('Đã bấm ','Clicked ')+(btn.getAttribute('aria-label')||btn.textContent.trim()));
  };
  if(page==='Button')$('#variants').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const sel=$('#controls [name=kind]');
    sel.value=b.classList[1].slice(3);sel.dispatchEvent(new Event('input',{bubbles:true}));
  };
}
function drawPage(){
  delete document.documentElement.dataset.palette;
  shell();
  const main=$('#main');
  if(page==='home')main.innerHTML=home();
  else if(page==='start')main.innerHTML=start();
  else if(page==='components')main.innerHTML=intro(t('Chọn thành phần để thay thuộc tính, thử tương tác và lấy mã.','Select a component to edit properties, test interactions and copy code.'))+cards(keys(stories));
  else if(page==='tokens')tokenBrowser();
  else if(foundations.includes(page)){
    main.innerHTML=foundation();
    if(page==='type')$('#type-sample').oninput=e=>document.querySelectorAll('.type-row span').forEach(el=>el.textContent=e.target.value);
    if(page==='icons')$('#iq').oninput=e=>{
      document.querySelectorAll('[data-icon]').forEach(el=>el.hidden=!norm(el.dataset.icon).includes(norm(e.target.value)));
      $('#none').hidden=!!$('[data-icon]:not([hidden])');
    };
  }else playground();
}
function find(){
  if(drawer.open)drawer.close();
  const hint=t('Tìm trang, thành phần, token…','Search pages, components, tokens…');
  search.innerHTML=`<div class="tools">${I('Search')}<input autofocus aria-label="${hint}" placeholder="${hint}" type="search">${mini('close','X',t('Đóng','Close'))}</div><div id="matches"></div>`;
  const field=$('#search input');
  const update=()=>{
    const q=norm(field.value.trim());
    const links=keys(pages).filter(k=>norm(k+' '+pages[k][0]).includes(q)).map(link);
    if(q)links.push(...keys(tokens).filter(k=>norm(k+' '+tokens[k].css+' '+tokens[k].value).includes(q)).slice(0,15).map(k=>`<a href="#tokens" data-query="${k}">${I('Layers3')}<code>${k}</code></a>`));
    $('#matches').innerHTML=links.join('')||`<p>${t('Không tìm thấy kết quả.','No results.')}</p>`;
  };
  update();field.oninput=update;
  field.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#matches a')?.click()}
    if(e.key==='ArrowDown'){e.preventDefault();$('#matches a')?.focus()}
  };
  search.showModal();
}
let noticeTimer;
async function copy(value){
  let ok=false;
  try{await navigator.clipboard.writeText(value);ok=true}catch{
    const f=document.createElement('textarea');f.value=value;document.body.append(f);f.select();
    try{ok=document.execCommand('copy')}finally{f.remove()}
  }
  if(!ok)return prompt(t('Sao chép thủ công','Copy manually'),value);
  clearTimeout(noticeTimer);
  $('#toast').textContent=t('Đã sao chép','Copied');
  noticeTimer=setTimeout(()=>$('#toast').textContent='',1800);
}
const small=matchMedia('(max-width: 820px)');
drawer.onclose=()=>{if(!drawer.open)document.body.prepend(rail)};
small.onchange=()=>drawer.close();
$('#finder').onclick=find;
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!$('dialog.oh-dialog[open]')){
    e.preventDefault();if(!search.open)find();
  }
});
let query='';
function navigate(){
  drawPage();window.scrollTo(0,0);$('#main').focus({preventScroll:true});
  if(query&&page==='tokens'){$('#q').value=query;$('#q').dispatchEvent(new Event('input',{bubbles:true}));query=''}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a,dialog');if(!b)return;
  if(b===drawer||b===search){
    const r=b.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)b.close();
  }
  if(b.tagName==='A'&&b.hash&&b.getAttribute('href').startsWith('#')){
    drawer.close();search.close();query=b.dataset.query||'';
    if(location.hash===b.hash)navigate();
  }
  if(b.dataset.copy)copy(b.dataset.copy);
  if(b.dataset.icon)copy(I(b.dataset.icon).replace('class="oh-icon"','xmlns="http://www.w3.org/2000/svg" width="20" height="20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"'));
  switch(b.dataset.act){
    case 'reset':delete edits[page];playground();$('[data-act=reset]').focus();break;
    case 'lang':lang=t('en','vi');drawPage();$('[data-act=lang]').focus();break;
    case 'hide':drawer.close();break;
    case 'close':search.close();break;
    case 'nav':
      if(small.matches){drawer.innerHTML=mini('hide','X',t('Đóng','Close'));drawer.append(rail);drawer.showModal()}
      else document.body.classList.toggle('collapsed');
      break;
  }
});
window.addEventListener('oh-theme-change',({detail})=>{
  Object.assign(tokens,detail.tokens);
  Object.assign(contrast,detail.contrast);
  drawPage();
});
window.addEventListener('hashchange',navigate);
drawPage();
})();
