// WaniKani lessons and reviews, using the learner's own account. Unofficial.
import {$,esc} from './study-store.js';
import {Quiz,checkMeaning,checkReading,toKana,markup,stageName,lessonOrder,shuffle,estimate,hasReading} from './wanikani-core.js';
import * as api from './wanikani-api.js';
import {resetSample} from './wanikani-sample.js';

const kinds={radical:'Radical',kanji:'Kanji',vocabulary:'Vocabulary',kana_vocabulary:'Vocabulary'};
const permissions=['assignments:start','reviews:create','study_materials:create','study_materials:update'];
const section=document.createElement('section');section.className='view';section.id='view-wanikani';section.innerHTML='<div id="wkRoot"></div>';$('mainContent').append(section);
let screen=0,run=null,problem='',audio=null,refreshProblem='';
const root=()=>$('wkRoot');
const footer=()=>`<p class="mute small-text" style="padding-top:28px">${api.isSample()?'This is a made-up account for trying the screens. Nothing is sent to WaniKani. ':''}Unofficial. Not made by WaniKani.</p>`;
const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const words=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten'][n]||String(n);

// ---- What the home page shows
export function stop(){
  const base={id:'wanikani',name:'WaniKani',ja:'漢字と単語',code:'WK',color:'#d81b84',start:open};
  if(!api.connected()||api.isSample())return{...base,time:'2 min',what:'Connect your account to begin.',action:'Connect',parts:[]};
  const s=api.state();if(!s)return{...base,time:refreshProblem?'Not loaded':'Loading',what:refreshProblem||'Getting your lessons and reviews.',action:'Open WaniKani',parts:[]};
  if(s.vacation)return{...base,time:'On vacation',done:true,what:'Vacation mode is on in your WaniKani account.',action:'Open WaniKani',parts:[]};
  const {lessonsToday,reviewsToday}=api.available(),r=estimate(reviewsToday,api.pace().reviews,[8,16]),l=estimate(lessonsToday,null,[90,150]),range=x=>x[0]+' to '+x[1]+' min';
  const total=[r,l].filter(Boolean).reduce((a,b)=>[a[0]+b[0],a[1]+b[1]],[0,0]),capital=x=>x.replace(/^./,c=>c.toUpperCase());
  const reviewText=words(reviewsToday)+(reviewsToday===1?' review':' reviews'),lessonText=words(lessonsToday)+(lessonsToday===1?' lesson':' lessons');
  return{...base,done:!reviewsToday&&!lessonsToday,time:range(total),note:refreshProblem,link:['WaniKani settings and extra reviews',open],
    what:reviewsToday?capital(reviewText)+(lessonsToday?', then '+lessonText:'')+'.':lessonsToday?capital(lessonText)+'.':'Nothing left for today.',
    parts:[r&&['Reviews',range(r)],l&&['Lessons',range(l)]].filter(Boolean),action:reviewsToday?'Start '+reviewText:lessonsToday?'Start lessons':'Open WaniKani',start:reviewsToday?startReviews:lessonsToday?startLessons:open};
}
export async function update(maxAge=120000){
  if(!api.connected()||api.isSample()||run)return;
  try{if(api.outbox().length)await api.flush();const s=api.state();if(!s||Date.now()-s.at>maxAge||s.at<api.midnight().getTime())await api.refresh();refreshProblem=''}catch(e){refreshProblem=e.message}
  window.Home?.render();if(section.classList.contains('active')&&!run)hub();
}

// ---- Shared pieces
const face=s=>{
  if(s.data.characters)return esc(s.data.characters);
  const image=s.data.character_images?.find(i=>i.content_type==='image/svg+xml'&&/^https:/.test(i.url));
  return image?`<img class="glyph" src="${esc(image.url)}" alt="${esc(s.data.slug||'radical picture')}">`:esc(s.data.slug||s.data.meanings[0].meaning);
};
const mainMeaning=s=>(s.data.meanings.find(m=>m.primary)||s.data.meanings[0]).meaning;
const mainReading=s=>(s.data.readings?.find(r=>r.primary)||s.data.readings?.[0])?.reading;
const story=text=>`<p>${markup(text).map(p=>p.kind==='ja'?`<span lang="ja">${esc(p.text)}</span>`:p.kind?`<span class="m-${p.kind}">${esc(p.text)}</span>`:esc(p.text)).join('')}</p>`;
const block=(title,html)=>html?`<div><p class="mute">${title}</p>${html}</div>`:'';
const chips=(ids,withReading)=>{const list=(ids||[]).map(id=>run.related.get(id)).filter(s=>s&&!s.data.hidden_at).sort((a,b)=>a.data.level-b.data.level);return list.length?`<div class="row" style="margin-top:8px">${list.map(s=>`<span class="chip k-${s.object}"><b lang="ja">${face(s)}</b><span>${withReading&&mainReading(s)?`<span lang="ja">${esc(mainReading(s))}</span> `:''}${esc(mainMeaning(s))}</span></span>`).join('')}</div>`:run.relatedReady?'':'<p>Loading…</p>'};
const tabsFor=s=>({radical:['Meaning','Examples'],kanji:['Radicals','Meaning','Reading','Examples'],vocabulary:['Kanji','Meaning','Reading','Examples'],kana_vocabulary:['Meaning','Examples']})[s.object];
const voices=s=>{const seen=new Map();for(const a of s.data.pronunciation_audios||[]){const key=a.metadata.voice_actor_name+'|'+a.metadata.pronunciation;if(!seen.has(key)||a.content_type==='audio/mpeg')seen.set(key,a)}return[...seen.values()]};
function play(a){if(!a||!/^https:/.test(a.url))return;audio?.pause();audio=new Audio(a.url);audio.play().catch(()=>toast('The sound could not be played.'))}
function autoplay(s){const list=voices(s);if(list.length)play(list[Math.floor(Math.random()*list.length)])}

function details(s,tab){
  const d=s.data,note=run.materials.get(s.id)?.data||{},editable=run.materialsReady,extra=d.meanings.filter(m=>!m.primary&&m.accepted_answer).map(m=>m.meaning);
  const wordList=block('Listen',voices(s).length?`<div class="row" style="margin-top:8px">${voices(s).map((a,i)=>`<button class="button secondary small" data-voice="${i}">Play ${esc(a.metadata.voice_actor_name)}${d.readings?.length>1?` <span lang="ja">${esc(a.metadata.pronunciation)}</span>`:''}</button>`).join('')}</div>`:'');
  if(tab==='Radicals'||tab==='Kanji')return block(tab==='Radicals'?'This kanji is made of':'This word is written with',chips(d.component_subject_ids))||'<p>No parts listed.</p>';
  if(tab==='Meaning')return`<div><h2>${esc(mainMeaning(s))}</h2>${extra.length?`<p class="mute">Also accepted: ${esc(extra.join(', '))}</p>`:''}${note.meaning_synonyms?.length?`<p>Your synonyms: ${esc(note.meaning_synonyms.join(', '))}</p>`:''}</div>${block('Word type',d.parts_of_speech?.length?`<p>${esc(d.parts_of_speech.join(', '))}</p>`:'')}${s.object==='kana_vocabulary'?wordList:''}${block('Explanation',story(d.meaning_mnemonic))}${block('Hint',d.meaning_hint?story(d.meaning_hint):'')}${block('Your note',note.meaning_note?`<p>${esc(note.meaning_note)}</p>`:'')}${editable?`<div class="row"><button class="button secondary small" data-edit="synonym">Add a synonym</button><button class="button secondary small" data-edit="meaning_note">${note.meaning_note?'Change your note':'Add a note'}</button></div>`:''}`;
  if(tab==='Reading'){
    const of=type=>d.readings.filter(r=>r.type===type),names=[['onyomi','On’yomi'],['kunyomi','Kun’yomi'],['nanori','Name readings']];
    const readings=s.object==='kanji'?`<div class="parts">${names.filter(([t])=>of(t).length).map(([t,n])=>`<span>${n}${of(t).some(r=>r.accepted_answer)?' (learn this one)':''}</span><span lang="ja">${of(t).map(r=>r.accepted_answer?`<b>${esc(r.reading)}</b>`:esc(r.reading)).join('、')}</span>`).join('')}</div>`:`<h2 class="big" lang="ja">${d.readings.map(r=>esc(r.reading)).join('、')}</h2>`;
    return`<div>${readings}</div>${wordList}${block('Explanation',story(d.reading_mnemonic))}${block('Hint',d.reading_hint?story(d.reading_hint):'')}${block('Your note',note.reading_note?`<p>${esc(note.reading_note)}</p>`:'')}${editable?`<div class="row"><button class="button secondary small" data-edit="reading_note">${note.reading_note?'Change your note':'Add a note'}</button></div>`:''}`;
  }
  const sentences=(d.context_sentences||[]).map(c=>`<div><p class="ja-line" lang="ja">${esc(c.ja)}</p><p class="mute">${esc(c.en)}</p></div>`).join('');
  const page=/^https:\/\/www\.wanikani\.com\//.test(d.document_url)?`<p><a href="${esc(d.document_url)}" target="_blank" rel="noopener">See this on WaniKani${d.context_sentences?', with common word patterns':''}</a></p>`:'';
  return sentences+block(s.object==='radical'?'Kanji that use it':'Words that use it',s.object==='radical'||s.object==='kanji'?chips(d.amalgamation_subject_ids,true):'')+block('Looks similar',chips(d.visually_similar_subject_ids))+page||'<p>No examples listed.</p>';
}
const tabBar=(s,current)=>`<div class="tabs" role="group" aria-label="About this item">${tabsFor(s).map(t=>`<button data-tab="${t}" aria-pressed="${t===current}">${t}</button>`).join('')}</div>`;
function wireDetails(s,choose){
  root().querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>choose(b.dataset.tab));
  root().querySelectorAll('[data-voice]').forEach(b=>b.onclick=()=>play(voices(s)[Number(b.dataset.voice)]));
  root().querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(s,b.dataset.edit,b.parentElement));
}
function edit(s,field,place){
  const old=run.materials.get(s.id),synonym=field==='synonym',current=run;
  place.innerHTML=`<form class="stack" style="width:100%"><label for="wkEdit">${synonym?'A meaning you also want to be accepted':'Your note'}</label>${synonym?'<input id="wkEdit" maxlength="64" autocomplete="off">':`<textarea id="wkEdit" maxlength="500">${esc(old?.data[field]||'')}</textarea>`}<div class="row"><button class="button">Save to WaniKani</button><button type="button" class="button secondary" id="wkCancel">Cancel</button></div><p class="mute" role="status"></p></form>`;
  $('wkEdit').focus();$('wkCancel').onclick=()=>run?.draw?.();
  place.querySelector('form').onsubmit=async e=>{
    e.preventDefault();const text=$('wkEdit').value.trim(),status=place.querySelector('[role=status]');if(synonym&&!text)return;
    const button=place.querySelector('button');button.disabled=true;status.textContent='Saving…';
    try{const saved=await api.saveMaterial(s.id,old,synonym?{meaning_synonyms:[...(old?.data.meaning_synonyms||[]),text]}:{[field]:text});current.materials.set(s.id,saved);if(run===current){toast('Saved.');run.draw()}}
    catch(x){button.disabled=false;status.textContent=x.message}
  };
}

// ---- Loading and saving
const show=html=>{root().innerHTML=html};
function fail(e,retry){run=null;show(`<h1>That did not work</h1><p class="problem">${esc(e.message)}</p><div class="row"><button class="button go" id="wkRetry">Try again</button><button class="button secondary" id="wkSettings">Connection settings</button></div>`);$('wkRetry').onclick=retry;$('wkSettings').onclick=()=>settings()}
function begin(){go('wanikani');problem='';run=null;return++screen}
/** Your own synonyms are needed before the first question. Related items follow, first ones first, so a long run starts quickly. */
async function loadExtras(r,list){
  const redraw=()=>{if(run===r&&!$('wkEdit'))r.refreshDetails?.()};
  const related=async()=>{
    for(let i=0;i<list.length&&run===r;i+=20){
      try{(await api.subjects(list.slice(i,i+20).flatMap(s=>[...(s.data.component_subject_ids||[]),...(s.data.visually_similar_subject_ids||[]),...(s.data.amalgamation_subject_ids||[]).slice(0,24)]))).forEach((s,id)=>r.related.set(id,s))}catch{break}
      if(i+20<list.length)redraw();
    }
    r.relatedReady=true;redraw();
  };
  related();
  await api.materials(list.map(s=>s.id)).then(m=>{r.materials=m;r.materialsReady=true}).catch(()=>{});
  redraw();
}
const newRun=data=>({related:new Map(),relatedReady:false,materials:new Map(),materialsReady:false,saved:new Map(),...data});
function status(){
  const el=$('wkSync');if(!el)return;const n=api.outbox().length;
  el.textContent=problem?plural(n,'answer')+' not sent yet. '+problem:n?'Saving…':api.isSample()?'Sample account':'Connected to WaniKani';
}
function send(){
  const r=run;problem='';status();
  return api.flush((item,stage,refused)=>{r?.saved.set(item.assignment,{stage,refused});if(run===r&&r?.summary)r.summary()}).catch(e=>{problem=e.message}).then(()=>{status();if(run===r&&r?.summary)r.summary()});
}
addEventListener('online',()=>{if(api.connected()&&api.outbox().length)send()});

// ---- Front page of this section
export function open(){begin();if(!api.connected())return settings();hub();update(0)}
function hub(){
  const s=api.state();
  if(!s){show(`<h1>WaniKani</h1>${refreshProblem?`<p class="problem">${esc(refreshProblem)}</p>`:'<p role="status">Getting your lessons and reviews…</p>'}<div class="row"><button class="button secondary" id="wkSettings">Connection settings</button></div>`);$('wkSettings').onclick=()=>settings();return}
  const {reviews,lessons,lessonsToday,reviewsToday}=api.available(),waiting=api.outbox().length;
  const next=!reviews.length&&s.next?new Intl.DateTimeFormat(undefined,{weekday:'long',hour:'numeric',minute:'2-digit'}).format(new Date(s.next)):'';
  show(`<h1>WaniKani</h1><p class="mute">Level ${esc(s.level)}</p>${refreshProblem&&!api.isSample()?`<p class="problem">${esc(refreshProblem)} Showing what was saved earlier.</p>`:''}
  <div class="list" style="margin-top:20px"><div><span><b>Reviews</b><br><span class="mute">${s.vacation?'Vacation mode is on.':reviews.length?(reviewsToday?reviewsToday+' left today':'Today’s reviews are done')+'. '+reviews.length+' waiting in all.':next?'None now. More from '+esc(next)+'.':'None now.'}</span></span>${reviews.length?`<button class="button ${reviewsToday?'':'secondary'}" id="wkReviews">${reviewsToday?'Start reviews':'Do more anyway'}</button>`:''}</div>
  <div><span><b>Lessons</b><br><span class="mute">${lessonsToday?plural(lessonsToday,'lesson')+' left today':lessons.length?'You have done today’s lessons.':'None now.'}</span></span>${lessons.length?`<button class="button ${lessonsToday?'':'secondary'}" id="wkLessons">${lessonsToday?'Start lessons':'Do more anyway'}</button>`:''}</div>
  ${waiting?`<div><span><b>${plural(waiting,'answer')} not sent yet</b><br><span class="mute">Saved in this browser.</span></span><button class="button secondary" id="wkSend">Send now</button></div>`:''}
  <div><span><b>Settings</b><br><span class="mute">Reviews and lessons a day, and your token</span></span><button class="button secondary" id="wkSettings">Open</button></div></div>${footer()}`);
  if($('wkReviews'))$('wkReviews').onclick=startReviews;if($('wkLessons'))$('wkLessons').onclick=startLessons;$('wkSettings').onclick=()=>settings();
  if($('wkSend'))$('wkSend').onclick=async()=>{await send();if(problem)toast(problem);if(!run)hub()};
}
export function settings(message=''){
  begin();const on=api.connected()&&!api.isSample();
  show(`<div class="narrow"><h1>${on?'WaniKani settings':'Connect WaniKani'}</h1><p>${on?'Your account is connected in this browser.':'Your lessons and reviews will come from your account, and your answers will go back to it.'}</p><p class="problem" id="wkMessage" role="alert">${esc(message)}</p>
  ${on?`<div class="field" style="margin:24px 0"><label for="wkDailyReviews">Reviews a day</label><input id="wkDailyReviews" type="number" min="0" max="1000" step="10" value="${api.settings().reviews}" style="width:110px"></div><div class="field" style="margin:24px 0"><label for="wkDaily">New lessons a day</label><input id="wkDaily" type="number" min="0" max="50" value="${api.settings().lessons}" style="width:110px"></div><h2>Change your token</h2>`:''}
  <form id="wkForm"><div class="list"><div><span><b>1. Make a new token on WaniKani</b><br><span class="mute">Tick these four: ${permissions.join(', ')}.</span></span><a class="button secondary" style="display:inline-flex;align-items:center" href="https://www.wanikani.com/settings/personal_access_tokens" target="_blank" rel="noopener">Open WaniKani</a></div><div style="padding-bottom:8px"><span><label for="wkToken"><b>2. Paste it here</b></label><br><span class="mute">It stays in this browser and is only sent to WaniKani.</span></span></div></div>
  <input id="wkToken" type="password" autocomplete="off" spellcheck="false" style="width:100%;min-height:60px"><div class="row" style="margin:16px 0 32px"><button class="button go" id="wkConnect">Connect</button>${on?'<button type="button" class="button secondary" id="wkRemove">Remove token</button>':'<button type="button" class="button secondary" id="wkSample">Try it with a made-up account</button>'}</div></form>
  <div class="soft"><h2>What gets saved to your WaniKani account</h2><p style="margin:6px 0 0">Lessons you finish, review answers, your synonyms and your notes. An answer is sent once every part of an item is right, and it can’t be taken back after that.</p></div>${footer()}</div>`);
  if($('wkDaily'))$('wkDaily').onchange=()=>{const n=Math.min(50,Math.max(0,Math.round(Number($('wkDaily').value)||0)));$('wkDaily').value=n;if(api.saveSettings({lessons:n})){toast('Saved.');window.Home?.render()}};
  if($('wkDailyReviews'))$('wkDailyReviews').onchange=()=>{const n=Math.min(1000,Math.max(0,Math.round(Number($('wkDailyReviews').value)||0)));$('wkDailyReviews').value=n;if(api.saveSettings({reviews:n})){toast('Saved.');window.Home?.render()}};
  if($('wkRemove'))$('wkRemove').onclick=async()=>{const n=api.outbox().length;if(!confirm(n?`${plural(n,'answer')} not sent yet will be lost. Remove the token?`:'Remove the token from this browser? Your WaniKani progress is not affected.'))return;await api.disconnect();refreshProblem='';window.Home?.render();settings('');toast('Token removed.')};
  if($('wkSample'))$('wkSample').onclick=async()=>{resetSample();api.useSample(true);await api.refresh();hub()};
  $('wkForm').onsubmit=async e=>{e.preventDefault();const button=$('wkConnect');button.disabled=true;button.textContent='Connecting…';$('wkMessage').textContent='';
    try{api.useSample(false);await api.connect($('wkToken').value.trim());$('wkToken').value='';refreshProblem='';await api.refresh().catch(x=>{refreshProblem=x.message});window.Home?.render();begin();hub()}
    catch(x){if($('wkMessage')){$('wkMessage').textContent=x.message;button.disabled=false;button.textContent='Connect'}}};
}

// ---- Reviews
export async function startReviews(){
  const id=begin();show('<p role="status">Getting your reviews…</p>');
  try{
    if(!api.isSample()){await api.flush();await api.refresh()}
    const left=api.available(),size=left.reviewsToday||api.settings().reviews||100;let list=left.reviews;if(id!==screen)return;if(!list.length)return hub();
    if(api.state().order==='lower_levels_first'){const all=await api.subjects(list.map(a=>a.subject));list=shuffle(list).sort((a,b)=>(all.get(a.subject)?.data.level??99)-(all.get(b.subject)?.data.level??99)).slice(0,size)}else list=shuffle(list).slice(0,size);
    const found=await api.subjects(list.map(a=>a.subject)),items=list.map(a=>found.get(a.subject)).filter(s=>s&&!s.data.hidden_at);if(id!==screen)return;
    if(!items.length)throw Error('WaniKani did not return these items.');
    const r=run=newRun({kind:'review',quiz:new Quiz(items),assignments:new Map(list.map(a=>[a.subject,a]))});await loadExtras(r,items);if(id!==screen||run!==r)return;question();
  }catch(e){if(id===screen)fail(e,startReviews)}
}
const synonyms=s=>run.materials.get(s.id)?.data.meaning_synonyms||[];
function question(){
  const r=run,q=r.quiz,c=q.current;if(!c)return finish();
  const s=c.item.subject,reading=c.part==='reading';r.warn='';r.typed='';r.close=false;r.asked=Date.now();r.tab=reading?'Reading':'Meaning';
  r.draw=()=>{
    const answered=q.result!==null;
    show(`<div class="row spread" style="margin-bottom:12px"><span class="mute">${q.finished.length+1} of ${q.total}${r.kind==='lesson'?' in this quiz':''}</span><span class="mute" id="wkSync" role="status"></span></div>
    <section class="hero flat k-${s.object}"><h1 class="ch" lang="ja" style="margin:0">${face(s)}</h1></section><p class="ask ${reading?'reading':''}">${kinds[s.object]} <b>${reading?'Reading':'Meaning'}</b></p>
    <input class="answer-box ${answered?q.result?'right':'wrong':''}" id="wkAnswer" aria-label="${reading?'Reading, in kana':'Meaning, in English'}" placeholder="${reading?'答え':'Your response'}" ${reading?'lang="ja"':''} autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" ${answered?'readonly':''}>
    <p class="say" id="wkSay" aria-live="polite">${esc(answered?q.result?r.close?'Correct, but check the spelling: '+mainMeaning(s):'Correct':'Not quite. You will see it again soon.':r.warn)}</p>
    <div class="row center"><button class="button go" id="wkNext">${answered?'Next':'Check'}</button>${answered?'<button class="button secondary" id="wkUndo">Undo</button>':''}</div>
    ${answered?`<div id="wkDetails" style="margin-top:28px"></div>`:''}
    ${r.kind==='review'&&!answered?'<div class="row center" style="margin-top:36px"><button class="text-link" id="wkWrap">Stop here and finish the ones I started</button></div>':''}${footer()}`);
    const input=$('wkAnswer');input.value=r.typed;status();
    input.oninput=e=>{if(q.result!==null)return;if(reading&&!e.isComposing){const end=input.selectionStart===input.value.length;if(end)input.value=toKana(input.value)}r.typed=input.value;if(r.warn){r.warn='';$('wkSay').textContent=''}};
    input.addEventListener('compositionend',()=>{r.typed=input.value});
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();check()}};
    $('wkNext').onclick=check;if($('wkUndo'))$('wkUndo').onclick=()=>{q.undo();r.typed='';r.asked=Date.now();r.draw()};
    if($('wkWrap'))$('wkWrap').onclick=()=>{q.wrapUp();toast(q.items.length?'Finishing the ones you started.':'Reviews finished.');question()};
    if(answered)r.refreshDetails();input.focus({preventScroll:true});
  };
  r.refreshDetails=()=>{const el=$('wkDetails');if(!el)return;if(!tabsFor(s).includes(r.tab))r.tab=tabsFor(s)[0];el.innerHTML=tabBar(s,r.tab)+`<div class="details">${details(s,r.tab)}</div>`;wireDetails(s,t=>{r.tab=t;r.refreshDetails()})};
  const check=()=>{
    if(q.result!==null){const done=q.next();if(done)save(done);window.scrollTo({top:0});return question()}
    if(reading)r.typed=toKana($('wkAnswer').value.trim(),true);
    const a=reading?checkReading(s,r.typed):checkMeaning(s,r.typed,synonyms(s));
    if(a.result==='warn'){r.warn=a.message;return r.draw()}
    q.answer(a.result==='right');r.close=!!a.close;if(r.kind==='review')api.addPace((Date.now()-r.asked)/1000*(hasReading(s)?2:1));
    if(reading&&q.result&&(r.kind==='review'?api.state()?.playReviews:api.state()?.playLessons))autoplay(s);r.draw();
  };
  r.draw();
}
function save(item){
  const a=run.assignments.get(item.subject.id);
  api.queue({kind:run.kind==='lesson'?'start':'review',assignment:a.id,stage:a.stage,meaning:item.wrong.meaning,reading:item.wrong.reading});send();
}
function finish(){
  const r=run,q=r.quiz,lesson=r.kind==='lesson';
  r.summary=()=>{
    const {reviews,lessonsToday,reviewsToday}=api.available(),unsent=api.outbox().length;
    const next=Math.min(api.state().batch,lessonsToday),buttons=`<div class="row" style="margin-top:20px">${reviewsToday&&!lesson?`<span class="mute" style="width:100%">${reviewsToday} left today</span><button class="button go" id="wkMore">Do ${reviewsToday===1?'it':'them'} now</button>`:lessonsToday?`<button class="button go" id="wkLearn">${next===1?'Next lesson':`${lesson?'Next':'Start'} ${words(next)} lessons`}</button>`:''}${unsent&&problem?'<button class="button secondary" id="wkSend">Send now</button>':''}${!reviewsToday&&reviews.length&&!lesson?'<button class="button secondary" id="wkExtra">Do more anyway</button>':''}<button class="button ${(reviewsToday&&!lesson)||lessonsToday?'secondary':'go'}" id="wkHome">Back to today</button></div>`;
    show(`<div class="narrow"><h1>${q.finished.length?lesson?'Lessons learned':plural(q.finished.length,'review')+' finished':'Nothing finished yet'}</h1><p class="mute" id="wkSync" role="status"></p>${buttons}<div class="list" style="margin:20px 0 28px">${q.finished.map(i=>{const a=r.assignments.get(i.subject.id),done=r.saved.get(a.id);return`<div><span class="row"><span class="chip k-${i.subject.object}"><b lang="ja">${face(i.subject)}</b></span> ${esc(mainMeaning(i.subject))}</span><span class="mute">${done?.refused?esc(done.refused):done?(lesson?'✓ Saved':`${esc(stageName(a.stage))} → <b style="color:var(--ink)">${esc(stageName(done.stage))}</b>`):problem?'Not sent yet':'Saving…'}</span></div>`}).join('')}</div>${footer()}</div>`);
    status();if(!problem&&!unsent&&$('wkSync'))$('wkSync').textContent=api.isSample()?'Sample account. Nothing was sent.':q.finished.length?'Everything is saved to WaniKani.':'';
    if($('wkMore'))$('wkMore').onclick=startReviews;if($('wkExtra'))$('wkExtra').onclick=startReviews;if($('wkLearn'))$('wkLearn').onclick=startLessons;if($('wkSend'))$('wkSend').onclick=send;$('wkHome').onclick=()=>go('today');
  };
  r.draw=r.refreshDetails=null;r.summary();
}

// ---- Lessons
export async function startLessons(){
  const id=begin();show('<p role="status">Getting your lessons…</p>');
  try{
    if(!api.isSample()){await api.flush();await api.refresh()}
    const {lessons,lessonsToday}=api.available(),s=api.state();if(id!==screen)return;if(!lessons.length)return hub();
    const all=await api.subjects(lessons.map(a=>a.subject)),items=lessons.map(a=>all.get(a.subject)).filter(x=>x&&!x.data.hidden_at).sort(lessonOrder).slice(0,Math.min(s.batch,lessonsToday||s.batch));if(id!==screen)return;
    if(!items.length)throw Error('WaniKani did not return these items.');
    const r=run=newRun({kind:'lesson',items,at:0,tab:null,assignments:new Map(lessons.map(a=>[a.subject,a]))});await loadExtras(r,items);if(id!==screen||run!==r)return;lesson();
  }catch(e){if(id===screen)fail(e,startLessons)}
}
function lesson(){
  const r=run,s=r.items[r.at],tabs=tabsFor(s);r.tab??=tabs[0];
  r.draw=()=>{
    const i=tabs.indexOf(r.tab),last=i===tabs.length-1,end=r.at===r.items.length-1;
    show(`<section class="hero k-${s.object}"><h1 class="ch" lang="ja" style="margin:0">${face(s)}</h1><p>${esc(mainMeaning(s))}</p></section>${tabBar(s,r.tab)}<div class="details" style="min-height:280px;align-content:start">${details(s,r.tab)}</div>
    <div class="row spread lesson-foot"><span class="mute">Lesson ${r.at+1} of ${r.items.length}, then a short quiz.</span><div class="row">${r.at||i?'<button class="button secondary" id="wkBack">Back</button>':''}<button class="button go" id="wkNext">${!last?'Next: '+tabs[i+1]:end?'Start the quiz':'Next lesson'}</button></div></div>${footer()}`);
    wireDetails(s,t=>{r.tab=t;r.draw()});
    $('wkNext').onclick=()=>{if(!last)r.tab=tabs[i+1];else if(!end){r.at++;r.tab=null;window.scrollTo({top:0});if(api.state()?.playLessons)autoplay(r.items[r.at]);return lesson()}else{r.quiz=new Quiz(r.items);window.scrollTo({top:0});return question()}r.draw();$('wkNext').focus({preventScroll:true})};
    if($('wkBack'))$('wkBack').onclick=()=>{if(i)r.tab=tabs[i-1];else{r.at--;r.tab=tabsFor(r.items[r.at]).at(-1);return lesson()}r.draw()};
  };
  r.refreshDetails=r.draw;r.draw();
}
export function leave(){screen++;run=null;audio?.pause();if(api.isSample())api.useSample(false)}
