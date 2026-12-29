const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280])for(const palette of ['classic','fresh'])for(const lang of ['vi','en']){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(4500);
 const click=s=>p.locator(s).first().click();
 await p.goto(url+'?lang='+lang);
 if(palette==='fresh')await click('#session-theme');
 for(const account of ['student','faculty','advisor','reviewer','admin','club']){
 const check=async stage=>{
  assert.equal(await p.getAttribute('html','data-palette'),palette);
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),account+stage);
  if(process.env.SHOTS&&lang==='vi')await p.screenshot({path:process.env.SHOTS+'/'+account+'-'+stage+'-'+width+'-'+palette+'.png',fullPage:true});
 };
 const checkLabels=async selector=>{
   const clipped=await p.locator(selector).evaluate(async el=>{
     await document.fonts.ready;
     const ctx=document.createElement('canvas').getContext('2d'),style=getComputedStyle(el);
     ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
     const available=el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
     return [...el.options].slice(0,6).filter(o=>ctx.measureText(o.text).width>available).map(o=>o.text);
   });
   assert.deepEqual(clipped,[],selector+' '+width+' '+lang+' '+clipped);
 };
 await checkLabels('[name=sso-account]');
 await p.selectOption('[name=sso-account]',{label:(await p.locator('[name=sso-account] option').allTextContents()).find(x=>x.includes(({student:'Minh Linh',faculty:'Ngọc Anh',advisor:'Minh Tú',reviewer:'Thu Hà',admin:'Quỳnh Chi',club:'Gia Hân'})[account]))});
 await Promise.all([p.waitForEvent('load'),p.press('#sso-continue','Enter')]);
 if(['reviewer','admin','club'].includes(account)){
 await p.waitForSelector('#role-'+account);await check('roles');await click('#role-'+account);
 }
 await p.waitForURL(/#home$/);
 assert.equal(new URL(p.url()).searchParams.get('account'),account);
 await check('home');
 const go=path=>click('main [data-go="'+path+'"]');
 if(['faculty','club'].includes(account)){
   await click('#resume-'+(account==='club'?'green':'urban'));
   await p.waitForSelector('#read-cv');await check('candidate');
   await click('#back');await p.waitForURL(/#home$/);
   await go('recruiting');
   const status='[name=opening-status]';
   await p.selectOption(status,{index:1});
   const left=await p.locator('.hire-tabs').evaluate(el=>el.getBoundingClientRect().left);
   await p.press('.hire-tabs [data-go=posts]','Enter');
   await p.waitForSelector('[name=postFilter]');
   const other=await p.locator('.hire-tabs').evaluate(el=>el.getBoundingClientRect().left);
   assert.ok(Math.abs(left-other)<1,'aligned workspace tabs');
   await p.press('.hire-tabs [data-go=recruiting]','Enter');
   await p.waitForSelector(status);
   assert.equal(await p.locator(status).evaluate(el=>el.selectedIndex),1);
   await click('#clear-openings');
   assert.ok(await p.locator(status).evaluate(el=>el===document.activeElement));
 }else if(account==='advisor'){
   assert.equal(await p.locator('.hire-layout').count(),0);
   await go('recruiting/new');await p.waitForSelector('#hire-form');await check('create');
 }else if(account==='admin'){
   await go('admin/users/sv03');await p.waitForSelector('#admin-expire-club01');
   await click('#back');await p.waitForURL(/#home$/);
   await go('admin/transfers');await go('admin/transfers/campus-data');await check('transfer');
 }else if(account==='reviewer'){
   await go('moderation/reports/BC-0001');await click('#mod-claim');await click('dialog [value=confirm]');
   await p.waitForSelector('#mod-decision');await click('nav [data-section=home]');
   await p.waitForSelector('.mod-home');
   assert.equal(await p.locator('.mod-home .admin-stack section').count(),2);
   await go('moderation/reports');await p.waitForSelector('#mod-results');
   const reports=await p.locator('#mod-results .oh-row').count();
   assert.equal(reports,3);
   assert.ok((await p.innerText('.mod-tabs [aria-pressed=true]')).endsWith(' · '+reports));
   await check('reports');
 }else{
   await go('opportunities/urban');await p.waitForSelector('.detail');await check('detail');
 }
 await click('nav [data-section=personal]');await check('profile');
 await checkLabels('[name=demo-account]');
 assert.ok(await p.isDisabled('#change-demo'));
 await p.selectOption('[name=demo-account]',{index:account==='student'?1:0});
 assert.ok(await p.isEnabled('#change-demo'));
 if(account==='reviewer'){
   await go('moderation/opportunities');await p.waitForURL(/#moderation\/opportunities$/);
   await click('nav [data-section=personal]');
 }
 await click('#logout');await Promise.all([p.waitForEvent('load'),click('dialog [value=confirm]')]);
 await p.waitForSelector('#sso-continue');
 assert.deepEqual(errors,[]);console.log(width,palette,lang,account);
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
