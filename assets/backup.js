// Save all progress as a file, and bring it back here or on another computer.
import {read,write,esc,$,download} from './study-store.js';
import {collect,parse,restore,summary,lastKey} from './backup-data.js';
const section=document.createElement('section');section.className='view';section.id='view-backup';section.innerHTML='<div id="backupRoot"></div>';$('mainContent').append(section);
const days=()=>{const last=read(lastKey,null)?.date;return last?Math.max(0,Math.round((Date.parse(localDate())-Date.parse(last))/864e5)):null};
const ago=n=>n===null?'You have no backup yet':n===0?'Last backup today':n===1?'Last backup yesterday':`Last backup ${n} days ago`;
/** One quiet line under the page. Only the home page has the link, so nothing distracts from the work. */
export function footer(view){
  const f=document.querySelector('.site-footer');if(view!=='today'){f.textContent='Progress is saved in this browser.';return}
  f.innerHTML=`Progress is saved in this browser. ${ago(days())}. <button class="text-link" id="openBackup">Backup and restore</button>`;$('openBackup').onclick=open;
}
const numbers=data=>`<ul>${summary(data).map(([n,name])=>`<li>${n} ${name}</li>`).join('')}</ul>`;
export function open(){
  go('backup');const now=collect(localStorage);
  $('backupRoot').innerHTML=`<div class="narrow"><h1>Backup and restore</h1><p>If this browser’s data gets deleted, or you change computers, a backup brings everything back. Once a week is enough.</p>
  <h2>Save a backup</h2><p>What it holds now:</p>${numbers(now.data)}<p class="mute">Your code, notes and schedule are in it, too. Not in it: your WaniKani token, and your textbook file. Connect WaniKani again and choose the textbook again on a new computer.</p>
  <button class="button go" id="backupSave">Save a backup</button><p id="backupSaved" role="status" class="mute" style="margin-top:12px">${ago(days())}.</p>
  <h2 style="margin-top:36px">Restore</h2><p id="restoreHelp">Choose a backup file. You see what is in it before anything changes.</p><input type="file" id="backupFile" accept=".json,application/json" aria-label="Backup file" aria-describedby="restoreHelp"><div id="backupFound" role="status" style="margin-top:20px"></div></div>`;
  $('backupSave').onclick=()=>{download('interview-helper-'+localDate()+'.json',JSON.stringify(collect(localStorage)));write(lastKey,{date:localDate()});$('backupSaved').textContent='Saved to your downloads. Keep a copy outside this computer, for example in your cloud storage.'};
  $('backupFile').onchange=async()=>{
    const file=$('backupFile').files[0],place=$('backupFound');if(!file)return;
    try{const found=parse(await file.text()),when=new Date(found.saved);
      place.innerHTML=`<div class="soft"><p><b>${isNaN(when)?'This backup':'Backup from '+esc(when.toLocaleDateString('en-US',{dateStyle:'long'}))}</b></p>${numbers(found.data)}<p>It replaces the progress in this browser. WaniKani stays as it is.</p><div class="row"><button class="button go" id="backupRestore">Replace my progress</button><button class="button secondary" id="backupCancel">Cancel</button></div></div>`;
      $('backupCancel').onclick=()=>{place.replaceChildren();$('backupFile').value='';$('backupFile').focus()};
      $('backupRestore').onclick=()=>{try{restore(localStorage,found.data);location.reload()}catch(e){place.innerHTML=`<div class="problem">${esc(e.message)}</div>`}};
    }catch(e){place.innerHTML=`<div class="problem">${esc(e.message)}</div>`}
  };
}
