// Preview values live only in the embedded document. Normal tabs use the generated CSS.
(() => {
  const embedded=window.parent!==window && new URLSearchParams(location.search).has('oh-preview');
  if(embedded){
    const inspector=document.createElement('script');
    inspector.src=new URL('inspector.js',document.currentScript.src).href;
    document.head.append(inspector);
    let values={};
    const mobile=matchMedia('(max-width:820px)');
    function update(){
      for(const [key,value] of Object.entries(values)){
        const token=hubCatalog.tokens[key]||hubCatalog.instanceTokens[key];
        if(!token?.css)continue;
        const narrow=mobile.matches&&['semantic.type.page.size','semantic.type.detail.size','component.row.thumb'].includes(key);
        if(narrow)document.documentElement.style.removeProperty(token.css);
        else if(typeof value==='string'&&/^(#[\da-f]{6}|\d+px|system-ui|"[a-z -]+")$/i.test(value))
          document.documentElement.style.setProperty(token.css,value);
      }
    }
    mobile.addEventListener('change',update);
    window.addEventListener('message',e=>{
      if(e.source!==parent||(location.protocol!=='file:'&&e.origin!==location.origin)||e.data?.type!=='oh-preview'||!e.data.values)return;
      values=e.data.values;
      update();
    });
    const notify=()=>parent.postMessage({type:'oh-screen',hash:location.hash,lang:document.documentElement.lang},location.protocol==='file:'?'*':location.origin);
    new MutationObserver(notify).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('hashchange',notify);
    notify();
  }else if('BroadcastChannel' in window&&location.protocol!=='file:'){
    const changes=new BroadcastChannel('opportunity-hub-theme');
    changes.onmessage=e=>{
      if(e.data!=='applied')return;
      // Refresh styles without restarting the prototype or losing its local forms.
      if(window.hubCopy){
        const copy=document.createElement("script");
        copy.src=new URL("copy.js?v="+Date.now(),document.querySelector('script[src$="copy.js"]').src).href;
        copy.onload=()=>{copy.remove();window.dispatchEvent(new Event("oh-copy-change"))};
        document.head.append(copy);
      }
      const css=document.querySelector('link[href*="p0.css"]');
      if(!css)return;
      const next=css.cloneNode();
      next.href=css.href.split('?')[0]+'?v='+Date.now();
      next.onload=()=>css.remove();
      css.after(next);
      if(!window.studentDemo){
        const catalog=document.createElement('script');
        catalog.src=new URL('catalog.js',css.href).href;
        catalog.onload=()=>{
          window.dispatchEvent(new CustomEvent('oh-theme-change',{detail:window.hubCatalog}));
        };
        document.head.appendChild(catalog);
      }
    };
  }
})();
