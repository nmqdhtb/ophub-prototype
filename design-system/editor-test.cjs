// All writes are confined to a disposable project copy.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawn,execFileSync} = require('node:child_process');
const {once} = require('node:events');
const {pathToFileURL} = require('node:url');

(async()=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'oh-editor-'));
  const ds=path.join(root,'design-system');
  for(const dir of ['design-system','prototype','docs','index.html']){
    fs.cpSync(path.resolve(__dirname,'..',dir),path.join(root,dir),{recursive:true,filter:file=>!path.basename(file).startsWith('.')});
  }
  const before=fs.readFileSync(path.join(ds,'p0.tokens.json'),'utf8');
  const host=spawn('python3',['-B',path.join(ds,'editor.py'),'--port','0'],{stdio:['ignore','pipe','inherit']});
  let browser;
  try{
    const [url]=await Promise.race([once(host.stdout,'data'),once(host,'exit').then(()=>{throw Error('Editor did not start')})]);
    const editor=url.toString().trim(),base=new URL(editor).origin;
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    const context=await browser.newContext();const page=await context.newPage();
    page.setDefaultTimeout(4000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const click=s=>page.locator(s).first().click();
    const field=k=>'[data-key="'+k+'"] span input';
    const tab=group=>'[data-group="'+group+'"]>summary';
    const preview=page.frameLocator('iframe');
    const css=async (el,key,value)=>{
      await el.first().evaluate((node,params)=>new Promise((resolve,reject)=>{
        let ticks=0;
        const poll=()=>{
          const v=getComputedStyle(node)[params.key];
          if(v===params.value)resolve();
          else if(++ticks>60)reject(Error(params.key+' was '+v+' expected '+params.value));
          else setTimeout(poll,30);
        };
        poll();
      }),{key,value});
    };
    const previewButton=preview.locator('.oh-search button');
    const post=(data,origin=base)=>fetch(base+'/api/theme',{
      method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(data)
    });
    const project=()=>fetch(base+'/api/theme').then(response=>response.json());
    const {revision,tokens}=await project();
    const original=k=>tokens[k].value;
    const rgb=hex=>'rgb('+hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')';
    const accent=rgb(original('base.color.crimson'));
    const alternate=accent==='rgb(21, 90, 196)'?'#087461':'#155AC4';
    const palette=alternate==='#087461'?2:3;
    const oldRadius=original('semantic.radius.badge');
    const radius=oldRadius==='12px'?'8':'12';
    const gap=original('semantic.space.x16')==='20px'?'16':'20';
    for(const changes of [{'component.button.fill':'#FFFFFF'},{'component.card.stroke':50},{'component.nav.active':'#FFFFFF'},{'base.color.ink':null},{'base.color.crimson':'#FFFFFF'},{'semantic.size.touch':22},{'base.family.ui':'Bad font'},{'other':5}]){
      assert.equal((await post({changes,revision})).status,422);
    }
    assert.equal((await post({revision,changes:{'semantic.size.touch':48}},'http://example.org')).status,403);
    assert.equal((await project()).revision,revision);
    console.log('Invalid writes and wrong origin blocked');
    const missingAssets=[];
    page.on('response',res=>{
      if(res.status()===404 && ['script','stylesheet','image','font'].includes(res.request().resourceType()))
        missingAssets.push(res.url());
    });
    await page.goto(editor);
    assert.deepEqual(missingAssets,[], 'Missing editor or preview assets');
    for(const width of [360,820,821,1110,1111,1280]){
      await page.setViewportSize({width,height:860});
      for(const lang of ['vi','en']){
        await page.waitForSelector('#fields .palette');
        if(await page.getAttribute('html','lang')!==lang)await click('#lang');
        await previewButton.waitFor();
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+lang);
      }
    }
    await click('#lang');
    await page.fill(field('base.color.crimson'),'#ffffff');
    assert.equal(await page.isDisabled('#save'),true);
    await click('#health');
    await page.waitForSelector('.pair.problem');
    await page.keyboard.press('Escape');
    await click('#reset');
    await click('[data-palette="'+palette+'"]');
    await css(previewButton,'backgroundColor',rgb(alternate));
    await click('#compare');
    await css(previewButton,'backgroundColor',accent);
    await click('#compare');
    await click(tab('type'));
    await page.selectOption('[name="base.family.ui"]','Georgia');
    await css(preview.locator('h1'),'fontFamily','Georgia, sans-serif');
    await click(tab('space'));
    await page.fill(field('semantic.space.x16'),gap);
    await css(previewButton,'paddingLeft',gap+'px');
    await click(tab('radius'));
    await page.fill(field('semantic.radius.badge'),radius);
    await css(previewButton,'borderRadius',radius+'px');
    await click('#undo');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#redo');
    await css(previewButton,'borderRadius',radius+'px');
    await click('#d390');
    await css(preview.locator('h1'),'fontSize',original('semantic.type.section.size'));
    await page.selectOption('#screen','opportunities/urban');
    await css(preview.locator('#apply'),'borderRadius',radius+'px');
    await page.selectOption('#screen','components');
    await preview.locator('.cards').waitFor();
    await css(preview.locator('.d-Button .oh-primary'),'borderRadius',radius+'px');
    await click('#save');
    await page.keyboard.press('Escape');
    assert.equal((await project()).revision,revision);
    const prot=await page.context().newPage();
    await prot.goto(base+'/index.html#home');
    await prot.fill('[name=q]','VinUni');
    await click('#save');
    await click('dialog [value=confirm]');
    await page.waitForSelector('#previous:enabled');
    await css(prot.locator('.oh-search button'),'borderRadius',radius+'px');
    assert.equal(await prot.inputValue('[name=q]'),'VinUni');
    execFileSync('python3',['-B',path.join(ds,'build.py'),'--check']);
    const saved=await project();
    assert.notEqual(saved.revision,revision);
    assert.equal((await post({revision,changes:{'semantic.size.touch':48}})).status,409);
    await page.reload();
    await page.waitForSelector('#previous:enabled');
    await css(previewButton,'borderRadius',radius+'px');
    await click('#previous');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#save');
    await click('dialog [value=confirm]');
    await css(prot.locator('.oh-search button'),'borderRadius',oldRadius);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ds,'p0.tokens.json'),'utf8')),JSON.parse(before));
    execFileSync('python3',['-B',path.join(ds,'build.py'),'--check']);
    console.log('Preview, cancel, global apply, other tab, conflict and restore OK');
    // Use the same picker as the actual editor and exercise both languages and all breakpoints.
    await page.goto(editor+'?mode=components');
    const picking=preview.locator('html[data-oh-picking]');
    for(const width of [360,820,821,1110,1111,1280]){
      await page.setViewportSize({width,height:860});
      for(const language of ['vi','en']){
        if(await page.getAttribute('html','lang')!==language)await click('#lang');
        await picking.waitFor();
        await previewButton.click();
        await page.waitForSelector(field('component.button.accent-radius'));
        assert.ok(await page.evaluate(()=>['html','#toolbar','#fields','#panel-top'].every(s=>{
          const node=document.querySelector(s);
          return node.scrollWidth<=node.clientWidth+1;
        })),'component overflow '+width+' '+language);
      }
    }
    await click('#lang');
    await picking.waitFor();
    assert.equal(await prot.locator('.oh-pick-box,script[src*="inspector.js"]').count(),0);
    const pick=async(selector,group)=>{
      await preview.locator(selector).first().click();
      await page.waitForFunction(g=>document.querySelector('#component').value===g,group);
      assert.equal(new URL(page.frames()[1].url()).hash,'#home');
    };
    await pick('.oh-search input','field');
    await pick('.oh-featured strong','row');
    await pick('.oh-row .oh-thumb svg','thumb');
    await pick('.panel .oh-badge','badge');
    await pick('[data-section=items]','nav');
    await page.fill(field('component.nav.active'),'#FFFFFF');
    assert.ok(await page.isDisabled('#save'));
    await page.fill(field('component.nav.active'),alternate);
    await css(preview.locator('nav [aria-current]'),'backgroundColor',rgb(alternate));
    await pick('.panel-title','card');
    await page.waitForFunction(()=>document.querySelector('#matches').textContent==='2 trên trang');
    await page.fill(field('component.card.radius'),'23');
    await css(preview.locator('.panel').nth(1),'borderRadius','23px');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#clear-scope');
    await css(preview.locator('.panel'),'borderRadius',original('component.card.radius'));
    await css(preview.locator('nav [aria-current]'),'backgroundColor',rgb(alternate));
    await click('#reset');
    await previewButton.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#variant');
    assert.equal(await page.inputValue('#variant'),'accent');
    for(const state of ['hover','pressed','focus','disabled','loading','normal']){
      await page.selectOption('#state',state);
      await page.waitForSelector('#sample .is-'+state);
    }
    await page.selectOption('#variant','button');
    await page.fill(field('component.button.radius'),'16');
    await css(previewButton,'borderRadius','16px');
    await page.selectOption('#variant','accent');
    assert.equal(await page.inputValue(field('component.button.accent-radius')),'16');
    await page.fill(field('component.button.accent-radius'),'22');
    await css(previewButton,'borderRadius','22px');
    await css(preview.locator('.heading .oh-text'),'borderRadius','16px');
    await click('#undo');
    await css(previewButton,'borderRadius','16px');
    await click('#redo');
    await css(previewButton,'borderRadius','22px');
    await click('#compare');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#compare');
    await click('#save');
    await page.waitForSelector('dialog .pair');
    assert.match(await page.innerText('dialog'),/Nút bấm · Nổi bật/);
    await click('dialog [value=confirm]');
    await css(prot.locator('.oh-search button'),'borderRadius','22px');
    await page.reload();
    await picking.waitFor();
    await page.selectOption("#variant","accent");
    await click('[data-inherit="component.button.accent-radius"]');
    await css(previewButton,'borderRadius','16px');
    await page.selectOption('#variant','button');
    await click('[data-inherit="component.button.radius"]');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#save');
    await click('dialog [value=confirm]');
    await css(prot.locator('.oh-search button'),'borderRadius',oldRadius);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ds,'p0.tokens.json'),'utf8')),JSON.parse(before));
    await page.selectOption('#screen','opportunities/urban');
    await picking.waitFor();
    await page.selectOption('#component','card');
    await preview.locator('#apply').press('Enter');
    await page.waitForFunction(()=>document.querySelector('#variant')?.value==='primary');
    assert.equal(new URL(page.frames()[1].url()).hash,'#opportunities/urban');
    await preview.locator('#apply').focus();
    await page.keyboard.press('Escape');
    await picking.waitFor({state:'detached'});
    await preview.locator('#apply').click();
    await preview.locator('textarea[name=intro]').waitFor({state:'attached'});
    await page.selectOption('#screen','messages');
    await preview.locator('.oh-row').first().click();
    await preview.locator('.oh-chat').first().waitFor();
    await click('#pick');
    await picking.waitFor();
    await preview.locator('.oh-chat').first().click();
    await page.waitForSelector(field('component.chat.radius'));
    await page.selectOption('#screen','components');
    await picking.waitFor();
    await preview.locator('.cards a[href="#Card"]').click();
    await page.waitForSelector(field('component.card.radius'));
    assert.equal(new URL(page.frames()[1].url()).hash,'#components');
    console.log('Click to Edit, nested targets, keyboard, variants, shared cards, apply and inheritance OK');

    // Instance identity must survive locale and viewport changes, unlike a DOM index or label.
    const localRadius='instance.home-search.accent-radius';
    const localFill='instance.home-search.accent';
    const localHeight='instance.home-search.min-height';
    for(const changes of [{[localFill]:'#FFFFFF'},{[localRadius]:29},{[localHeight]:20},
      {'instance.unknown.fill':'#155AC4'},{'instance.home-query.accent-radius':14}]){
      const current=await project();
      assert.equal((await post({revision:current.revision,changes})).status,422);
      assert.equal((await project()).revision,current.revision);
    }
    await page.goto(editor+'?mode=components');
    await picking.waitFor();
    await previewButton.click();
    await click('#scope-instance');
    await page.fill(field(localRadius),'25');
    await css(previewButton,'borderRadius','25px');
    await css(preview.locator('.oh-search input'),'borderRadius',original('component.button.radius'));
    await page.fill(field(localFill),'#FFFFFF');
    assert.ok(await page.isDisabled('#save'));
    await click('[data-inherit="'+localFill+'"]');
    await click('#scope-shared');
    await page.fill(field('component.button.accent'),alternate);
    await css(previewButton,'backgroundColor',rgb(alternate));
    await css(previewButton,'borderRadius','25px');
    await click('#scope-instance');
    assert.equal(await page.inputValue(field(localFill)),alternate);
    await click('#undo');
    await css(previewButton,'backgroundColor',accent);
    await css(previewButton,'borderRadius','25px');
    await page.fill(field(localHeight),'52');
    await css(previewButton,'minHeight','52px');
    await click('[data-inherit="'+localHeight+'"]');
    await css(previewButton,'minHeight',original('component.button.min-height'));
    await css(previewButton,'borderRadius','25px');
    await click('#compare');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#compare');
    for(const width of [360,820,821,1110,1111,1280]){
      await page.setViewportSize({width,height:860});
      for(const language of ['vi','en']){
        if(await page.getAttribute('html','lang')!==language)await click('#lang');
        await picking.waitFor();
        await css(previewButton,'borderRadius','25px');
        assert.equal(await page.inputValue(field(localRadius)),'25');
        assert.ok(await page.evaluate(()=>['html','#fields','.properties'].every(s=>{
          const n=document.querySelector(s);return n.scrollWidth<=n.clientWidth+1;
        })),language+' instance overflow '+width);
      }
    }
    await click('#lang');
    await picking.waitFor();
    await page.selectOption('#screen','opportunities/urban');
    await css(preview.locator('#apply'),'borderRadius',oldRadius);
    await page.selectOption('#screen','home');
    await picking.waitFor();
    await previewButton.click();
    await page.waitForSelector(field(localRadius));
    await click('#save');
    assert.match(await page.innerText('dialog'),/Trang chủ · Tìm ngay/);
    await click('dialog [value=confirm]');
    await css(prot.locator('.oh-search button'),'borderRadius','25px');
    assert.equal(await prot.inputValue('[name=q]'),'VinUni');
    execFileSync('python3',['-B',path.join(ds,'build.py'),'--check']);
    const savedInstance=await project();
    assert.equal(savedInstance.tokens['component.button.accent-radius'].value,oldRadius);
    assert.equal(savedInstance.tokens[localRadius].ref,null);
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(ds,'p0.tokens.json'),'utf8')).instance['home-search']),['accent-radius']);
    await page.reload();
    await picking.waitFor();
    await previewButton.click();
    await page.waitForSelector(field(localRadius));
    assert.equal(await page.inputValue(field(localRadius)),'25');
    await click('#previous');
    await css(previewButton,'borderRadius',oldRadius);
    await click('#undo');
    await css(previewButton,'borderRadius','25px');
    await page.fill(field(localFill),alternate);
    await click('#reset-instance');
    await css(previewButton,'borderRadius',oldRadius);
    await css(previewButton,'backgroundColor',accent);
    await click('#undo');
    await css(previewButton,'borderRadius','25px');
    await css(previewButton,'backgroundColor',rgb(alternate));
    await click('#redo');
    await click('#save');
    await click('dialog [value=confirm]');
    await css(prot.locator('.oh-search button'),'borderRadius',oldRadius);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ds,'p0.tokens.json'),'utf8')),JSON.parse(before));
    await click('#scope-shared');
    await page.fill(field('component.button.accent-radius'),radius);
    await css(previewButton,'borderRadius',radius+'px');
    await click('#reset');
    await preview.locator('.panel-title').nth(1).click();
    await page.waitForFunction(()=>document.querySelector('#slot-name')?.textContent.includes('Tin của tôi'));
    await click('#scope-instance');
    await page.fill(field('instance.home-posts.radius'),'23');
    await css(preview.locator('.panel').nth(1),'borderRadius','23px');
    await css(preview.locator('.panel').first(),'borderRadius',original('component.card.radius'));
    await click('#reset-instance');
    assert.ok(await page.isDisabled('#save'));
    await page.goto(editor+'?lang=vi&mode=components&instance=home-search');
    await picking.waitFor();
    await page.waitForSelector(field(localRadius));
    assert.equal(await page.getAttribute('#scope-instance','aria-pressed'),'true');
    assert.equal(await page.inputValue(field(localRadius)),String(parseInt(oldRadius,10)));
    assert.ok(await page.isDisabled('#save'));
    console.log('Instance isolation, mobile, locale, mixed edits, save, restore, scoped and per-field reset OK');
    await page.goto(editor);
    await click('#write');
    const input=preview.locator('.oh-copy-edit input');
    const textRevision=(await project()).revision;
    for(const changes of [{'copy.vi.bad':'A'},{'copy.vi.search':' '},{'copy.vi.navHome':'x'.repeat(33)}])
      assert.equal((await post({revision:textRevision,changes})).status,422);
    await click('#d390');
    await preview.locator('[data-copy-key="copy.vi.queryMobile"]').click();
    await input.fill('Tìm ở đây');
    await input.press('Enter');
    await preview.locator('input[placeholder="Tìm ở đây"]').waitFor();
    await click('#undo');
    await click('#d1280');
    await preview.locator('[data-copy-key="copy.vi.query"]').waitFor();
    const changed='Tìm <b>mới</b>';
    await preview.locator('html[data-oh-writing]').waitFor();
    await previewButton.click();
    await input.fill(changed);
    await input.press('Enter');
    await preview.getByRole('button',{name:changed,exact:true}).waitFor();
    assert.equal(await previewButton.locator('b').count(),0);
    await click('#undo');
    await preview.getByRole('button',{name:'Tìm ngay',exact:true}).waitFor();
    await click('#redo');
    await click('#compare');
    await preview.getByRole('button',{name:'Tìm ngay',exact:true}).waitFor();
    await click('#compare');
    await click('#lang');
    await preview.getByRole('button',{name:'Search',exact:true}).waitFor();
    await click('#lang');
    await preview.getByRole('button',{name:changed,exact:true}).waitFor();
    await preview.locator('.motto').press('Enter');
    await input.fill('Test');
    await input.press('Escape');
    assert.match(await preview.locator('.motto').textContent(),/VinUni/);
    await click('#save');
    await click('dialog [value=confirm]');
    await page.waitForSelector('#save:disabled');
    await prot.getByRole('button',{name:changed,exact:true}).waitFor({timeout:4000});
    await page.reload();
    await preview.getByRole('button',{name:changed,exact:true}).waitFor();
    await click('#previous');
    await click('#save');
    await click('dialog [value=confirm]');
    await prot.getByRole('button',{name:'Tìm ngay',exact:true}).waitFor({timeout:4000});
    assert.equal((await project()).tokens['copy.vi.search'].value,'Tìm ngay');
    console.log('Direct text, keyboard, escaping, undo, comparison, language, save and restore OK');

    await page.goto(pathToFileURL(path.join(ds,'editor.html')).href);
    await click('[data-palette="'+palette+'"]');
    await css(previewButton,'backgroundColor',rgb(alternate));
    await click('#pick');
    await picking.waitFor();
    await pick('.panel-title','card');
    assert.deepEqual(errors,[]);
    console.log('Offline preview and 6 VI/EN layouts OK');
  }finally{
    if(browser)await browser.close();
    host.kill();
    fs.rmSync(root,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1});
