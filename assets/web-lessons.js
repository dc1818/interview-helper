// Web development lessons: learn it, write it, say it. Content is in web-lessons-data.js.
import {read,write,esc,$} from './study-store.js';
import {webLessons,solutionFiles} from './web-lessons-data.js';
import {program,pageDocument,readResults,reactDocument,compileReact,babelFile} from './lesson-runner.js';
const key='interview-helper-web-lessons-v1';let saved=read(key,{});
const section=document.createElement('section');section.className='view';section.id='view-lesson';section.innerHTML='<div id="lessonRoot"></div>';$('mainContent').append(section);
const root=$('lessonRoot'),save=()=>write(key,saved);
const find=title=>webLessons.find(l=>l.title===title);
export const hasLesson=title=>!!find(title);
let now=null,stopRunning=null;
const record=()=>saved[now.lesson.title]??={part:0,files:{},tries:0,passed:false,reason:''};
const inline=s=>esc(s);
const focusTop=()=>{window.scrollTo({top:0});const h=root.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});document.title=now?now.lesson.title+' · Interview Helper':document.title};

export function openLesson(title,done){
  leave();go('lesson');const lesson=find(title);now={lesson,done};if(!lesson)return notWritten(title,done);
  const r=record();if(r.finished){r.part=0;r.finished=false}draw();
}
function shell(body){
  const l=now.lesson,n=l.steps.length,part=Math.min(record().part,n+1),stage=part<n?0:part-n+(0);
  const names=[['Learn','学ぶ'],['Write it','書く'],['Say it','話す']];
  root.innerHTML=`<h1>${esc(l.title)}</h1><p class="mute">${esc(l.why)}</p><div class="study-steps lesson-parts">${names.map(([a,b],i)=>`<button class="${(part<n?0:stage+1)===i?'active':''}" data-part="${i?n+i-1:0}">${a} <span lang="ja">${b}</span></button>`).join('')}</div>${body}`;
  root.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>jump(Number(b.dataset.part)));
}
function jump(part){stopRunning?.();record().part=part;save();draw();focusTop()}
function draw(){const l=now.lesson,part=record().part;if(part<l.steps.length)step(l.steps[part],part);else if(part===l.steps.length)task();else say()}

function step(s,i){
  const n=now.lesson.steps.length;let chosen=null;
  const show=()=>{
    shell(`<div class="narrow"><p class="mute">${i+1} of ${n}</p><p class="lesson-say">${inline(s.say)}</p>${s.code?`<pre class="lesson-code">${esc(s.code)}</pre>`:''}
    <h2 style="margin:24px 0 14px">${esc(s.ask||'What does this print?')}</h2><div class="stack" role="group" aria-label="Answers">${s.options.map((o,j)=>`<button class="button secondary choice ${chosen===null?'':j===s.answer?'right':j===chosen?'wrong':''}" data-answer="${j}" ${chosen===null?'':'disabled'}>${esc(o)}</button>`).join('')}</div>
    <div role="status">${chosen===null?'':`<p class="soft" style="margin:20px 0"><b>${chosen===s.answer?'Yes.':'Not quite.'}</b> ${inline(s.because)}</p>`}</div>${s.react&&chosen!==null?'<p class="mute" style="margin:0">Try it yourself:</p><div id="lessonPage" class="small-page"></div>':''}
    <div class="row" style="margin-top:20px">${chosen!==null?`<button class="button go" id="lessonNext">${i+1<n?'Next':'Now write it'}</button>`:''}${i?'<button class="button secondary" id="lessonBack">Back</button>':''}${chosen===null?'<button class="text-link" id="lessonSkip">I know this. Go to the exercise</button>':''}</div></div>`);
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.answer);show();$('lessonNext').focus();if(s.react)runPage({react:true,checks:[]},{'App.jsx':s.code}).then(x=>{if(x.error&&$('lessonPage'))$('lessonPage').textContent=x.error})});
    if($('lessonNext'))$('lessonNext').onclick=()=>jump(i+1);if($('lessonBack'))$('lessonBack').onclick=()=>jump(i-1);if($('lessonSkip'))$('lessonSkip').onclick=()=>jump(n);
  };show();
}

function task(){
  const l=now.lesson,t=l.task,r=record(),names=Object.keys(t.files);let tab=names[0];
  const files=()=>({...t.files,...r.files}),page=t.page;
  shell(`<p class="lesson-say" style="max-width:820px">${inline(t.goal)}</p>
  <div class="lesson-work ${page?'with-page':''}"><div>${names.length>1?`<div class="tabs" role="group" aria-label="Files">${names.map(n=>`<button data-file="${n}" aria-pressed="${n===tab}">${n}</button>`).join('')}</div>`:`<p class="mute" style="margin-bottom:8px">${names[0]}</p>`}
  <textarea id="lessonCode" class="code-editor" aria-label="Code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
  <div class="row" style="margin-top:14px"><button class="button go" id="lessonRun">Check it</button><button class="button secondary" id="lessonReset">Start over</button></div></div>
  <div><div id="lessonResults" role="status"><p class="mute">${r.passed?'You passed this before. You can go on, or try it again.':`${t.checks.length} checks run when you press the button.`}</p></div><pre id="lessonOutput" class="lesson-code" hidden aria-label="What your code printed"></pre><div id="lessonPage"></div>
  <details class="study-hint"><summary>Show a hint</summary><p>${inline(t.hint)}</p></details><details class="study-hint" id="lessonSolution" ${r.tries<2&&!r.passed?'hidden':''}><summary>Show one answer</summary>${Object.entries(solutionFiles(l)).filter(([n,c])=>c!==t.files[n]).map(([n,c])=>`<p class="mute">${n}</p><pre class="lesson-code">${esc(c)}</pre>`).join('')}</details></div></div>
  <div class="row lesson-foot"><button class="button go" id="lessonNext" ${r.passed?'':'hidden'}>Now say it</button></div>`);
  const box=$('lessonCode');box.value=files()[tab];
  box.oninput=()=>{r.files[tab]=box.value;if(r.passed){r.passed=false;$('lessonNext').hidden=true}save()};
  // Tab indents; Escape then Tab leaves the editor.
  let escape=false;box.onkeydown=e=>{if(e.key==='Escape'){escape=true;return}if(e.key==='Tab'&&!e.shiftKey&&!escape){e.preventDefault();box.setRangeText('  ',box.selectionStart,box.selectionEnd,'end');box.oninput()}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('lessonRun').click()}if(e.key!=='Tab')escape=false};
  root.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>{tab=b.dataset.file;box.value=files()[tab];root.querySelectorAll('[data-file]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('lessonReset').onclick=()=>{if(!confirm('Replace your code with the starting code?'))return;r.files={};r.passed=false;save();task()};
  $('lessonNext').onclick=()=>jump(l.steps.length+1);
  $('lessonRun').onclick=async()=>{
    const button=$('lessonRun'),used=JSON.stringify(files());button.disabled=true;$('lessonResults').innerHTML='<p>Checking…</p>';$('lessonOutput').hidden=true;
    const result=await (page?runPage(t,files()):runCode(program(t,files())));if(!button.isConnected)return;button.disabled=false;
    const list=result.results||[],good=list.length===t.checks.length&&list.every(x=>x[1]===null)&&used===JSON.stringify(files());
    $('lessonResults').innerHTML=`${result.error?`<p class="problem">${esc(result.error)}</p>`:''}${list.map(([name,no])=>`<div class="test-result ${no===null?'passed':'failed'}"><strong>${no===null?'✓':'×'} ${esc(name)}</strong>${no&&no!=='Not yet.'?`<div>${esc(no)}</div>`:''}</div>`).join('')}${good?'<p><b>All checks passed.</b></p>':''}`;
    if(result.output?.trim()){$('lessonOutput').hidden=false;$('lessonOutput').textContent=result.output}
    r.passed=good;if(!good)r.tries++;save();$('lessonNext').hidden=!good;if(r.tries>=2||good)$('lessonSolution').hidden=false;if(good)$('lessonNext').focus({preventScroll:true});
  };
}
function runCode(code){return new Promise(resolve=>{
  const frame=document.createElement('iframe');frame.hidden=true;frame.sandbox='allow-scripts';frame.src='assets/js-runner-frame.html';
  const end=r=>{clearTimeout(timer);removeEventListener('message',hear);frame.remove();stopRunning=null;resolve(r)};
  const hear=e=>{if(e.source!==frame.contentWindow)return;if(e.data.type==='frame-ready')frame.contentWindow.postMessage({type:'run',code},'*');if(e.data.type==='result')end({error:e.data.error,...readResults(e.data.output)})};
  const timer=setTimeout(()=>end({error:'Stopped after 8 seconds. Look for a loop that never ends, or a promise that never finishes.'}),8000);
  stopRunning=()=>end({});addEventListener('message',hear);document.body.append(frame);
})}
let babel;
const loadBabel=()=>babel??=new Promise((ok,no)=>{const s=document.createElement('script');[s.src,s.integrity]=babelFile;s.crossOrigin='anonymous';s.onload=()=>ok(window.Babel);s.onerror=()=>{babel=null;s.remove();no(Error('The React tools could not be loaded. Check your internet connection and try again.'))};document.head.append(s)});
async function runPage(t,files){
  if(!t.react)return framePage(checks=>pageDocument({...t,checks},files),t);
  try{const compiled=compileReact(await loadBabel(),files['App.jsx']),parts=[...files['App.jsx'].matchAll(/export\s+(?:function|const|class)\s+(\w+)/g)].map(m=>m[1]);return await framePage(checks=>reactDocument({...t,parts,checks},compiled),t)}
  catch(e){return{error:String(e.message).replace(/^\/?App\.jsx: /,'')}}
}
function framePage(document_,t){return new Promise(resolve=>{
  const make=()=>{const f=document.createElement('iframe');f.title='Your page';f.sandbox='allow-scripts allow-forms';return f},frame=make();
  const end=r=>{clearTimeout(timer);removeEventListener('message',hear);stopRunning=null;resolve(r)};
  const hear=e=>{if(e.source!==frame.contentWindow||e.data.type!=='lesson-page')return;
    // Show a fresh copy to play with, without what the checks typed.
    const fresh=make();if(t.checks.length){fresh.srcdoc=document_([]);frame.replaceWith(fresh)};end({error:e.data.error,results:e.data.results})};
  const timer=setTimeout(()=>{frame.remove();end({error:'Stopped after 8 seconds. Look for a loop that never ends.'})},t.react?20000:8000);
  stopRunning=()=>end({});addEventListener('message',hear);const place=$('lessonPage');if(!place)return end({});frame.srcdoc=document_(t.checks);place.replaceChildren(frame);
})}

function say(){
  const l=now.lesson,r=record();let open=false;
  shell(`<div class="narrow"><p class="mute">Answer out loud first, as if someone asked you in an interview.</p><h2 style="margin:12px 0 16px;font-size:26px">${esc(l.question)}</h2>
  <label for="lessonReason" class="mute">Notes, if they help</label><textarea id="lessonReason" style="margin-top:8px">${esc(r.reason)}</textarea><div id="lessonAnswer"></div>
  <div class="row" style="margin-top:20px"><button class="button go" id="lessonShow">Compare your answer</button></div>
  <p class="small-text" style="margin-top:32px">Want to read more? <a href="${esc(l.url)}" target="_blank" rel="noopener">The Odin Project lesson</a> and <a href="${esc(l.more)}" target="_blank" rel="noopener">the reference</a>. You don’t need them to finish.</p></div>`);
  $('lessonReason').oninput=()=>{r.reason=$('lessonReason').value;save()};
  $('lessonShow').onclick=()=>{
    if(!open){open=true;$('lessonAnswer').innerHTML=`<div class="soft" style="margin-top:20px"><p class="mute" style="margin:0 0 6px">One good answer</p><p style="margin:0">${inline(l.answer)}</p></div>${r.card?'':'<label class="row" style="margin-top:16px"><input type="checkbox" id="lessonCard" checked> Ask me this again in my cards</label>'}`;$('lessonShow').textContent=r.passed?'Finish lesson':'Go to the exercise';return}
    if(!r.passed)return jump(l.steps.length);
    if($('lessonCard')?.checked&&!r.card)r.card=Study.addCard(l.question,l.answer,'Software');
    r.finished=true;save();now.done();
  };
}

function notWritten(title,done){
  const l=odinLessons.find(x=>x.title===title);now=null;
  root.innerHTML=`<div class="narrow"><h1>${esc(title)}</h1><p>This lesson isn’t on the site yet. Until it is, use the course page and mark it here when you finish.</p><div class="row" style="margin-top:20px"><a class="button secondary" style="display:inline-flex;align-items:center" href="${esc(l.url)}" target="_blank" rel="noopener">Open the course</a><button class="button secondary" id="lessonMark">I finished it</button></div></div>`;
  $('lessonMark').onclick=done;
}
/** Every lesson in order. Ticking one says you already know it; the day's lesson is the first without a tick. */
export function openList(){
  leave();go('lesson');now=null;
  root.innerHTML=`<h1>Web development</h1><p>Tick anything you already know. Each day opens the first lesson without a tick: React on Monday, Wednesday and Friday, and the others on Tuesday, Thursday and Saturday.</p>${odinStages.map((s,i)=>`<h2 style="margin:28px 0 6px">${esc(s[0])}</h2><div class="list web-list">${odinLessons.map((l,j)=>l.stage!==i?'':`<div><label class="row"><input type="checkbox" data-know="${j}" ${odinState.done[j]?'checked':''}> <span>${esc(l.title)}</span></label>${hasLesson(l.title)?`<button class="button secondary small" data-open="${j}">Open</button>`:'<span class="mute small-text">Not written yet</span>'}</div>`).join('')}</div>`).join('')}`;
  root.querySelectorAll('[data-know]').forEach(b=>b.onchange=()=>{odinState.done[b.dataset.know]=b.checked;persistOdin()});
  root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openLesson(odinLessons[b.dataset.open].title,()=>{odinState.done[b.dataset.open]=true;persistOdin();toast('Lesson finished.');openList()}));
  window.scrollTo({top:0});
}
export function leave(){stopRunning?.();now=null}
