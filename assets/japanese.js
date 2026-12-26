// Japanese listening and reading: what to watch, a guide for using Migaku in Chrome, and a short log.
// The time split follows Refold's published advice (https://refold.la/), in our own words.
import {read,write,esc,$} from './study-store.js';
const key='interview-helper-japanese-v1';
const load=()=>({place:null,minutes:45,pick:'rilakkuma',log:{},...read(key,{})});
let data=load();const save=()=>write(key,data);
const today=()=>localDate();

const migaku='Migaku',jp='Japanese subtitles listed',check='Check for Japanese subtitles';
export const library=[
  {kind:'Shows for Migaku',items:[
    {id:'rilakkuma',title:'Rilakkuma and Kaoru',about:'An office worker’s quiet home life with a lazy bear.',where:'Netflix',note:jp,url:'https://www.netflix.com/title/80196883'},
    {id:'goodmorning',title:'Good Morning Call',about:'Two students share a flat.',where:'Netflix',note:check,url:'https://www.justwatch.com/us/tv-show/good-morning-call'},
    {id:'komi',title:'Komi Can’t Communicate',about:'A shy girl tries to make 100 friends.',where:'Netflix',note:jp,url:'https://www.netflix.com/title/81228573'},
    {id:'makanai',title:'The Makanai',about:'Cooking in a Kyoto house.',where:'Netflix',note:check,url:'https://www.netflix.com/title/81325501'},
    {id:'aggretsuko',title:'Aggretsuko',about:'Office life, with heavy metal.',where:'Netflix',note:jp,url:'https://www.netflix.com/title/80198505'},
    {id:'terrace',title:'Terrace House: Opening New Doors',about:'Real, unscripted talk.',where:'Netflix',note:jp,url:'https://www.netflix.com/title/80212301'},
    {id:'spy',title:'SPY x FAMILY',about:'Harder. A pretend family with secrets.',where:'Netflix',note:jp,url:'https://www.netflix.com/title/81511410'}]},
  {kind:'Videos for Migaku',items:[
    {id:'shun',title:'Japanese with Shun',about:'Slow, clear talks about daily life.',where:'YouTube',url:'https://www.youtube.com/@JapanesewithShun'},
    {id:'peko',title:'peko peko vlog',about:'Daily life.',where:'YouTube',url:'https://www.youtube.com/@pekopeko_japanese'},
    {id:'atashinchi',title:'Atashin’chi',about:'Family comedy cartoon.',where:'YouTube',url:'https://www.youtube.com/channel/UCkwJXqFl-9VVvK9udYCFjMw'}]},
  {kind:'Shows without Migaku',open:true,items:[
    {id:'takagi',title:'Teasing Master Takagi-san',about:'The easiest show found.',where:'Crunchyroll',url:'https://www.justwatch.com/us/tv-show/teasing-master-takagi-san'},
    {id:'bocchi',title:'Bocchi the Rock!',about:'A shy guitarist joins a band.',where:'Crunchyroll',url:'https://www.justwatch.com/us/tv-show/bocchi-the-rock'},
    {id:'camp',title:'Laid-Back Camp',about:'Camping and food.',where:'Crunchyroll',url:'https://www.justwatch.com/us/tv-show/laid-back-camp'}]},
  {kind:'Listen while busy',open:true,items:[
    {id:'shunpod',title:'Japanese with Shun, the podcast',about:'Slow, clear talks. Plays on this page.',feed:'https://feeds.redcircle.com/e8ab057c-683d-4375-a197-2dcc42d4f851'},
    {id:'teppei',title:'Nihongo con Teppei for Beginners',about:'Short, friendly talks. Opens the podcast’s own site.',url:'https://nihongoconteppei.com/'}]},
  {kind:'Read',open:true,items:[
    {id:'ofuda',title:'三まいのおふだ',about:'Folk tale. Tadoku level 1.',url:'https://tadoku.org/japanese/book/47818/'},
    {id:'toshokan',title:'夜の図書館',about:'Short story. Tadoku level 2.',url:'https://tadoku.org/japanese/book/44313/'},
    {id:'tebukuro',title:'手ぶくろを買いに',about:'Classic children’s story. Tadoku level 3.',url:'https://tadoku.org/japanese/book/8325/'}]}];
const picks=library.filter(g=>!g.open).flatMap(g=>g.items);
const picked=()=>picks.find(p=>p.id===data.pick)||picks[0];
// Minutes out of 45: words (done with WaniKani and Migaku cards), pausing to look things up, just watching.
const places=[
  {answer:'I was lost most of the time',title:'Start with easier videos',text:'Skip the basics you already know. Use videos made for learners until simple sentences feel clear.',split:[15,30,0],pick:'shun'},
  {answer:'I got the story, but had to pause',title:'Start with shows and saved sentences',text:'Watch with Japanese subtitles and save sentences that have one new word.',split:[10,20,15],pick:'rilakkuma'},
  {answer:'I followed nearly all of it',title:'Start by dropping the help',text:'Watch more without pausing. Turning the subtitles off comes soon after.',split:[10,17,18],pick:'rilakkuma'}];
export function plan(place,minutes){const s=places[place??1].split,words=Math.round(minutes*s[0]/45),pause=Math.round(minutes*s[1]/45);return{words,pause,watch:minutes-words-pause}}
const partsOf=p=>[['Pause and look words up',p.pause+' min'],p.watch&&['Just watch',p.watch+' min']].filter(Boolean);

export function stop(){
  const p=plan(data.place,data.minutes),show=picked(),done=data.log[today()];
  if(data.place===null)return{id:'japanese',name:'Watch in Japanese',ja:'日本語',code:'JP',color:'#e5482d',time:'25 min',what:'Watch one easy episode, so we know where to start.',parts:[],action:'Start',link:['See all shows, videos and podcasts',()=>openLibrary()],done:!!done,start:startingPoint};
  return{id:'japanese',name:'Watch in Japanese',ja:'日本語',code:'JP',color:'#e5482d',time:p.pause+p.watch+' min',what:(show.where==='YouTube'?'Videos from ':'One episode of ')+show.title+'.',parts:partsOf(p),action:'Start watching',link:['Choose something else',()=>openLibrary()],done:!!done,start:guide};
}
const section=document.createElement('section');section.className='view';section.id='view-japanese';section.innerHTML='<div id="jpRoot"></div>';$('mainContent').append(section);
const show=html=>{go('japanese');$('jpRoot').innerHTML=html;window.scrollTo({top:0});const h=$('jpRoot').querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});document.title=h.textContent+' · Interview Helper'};
async function copy(button,text){
  try{await navigator.clipboard.writeText(text);button.textContent='✓ Link copied'}
  catch{const box=document.createElement('input');box.readOnly=true;box.value=text;box.setAttribute('aria-label','Link to copy');button.replaceWith(box);box.select()}
}
const chromeBox=item=>`<div class="soft" style="margin-top:20px"><h2>Open it in Chrome</h2><p style="margin:6px 0 16px">${migaku} only works there, so copy the link and paste it into Chrome.</p><div class="row"><button class="button go" id="jpCopy">Copy link</button><button class="button secondary" id="jpOther">Pick something else</button></div>${item.note===check?'<p class="mute small-text" style="margin:14px 0 0">Check that it has Japanese subtitles before you settle in.</p>':''}</div>`;

export function guide(){
  const item=picked(),p=plan(data.place,data.minutes),log=data.log[today()]||{},answers=[['Lost most of the time','That one is hard for now. Pick something easier next time.'],['The main story','Good level. Carry on with it.'],['Nearly everything','Next time, try part of it without subtitles.']];
  let mins=log.mins??null,how=log.how??null;const choices=[...new Set([15,25,p.pause+p.watch,p.pause+p.watch+10])].sort((a,b)=>a-b);
  show(`<div class="split"><div><h1>${esc(item.title)}</h1><p class="mute">${esc(item.where)}. ${esc(item.about)}</p>${chromeBox(item)}
  <h2 style="margin:32px 0 6px">While you watch</h2><div class="list">${[['Turn on Japanese subtitles','Migaku makes each word clickable.'],['Click a word you don’t know','You get its meaning, how it sounds and an explanation of the sentence.'],['Save sentences with one new word','Migaku makes the flashcard, with the sound and a picture. Around ten a day is plenty.'],p.watch&&['Then stop pausing',`For the last ${p.watch} minutes, just follow the story.`]].filter(Boolean).map(x=>`<div><span><b>${x[0]}</b><br><span class="mute">${x[1]}</span></span></div>`).join('')}</div></div>
  <aside><div class="soft" style="border-top:12px solid #e5482d"><h2>Today’s plan</h2><div class="parts">${partsOf(p).map(x=>`<span>${x[0]}</span><span class="mute">${x[1]}</span>`).join('')}</div><button class="text-link" id="jpPlan">Change my level or time</button></div>
  <h2 style="margin-top:28px">When you finish</h2><p class="mute" style="margin:4px 0 14px">How long did you watch?</p><div class="row" role="group" aria-label="Minutes watched">${choices.map(m=>`<button class="button secondary" data-mins="${m}">${m} min</button>`).join('')}</div>
  <p class="mute" style="margin:20px 0 14px">How much did you follow?</p><div class="stack" role="group" aria-label="How much you followed">${answers.map((a,i)=>`<button class="button secondary" data-how="${i}">${a[0]}</button>`).join('')}</div><p id="jpTip" role="status" style="margin:16px 0;min-height:28px"></p><button class="button go" id="jpDone">Done for today</button></aside></div>`);
  const draw=()=>{document.querySelectorAll('[data-mins]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mins)===mins));document.querySelectorAll('[data-how]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.how)===how));$('jpTip').textContent=how===null?'':answers[how][1];$('jpDone').disabled=mins===null||how===null};
  document.querySelectorAll('[data-mins]').forEach(b=>b.onclick=()=>{mins=Number(b.dataset.mins);draw()});document.querySelectorAll('[data-how]').forEach(b=>b.onclick=()=>{how=Number(b.dataset.how);draw()});draw();
  $('jpCopy').onclick=e=>copy(e.currentTarget,item.url);$('jpOther').onclick=()=>openLibrary();$('jpPlan').onclick=startingPoint;
  $('jpDone').onclick=()=>{data.log[today()]={mins,how,title:item.title};if(save()){toast('Saved.');go('today')}};
}
export function startingPoint(){
  let place=data.place,minutes=data.minutes;const item=picks[0],hours={45:'45 min',60:'1 hour',90:'1½ hours',110:'Almost 2 hours'};
  show(`<div class="narrow"><h1>Find your starting point</h1><p>You can read more than you can hear yet, so your WaniKani level can’t decide this alone. Watch one easy episode with Japanese subtitles, then answer.</p>
  <div class="soft" style="margin:20px 0 28px"><h2>${esc(item.title)}</h2><p class="mute" style="margin:4px 0 14px">${esc(item.where)}. ${esc(item.about)} ${migaku} only works in Chrome, so paste the link there.</p><button class="button secondary" id="jpCopy">Copy link</button></div>
  <h2 style="margin-bottom:14px">How did it go?</h2><div class="stack">${places.map((p,i)=>`<button class="button secondary" data-place="${i}">${p.answer}</button>`).join('')}</div>
  <h2 style="margin:28px 0 14px">Time for Japanese each day</h2><div class="row">${Object.entries(hours).map(([m,t])=>`<button class="button secondary" data-time="${m}">${t}</button>`).join('')}</div>
  <div class="soft" aria-live="polite" style="margin:28px 0 20px;border-top:12px solid #e5482d" id="jpResult"></div><button class="button go" id="jpSave">Use this plan</button><p class="mute small-text" style="margin-top:24px">Based on <a href="https://refold.la/" target="_blank" rel="noopener">Refold</a>, which starts at 45 minutes a day and builds up slowly. This site is not made by Refold.</p></div>`);
  const draw=()=>{document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.place)===place));document.querySelectorAll('[data-time]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.time)===minutes));$('jpSave').disabled=place===null;
    if(place===null){$('jpResult').innerHTML='<h2>Pick an answer</h2><p style="margin:6px 0 0">Your plan shows here.</p>';return}
    const d=places[place],p=plan(place,minutes);$('jpResult').innerHTML=`<h2>${d.title}</h2><p style="margin:6px 0 12px">${d.text}</p><p class="mute" style="margin:0">${minutes} min a day: ${p.words} on word cards, ${p.pause} pausing and looking things up${p.watch?`, ${p.watch} just watching`:''}.</p>`};
  document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{place=Number(b.dataset.place);draw()});document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>{minutes=Number(b.dataset.time);draw()});draw();
  $('jpCopy').onclick=e=>copy(e.currentTarget,item.url);
  $('jpSave').onclick=()=>{if(data.place!==place)data.pick=places[place].pick;data.place=place;data.minutes=minutes;if(save())guide()};
}
export function openLibrary(group=0){
  const g=library[group];
  show(`<h1>What do you feel like?</h1><div class="row" role="group" aria-label="Kind" style="margin:20px 0 26px">${library.map((x,i)=>`<button class="button secondary" data-group="${i}" aria-pressed="${i===group}">${x.kind}</button>`).join('')}</div>
  <div class="list">${g.items.map((x,i)=>`<div><span><b style="font-size:20px" ${group===4?'lang="ja"':''}>${esc(x.title)}</b><br><span class="mute">${esc([x.about,x.where&&x.where+'.',x.note&&x.note+'.'].filter(Boolean).join(' '))}</span></span>${g.open&&x.url?`<a class="button secondary" style="display:inline-flex;align-items:center" href="${esc(x.url)}" target="_blank" rel="noopener">Open</a>`:`<button class="button secondary" data-item="${i}">${x.feed?'Show episodes':'Choose'}</button>`}</div>`).join('')}</div><div id="jpEpisodes"></div>
  <p class="mute small-text" style="padding:16px 0;border-top:1px solid var(--line)">Roughly easiest first. What each service offers can change and differs by country.${group===3?' Listening while you do something else is a bonus, not part of your daily time.':''}</p>`);
  document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.group);openLibrary(n);document.querySelector(`[data-group="${n}"]`).focus()});
  document.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const x=g.items[Number(b.dataset.item)];if(x.feed)return episodes(x);data.pick=x.id;if(save())guide()});
}
async function episodes(item){
  const box=$('jpEpisodes');box.innerHTML='<p role="status" style="padding:16px 0">Getting the newest episodes…</p>';
  try{
    const r=await fetch(item.feed,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error();const xml=new DOMParser().parseFromString(await r.text(),'text/xml');
    const list=[...xml.querySelectorAll('item')].slice(0,8).map(x=>({title:x.querySelector('title')?.textContent,url:x.querySelector('enclosure')?.getAttribute('url')})).filter(x=>x.title&&/^https:/.test(x.url));if(!list.length)throw Error();
    if(!box.isConnected)return;box.innerHTML=`<h2 style="margin:20px 0 12px">Newest episodes</h2><div class="list">${list.map(x=>`<div style="grid-template-columns:minmax(0,1fr)"><b lang="ja">${esc(x.title)}</b><audio controls preload="none" src="${esc(x.url)}"></audio></div>`).join('')}</div>`;
    box.querySelectorAll('audio').forEach(a=>a.onplay=()=>box.querySelectorAll('audio').forEach(b=>{if(b!==a)b.pause()}));
  }catch{box.innerHTML='<p class="problem">The episodes could not be loaded. Check your connection and try again.</p>'}
}
export function leave(){document.querySelectorAll('#jpRoot audio').forEach(a=>a.pause())}
