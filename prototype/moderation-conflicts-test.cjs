const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280]){
  const p=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3500);
  const nav=(account,k)=>p.goto(url+'?account='+account+'#'+k);
  const wait=s=>p.waitForSelector(s), click=s=>p.locator(s).first().click();
  const confirm=async()=>{await click('dialog[open] [value=confirm]');await p.waitForSelector('#modal dialog',{state:'detached'})};
  const report='moderation/reports/BC-0002',key='oh.moderation.v1.default';
  const claim=async()=>{await click('#mod-claim');await confirm();await wait('#mod-decision')};
  const decision=async i=>{
   if(i)await p.selectOption('[name=case-action]',{index:i});
   await p.fill('[name=case-note]','Xác minh bằng chứng');await click('#mod-review');
  };
  await nav('reviewer',report);await claim();await decision(1);
  await p.evaluate(()=>studentDemo.items.find(i=>i.id==='book').text='Nội dung đã sửa');
  await confirm();assert.match(await p.innerText('main'),/Nội dung đã sửa/);
  assert.match(await p.innerText('main'),/100.000/);
  await nav('backup',report);assert.equal(await p.locator('#mod-decision,#mod-claim,#mod-transfer').count(),0);
  await nav('reviewer',report);await decision(1);
  await p.evaluate(()=>studentDemo.me.active=false);
  await p.waitForSelector('#modal dialog',{state:'detached'});
  assert.doesNotMatch(await p.innerText('main'),/100.000/);
  await nav('backup',report);await click('#mod-transfer');await confirm();await wait('#mod-decision');
  await decision(1);await confirm();
  assert.match(await p.innerText('main'),/Thu Hà/);assert.match(await p.innerText('main'),/Minh Đức/);
  await nav('student','items/book');assert.equal(await p.locator('.item-sheet').count(),0);
  await nav('backup',report);await decision(0);await confirm();await nav('student','items/book');await wait('.item-sheet');
  await nav('reviewer','items/lamp');await click('#report-post');await p.selectOption('[name=reason]',{index:1});
  await click('dialog[open] [value=confirm]');await wait('dialog[open] dl');await click('dialog[open] [value=confirm]');
  await wait('dialog[open] >> text=BC-0004');await confirm();
  await nav('reviewer','moderation/reports/BC-0004');assert.equal(await p.locator('#mod-claim').count(),0);
  await nav('backup','moderation/reports/BC-0004');await claim();
  await decision(1);
  await p.evaluate(k=>{
    const a=JSON.parse(sessionStorage.getItem(k));
    a[0].status='cleared';sessionStorage.setItem(k,JSON.stringify(a));
  },key);
  await confirm();assert.equal(await p.locator('#mod-decision').count(),0);
  await nav('student','items/lamp');await wait('.item-sheet');
  await nav('reviewer','recruiting/review-urban');await click('#hire-approve');
  await p.evaluate(()=>studentDemo.me.active=false);await p.waitForSelector('#modal dialog',{state:'detached'});
  assert.equal(await p.locator('#hire-approve').count(),0);
  assert.deepEqual(errors,[]);console.log('Updated evidence, revocation, reassignment, conflicts and old links OK',width);
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
