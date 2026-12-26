// The frame of every screen where you write code: the question across the top, your code and the result side by side below.
import {esc,$} from './study-store.js';
/** A row above the frame. tabs: [id, name, hidden?]. The buttons switch what the top panel shows. */
export const deskTop=(title,meta,tabs=[],more='')=>`<div class="desk-top"><h1>${esc(title)}</h1><span class="mute">${meta}</span>${more}${tabs.length>1?`<div class="tabs desk-tabs" role="group" aria-label="About the task">${tabs.map(([id,name,hidden],i)=>`<button data-desk="${id}" aria-pressed="${!i}" ${hidden?'hidden':''}>${name}</button>`).join('')}</div>`:''}</div>`;
/** panes: {id: html}. code and result: {head, body, foot}, all optional but body. */
export function desk(panes,code,result){
  const part=(p,cls,label)=>`<section class="desk-panel ${cls}" aria-label="${label}">${p.head?`<div class="desk-head">${p.head}</div>`:''}${p.body}${p.foot?`<div class="desk-foot">${p.foot}</div>`:''}</section>`;
  return`<div class="desk"><section class="desk-panel desk-ask lesson-ask" aria-label="The task" tabindex="0">${Object.entries(panes).map(([id,html],i)=>`<div data-desk-pane="${id}" ${i?'hidden':''}>${html}</div>`).join('')}</section>${part(code,'desk-code','Your work')}${part({...result,body:`<div class="desk-scroll">${result.body}</div>`},'desk-result','Result')}</div>`;
}
/** Text blocks next to each other. Empty ones are left out. */
export const columns=(...list)=>`<div class="desk-columns">${list.filter(Boolean).map(x=>`<div>${x}</div>`).join('')}</div>`;
export function showTab(root,id){
  root.querySelectorAll('[data-desk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.desk===id));root.querySelectorAll('[data-desk-pane]').forEach(p=>p.hidden=p.dataset.deskPane!==id);root.querySelector('.desk-ask').scrollTop=0;
}
export function wireDesk(root,opened=()=>{}){root.querySelectorAll('[data-desk]').forEach(b=>b.onclick=()=>{showTab(root,b.dataset.desk);opened(b.dataset.desk)})}
/** Line numbers, Tab to indent, and Ctrl+Enter to run. Escape, then Tab, leaves the editor. Returns a function that counts the lines again. */
export function editor(box,{indent='  ',run}={}){
  const frame=document.createElement('div'),lines=document.createElement('pre');frame.className='numbered';lines.setAttribute('aria-hidden','true');box.replaceWith(frame);frame.append(lines,box);box.wrap='off';
  let count=0,escape=false;const number=()=>{const n=box.value.split('\n').length;if(n!==count){count=n;lines.textContent=Array.from({length:n},(_,i)=>i+1).join('\n')}lines.scrollTop=box.scrollTop};
  box.addEventListener('input',number);box.addEventListener('scroll',()=>{lines.scrollTop=box.scrollTop});
  box.addEventListener('keydown',e=>{
    if(e.key==='Escape'){escape=true;return}
    if(e.key==='Tab'&&!e.shiftKey&&!escape){e.preventDefault();if(box.readOnly)return;box.setRangeText(indent,box.selectionStart,box.selectionEnd,'end');box.dispatchEvent(new Event('input',{bubbles:true}))}
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run?.()}
    if(e.key!=='Tab')escape=false;
  });number();return number;
}
export const keys='<span class="mute desk-keys">Ctrl + Enter</span>';
