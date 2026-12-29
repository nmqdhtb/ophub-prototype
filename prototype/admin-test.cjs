const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.setDefaultTimeout(5000);
 for(const lang of ['vi','en'])for(const palette of ['classic','fresh']){
 const nav=(hash,account='admin')=>p.goto(url+'?account='+account+'&lang='+lang+'#'+hash);
 const click=s=>p.locator(s).first().click();
 const check=async n=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+width);
  if(process.env.SHOTS&&[360,1280].includes(width))await p.screenshot({path:process.env.SHOTS+'/'+n+'-'+width+'-'+lang+'-'+palette+'.png'});
 };
 const ok=async()=>{
  await Promise.all([p.waitForEvent('load'),click('dialog[open] [value=confirm]')]);
 };
 const decide=async s=>{
  await click(s);
  assert.ok(await p.isDisabled('dialog[open] [value=confirm]'));
  await p.fill('[name=decision-note]','Đơn vị xác nhận');
  await check('d11');await ok();
 };
 await nav('home');
 await p.evaluate(()=>sessionStorage.clear());
 await p.reload();
 if(palette==='fresh')await click('[data-palette-toggle]');
 await check('adminhome');
 await click('[data-go="admin/users"]');await check('qt01');
 await p.selectOption('[name=admin-role]',{index:2});
 assert.equal(await p.locator('.admin-results [data-go^="admin/users/"]').count(),1);
 await p.selectOption('[name=admin-role]',{index:0});
 await p.fill('[name=admin-search]','minh linh');
 await click('[data-go="admin/users/ml"]');await check('qt02');
 await click('#back');await p.waitForSelector('[name=admin-search]');
 assert.equal(await p.inputValue('[name=admin-search]'),'minh linh');
 await p.focus('[data-go="admin/users/ml"]');await p.keyboard.press('Enter');
 await click('#admin-grant');assert.ok(await p.isVisible('[name=admin-end][aria-invalid=true]'));
 await p.fill('[name=admin-end]','2027-03-20');
 assert.equal(await p.getAttribute('[name=admin-end]','aria-invalid'),null);
 await decide('#admin-grant');
 await p.waitForSelector('#admin-revoke-g1');
 await nav('recruiting/new','student-rep-0');
 await p.fill('[name=hire-title]','Test draft');
 await click('#hire-save');
 await p.waitForURL(/recruiting\/job-/);
 const old=p.url();
 await nav('admin/users/ml');
 await decide('#admin-revoke-g1');
 await click('main [data-go="admin/transfers"]');await check('qt03');
 assert.match(await p.innerText('.admin-results'),/Test draft/);
 assert.equal(await p.locator('[data-go="admin/transfers/campus-data"]').count(),0);
 await click('#admin-all');
 await click('[data-go="admin/transfers/campus-data"]');await check('qt04');
 await p.selectOption('[name=admin-to]',{index:1});
 await p.fill('[name=admin-reason]','Phân công mới');
 await click('#admin-transfer');await check('d12');await ok();
 assert.equal(await p.locator('[data-go="admin/transfers/campus-data"]').count(),0);
 await nav('recruiting/campus-data','faculty');await p.waitForSelector('.hire-layout');
 await p.goto(old);assert.equal(await p.locator('.hire-layout').count(),0);
 await nav('admin/users/admin01');
 assert.equal(await p.locator('#admin-revoke-a1').count(),0);
 if(width===360||width===1280){
   const key='oh.access.v1.default';
   const ledger=()=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k)),key);
   const change=async data=>{
     await Promise.all([p.waitForEvent('load'),p.evaluate(([k,data])=>sessionStorage.setItem(k,JSON.stringify(data)),[key,data])]);
   };
   await nav('admin/users/staff6');
   const prev=await ledger();
   await decide('#admin-loss');
   const lost=await ledger();
   await change(prev);
   const cv='recruiting/media/applications/ml-103';
   await nav(cv,'staff');
   await click('#read-cv');
   await change(lost);
   assert.doesNotMatch(await p.innerText('body'),/Minh Linh/);
   assert.equal(await p.locator('dialog,#read-cv').count(),0);
   await nav('applications/media','student');
   assert.equal(await p.locator('#withdraw').count(),1);
   await nav('admin/transfers/media');
   assert.equal(await p.locator('[name=admin-to] option').count(),2);
   const handoff=async()=>{
     await p.selectOption('[name=admin-to]',{index:1});
     await p.fill('[name=admin-reason]','Phân công mới');
     await click('#admin-transfer');
   };
   await handoff();
   const appKey='oh.student.phase1.v1.staff21.default';
   await p.evaluate(k=>sessionStorage.setItem(k,JSON.stringify([{owner:'staff21',job:'media',code:'withdrawn'}])),appKey);
   await click('dialog [value=confirm]');
   await p.waitForSelector('#modal dialog',{state:'detached'});
   assert.equal((await ledger()).length,lost.length);
   assert.equal(await p.locator('[name=admin-to]').count(),0);
   await p.evaluate(k=>sessionStorage.removeItem(k),appKey);
   await p.reload();
   await handoff();await ok();
   await nav(cv,'mentor');await p.waitForSelector('#read-cv');
   await nav(cv,'staff');assert.equal(await p.locator('#read-cv').count(),0);
   await nav('admin/users/ml');
   await p.selectOption('[name=admin-type]',{index:2});
   await decide('#admin-grant');
   await nav('admin/users/admin01','student-admin');
   await click('#admin-revoke-a1');await p.fill('[name=decision-note]','Kiểm tra');
   const before=await ledger();
   await change(before.slice(0,-1));
   assert.equal(await p.locator('dialog,#admin-revoke-a1').count(),0);
   await change(before);
   await decide('#admin-revoke-a1');
   await nav('admin/users/ml','student-admin');
   assert.equal(await p.locator('[id^=admin-revoke]').count(),0);
   await nav('admin/users');assert.equal(await p.locator('.admin').count(),0);
   await nav('admin/users/demo-review','student-admin');
   await decide('#admin-revoke-demo-review');
   await nav('moderation/reports','reviewer');
   assert.equal(await p.locator('.moderation').count(),0);
 }
 assert.deepEqual(errors,[]);console.log(width,lang,palette,'OK');
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
