// Same member across roles, preserving private drafts while authority changes.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.setDefaultTimeout(5500);
 const click=s=>p.locator(s).first().click(),go=k=>click('[data-go="'+k+'"]');
 for(const lang of ['vi','en'])for(const palette of ['classic','fresh']){
 const nav=(hash,account='student')=>p.goto(url+'?lang='+lang+'&account='+account+'#'+hash);
 const check=async n=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n+width);
  if(process.env.SHOTS&&[360,1280].includes(width)&&lang==='vi')await p.screenshot({path:process.env.SHOTS+'/'+n+'-'+width+'-'+palette+'.png'});
 };
 await nav('home');
 await p.evaluate(palette=>{
   sessionStorage.clear();
   const unit=studentDemo.jobs.find(j=>j.id==='urban').org;
   sessionStorage.setItem('oh.access.v1.default',JSON.stringify(['rep','moderator','admin'].map((type,n)=>({
    action:'grant',uid:'ml',type,id:'g'+n,seq:n+1,actor:'QC',at:'04/03/2027',reason:'Demo',
    ...(type==='rep'?{scope:unit,start:'2027-03-01',end:'2027-03-15'}:{})
   }))));
   sessionStorage.setItem('oh.student.palette',palette);
 },palette);
 await p.reload();
 await p.click('nav [data-section=messages]');
 await go('messages/gb');
 await p.fill('[name=message]','Thông tin cần giữ');
 await go('roles');await check('roles');
 await click('#role-student-rep-0');await check('representative');
 assert.match(await p.innerText('main'),/15\/0?3\/2027/);
 await go('recruiting/new');await p.fill('[name=hire-title]','Test role');await click('#hire-save');
 await p.waitForURL(/recruiting\/job-/);
 const job=p.url().split('#')[1];
 await go('roles');await click('#role-student-moderator');
 assert.equal(await p.locator('.personal-links button').count(),2);
 await p.click('nav [data-section=messages]');await go('messages/gb');
 assert.equal(await p.inputValue('[name=message]'),'Thông tin cần giữ');
 await go('roles');await click('#role-student-admin');
 await check('admin-role');
 await go('applications');await go('applications/media');assert.ok(await p.isVisible('#withdraw'));
 await nav(job);
 await p.waitForSelector('#role-student-rep-0');
 assert.doesNotMatch(await p.innerText('body'),/Test role/);
 await click('#role-student-rep-0');assert.match(await p.innerText('main'),/Test role/);
 await p.goto(url+'#home');await p.waitForSelector('.hire-hero');
 await nav('moderation/reports/BC-0002','student-moderator');
 assert.equal(await p.locator('#mod-claim').count(),0);
 await nav('moderation/reports/BC-0002','reviewer');
 await click('#mod-claim');await click('dialog [value=confirm]');
 await p.selectOption('[name=case-action]',{index:2});
 await p.fill('[name=case-note]','Nội dung ghi chú');
 await click('[data-language]');
 assert.equal(await p.inputValue('[name=case-note]'),'Nội dung ghi chú');
 assert.equal(await p.locator('[name=case-action]').evaluate(x=>x.selectedIndex),2);
 await check('decision');
 await nav('moderation/reports','reviewer');
 assert.ok(await p.isHidden('#case-reset'));
 const caseSearch=p.locator('[name=case-query]');
 const widthBefore=(await caseSearch.boundingBox()).width;
 await caseSearch.fill('not-found');
 assert.equal((await caseSearch.boundingBox()).width,widthBefore);
 await caseSearch.press('Enter');assert.ok(await p.isVisible('#case-reset:focus'));
 await p.keyboard.press('Enter');
 assert.ok(await p.isVisible('[name=case-query]:focus'));
 await nav('recruiting/urban/applications','faculty');
 assert.ok(await p.isHidden('#reset-candidates'));await click('#filter-selected');await click('#reset-candidates');
 assert.ok(await p.isVisible('[name=candidate-query]:focus'));
 await p.fill('[name=candidate-query]','phuong');
 await p.press('[name=candidate-query]','Enter');
 assert.ok(await p.isVisible('[data-go="recruiting/urban/applications/demo201-201"]:focus'));
 await click('#reset-candidates');
 await go('recruiting/urban/applications/demo201-201');
 await click('#choose-selected');await click('dialog [value=confirm]');
 await click('#next-candidate');
 assert.match(p.url(),/demo202-202$/);await click('#back');
 await p.waitForSelector('#hire-results');
 await nav('posts');
 await check('my-posts');
 await p.selectOption('[name=postFilter]',{index:1});
 assert.equal(await p.locator('.tracking-list button[data-go]').count(),0);
 await nav('admin/users','admin');
 await p.fill('[name=admin-search]','not-found');
 await p.press('[name=admin-search]','Enter');
 assert.ok(await p.isVisible('#admin-clear:focus'));
 await click('#admin-clear');assert.equal(await p.inputValue('[name=admin-search]'),'');
 assert.deepEqual(errors,[]);console.log(width,lang,palette,'OK');
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
