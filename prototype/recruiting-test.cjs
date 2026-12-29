const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
  const p=await browser.newPage({viewport:{width,height:820},reducedMotion:'reduce'});
  const errors=[];p.setDefaultTimeout(3200);
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  const wait=s=>p.waitForSelector(s), click=s=>p.locator(s).first().click();
  const go=k=>click('main [data-go="'+k+'"]');
  const ok=()=>click('dialog[open] [value=confirm]');
  const check=async stage=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),stage+' '+width);
  for(const lang of ['vi','en']){
   const nav=(account,k)=>p.goto(url+'?account='+account+'&lang='+lang+'#'+k);
   for(const account of ['faculty','staff']){
    await nav(account,'home');await wait('.hire-hero');
    const job=account==='faculty'?'urban':'media',root='recruiting/'+job,pool=root+'/applications';
    for(const palette of ['classic','fresh']){
     if(await p.getAttribute('html','data-palette')!==palette)await click('[data-palette-toggle]');
     await check('dashboard');await go(pool);await wait('#hire-results');
     await check('candidates');
     await p.fill('[name=candidate-query]','mai phuong');
     assert.equal(await p.locator('#hire-results .oh-row').count(),1);
     await go(pool+'/demo201-201');await click('#read-cv');await wait('dialog[open]');
     await p.keyboard.press('Escape');await check('CV');
     await wait('#start-review');await click('#back');await wait('#hire-results');
     assert.equal(await p.inputValue('[name=candidate-query]'),'mai phuong');
     await click('#filter-withdrawn');assert.equal(await p.locator('#hire-results .oh-row').count(),0);
     await click('#reset-candidates');await click('#filter-withdrawn');
     assert.equal(await p.locator('#hire-results button').count(),0);
     assert.equal(await p.locator('#hire-results .oh-row').count(),1);
     await click('[data-section=home]');await go('recruiting/new');
     await p.uncheck('[name=hire-audience][value="1"]');
     await click('#hire-preview');await wait('[name=hire-title][aria-invalid=true]');await check('invalid');
     assert.equal(await p.innerText('.oh-field:has([name=hire-title]) [role=alert]'),lang==='vi'?'Nhập tiêu đề cơ hội.':'Enter an opportunity title.');
     await wait('#audience-error');
     await p.check('[name=hire-audience][value="1"]');
     await click('[data-language]');
     assert.equal(await p.locator('#audience-error').count(),0);
     await click('[data-language]');
     assert.ok(await p.isVisible('[name=hire-title][aria-invalid=true]'));
     await p.fill('[name=hire-title]','Tin mẫu <b> '+lang);await click('#hire-save');
     await wait('.hire-details');await check('draft');await click('[data-section=home]');
    }
    await nav(account,'recruiting/'+(job==='urban'?'media':'urban')+'/applications');
    assert.equal(await p.locator('#hire-results').count(),0);
   }
  }
  if([360,1280].includes(width)){
   const visit=(who,path)=>p.goto(url+'?account='+who+'#'+path);
   await visit('student','personal');
   const labels=await p.locator('[name=demo-account] option').allTextContents();
   assert.equal(labels.length,6);
   assert.equal(new Set(labels.map(s=>s.split(' · ')[0])).size,6);
   await p.selectOption('[name=demo-account]',{index:1});await click('#change-demo');
   await wait('.hire-hero');assert.match(p.url(),/account=faculty/);
   await click('#account-menu');assert.deepEqual(await p.locator('dialog[open] select option').allTextContents(),labels);await p.selectOption('dialog[open] select',{index:2});await ok();
   await p.waitForURL(/account=advisor/);await wait('.hire-hero');
   await visit('faculty','recruiting/new');
   const field=(k,v)=>p.fill('[name=hire-'+k+']',v);
   await field('title','Cơ hội thực hành thử nghiệm');
   await click('.hire-extra summary');await field('places','3');
   await p.setInputFiles('[name=hire-image]',__dirname+'/art/items/book.jpg');await wait('#hire-form .listing-picture');
   await field('text','Mô tả công việc');await field('requirements','Tiếng Anh');await field('end','2027-05-10');
   await click('#hire-preview');await ok();await wait('#hire-recall');
   const path=p.url().split('#')[1];await click('#hire-recall');await ok();await wait('[data-go="'+path+'/edit"]');
   await go(path+'/edit');await click('#hire-preview');await ok();await wait('#hire-recall');
   await visit('reviewer','home');await go(path);await click('#hire-return');
   await field('dialog','Cần thêm thông tin');await ok();await wait('.hire-switch');
   await visit('faculty',path);await go(path+'/edit');await click('.hire-extra summary');await field('benefits','Giấy chứng nhận');await click('#hire-preview');await ok();await wait('#hire-recall');
   await visit('reviewer',path);await click('#hire-approve');await ok();await wait('.hire-switch');
   const job=path.split('/')[1];
   await visit('student','opportunities/'+job);await click('#apply');await p.check('[name=cv]');
   await p.fill('[name=intro]','Ứng tuyển mới');await click('#review');await ok();await wait('#withdraw');
   await visit('faculty',path);await click('#hire-contact');await field('dialog','abc');
   assert.ok(await p.isDisabled('dialog[open] [value=confirm]'));
   await field('dialog','team@example.org');await ok();await p.waitForSelector('dialog[open]',{state:'detached'});
   await click('#hire-copy');
   assert.equal(await p.innerText('dialog[open] [value=confirm]'),'Đóng tin và tạo nháp');
   assert.match(await p.innerText('dialog[open]'),/Tin gốc sẽ đóng ngay/);
   await click('dialog[open] [value=cancel]');
   await click('#hire-close');await ok();await wait('#hire-copy');await go(path+'/applications');
   await click('#hire-results button');await click('#start-review');await click('#choose-selected');await ok();
   await p.waitForSelector('#choose-selected',{state:'detached'});await p.reload();assert.equal(await p.locator('#choose-selected').count(),0);
   await visit('student','applications/'+job);assert.match(await p.innerText('main'),/Được chọn/);
   await visit('faculty',path);await click('#hire-copy');await ok();await wait('#hire-form');
   assert.notEqual(p.url().split('#')[1],path+'/edit');
   await visit('faculty','recruiting/urban/applications/demo201-201');
   await click('#read-cv');await wait('dialog[open]');
   await p.evaluate(()=>studentDemo.me.active=false);
   await p.waitForSelector('dialog[open]',{state:'detached'});
   assert.doesNotMatch(await p.innerText('body'),/Lê Mai Phương/);
   await visit('staff','recruiting/media/applications/ml-103');await click('#choose-declined');
   const mutate=op=>p.evaluate(op=>{
     const k='oh.student.phase1.v1.ml.default',data=JSON.parse(sessionStorage.getItem(k)),a=data.find(a=>a.job==='media');
     if(op==='edit'){a.intro='Đã cập nhật';a.version=2}else a.code='withdrawn';
     sessionStorage.setItem(k,JSON.stringify(data));
   },op);
   await mutate('edit');await wait('main >> text=Đã cập nhật');assert.equal(await p.locator('dialog[open]').count(),0);
   assert.match(await p.innerText('.hiring > [role=alert]'),/Đọc lại bản mới/);
   await click('#read-cv');await mutate('withdraw');await wait('#hire-results');
   assert.doesNotMatch(await p.innerText('main'),/Minh Linh|Đã cập nhật/);
   await visit('staff','recruiting/media/applications/ml-103');
   assert.equal(await p.locator('#read-cv').count(),0);
  }
  assert.deepEqual(errors,[]);console.log('Recruiting OK',width);await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
