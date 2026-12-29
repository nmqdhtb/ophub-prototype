const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 p.setDefaultTimeout(5000);
 const click=s=>p.locator(s).first().click();
 const login=async index=>{
   await p.selectOption('[name=sso-account]',{index});
   await Promise.all([p.waitForEvent('load'),click('#sso-continue')]);
 };
 const locked=async()=>{
   assert.equal(await p.locator('nav,.oh-row,#read-cv,.feed,.identity').count(),0);
   assert.ok(await p.evaluate(()=>!window.studentDemo&&document.documentElement.scrollWidth<=innerWidth+1));
 };
 await p.goto(url);
 await locked();
 await login(0);
 await p.waitForSelector('nav');
 await p.goto(url);
 await locked();
 await p.waitForSelector('#sso-continue');
 for(const lang of ['vi','en'])for(const palette of ['classic','fresh']){
 const target=palette==='classic'?'opportunities/urban':'items/book';
 await p.goto(url+'?state=login&lang='+lang+'#'+target);
 await p.evaluate(()=>sessionStorage.clear());await p.reload();
 if(palette==='fresh')await click('#session-theme');
 await locked();
 const labels=await p.locator('[name=sso-account] option').allTextContents();
 const roles=lang==='vi'?['Sinh viên','Giảng viên','CBNV','Kiểm duyệt viên','Quản trị viên','Đại diện CLB']:['Student','Faculty','Staff','Moderator','Administrator','Club rep'];
 assert.equal(labels.length,11);
 assert.equal(labels[2],roles[2]+' · Phan Minh Tú');
 assert.equal(labels[5],(lang==='vi'?'Đại diện CLB':'Club rep')+' · Lê Gia Hân');
 roles.forEach((role,i)=>assert.ok(labels[i].startsWith(role+' · '),labels[i]));
 await p.selectOption('[name=sso-account]',{index:4});
 assert.equal(await p.innerText('#sso-roles'),'Phạm Quỳnh Chi · '+roles[4]+', '+roles[2]);
 if(process.env.SHOTS&&[360,1280].includes(width))await p.screenshot({path:process.env.SHOTS+'/session-'+width+'-'+lang+'-'+palette+'.png'});
 if(width===360||width===1280){
   for(const index of [6,7,8,9,10]){
     await p.selectOption('[name=sso-account]',{index});
     assert.equal(await p.locator('.oh-alert').count(),0);
     await click('#sso-continue');
     await p.waitForSelector('.oh-alert');await locked();
   }
   await click('#sso-help');await click('#session-lang');await click('#session-lang');
 }
 await login(0);await p.waitForSelector('.detail');
 assert.ok(p.url().endsWith('#'+target));assert.equal(await p.getAttribute('html','data-palette'),palette);
 await click('nav [data-section=personal]');await click('#logout');await p.keyboard.press('Escape');
 await p.waitForSelector('#modal dialog',{state:'detached'});
 await click('#logout');await Promise.all([p.waitForEvent('load'),click('dialog [value=confirm]')]);
 await p.waitForSelector('#sso-continue');await locked();
 await p.goBack();await p.waitForSelector('#sso-continue');await locked();
 await p.goto(url+'?state=login&lang='+lang+'#home');
 await login(3);await p.waitForSelector('#role-reviewer');await click('#role-reviewer');await p.waitForSelector('.mod-home');
 await p.goto(url+'?state=expired&lang='+lang+'#recruiting/urban/applications/demo201-201');
 await locked();await click('.oh-empty button');await login(1);await p.waitForSelector('#read-cv');
 await p.goto(url+'#recruiting/urban/applications');await p.waitForSelector('#hire-results');
 await p.goto(url+'#recruiting/media/applications/ml-103');
 assert.equal(await p.locator('#read-cv').count(),0);
 assert.doesNotMatch(await p.innerText('main'),/Minh Linh/);
 assert.deepEqual(errors,[]);console.log(width,lang,palette,'OK');
 }
 await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
