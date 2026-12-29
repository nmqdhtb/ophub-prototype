// Optional end-to-end smoke test. Requires Playwright with Chromium.
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const library = pathToFileURL(path.join(__dirname,'index.html')).href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p=await browser.newPage({viewport:{width:1280,height:850}});
    const errors=[];
    p.setDefaultTimeout(3000);
    p.on('pageerror',err=>{errors.push(err);console.error(err)});
    const go=async id=>{
      await p.goto(library+'#'+id);
      await p.waitForSelector('nav [aria-current][href="#'+id+'"]',{state:'attached'});
    };
    const click=selector=>p.locator(selector).first().click();
    await p.goto(library);
    const routes=await p.locator('nav a').evaluateAll(els=>els.map(el=>el.hash.slice(1)));
    for (const language of ['vi','en']){
      if(language==='en')await click('[data-act=lang]');
      for (const width of [360,820,821,1110,1111,1280]){
        await p.setViewportSize({width,height:850});
        for (const id of routes) {
          await go(id);
          const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
          if(overflow>1)errors.push({width,id,overflow});
        }
      }
      console.log(language,routes.length,'pages at 6 widths',errors);
    }
    await click('[data-act=lang]');
    await go('home');
    await click('.cards a[href="#Button"]');
    await p.fill('#controls [name=label]','<b>test</b>');
    assert.equal(await p.textContent('#example button'),'<b>test</b>');
    assert.match(await p.textContent('#code pre'),/test/);
    await click('#code [data-copy]');
    await p.waitForFunction(()=>document.querySelector('#toast').textContent==='Đã sao chép');
    await click('#controls [name=busy]');
    assert.ok(await p.isDisabled('#example button'));
    await click('[data-act=reset]');
    assert.equal(await p.textContent('#example button'),'Ứng tuyển');
    await click('[data-act=lang]');
    assert.equal(await p.textContent('#example button'),'Apply');
    await click('[data-act=lang]');
    await go('StatusBadge');
    await p.selectOption('[name=group]','item');
    await p.selectOption('[name=code]','reserved');
    assert.equal(await p.textContent('#example .oh-badge'),'Đã hẹn');
    assert.equal(await p.locator('#example .oh-badge').evaluate(el=>getComputedStyle(el).borderRadius),'4px');
    await go('Dialog');
    await click('#example > button');
    await p.waitForSelector('dialog[open] [autofocus]');
    assert.equal(await p.locator('dialog[open]').evaluate(el=>getComputedStyle(el).borderRadius),'4px');
    await p.keyboard.press('Escape');
    assert.equal(await p.evaluate(()=>document.activeElement===document.querySelector('#example > button')),true);
    await click('#example > button');
    await click('#example [value=confirm]');
    await p.waitForFunction(()=>document.querySelector('#event').textContent==='Đã xác nhận thử.');
    await go('MediaPreview');
    await click('#example .oh-media');
    await click('#example dialog button');
    assert.equal(await p.locator('#example [open]').count(),0);
    await click('#example .oh-media');
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('#example [open]').count(),0);
    await go('AppShell');
    await click('#example [data-palette-toggle]');
    assert.equal(await p.getAttribute('html','data-palette'),'classic');
    assert.equal(await p.inputValue('#controls [name=palette]'),'classic');
    await click('#example [data-palette-toggle]');
    assert.equal(await p.getAttribute('html','data-palette'),'fresh');
    await click('#example [data-section=items]');
    assert.equal(await p.getAttribute('#example [aria-current]','data-section'),'items');
    await p.selectOption('#example select','Giảng viên');
    assert.equal(await p.inputValue('#controls [name=current]'),'Giảng viên');
    await go('DataTable');
    assert.equal(await p.locator('tbody td').nth(1).textContent(),'12');
    await click('#example [data-column="1"]');
    assert.equal(await p.locator('tbody td').nth(1).textContent(),'4');
    await go('DetailPanel');
    await click('#controls [name=closed]');
    assert.equal(await p.locator('#example button').count(),0);
    await go('Composer');
    await p.fill('#example input','Chào bạn');
    await click('#example button');
    assert.equal(await p.textContent('#example .oh-chat'),'Chào bạn');
    await go('FilterBar');
    await p.fill('#example input','du lieu');
    await click('#example button');
    assert.match(await p.textContent('#event'),/dữ liệu/);
    await click('#finder');
    await p.fill('#search input','component.button.fill');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#rows .token');
    assert.equal(await p.locator('#rows .token').count(),1);
    await p.setViewportSize({width:375,height:800});
    await click('[data-act=nav]');
    await click('#drawer a[href="#colors"]');
    await p.waitForSelector('.palette');
    const samples=p.locator('.category-samples .oh-thumb');
    assert.equal(new Set(await samples.evaluateAll(els=>els.map(el=>getComputedStyle(el).backgroundColor))).size,7);
    const brand=await p.locator('.palette').first().innerText();
    for(const hex of ['#2E548A','#C83538','#192F59','#E7F1FF','#FFF0EF','#FFB324','#007A50']) assert.ok(brand.includes(hex),hex);
    await click('[data-act=nav]');
    await click('#drawer #finder');
    await p.fill('#search input','nut bam');
    await p.keyboard.press('Enter');
    await p.waitForSelector('#example button');
    console.log('Editing, language, search, dialog, filter, chat and mobile navigation OK');
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
