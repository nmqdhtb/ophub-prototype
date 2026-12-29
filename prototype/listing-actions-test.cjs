const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 for(const width of [360,1280]){
  for(const lang of ['vi','en']){
   const p=await b.newPage({viewport:{width,height:805}});
   p.setDefaultTimeout(3000);
   const errors=[];
   p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
   const click=s=>p.locator(s).first().click(),ok='dialog[open] [value=confirm]';
   const nav=path=>p.goto(url+'?lang='+lang+'#'+path);
   await nav('items/lamp');
   for(const theme of ['classic','fresh']){
    if(await p.getAttribute('html','data-palette')!==theme)await click('[data-palette-toggle]');
    await click('#report-post');
    await p.selectOption('[name=reason]',{index:5});
    assert.ok(await p.isDisabled(ok));
    await p.fill('[name=explanation]','Sai mô tả');
    await click(ok);await p.waitForSelector('dialog[open] dl');
    await p.evaluate(()=>studentDemo.items.find(i=>i.id==='lamp').text+=' updated');
    await click(ok);await p.waitForSelector('dialog[open] .oh-alert');
    assert.match(await p.innerText('dialog[open] dl'),/updated/);
    await click(ok);await p.waitForSelector('dialog[open] >> text=BC-');
    await click(ok);
    await click('.item-actions [data-go="messages/ma"]');
    await click('[data-report="0"]');await p.selectOption('[name=reason]',{index:2});
    await click(ok);await p.waitForSelector('dialog[open] dl');
    assert.match(await p.innerText('dialog[open] dl'),/5 giờ/);
    await p.keyboard.press('Escape');
    await click('#block-peer');await click(ok);await p.waitForSelector('[name=message]:disabled');
    await click('[data-section=items]');await click('[data-go="items/lamp"]');
    assert.equal(await p.locator('.item-actions [data-go="messages/ma"]').count(),0);
    await click('[data-section=messages]');await click('[data-go="messages/ma"]');
    await click('#block-peer');await click(ok);await p.waitForSelector('[name=message]:enabled');
    await click('[data-section=items]');
    for(const n of [0,2]){
      await click('[data-go="items/new"]');
      await click('#listing-kind-'+n);
      const fill=(k,v)=>p.fill('[name=listing-'+k+']',v);
      await fill('title','Sổ tay '+n);
      await p.selectOption('[name=listing-group]',{index:3});
      await fill('location','KTX A');await fill('text','Gọi 0901234567');
      await click('#save-listing');await p.waitForSelector('[name=listing-text][aria-invalid=true]');
      await click('#preview-listing');await p.waitForSelector('[name=listing-text][aria-invalid=true]');
      await fill('text','Còn mới');
      await p.setInputFiles('[name=listing-photo]',{name:'bad.jpg',mimeType:'image/jpeg',buffer:Buffer.from('bad')});
      await p.waitForSelector('.post-photo [role=alert]');
      await click('#preview-listing');await p.waitForSelector('[name=no-sale]');
      assert.ok(await p.isDisabled(ok));await p.check('[name=no-sale]');await click(ok);
      await p.waitForSelector('#post-state-reserved');
      const id=p.url().split('/').pop();
      await click('[data-section=home]');
      assert.equal(await p.locator('.campus-listings button').first().getAttribute('data-go'),'items/'+id);
      await click('.campus-listings button');await click('.item-actions [data-go]');
      await click('#post-state-cancelled');await click(ok);
      await p.waitForSelector('.post-controls button',{state:'detached'});
      await click('[data-section=items]');
      assert.equal(await p.locator('[data-go="items/'+id+'"]').count(),0);
    }
    await click('[data-go="items/lamp"]');
   }
   await nav('items/lamp/edit');assert.equal(await p.locator('#listing-form').count(),0);
   await nav('posts/economics');await click('#post-state-reserved');
   await p.evaluate(()=>studentDemo.items.find(i=>i.id==='economics').visible=false);
   await click(ok);await p.waitForSelector('.post-controls',{state:'detached'});
   assert.doesNotMatch(await p.innerText('main'),/Kinh tế vi mô/);
   assert.deepEqual(errors,[]);console.log('Safety, gift, wanted, cancellation, revoked access OK',width,lang);await p.close();
  }
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
