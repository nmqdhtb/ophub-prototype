const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(__dirname+'/../index.html').href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const page=await browser.newPage();
    page.setDefaultTimeout(3500);
    const toggle=page.locator('.oh-rail-toggle');
    const query=page.locator('[name=sidebarQuery]');
    for(const lang of ['vi','en'])for(const width of [360,820,821,1089,1110,1111,1280]){
      await page.setViewportSize({width,height:805});
      await page.goto(url+'?account=student&lang='+lang+'&width='+width+'#home');
      await page.waitForSelector('nav [aria-current]');
      assert.equal(await page.locator('#ecosystem-bar').count(),0);
      assert.equal(await toggle.isVisible(),width>820);
      for(const control of ['.oh-hub','[data-language]','[data-palette-toggle]','.oh-avatar']){
        const item=page.locator('.oh-rail '+control);
        assert.ok(await item.isVisible());
        if(width>820)assert.ok(await item.evaluate(el=>el.getBoundingClientRect().right<=el.closest('.oh-rail').getBoundingClientRect().right));
      }
      if(width>820)assert.equal((await page.locator('header').boundingBox()).height,0);
      if(width<=820){
        assert.equal(await query.isVisible(),false);
        assert.equal(await page.locator('nav button:visible').count(),5);
        continue;
      }
      assert.equal(await toggle.getAttribute('aria-expanded'),String(width>1110));
      if(width>1110)await toggle.press('Enter');
      assert.equal(await query.isVisible(),false);
      assert.equal(await page.locator('nav .oh-unread').isVisible(),true);
      await page.locator('[data-rail-find]').click();
      await page.waitForSelector('[name=sidebarQuery]:focus');
      await query.press('Escape');
      await page.waitForSelector('.oh-rail-toggle:focus');
      await toggle.press('Space');
      await page.locator('[name=homeOrder]').focus();
      assert.equal(await toggle.getAttribute('aria-expanded'),'true');
      assert.ok(await page.evaluate(()=>{
        const rail=document.querySelector('.oh-rail').getBoundingClientRect();
        const card=document.querySelector('.portal .oh-featured');
        const style=getComputedStyle(card);
        return document.querySelector('main').getBoundingClientRect().left>=rail.right &&
          parseFloat(style.paddingLeft)>=20 && style.paddingLeft===style.paddingRight &&
          document.documentElement.scrollWidth<=innerWidth;
      }),lang+' expanded sidebar at '+width);
      await query.fill('  VinUni  ');
      await query.press('Enter');
      await page.waitForURL('**#opportunities');
      assert.equal(await page.inputValue('main [name=q]'),'VinUni');
      await page.goBack();
      await page.waitForURL('**#home');
      await page.locator('[data-rail-logout]').click();
      await page.waitForSelector('dialog[open]');
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-rail-logout]:focus');
      assert.equal(await page.locator('nav [aria-current]').getAttribute('data-section'),'home');
    }
    console.log('VI/EN sidebar, search, back, logout cancellation and mobile dock OK');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
