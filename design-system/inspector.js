// Preview-only picking. This script is loaded exclusively inside the editor's iframe.
(() => {
  'use strict';
  if(parent===window || !new URLSearchParams(location.search).has('oh-preview'))return;
  const selectors={
    primary:'.oh-btn.oh-primary',accent:'.oh-btn.oh-accent',secondary:'.oh-btn.oh-secondary',outline:'.oh-btn.oh-outline',
    danger:'.oh-btn.oh-danger',text:'.oh-btn.oh-text',button:'.oh-btn',
    nav:'.oh-shell nav',card:'.oh-card,.oh-detail',field:'.oh-field',
    row:'.oh-row',thumb:'.oh-row .oh-thumb',badge:'.oh-badge',chat:'.oh-chat'
  };
  const targets=Object.values(selectors).join(',');
  const send=message=>parent.postMessage(message,location.protocol==='file:'?'*':location.origin);
  let active=false,group='',labels={},selected=null,hovered=null,frame=0,localLabel='';
  const slotOf=node=>(node?.matches('.oh-shell nav')?node.closest('.oh-shell'):node)?.dataset.ohInstance||'';
  const style=document.createElement('style');
  style.textContent=`
    html[data-oh-writing] [data-copy-key]{cursor:text;outline:var(--oh-semantic-stroke-divider) dashed var(--oh-semantic-text-link);outline-offset:var(--oh-semantic-offset-focus)}
    html[data-oh-writing] [data-copy-key]:is(:hover,:focus){outline-style:solid;outline-width:var(--oh-semantic-stroke-focus)}
    .oh-copy-edit{position:fixed;z-index:2147483646;width:min(100%,calc(10 * var(--oh-semantic-size-touch)));
      background:var(--oh-semantic-surface-page);padding:var(--oh-semantic-space-x8);
      border-radius:var(--oh-semantic-radius-control);outline:var(--oh-semantic-stroke-focus) solid var(--oh-semantic-text-link)}
    html[data-oh-picking] body *{cursor:crosshair!important}
    .oh-pick-box{position:fixed;z-index:2147483646;pointer-events:none;
      outline:var(--oh-semantic-stroke-focus) solid var(--oh-semantic-text-link);
      outline-offset:var(--oh-semantic-offset-focus);border-radius:var(--oh-semantic-radius-row)}
    .oh-pick-box span{position:fixed;padding:var(--oh-semantic-space-x4) var(--oh-semantic-space-x8);
      background:var(--oh-semantic-text-link);color:var(--oh-semantic-text-inverse);white-space:nowrap;
      border-radius:var(--oh-semantic-radius-row);font:var(--oh-semantic-type-action-weight) var(--oh-semantic-type-action-size)/var(--oh-semantic-type-action-line) var(--oh-semantic-type-family),sans-serif}
  `;
  const box=document.createElement('div'),tag=document.createElement('span');
  box.className='oh-pick-box';box.hidden=true;box.setAttribute('aria-hidden','true');
  box.append(tag);
  document.head.append(style);document.body.append(box);
  const identify=node=>Object.keys(selectors).find(k=>node?.matches(selectors[k]));
  const target=node=>node.closest?.(targets)||node.closest?.('.oh-shell')?.querySelector('nav')||null;
  // Library samples are inert under a full-card link. Keep their markup inert.
  function hit(event){
    const sample=event.target.closest?.('.cards article')?.querySelector('.sample[inert]');
    if(!sample)return target(event.target);
    const candidates=[...sample.querySelectorAll(targets)];
    return candidates.reverse().find(node=>{
      const r=node.getBoundingClientRect();
      return r.left<=event.clientX&&r.right>=event.clientX&&r.top<=event.clientY&&r.bottom>=event.clientY;
    })||sample.querySelector(targets);
  }
  const visible=node=>node?.isConnected&&node.getClientRects().length>0;
  function draw(){
    frame=0;
    const node=hovered||selected;
    box.hidden=true;
    if(!active||!visible(node))return;
    const rect=node.getBoundingClientRect();
    if(rect.bottom<=0||rect.top>=innerHeight||rect.right<=0||rect.left>=innerWidth)return;
    const key=node===selected&&node.matches(selectors[group])?group:identify(node);
    tag.textContent=node===selected&&localLabel?localLabel:labels[key];
    box.hidden=false;
    Object.assign(box.style,{top:rect.top+'px',left:rect.left+'px',width:rect.width+'px',height:rect.height+'px',
      outlineStyle:node===selected?'solid':'dashed',borderRadius:getComputedStyle(node).borderRadius});
    const gap=parseFloat(getComputedStyle(tag).paddingInlineStart);
    tag.style.left=Math.max(0,Math.min(rect.left,innerWidth-tag.offsetWidth-gap))+'px';
    const y=rect.top-tag.offsetHeight-gap;
    tag.style.top=(y>=0?y:Math.max(0,Math.min(innerHeight-tag.offsetHeight,rect.bottom+gap)))+'px';
  }
  function paint(){if(!frame)frame=requestAnimationFrame(draw)}
  function update({enabled,key,names,slot,label}){
    if(!Object.hasOwn(selectors,key))return;
    if(group!==key||enabled!==active)hovered=null;
    active=enabled;group=key;labels=names;localLabel=label;
    document.documentElement.toggleAttribute('data-oh-picking',active);
    if(!enabled){selected=hovered=null;box.hidden=true;return}
    const nodes=[...document.querySelectorAll(selectors[group])].filter(visible);
    const requested=slot&&nodes.find(n=>slotOf(n)===slot);
    if(requested)selected=requested;
    else if(!nodes.includes(selected))selected=nodes[0]||null;
    send({type:'oh-count',key,count:nodes.length,slot:slotOf(selected)});
    paint();
  }
  function pick(node){
    const key=identify(node);
    if(!key)return;
    selected=node;hovered=null;group=key;
    send({type:'oh-selection',key,slot:slotOf(node)});
    paint();
  }
  function stop(event){event.preventDefault();event.stopImmediatePropagation()}
  let writing=false,copy={},editing=null;
  const originalTab=new Map();
  function writeMode(next,values){
    copy=values;
    writing=next;
    document.documentElement.toggleAttribute('data-oh-writing',writing);
    if(!writing){
      editing?.finish(false);
      for(const [node,tab] of originalTab)tab===null?node.removeAttribute('tabindex'):node.setAttribute('tabindex',tab);
      originalTab.clear();
      return;
    }
    for(const node of document.querySelectorAll('[data-copy-key]')){
      if(node.closest('button,input')||originalTab.has(node))continue;
      originalTab.set(node,node.getAttribute('tabindex'));
      node.tabIndex=0;
    }
  }
  function editLabel(node){
    const key=node.dataset.copyKey;
    if(!Object.hasOwn(copy,key))return;
    editing?.finish(true);
    const lang=key.split('.')[1],vi=lang==='vi';
    const host=document.createElement('div');
    host.className='oh-copy-edit';
    host.innerHTML=OH.render('TextField',{accessibleName:vi?'Sửa chữ':'Edit text',value:copy[key],
      hint:(key.endsWith('.greeting')?(vi?'{name} là tên người dùng · ':'{name} is the user name · '):'')+(vi?'Enter để giữ · Esc để hủy':'Enter to keep · Esc to cancel')},lang);
    document.body.append(host);
    const input=host.querySelector('input');
    input.maxLength=key.includes('.nav')?32:120;
    input.enterKeyHint='done';
    function position(){
      const r=node.getBoundingClientRect();
      host.style.left=Math.max(0,Math.min(innerWidth-host.offsetWidth,r.left))+'px';
      host.style.top=Math.max(0,Math.min(innerHeight-host.offsetHeight,r.top))+'px';
    }
    function finish(keep){
      if(editing?.finish!==finish)return;
      editing=null;
      window.removeEventListener('scroll',position,true);
      window.removeEventListener('resize',position);
      const value=input.value.trim();
      host.remove();
      if(keep&&value&&value!==copy[key])send({type:'oh-copy',key,value});
    }
    editing={host,finish};
    position();
    window.addEventListener('scroll',position,true);
    window.addEventListener('resize',position);
    input.onblur=()=>finish(true);
    input.onkeydown=e=>{
      if(e.isComposing||!['Enter','Escape'].includes(e.key))return;
      stop(e);
      if(e.key==='Enter'&&!input.value.trim()){
        input.setCustomValidity(vi?'Nhập nội dung.':'Enter some text.');
        input.reportValidity();return;
      }
      finish(e.key==='Enter');
      (node.closest('button')||node).focus({preventScroll:true});
    };
    input.oninput=()=>input.setCustomValidity('');
    input.focus({preventScroll:true});input.select();
  }
  function interceptText(event){
    if(editing?.host.contains(event.target))return;
    if(event.type==='keydown'){
      if(['Tab','PageUp','PageDown','ArrowUp','ArrowDown'].includes(event.key))return;
      if(event.key==='Escape'){stop(event);send({type:'oh-exit'});return}
    }
    if(event.type==='pointerdown')editing?.finish(true);
    stop(event);
    if(event.type!=='click'&&!(event.type==='keydown'&&['Enter',' '].includes(event.key)))return;
    const node=event.target.closest?.('[data-copy-key]')||event.target.closest?.('button')?.querySelector('[data-copy-key]');
    if(node)editLabel(node);
  }
  function intercept(event){
    if(writing)return interceptText(event);
    if(!active)return;
    const node=hit(event);
    if(event.type==='keydown'){
      if(event.key==='Tab')return;
      if(event.key==='Escape'){stop(event);send({type:'oh-exit'});return}
      if(event.key==='Enter'||event.key===' '){stop(event);pick(node);return}
      if(['PageUp','PageDown','Home','End','ArrowDown','ArrowUp'].includes(event.key)&&!event.target.matches('input,select,textarea'))return;
    }
    stop(event);
    if(event.type==='click'||(event.type==='pointerup'&&event.target.closest?.('button:disabled')))pick(node);
  }
  for(const type of ['pointerdown','pointerup','mousedown','mouseup','click','auxclick','dblclick','submit','keydown','beforeinput','drop','dragstart'])
    window.addEventListener(type,intercept,true);
  function hover(event){
    if(!active)return;
    const node=hit(event);
    if(node!==hovered){hovered=node;paint()}
  }
  document.addEventListener('pointermove',hover);
  document.addEventListener('focusin',hover);
  document.documentElement.addEventListener('pointerleave',()=>{hovered=null;paint()});
  window.addEventListener('scroll',()=>{if(active)paint()},true);
  window.addEventListener('resize',()=>{if(active)update({enabled:active,key:group,names:labels,slot:slotOf(selected),label:localLabel})});
  window.addEventListener('message',event=>{
    if(event.source!==parent||(location.protocol!=='file:'&&event.origin!==location.origin))return;
    if(event.data?.type==='oh-preview'&&event.data.picker){
      update(event.data.picker);
      writeMode(event.data.picker.writing,event.data.copy);
    }
  });
  send({type:'oh-ready'});
})();
