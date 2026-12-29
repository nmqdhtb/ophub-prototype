const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').join(__dirname,'../Persona-Journey.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try {
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>{errors.push(e);console.log(e.message)});
 page.setDefaultTimeout(2500);
 await page.goto(url);
 await page.evaluate(()=>document.fonts.ready);
 for(const width of [1280,360,820,821,1110,1111]){
  await page.setViewportSize({width,height:900});
  for(let l=0;l<2;l++){
   for(const id of ['sv','gv','nv','dd','kd','qt']){
    await page.locator('#'+id).click();
    if(!l&&id==='sv'&&[1280,360].includes(width))await page.screenshot({path:'/tmp/oh-journey'+width+'.png'});
    if(width>820)assert(await page.evaluate(()=>{
      const plot=document.querySelector('.curve').getBoundingClientRect();
      return [...document.querySelectorAll('.point')].every((node,j)=>{
        const pos=node.getBoundingClientRect(),offset=parseFloat(node.closest('a').style.getPropertyValue('--pos'));
        return Math.abs(pos.top+pos.height/2-plot.top-offset*plot.height/100)<1&&Math.abs(pos.left+pos.width/2-plot.left-plot.width*(j+.5)/6)<1;
      });
    }));
    assert.equal(await page.locator('article dl').count(),18);
    assert.equal(await page.locator('a[href^="#'+id+'-"]').count(),6);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+id);
   }
   await page.locator('#language').click();
  }
  console.log(width,'OK');
 }
 await page.locator('.chart a').nth(2).focus();
 await page.keyboard.press('Enter');
 await page.waitForURL('**#qt-3');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'qt-3');
 await page.goBack();
 await page.waitForURL('**#qt');
 await page.pdf({preferCSSPageSize:true,path:'/tmp/oh-journey.pdf'});
 assert.equal(errors.length,0);
 }finally{await browser.close()}
})();
