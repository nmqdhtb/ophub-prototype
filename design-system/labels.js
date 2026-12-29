// Only registered interface labels participate. Keep icons and data nodes intact.
(() => {
  const embedded=parent!==window&&new URLSearchParams(location.search).has('oh-preview');
  let overrides={};
  const mobile=matchMedia('(max-width:820px)');
  mobile.addEventListener('change',render);
  const observer=new MutationObserver(render);
  function render(){
    observer.disconnect();
    const lang=document.documentElement.lang==='en'?'en':'vi';
    for(const [id,[selector,vi,en]] of Object.entries(window.hubCopy)){
      const key='copy.'+lang+'.'+id;
      const value=overrides[key]??(lang==='vi'?vi:en);
      for(const node of document.querySelectorAll(selector)){
        if(node.matches('input')){
          if((id==='queryMobile')!==mobile.matches)continue;
          if(embedded)node.dataset.copyKey=key;
          node.placeholder=value;
          continue;
        }
        const text=[...node.childNodes].find(n=>n.nodeType===3&&n.data.trim());
        if(!text)continue;
        if(embedded)node.dataset.copyKey=key;
        if(id==='motto'){
          const em=node.querySelector('em');
          if(em)em.hidden=!value.endsWith(' VinUni');
          text.data=em&&!em.hidden?value.slice(0,-6):value;
        }else if(id==='greeting'){
          text.data=value.replace('{name}',()=>window.studentDemo?.me.name||'');
        }else text.data=value;
        if(id==='navMessages'&&node.querySelector('.oh-unread'))
          node.parentElement.setAttribute('aria-label',value+(lang==='vi'?', có tin chưa đọc':', unread messages'));
        if(id==='all')node.parentElement.setAttribute('aria-label',value==='Tất cả'?'Xem tất cả cơ hội':value==='All'?'View all opportunities':value);
      }
    }
    observer.observe(document.body,{childList:true,subtree:true});
  }
  render();
  if(embedded)window.addEventListener('message',e=>{
    if(e.source!==parent||(location.protocol!=='file:'&&e.origin!==location.origin)||e.data?.type!=='oh-preview')return;
    overrides=e.data.copy||{};
    render();
  });
  else window.addEventListener('oh-copy-change',render);
})();
