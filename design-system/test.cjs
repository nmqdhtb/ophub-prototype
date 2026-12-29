// Run with node design-system/test.cjs (no dependencies).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
for (const file of ['catalog', 'icons', 'components', 'stories']) require('./'+file+'.js');

const css = fs.readFileSync(path.join(__dirname,'p0.css'),'utf8');
const sheet = fs.readFileSync(path.join(__dirname,'components.css'),'utf8');
const reference = /var\((--oh-[\w-]+)\)/g;
const names = new Set([...css.matchAll(/(--oh-[\w-]+):/g)].map(m=>m[1]));
for (const [, name] of sheet.matchAll(reference)) {
  assert.ok(names.has(name) || ['--oh-bg','--oh-fg'].includes(name),name);
}
for (const [locale,index] of [['vi',0],['en',1]]) {
  const stories = hubStories((...pair)=>pair[index]);
  for (const [name,{props,choices}] of Object.entries(stories)) {
    const render = overrides => OH.render(name,{...props,...overrides},locale);
    assert.ok(render().startsWith('<'),name);
    for (const [field,values] of Object.entries(choices)) {
      if (field==='group') continue; // status codes depend on the group
      for (const value of values) {
        if(name==='MediaPreview'&&field==='src'&&!value)assert.equal(render({src:value}),'');
        else assert.ok(render({[field]:value}),name);
      }
    }
    for (const [key,value] of Object.entries(props)) {
      if (typeof value==='boolean') assert.ok(render({[key]:!value}),name);
    }
    assert.doesNotMatch(render({label:'<i>',title:'<i>',text:'<i>',error:'<i>'}),/<i>/);
  }
  for (const [group,records] of Object.entries({...hubCatalog.states,category:OH.categories})) {
    for (const [code,record] of Object.entries(records)) {
      assert.ok(OH.render('StatusBadge',{group,code},locale).includes(record[index]));
    }
  }
  console.log(locale, Object.keys(stories).length, 'components OK');
}
assert.doesNotMatch(OH.render('CaseRow',{title:'PRIVATE',icon:'BookOpen',date:'PRIVATE',code:'withdrawn'}),/button|PRIVATE|oh-thumb/);
assert.match(OH.render('Card',{band:true,icon:'BookOpen'}),/oh-band.*<svg/);
assert.match(OH.render('Card',{band:true,tone:'job'}),/category-job-surface/);
assert.doesNotMatch(OH.render('Card',{band:true,tone:'<script>'}),/script/);
assert.match(OH.render('ConversationRow',{tone:'internship',unread:true,time:'08:00'}),/category-internship-surface[\s\S]*Chưa đọc[\s\S]*08:00/);
assert.doesNotMatch(OH.render('ConversationRow',{tone:'<script>',title:'Mai',text:'CAS'}),/<script>|undefined|Chưa đọc/);
assert.match(OH.render('ConversationRow',{initials:'<ML>'}),/oh-contact.*&lt;ML&gt;/);
assert.match(OH.render('Button',{tile:true,inlineTile:true,category:'job',note:'3 open'}),/oh-inline-tile.*3 open/);
for(const tile of [false,true]){
  assert.match(OH.render('ItemRow',{tile,src:'item.jpg'}),/oh-photo.*item.jpg/);
  assert.doesNotMatch(OH.render('ItemRow',{tile,src:'item.jpg',hidden:true}),/item.jpg/);
}
assert.match(OH.render('CaseRow',{group:'item',src:'photo.jpg',code:'reserved'}),/oh-photo.*photo.jpg/);
assert.doesNotMatch(OH.render('CaseRow',{group:'item',src:'private.jpg',hidden:true}),/private.jpg/);
assert.match(OH.render('MediaPreview',{kind:'item',icon:'DeskLamp'},'en'),/oh-placeholder.*Category illustration/s);
assert.doesNotMatch(OH.render('MediaPreview',{kind:'item',removed:true,icon:'DeskLamp'}),/oh-placeholder|<img/);
assert.doesNotMatch(OH.render('ItemRow',{title:'PRIVATE',owner:'PRIVATE',hidden:true}),/button|PRIVATE/);
assert.match(OH.render('Button',{busy:true}),/disabled aria-busy="true"/);
assert.match(OH.render('TextField',{error:'Missing'}),/aria-invalid="true" aria-describedby="([^"]+)".*id="\1"/);
assert.equal(OH.icon('unknown'),'');
console.log('Token references, status labels, escaping and hidden records OK');
assert.match(OH.render('Button',{tile:true,category:'gift',note:'<1>',label:'Give'}),/oh-tile.*&lt;1&gt;/);
assert.doesNotMatch(OH.render('ItemRow',{tile:true,hidden:true,title:'PRIVATE'}),/PRIVATE|oh-listing/);
assert.match(OH.render('ItemRow',{tile:true,title:'<Book>'}),/oh-listing.*&lt;Book&gt;/s);
const shell=OH.render('AppShell',{active:'home',branded:true,initials:'ML',current:'Sinh viên',unread:true});
assert.doesNotMatch(shell,/data-palette-toggle/);
assert.match(OH.render('AppShell',{branded:true,palette:'classic'}),/data-palette-toggle="fresh"[^>]*Chuyển sang Tươi sáng/);
assert.match(OH.render('AppShell',{branded:true,palette:'fresh'},'en'),/data-palette-toggle="classic"[^>]*Switch to Classic/);
assert.match(shell,/aria-current="page"/);
assert.match(shell,/có tin chưa đọc/);
assert.match(shell,/data-language/);
assert.doesNotMatch(shell,/<select/);
for(const searchOnly of [true,false]){
  assert.match(OH.render('FilterBar',{searchOnly,placeholder:'A < B'}),/placeholder="A &lt; B"/);
}
assert.match(OH.render('FilterBar',{searchOnly:true}),/role="search"/);
assert.doesNotMatch(OH.render('FilterBar',{searchOnly:true}),/<select/);
assert.match(OH.render('OpportunityRow',{category:'job',featured:true,date:'27/03'}),/Hạn 27\/03/);
const calendarRow=OH.render('OpportunityRow',{category:'job',title:'Library',deadlineFirst:true,featured:true,date:'Mar 27',disabled:true},'en');
assert.match(calendarRow,/oh-deadline" disabled>[\s\S]*Due<\/span>Mar 27[\s\S]*Library/);
assert.doesNotMatch(OH.render('OpportunityRow',{category:'job',deadlineFirst:true,date:'<b>'}),/<b>/);
assert.match(OH.render('CaseRow',{group:'item',code:'reserved',summary:true}),/Đã hẹn/);
assert.doesNotMatch(OH.render('CaseRow',{summary:true,title:'PRIVATE',code:'withdrawn'}),/PRIVATE/);
console.log('Student home variants OK');
const picker=OH.render('TokenField',{kind:'color',label:'Màu',value:'#123456'});
assert.match(picker,/type="color"/);
assert.match(picker,/value="#123456"/);
const rangeField=OH.render('TokenField',{kind:'dimension',label:'Radius',value:12,min:0,max:24});
assert.match(rangeField,/type="range"/);
assert.match(rangeField,/type="number"/);
assert.match(rangeField,/min="0" max="24"/);
assert.doesNotMatch(OH.render('TokenField',{kind:'color',value:'<i>'}),/<i>/);
console.log('Visual editor controls OK');
const groups=require('./editor-fields.json');
const editorFields=Object.assign({},...Object.values(groups));
for(const [key,spec] of Object.entries(editorFields)){
  const token=hubCatalog.tokens[key];
  assert.ok(token,key);
  if(key.startsWith('component.')){
    assert.ok((css+sheet).includes('var('+token.css+')'),key+' is unused');
    const ref=spec.at(-1).inherit;
    assert.equal(hubCatalog.tokens[ref]?.type,token.type,key);
    assert.ok(!token.ref||token.ref===ref,key);
  }
}
assert.match(OH.render('Card',{list:true,title:'<i>',path:'posts',renderBody:()=>OH.render('Button',{label:'<i>'})}),/oh-list-card.*&lt;i&gt;.*oh-btn.*&lt;i&gt;/);
assert.doesNotMatch(OH.render('Card',{renderBody:'<i>',text:'<i>'}),/<i>/);
console.log(Object.keys(editorFields).length,'editor properties and card slots OK');

for(const [id,[group]] of Object.entries(hubCatalog.instances)){
  const locals=Object.entries(hubCatalog.instanceTokens).filter(([key])=>key.startsWith('instance.'+id+'.'));
  assert.ok(locals.length&&groups[group],id);
  for(const [key,token] of locals){
    const parent=hubCatalog.tokens[token.parent];
    assert.equal(token.type,parent.type,key);
    assert.ok(!token.ref||token.ref===token.parent,key);
    assert.ok(css.includes(parent.css+': var('+token.css+')'),key);
  }
}
const search=OH.render('FilterBar',{searchOnly:true,buttonInstance:'home-search',fieldInstance:'home-query'});
assert.match(search,/oh-field" data-oh-instance="home-query"/);
assert.match(search,/oh-accent" data-oh-instance="home-search"/);
assert.doesNotMatch(OH.render('Button',{instance:'home-query'}),/data-oh-instance/);
assert.doesNotMatch(OH.render('Button',{instance:'x" data-test="a'}),/data-test|data-oh-instance/);
assert.doesNotMatch(OH.render('Button',{kind:'outline',instance:'home-search'}),/data-oh-instance/);
console.log(Object.keys(hubCatalog.instances).length,'registered positions and isolated CSS references OK');

assert.match(OH.render('TextField',{kind:'date',value:'2027-03-05'}),/type="date" value="2027-03-05"/);
assert.match(OH.render('OpportunityRow',{category:'job',audience:'Faculty'}),/Faculty/);
assert.match(OH.render('CaseRow',{ownApplication:true,summary:true,code:'withdrawn',title:'My post'}),/My post/);
const restricted=OH.render('DetailPanel',{category:'job',unavailableReason:'Out of scope'});
assert.match(restricted,/Out of scope/);
assert.doesNotMatch(restricted,/<button/);
assert.match(OH.render('FileField',{pickerLabel:'PDF & CV'}),/PDF &amp; CV<input type="file"/);
const reviewSummary=OH.render('Dialog',{details:[['<name>','<img src=x>']],cancelLabel:'<Back>'});
assert.match(reviewSummary,/<dt>&lt;name&gt;<\/dt><dd>&lt;img src=x&gt;<\/dd>/);
assert.match(reviewSummary,/value="cancel">&lt;Back&gt;/);
assert.doesNotMatch(OH.render('Dialog',{title:'Confirm'}),/<dl>/);
assert.match(OH.render('ListState',{kind:'noResults',hint:'<b>'}),/&lt;b&gt;/);
assert.match(OH.render('ListState',{kind:'noResults',actionLabel:'<Show>'}),/&lt;Show&gt;/);
assert.match(OH.render('ListState',{kind:'error',actionLabel:'Ignored'},'en'),/Retry/);
for(const name of ['ItemRow','OpportunityRow']){
  assert.match(OH.render(name,{category:'job',matchText:'<Search>'}),/&lt;Search&gt;/);
}
assert.doesNotMatch(OH.render('ItemRow',{hidden:true,matchText:'private'}),/private/);
for (const layout of [{},{featured:true},{deadlineFirst:true}]) {
  const opportunity={...layout,category:'research',title:'Study'};
  assert.match(OH.render('OpportunityRow',{...opportunity,applicationCode:'reviewing'}),/Đang xem xét/);
  assert.match(OH.render('OpportunityRow',{...opportunity,draft:true},'en'),/In progress/);
  assert.doesNotMatch(OH.render('OpportunityRow',{...opportunity,draft:true,applicationCode:'withdrawn'}),/Đang viết/);
}
assert.match(OH.render('DetailPanel',{category:'research',draft:true}),/Viết tiếp hồ sơ/);
assert.match(OH.render('DetailPanel',{category:'research',code:'submitted',draft:true},'en'),/View application/);
