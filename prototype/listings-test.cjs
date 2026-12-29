const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280,820,821,1110,1111]){
  const p=await b.newPage({viewport:{width,height:805}});
  const errors=[];
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.setDefaultTimeout(2300);
  const click=s=>p.locator(s).first().click();
  const fill=(k,v)=>p.fill('[name=listing-'+k+']',v);
  const accept=()=>click('dialog[open] [value=confirm]');
  for(const lang of ['vi','en']){
   await p.goto(url+'?lang='+lang+'#posts');
   for(const theme of ['classic','fresh']){
    if(await p.getAttribute('html','data-palette')!==theme)await click('[data-palette-toggle]');
    const snap=async name=>{
      await p.evaluate(()=>document.fonts.ready);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+width+lang);
      if(process.env.SHOTS&&lang==='vi'&&[360,1280].includes(width))await p.screenshot({fullPage:true,path:process.env.SHOTS+'/'+name+width+theme+'.png'});
    };
    await click('[data-go="items/new"]');
    await snap('create');
    await click('#preview-listing');await p.waitForSelector('[aria-invalid=true]');
    assert.ok(await p.locator('#listing-form .oh-field [role=alert]').evaluateAll(errors=>
      errors.length===4&&errors.every(el=>el.getBoundingClientRect().top-el.previousElementSibling.getBoundingClientRect().bottom>=7)));
    await click('[data-language]');
    assert.equal(await p.innerText('.oh-field:has([name=listing-title]) [role=alert]'),lang==='vi'?'Enter the item name.':'Nhập tên món đồ.');
    await click('[data-language]');
    await click('#listing-kind-1');
    await fill('title','Bộ sách Toán <I>');
    await click('#save-listing');await p.waitForSelector('.post-controls');
    await click('.post-controls [data-go]');
    await p.selectOption('[name=listing-group]',{index:2});
    await fill('location','KTX A');
    await fill('text','Còn mới, đổi lấy vở ghi.');
    await p.setInputFiles('[name=listing-photo]',__dirname+'/art/items/book.jpg');
    await p.waitForSelector('.post-photo img');
    await click('#preview-listing');await click('dialog[open] [value=cancel]');
    await p.waitForSelector('dialog[open]',{state:'detached'});
    await click('#preview-listing');await p.check('[name=no-sale]');
    await snap('preview');
    await accept();await p.waitForSelector('#post-state-reserved');
    const id=p.url().split('/').pop();
    await snap('manage');
    await p.reload();await p.waitForSelector('#post-state-reserved');
    await click('.post-controls [data-go]');await fill('title','Sách toán đã sửa');
    await click('#preview-listing');await p.check('[name=no-sale]');await accept();
    await click('#post-state-reserved');await accept();
    await click('#post-state-open');await accept();
    await click('#post-state-completed');await accept();
    await p.waitForSelector('#post-state-open',{state:'detached'});
    await p.waitForSelector('#post-state-reserved',{state:'detached'});
    assert.equal(await p.locator('.post-controls button').count(),0);
    await click('[data-go=posts]');await p.selectOption('[name=postFilter]',{index:4});
    await p.waitForSelector('[data-go="posts/'+id+'"]');
    await snap('posts');
    await p.selectOption('[name=postFilter]',{index:0});
    await click('[data-section=items]');await snap('browse');
    await click('[data-section=personal]');await click('[data-go=posts]');
   }
  }
  assert.deepEqual(errors,[]);console.log('Listings OK',width);await p.close();
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
