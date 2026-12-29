const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
  const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
  const errors=[];p.setDefaultTimeout(3300);
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  const wait=s=>p.waitForSelector(s),click=s=>p.locator(s).first().click();
  const ok=async()=>{await click('dialog[open] [value=confirm]');await p.waitForSelector('#modal dialog',{state:'detached'})};
  const check=async name=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+width);
  for(const lang of ['vi','en']){
   const nav=(account,k)=>p.goto(url+'?account='+account+'&lang='+lang+'#'+k);
   const open=k=>nav('reviewer',k),reports='moderation/reports',file=n=>reports+'/BC-000'+n;
   const claim=async()=>{await click('#mod-claim');await ok();await wait('#mod-decision')};
   const act=async(i,note='Đã xác minh thông tin')=>{
     if(i)await p.selectOption('[name=case-action]',{index:i});
     await p.fill('[name=case-note]',note);await click('#mod-review');await ok();
   };
   for(const theme of ['classic','fresh']){
    await p.evaluate(()=>{if(location.protocol==='file:')sessionStorage.clear()});
    await open('home');await wait('.mod-home');
    if(await p.getAttribute('html','data-palette')!==theme)await click('[data-palette-toggle]');
    await check('home');await click('[data-go="moderation/opportunities"]');
    await click('[data-go="recruiting/review-urban"]');await check('approval');
    await click('#hire-return');assert.ok(await p.isDisabled('dialog[open] [value=confirm]'));
    await p.keyboard.press('Escape');await click('#back');
    await click('[data-go="'+reports+'"]');await check('queue');
    await click('#case-filter-new');await p.fill('[name=case-query]','0002');
    assert.equal(await p.locator('#mod-results button').count(),1);await click('#mod-results button');
    await check('evidence');await claim();assert.ok(await p.isDisabled('#mod-review'));
    await act(2);await p.waitForSelector('#mod-decision',{state:'detached'});
    await click('#back');await wait('#mod-results');assert.equal(await p.inputValue('[name=case-query]'),'0002');
    await click('#case-reset');await click('#case-filter-violation');assert.equal(await p.locator('#mod-results button').count(),1);
    if(width!==360&&width!==1280)continue;
    await open(file(1));await claim();await act(1);
    await nav('faculty','recruiting/urban/applications/demo201-201');
    assert.doesNotMatch(await p.innerText('main'),/Mai Phương/);
    await nav('student','opportunities/urban');assert.equal(await p.locator('#apply').count(),0);
    await open(file(1));await act(3);
    await nav('faculty','recruiting/urban/applications/demo201-201');await wait('#read-cv');
    await open(file(3));await claim();await act(1);
    await nav('student','messages/ma');assert.doesNotMatch(await p.innerText('main'),/5 giờ/);
    assert.ok(await p.isEnabled('[name=message]'));
    await nav('student','messages/gb');assert.match(await p.innerText('main'),/thư viện/);
    await nav('student',file(3));assert.doesNotMatch(await p.innerText('main'),/5 giờ/);
    await nav('student','items/lamp');await click('#report-post');await p.selectOption('[name=reason]',{index:1});await click('dialog[open] [value=confirm]');await wait('dialog[open] dl');
    await click('dialog[open] [value=confirm]');await wait('dialog[open] >> text=BC-0004');await ok();
    await open(file(4));await claim();await act(1);
    await nav('student','items/lamp');assert.doesNotMatch(await p.innerText('main'),/Đèn học/);
    await nav('student','home');assert.equal(await p.locator('[data-go="items/lamp"]').count(),0);
    await open(file(4));await act(0,'Đã kiểm tra lại');await nav('student','items/lamp');await wait('.item-sheet');
   }
  }
  assert.deepEqual(errors,[]);console.log('Moderation OK',width);await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
