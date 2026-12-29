// Follow a newly created posting entirely through the UI, including both sides of handover.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.setDefaultTimeout(7000);
 const click=s=>p.locator(s).first().click(),go=path=>click('main [data-go="'+path+'"]');
 const confirm=()=>click('dialog[open] [value=confirm]');
 const reload=()=>Promise.all([p.waitForEvent('load'),confirm()]);
 for(const lang of ['vi','en'])for(const palette of ['classic','fresh']){
 const check=async page=>{
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page+width);
   assert.equal(await p.getAttribute('html','data-palette'),palette);
   assert.equal(await p.getAttribute('html','lang'),lang);
   if(process.env.SHOTS&&[360,1280].includes(width)&&lang==='vi')await p.screenshot({path:process.env.SHOTS+'/'+page+'-'+width+'-'+palette+'.png'});
 };
 await p.goto(url+'?account=club&lang='+lang+'#home');
 await p.evaluate(theme=>{sessionStorage.clear();sessionStorage.setItem('oh.student.palette',theme)},palette);
 await p.reload();
 await go('recruiting/new');await check('hiring-new');
 for(const [k,v] of Object.entries({title:'Ngày hội đổi giấy lấy cây xanh',text:'Phụ trách gian hàng',requirements:'Có mặt từ 9h',end:'2027-03-20'}))await p.fill('[name=hire-'+k+']',v);
 await click('#hire-preview');await confirm();await p.waitForSelector('#demo-review');
 const job=p.url().split('#recruiting/')[1],pool='recruiting/'+job+'/applications';
 await check('club-posted');await click('#demo-review');await click('#hire-approve');await confirm();
 await p.waitForSelector('#demo-apply');await check('club-approved');await click('#demo-apply');
 await click('#apply');await p.check('[name=cv]');await p.fill('[name=intro]','Có thể tham gia cả ngày.');
 await click('#review');await confirm();await p.waitForSelector('#demo-pool');await check('club-applied');
 await click('#demo-pool');await click('#hire-results button');await click('#read-cv');await p.keyboard.press('Escape');
 await p.waitForSelector('#modal dialog',{state:'detached'});
 await click('#start-review');await click('#choose-selected');await confirm();
 await p.waitForSelector('#choose-selected',{state:'detached'});await go(pool);await click('#club-expiry');
 await click('#admin-expire-club01');await reload();await go('admin/transfers');
 for(const id of [job,'green']){
   await go('admin/transfers/'+id);await check('handover');
   assert.match(await p.inputValue('[name=admin-to]'),/Phan Minh Tú/);
   await p.fill('[name=admin-reason]','Tiếp nhận công việc của CLB');await click('#admin-transfer');await reload();
 }
 await p.waitForSelector('#club-recipient');await check('handover-done');await click('#club-recipient');
 await p.waitForSelector('.hire-work');await check('advisor');
 await click('#resume-green');await p.waitForSelector('#start-review');await click('#back');
 await p.waitForSelector('#resume-green');await go(pool);
 await click('#hire-results button');await p.waitForSelector('#read-cv');
 assert.match(await p.innerText('main'),/Được chọn|Selected/);
 assert.equal(await p.locator('#choose-selected').count(),0);
 assert.deepEqual(errors,[]);console.log(width,lang,palette,'OK');
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
