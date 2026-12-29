const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.setDefaultTimeout(6500);
 const click=s=>p.locator(s).first().click(),go=path=>click('main [data-go="'+path+'"]');
 const confirm=()=>click('dialog[open] [value=confirm]');
 const reload=()=>Promise.all([p.waitForEvent('load'),confirm()]);
 for(const lang of ['vi','en'])for(const palette of ['classic','fresh']){
 const nav=(account,path)=>p.goto(url+'?account='+account+'&lang='+lang+'#'+path);
 const check=async page=>{
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page+width);
   if(process.env.SHOTS&&[360,1280].includes(width)&&lang==='vi')await p.screenshot({path:process.env.SHOTS+'/'+page+'-'+width+'-'+palette+'.png'});
 };
 await nav('club','home');
 await p.evaluate(theme=>{sessionStorage.clear();sessionStorage.setItem('oh.student.palette',theme)},palette);
 await p.reload();await check('club');
 assert.match(await p.innerText('.hire-hero'),/CLB Môi trường/);
 await go('recruiting/new');
 for(const [k,v] of Object.entries({title:'Ngày hội xanh',text:'Đổi giấy',requirements:'Có mặt từ 9h',end:'2027-03-20'}))await p.fill('[name=hire-'+k+']',v);
 await click('#hire-preview');await confirm();await p.waitForSelector('#hire-recall');
 const posted=p.url().split('#recruiting/')[1];
 const pool='recruiting/green/applications',cv=pool+'/demo301-301';
 await click('nav [data-section=home]');await go(pool);
 assert.equal(await p.locator('#hire-results .oh-row').count(),4);
 await go(cv);await click('#read-cv');await p.keyboard.press('Escape');
 await p.waitForSelector('#modal dialog',{state:'detached'});
 await click('#choose-selected');await confirm();await p.waitForSelector('#next-candidate');
 await click('nav [data-section=home]');await click('#club-expiry');
 await click('#admin-expire-club01');await check('club-expiry');await reload();
 await go('admin/transfers');await check('club-queue');
 assert.equal(await p.locator('.admin-results button').count(),2);
 await nav('club',cv);assert.doesNotMatch(await p.innerText('body'),/Trương Nhật An/);
 await nav('student','applications/green');assert.match(await p.innerText('main'),/Được chọn|Selected/);
 for(const id of ['green',posted]){
   await nav('admin','admin/transfers/'+id);
   await p.selectOption('[name=admin-to]',{index:1});
   assert.match(await p.inputValue('[name=admin-to]'),/Phan Minh Tú/);
   await p.fill('[name=admin-reason]','Tiếp nhận');await click('#admin-transfer');await reload();
 }
 await nav('advisor',cv);await p.waitForSelector('#read-cv');
 assert.match(await p.innerText('main'),/Được chọn|Selected/);
 await nav('advisor','recruiting/'+posted);await p.waitForSelector('#hire-recall');
 await nav('club',cv);assert.equal(await p.locator('#read-cv').count(),0);
 assert.deepEqual(errors,[]);console.log(width,lang,palette,'OK');
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
