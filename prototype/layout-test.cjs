// Direct demo links keep the visual checks independent of mutations in journey tests.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(__dirname+'/../index.html').href;
const routes={
 student:'home personal opportunities opportunities/urban apply/urban applications applications/media edit/media items items/book items/new posts posts/economics items/economics/edit posts/lamp messages messages/new messages/gb',
 faculty:'home personal recruiting recruiting/new recruiting/urban recruiting/urban/applications recruiting/urban/applications/demo201-201 recruiting/urban-next/edit',
 advisor:'home personal recruiting recruiting/new',
 club:'home roles personal posts recruiting recruiting/green recruiting/green/applications recruiting/new',
 reviewer:'home roles personal moderation/opportunities recruiting/review-urban moderation/reports moderation/reports/BC-0001 moderation/reports/BC-0002 moderation/reports/BC-0003',
 admin:'home roles personal admin/users admin/users/sv03 admin/users/ml admin/transfers admin/transfers/campus-data'
};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const errors=new Set();
 const shared=' opportunities opportunities/urban items items/book items/new applications posts messages messages/new';
 for(const key of Object.keys(routes))routes[key]=[...new Set((routes[key]+shared).split(' '))].join(' ');
 try{
 for(const width of (process.env.WIDTHS||'360 1280 820 821 1110 1111 1440').split(' ').map(Number)){
 const p=await browser.newPage({viewport:{width,height:805},reducedMotion:'reduce'});
 p.on('pageerror',e=>errors.add(e.message));
 await p.goto(url);
 for(const theme of ['classic','fresh']){
 await p.evaluate(t=>sessionStorage.setItem('oh.student.palette',t),theme);
 for(const lang of ['vi','en']){
 let count=0;
 for(const [account,paths] of Object.entries(routes))for(const path of paths.split(' ')){
 await p.goto(url+'?account='+account+'&lang='+lang+'#'+path);
 const name=account+'-'+path.replaceAll('/','-');
 const issues=await p.evaluate(async([theme,lang])=>{
 await document.fonts.ready;
 window.scrollTo(0,0);
 await new Promise(requestAnimationFrame);
 const issues=[];
 const nav=document.querySelector('header nav');
 if(innerWidth>820 && nav){
   const buttons=[...nav.querySelectorAll('button')].map(b=>b.getBoundingClientRect());
   if(buttons.length!==5||buttons.some((b,i)=>i && b.top<buttons[i-1].bottom))issues.push('vertical navigation');
   if(nav.getBoundingClientRect().right>document.querySelector('main').getBoundingClientRect().left+1)issues.push('sidebar overlap');
 }
 for(const el of document.querySelectorAll('main .oh-row,main .oh-card,main .oh-stack,main .oh-summary,main .oh-thumb,main .oh-badge')){
   const r=el.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   let container=el.parentElement;
   while(getComputedStyle(container).display==='contents')container=container.parentElement;
   const parent=container.getBoundingClientRect();
   if(r.left<parent.left-1||r.right>parent.right+1||r.bottom>parent.bottom+1||r.top<parent.top-1)issues.push('outside '+container.className+' > '+el.className);
   if(el.scrollWidth>el.clientWidth+2)issues.push('wide '+el.className);
 }
 for(const h of document.querySelectorAll('main h1:has(>.section-icon)')){
   if(getComputedStyle(h).display!=='flex')issues.push('title icon spacing');
 }
 for(const tab of document.querySelectorAll('.hire-tabs [aria-pressed=true]')){
   if(tab.disabled||!tab.querySelector('svg'))issues.push('active workspace tab');
 }
 if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow');
 if(!document.querySelector('main')?.innerText.trim())issues.push('empty');
 if(document.documentElement.dataset.palette!==theme||document.documentElement.lang!==lang)issues.push('locale');
 for(const el of document.querySelectorAll('main button,main select,main summary,main h1,main h2,header button')){
 const r=el.getBoundingClientRect();
 if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue;
 const key=el.id||el.name||el.className||el.tagName;
 if(el.scrollWidth>el.clientWidth+2)issues.push('clipped '+key);
 if(el.matches('button,summary,select')&&(r.height<43.9||r.width<43.9))issues.push('small '+key+' '+Math.round(r.width)+'x'+Math.round(r.height));
 }
 return issues;
 },[theme,lang]);
 if([360,1440].includes(width)&&lang==='vi'){
   const rows=p.locator('main button.oh-row:enabled:not(.oh-featured,.oh-listing):visible');
   const n=await rows.count();
   if(n){
     await p.keyboard.press('Tab');
     for(const index of new Set([0,n-1])){
       const row=rows.nth(index);
       const before=await row.evaluate(el=>[el.offsetWidth,el.offsetHeight]);
       await row.focus();
       if(!await row.evaluate(el=>el.matches(':focus-visible')&&parseFloat(getComputedStyle(el).outlineWidth)>0))issues.push('missing focus ring');
       await row.evaluate(el=>{el.blur();el.scrollIntoView({block:'center'})});
       await row.hover({timeout:3000});
       const issue=await row.evaluate((el,[w,h])=>{
         const style=getComputedStyle(el),bg=getComputedStyle(el,'::before');
         if(el.offsetWidth!==w||el.offsetHeight!==h)return 'row moved';
         if(el.matches('[aria-pressed=true]'))return style.boxShadow==='none'?'missing selection stripe':'';
         if(bg.content==='none'||bg.pointerEvents!=='none'||[bg.left,bg.right,bg.top,bg.bottom,bg.borderRadius].some(v=>!(parseFloat(v)>0)))return 'missing hover inset';
         if(bg.backgroundColor===style.backgroundColor)return 'hover invisible';
       },before);
       if(issue)issues.push(issue);
     }
     await p.mouse.move(0,0);
     await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});
   }
 }
 for(const i of issues)errors.add(width+' '+name+' '+i);
 if(process.env.SHOTS&&lang==='vi'&&[360,1280].includes(width))await p.screenshot({path:process.env.SHOTS+'/'+name+'-'+width+'-'+theme+'.png'});
 count++;
 }
 console.log(width,theme,lang,count);
 }
 }
 await p.close();
 }
 }finally{await browser.close()}
 assert.deepEqual([...errors],[]);
})().catch(e=>{console.error(e);process.exitCode=1});
