// Lessons: learn it, write it, say it. Content is in web-lessons-data.js and technique-lessons-data.js.
import {read,write,esc,$} from './study-store.js';
import {webLessons,solutionFiles} from './web-lessons-data.js';
import {gapLessons} from './web-gaps-data.js';
import {serverLessons} from './server-lessons-data.js';
import {checkTypes,compilerFile,libraryFiles} from './type-check.js';
import {techniqueLessons} from './technique-lessons-data.js';
import {topicLessons,topicPlan} from './topic-lessons-data.js';
import {otherRows,sqlJob,sqlTip,tablesHtml} from './sql-tasks.js';
import {python,pythonTip} from './algorithm-problems.js';
import {lessonHelp} from './help-links.js';
import {desk,deskTop,columns,wireDesk,editor,keys} from './desk.js';
import * as returning from './lesson-reviews.js';
import {program,serverProgram,readPage,needsSql,sqlFile,pageDocument,readResults,reactDocument,compileReact,babelFile,librariesFor,showValue} from './lesson-runner.js';
const key='interview-helper-web-lessons-v1';let saved=read(key,{});
const section=document.createElement('section');section.className='view';section.id='view-lesson';section.innerHTML='<div id="lessonRoot"></div>';$('mainContent').append(section);
const root=$('lessonRoot'),save=()=>write(key,saved);
const find=title=>[...webLessons,...serverLessons,...gapLessons,...techniqueLessons,...topicLessons].find(l=>l.title===title);
export const hasLesson=title=>!!find(title);
/** True once a lesson has been finished, even if it is open again. */
export const known=title=>!!(saved[title]?.known||saved[title]?.finished);
export function markKnown(title){(saved[title]??={part:0,files:{},tries:0,passed:false,reason:''}).known=true;save()}
let now=null,stopRunning=null;
// An exercise that comes back has its own record, so the first solution stays as it was.
const again='again: ',nameOf=()=>(now.again?again:'')+now.lesson.title;
const record=()=>saved[nameOf()]??={part:0,files:{},tries:0,passed:false,reason:''};
const returnKey='interview-helper-lesson-reviews-v1';let returns=read(returnKey,{});
const keepReturns=next=>{if(next!==returns){returns=next;write(returnKey,returns)}};
/** The exercise that has waited longest, or null. Lessons finished before there were reviews get their first date here. */
export function dueLesson(){
  const today=localDate();for(const [t,r] of Object.entries(saved))if(r.finished&&!returns[t])keepReturns(returning.finished(returns,t,today,!r.tries));
  const t=Object.keys(returns).filter(t=>find(t)&&returns[t].due&&returns[t].due<=today).sort((a,b)=>returns[a].due<returns[b].due?-1:1)[0];
  return t?{title:t,pressing:returning.pressing(returns[t],today)}:null;
}
/** Write it again with an empty editor, then say it aloud. Going back to the explanation or the answer counts as help. */
export function repeatLesson(title,done){
  leave();go('lesson');const lesson=find(title);now={lesson,again:true,done:()=>{
    const alone=!saved[again+title]?.helped;delete saved[again+title];save();keepReturns(returning.again(returns,title,localDate(),alone));const r=returns[title];
    toast((alone?'Done from memory. ':'Good practice. ')+(r.known?'You know this one now, so it won’t come back.':`It comes back in ${returning.gaps[r.step]} days.`));done();
  }};
  const r=record();if(!r.begun){r.begun=true;r.part=lesson.steps.length;save()}draw();
}
/** Finished lessons with their question, for the mock interview. */
export const finishedLessons=()=>Object.keys(saved).filter(t=>saved[t].finished).map(find).filter(Boolean).map(l=>({title:l.title,question:l.question,answer:l.answer,story:!!l.task.story}));
export const inline=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>');
const steps=list=>list.map(x=>Array.isArray(x)?`<li>${inline(x[0])}<ul>${x[1].map(y=>`<li>${inline(y)}</li>`).join('')}</ul></li>`:`<li>${inline(x)}</li>`).join('');
/** What to do, in order, and what it looks like when it works. */
const instructions=t=>`<p class="lesson-say">${inline(t.goal)}</p>`+columns(tablesHtml(t.tables),`<h2>What to do</h2><ol>${steps(t.todo)}</ol>${t.note?`<p class="mute">${inline(t.note)}</p>`:''}`,`${t.example?`<h2>When it works</h2><pre class="lesson-code">${esc(t.example).replace(/(\/\/|#) .*$/gm,'<span class="gives">$&</span>')}</pre>`:''}${t.look?`<h2>${esc(t.lookTitle||'When it works')}</h2>${t.lookCode?`<pre class="lesson-code">${esc(t.look[0])}</pre>`:`<ul>${steps(t.look)}</ul>`}`:''}`);
const wordList=l=>`<dl class="desk-words">${l.words.map(([a,b])=>`<dt>${inline(a)}</dt><dd>${inline(b)}</dd>`).join('')}</dl>`;
/** The tabs above an exercise: [tabs, panes]. */
function taskPanes(l,answer,hidden){
  return[[['question','What to do'],...l.words?[['words','Words <span lang="ja">用語</span>']]:[],['help','Help links'],['hint','Hint'],['answer',l.task.story?'Example':'One answer',hidden]],{question:instructions(l.task),...l.words?{words:wordList(l)}:{},
    help:`<p>${l.task.story?'Not sure what to write?':'Stuck on the syntax?'} These lessons open in a new tab. What you wrote stays here.</p><ul class="help-links">${lessonHelp(l).map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul>`,hint:`<p>${inline(l.task.hint)}</p>`,answer:`<div id="lessonSolution">${answer}</div>`}];
}
/** Say an error in plain words, and keep the original for looking up. */
function explain(error,code){
  let m;if(m=error.match(/^ReferenceError: (\S+) is not defined/))return`There is nothing called ${m[1]}. Is it written yet, and spelled the same way?`;
  if(m=error.match(/^TypeError: Cannot (?:read|set) properties of (?:undefined|null) \((?:reading|setting) '(.+?)'\)/)){const made=code.match(/= (\w+)\(/)?.[1];return made&&code.includes('.'+m[1])?`${made} gave nothing back, so there is no .${m[1]} to use. It has to return an object.`:`The code used .${m[1]} on something that doesn’t exist. Look at each place where you wrote .${m[1]}.`}
  if(m=error.match(/^TypeError: (\S+) is not a function/))return`${m[1]} doesn’t exist yet, or it isn’t a function.`;
  if(m=error.match(/^TypeError: (\S+) is not a constructor/))return`${m[1]} isn’t a class yet.`;
  return'';
}
/** One check: what was run or done, what it should give, what the code gave, and advice. */
export const resultRow=({name,ok,code,did,more='',want,got,tip,mine='Your code gave'},open)=>`<details class="test-result ${ok?'passed':'failed'}" ${open?'open':''}><summary><strong>${ok?'✓':'×'} ${esc(name)}</strong></summary>
    ${code?`<p class="mute">We ran</p><pre class="lesson-code">${esc(code)}</pre>`:`<p class="mute">What we did</p><p>${esc(did)}</p>${more}`}
    <dl><dt>It should give</dt><dd>${esc(want)}</dd><dt>${mine}</dt><dd class="${ok?'':'off'}">${esc(got)}</dd></dl>${tip?`<p class="tip">${esc(tip)}</p>`:''}</details>`;
export function checkRow(c,r,open,call,tables){
  if(call==='sql')return resultRow({name:c.name,ok:r.ok,did:c.did,more:otherRows(tables,c.rows),want:c.want,got:r.error?.replace(/^\w+: /,'')||r.text,tip:r.ok?'':sqlTip(r.error)||c.tip?.(r.text||'')||(r.text==='nothing written yet'?'Write your SQL in the box, then check it again.':''),mine:'Yours gave'},open);
  if(call)return resultRow({name:c.name,ok:r.ok,code:c.show||call+'('+c.args.map(python).join(', ')+')',want:python(c.expected),got:r.error?r.error+(r.line?' (line '+r.line+')':''):r.got,tip:r.ok?'':pythonTip({error:r.error,actual:r.got,expected:python(c.expected)},call)},open);
  const code=!c.did,want=c.ok||(c.did&&typeof c.want==='string')?c.want:showValue(c.want);
  const tip=r.ok?'':r.error?explain(r.error,code?c.run:'')||c.tip?.('')||'':c.tip?.(r.got)||(r.got!=='undefined'?'':code&&!c.run.endsWith(')')?`${c.run.split('\n').pop()} hasn’t been set.`:'undefined means nothing came back. Is a return missing?');
return resultRow({name:c.name,ok:r.ok,code:code&&c.run,did:c.did,want,got:r.error?.replace(/^Error: /,'')||r.got,tip},open);
}
const focusTop=()=>{window.scrollTo({top:0});const h=root.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});document.title=now?now.lesson.title+' · Interview Helper':document.title};

/** skip: [label, what to do], for someone who already knows the topic. */
export function openLesson(title,done,skip){
  leave();go('lesson');const lesson=find(title);now={lesson,done,skip};if(!lesson)return notWritten(title,done);
  const r=record();if(r.finished){r.part=0;r.finished=false}draw();
}
const partNames=[['Learn','学ぶ'],['Write it','書く'],['Say it','話す']];
/** The title, the three parts, and for an exercise its tabs. The explanation of why it matters stands above the first part only. */
function shell(body,tabs=[],framed=false){
  const l=now.lesson,n=l.steps.length,part=Math.min(record().part,n+1),stage=part<n?0:part-n+1;
  const parts=`<div class="lesson-parts" role="group" aria-label="Parts of this lesson">${partNames.map(([a,b],i)=>`<button class="${stage===i?'active':''}" ${stage===i?'aria-current="step"':''} data-part="${i?n+i-1:0}">${a} <span lang="ja">${b}</span></button>`).join('')}</div>`;
  root.innerHTML=`${deskTop(l.title,'',tabs,parts)}${now.again?'<p class="mute">You wrote this before. Try it again from memory.</p>':stage?'':`<p class="mute">${esc(l.why)}</p>`}${body}${l.words&&!framed?`<details class="study-hint lesson-words" ${now.words?'open':''}><summary>Words to know <span lang="ja">用語</span></summary>${wordList(l)}</details>`:''}${now.skip?`<p class="lesson-leave"><button class="text-link" id="lessonLeave">${esc(now.skip[0])}</button></p>`:''}`;
  root.querySelector('.lesson-words')?.addEventListener('toggle',e=>{if(now)now.words=e.target.open});
  if(now.skip)$('lessonLeave').onclick=()=>{const f=now.skip[1];stopRunning?.();f()};
  root.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>jump(Number(b.dataset.part)));
}
/** Two panels of the same height, for reading on the left and answering on the right. */
const pair=(left,right,foot)=>`<div class="desk-pair"><section class="desk-panel"><div class="desk-scroll">${left}</div></section><section class="desk-panel"><div class="desk-scroll">${right}</div>${foot?`<div class="desk-foot">${foot}</div>`:''}</section></div>`;
function jump(part){stopRunning?.();const r=record();r.part=part;if(now.again&&part<now.lesson.steps.length&&!r.passed)r.helped=true;save();draw();focusTop()}
function draw(){const l=now.lesson,part=record().part;if(part<l.steps.length)step(l.steps[part],part);else if(part===l.steps.length)task();else say()}

function step(s,i){
  const n=now.lesson.steps.length;let chosen=null;
  const show=()=>{
    shell(pair(`<p class="mute">${i+1} of ${n}</p><p class="lesson-say">${inline(s.say)}</p>${tablesHtml(s.tables)}${s.code?`<pre class="lesson-code">${esc(s.code)}</pre>`:''}`,
    `<h2>${inline(s.ask||(s.sql?'What does the last query return?':'What does this print?'))}</h2><div class="stack" role="group" aria-label="Answers">${s.options.map((o,j)=>`<button class="button secondary choice ${chosen===null?'':j===s.answer?'right':j===chosen?'wrong':''}" data-answer="${j}" ${chosen===null?'':'disabled'}>${esc(o)}</button>`).join('')}</div>
    <div role="status">${chosen===null?'':`<p class="desk-because"><b>${chosen===s.answer?'Yes.':'Not quite.'}</b> ${inline(s.because)}</p>`}</div>${s.react&&chosen!==null?'<p class="mute" style="margin:0">Try it yourself:</p><div id="lessonPage" class="small-page"></div>':''}`,
    `${chosen!==null?`<button class="button" id="lessonNext">${i+1<n?'Next':'Now write it'}</button>`:''}${i?'<button class="button secondary" id="lessonBack">Back</button>':''}${chosen===null?'<button class="text-link" id="lessonSkip">I know this. Go to the exercise</button>':''}`));
    root.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.answer);show();$('lessonNext').focus();if(s.react)runPage({react:true,checks:[]},{'App.jsx':s.code}).then(x=>{if(x.error&&$('lessonPage'))$('lessonPage').textContent=x.error})});
    if($('lessonNext'))$('lessonNext').onclick=()=>jump(i+1);if($('lessonBack'))$('lessonBack').onclick=()=>jump(i-1);if($('lessonSkip'))$('lessonSkip').onclick=()=>jump(n);
  };show();
}

/** The learner writes about themselves. Only simple things are checked, and the page says so. */
function storyTask(){
  const l=now.lesson,t=l.task,r=record(),values=()=>Object.fromEntries(t.story.map(([k])=>[k,r.files[k]||'']));
  const [tabs,panes]=taskPanes(l,`<p class="mute">This person is made up. Use your own story.</p>${t.story.map(([k,label])=>`<p><b>${esc(label)}:</b> ${esc(t.solution[k])}</p>`).join('')}`,false);
  shell(desk(panes,{head:'<b>Your text</b>',body:`<div class="desk-scroll">${t.story.map(([k,label,ask])=>`<label for="story-${k}"><b>${esc(label)}</b><br><span class="mute">${esc(ask)}</span></label><textarea id="story-${k}" data-story="${k}" class="story-part">${esc(r.files[k]||'')}</textarea>`).join('')}</div>`,foot:`<button class="button" id="lessonRun">Check it</button><button class="button" id="lessonNext" ${r.passed?'':'hidden'}>Now say it</button>`},
  {head:'<b>Result</b>',body:`<div id="lessonResults" role="status"><p class="mute">${r.passed?'You passed this before. You can go on, or change it.':'We count words and look for a few simple things.'}</p></div>`}),tabs,true);wireDesk(root);
  root.querySelectorAll('[data-story]').forEach(x=>x.oninput=()=>{r.files[x.dataset.story]=x.value;if(r.passed){r.passed=false;$('lessonNext').hidden=true}save()});
  $('lessonNext').onclick=()=>jump(l.steps.length+1);
  $('lessonRun').onclick=()=>{
    const list=t.checks.map(c=>{const got=c.got(values());return{name:c.name,did:c.did,want:c.want,got,ok:got===c.want,tip:got===c.want?'':c.tip}}),passed=list.filter(x=>x.ok).length,first=list.findIndex(x=>!x.ok),good=first<0;
    $('lessonResults').innerHTML=`<p class="check-count"><b>${good?`All ${passed} checks passed.`:`${passed} of ${list.length} checks passed.`}</b>${good?'':' Start with the open one. Click any other to see it.'}</p>${list.map((x,i)=>resultRow({...x,mine:'Yours'},i===first)).join('')}`;
    r.passed=good;if(!good)r.tries++;save();$('lessonNext').hidden=!good;if(good)$('lessonNext').focus({preventScroll:true});else $('lessonResults').scrollIntoView({block:'nearest'});
  };
}
function task(){
  if(now.lesson.task.story)return storyTask();
  const l=now.lesson,t=l.task,r=record(),names=Object.keys(t.files),answer=solutionFiles(l);let tab=names.find(n=>answer[n]!==t.files[n])||names[0]; // open the file that has to change
  const files=()=>({...t.files,...r.files}),page=t.page,call=t.sql?'sql':t.python&&t.starter.match(/def (\w+)/)[1];
  const [tabs,panes]=taskPanes(l,Object.entries(answer).filter(([n,c])=>c!==t.files[n]).map(([n,c])=>`<p class="mute">${n}</p><pre class="lesson-code">${esc(c)}</pre>`).join(''),r.tries<2&&!r.passed),shows=page||t.server;
  const file=(attribute,list,on)=>`<div class="tabs" role="group" aria-label="${attribute==='file'?'Files':'Result'}">${list.map(([id,name])=>`<button data-${attribute}="${id}" aria-pressed="${id===on}">${name}</button>`).join('')}</div>`;
  shell(desk(panes,{head:names.length>1?file('file',names.map(n=>[n,n]),tab):`<b>${names[0]}</b>`,body:'<textarea id="lessonCode" class="code-editor" aria-label="Code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>',
    foot:`<button class="button" id="lessonRun">Check it</button><button class="button secondary" id="lessonReset">Start over</button><button class="button" id="lessonNext" ${r.passed?'':'hidden'}>Now say it</button>${keys}`},
  {head:shows?file('show',[['checks','<span id="lessonCount">Result</span>'],['page',t.server?'What your server sends':'Your page']],'checks'):'<b>Result</b>',
    body:`<div id="lessonChecks"><div id="lessonResults" role="status"><p class="mute">${r.passed?'You passed this before. You can go on, or try it again.':'Press Check it whenever you like. You’ll see what we tried, what it should give, and what your code gave.'}</p></div><div id="lessonPrinted" hidden><p class="mute">What your code printed with ${t.python?'print':'console.log'} during the checks</p><pre id="lessonOutput" class="lesson-code"></pre></div></div><div id="lessonPage" ${shows?'hidden':''}><p class="mute">Press Check it to see it here.</p></div>`}),tabs,true);
  wireDesk(root,id=>{if(id==='answer'&&now.again&&!r.passed){r.helped=true;save()}});
  // The page is only laid out while it is visible, so it is shown while the checks use it.
  const show=id=>{if(!shows)return;$('lessonChecks').hidden=id!=='checks';$('lessonPage').hidden=id!=='page';root.querySelectorAll('[data-show]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===id))};
  root.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>show(b.dataset.show));
  const box=$('lessonCode'),number=editor(box,{indent:t.python?'    ':'  ',run:()=>{if(!$('lessonRun').disabled)$('lessonRun').click()}}),showFile=()=>{box.value=files()[tab];box.readOnly=!!t.fixed?.includes(tab);number()};showFile();
  box.oninput=()=>{r.files[tab]=box.value;if(r.passed){r.passed=false;$('lessonNext').hidden=true}save()};
  root.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>{tab=b.dataset.file;showFile();root.querySelectorAll('[data-file]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('lessonReset').onclick=()=>{if(!confirm('Replace your code with the starting code?'))return;r.files={};r.passed=false;save();task()};
  $('lessonNext').onclick=()=>jump(l.steps.length+1);
  $('lessonRun').onclick=async()=>{
    const button=$('lessonRun'),used=JSON.stringify(files());button.disabled=true;$('lessonResults').innerHTML=t.python||t.sql?`<p>Checking… ${t.sql?'The database':'Python'} takes a few seconds to start.</p>`:t.types?'<p>Checking… TypeScript takes a few seconds to start.</p>':'<p>Checking…</p>';$('lessonPrinted').hidden=true;if(page)show('page');
    const result=await (t.sql?runPython(sqlJob(t,files()[names[0]])):t.python?runPython(t,files()['solution.py'],call):t.server?runServer(t,files()):page?runPage(t,files()):t.types?runTypes(t,names[0],files()[names[0]]):runCode(program(t,files())));if(!button.isConnected)return;button.disabled=false;
    const list=result.results||[],good=list.length===t.checks.length&&list.every(x=>x.ok)&&used===JSON.stringify(files());
    const passed=list.filter(x=>x.ok).length,first=list.findIndex(x=>!x.ok);
    $('lessonResults').innerHTML=`${result.error?`<div class="problem">${list.length?'':'<b>Nothing was checked, because the code couldn’t run.</b>\n'}${esc(result.error)}</div>`:''}${list.length?`<p class="check-count"><b>${good?`All ${passed} checks passed.`:`${passed} of ${t.checks.length} checks passed.`}</b>${first<0?'':' Start with the open one. Click any other to see it.'}</p>`:''}${list.map((x,i)=>checkRow(t.checks[i],x,i===first,call,t.tables)).join('')}`;
    if($('lessonCount'))$('lessonCount').textContent=list.length?`Result: ${passed} of ${t.checks.length}`:'Result';show(good&&(page||result.page)?'page':'checks');root.querySelector('.desk-result .desk-scroll').scrollTop=0;if(!good)$('lessonResults').scrollIntoView({block:'nearest'});
    if(result.output?.trim()){$('lessonPrinted').hidden=false;$('lessonOutput').textContent=result.output}
    if(t.server)showAnswer(t,result.page);
    r.passed=good;if(!good)r.tries++;save();$('lessonNext').hidden=!good;if(r.tries>=2||good)root.querySelector('[data-desk=answer]').hidden=false;if(good)$('lessonNext').focus({preventScroll:true});
  };
}
function runCode(code,limit=8){return new Promise(resolve=>{
  const frame=document.createElement('iframe');frame.hidden=true;frame.sandbox='allow-scripts';frame.src='assets/js-runner-frame.html';
  const end=r=>{clearTimeout(timer);removeEventListener('message',hear);frame.remove();stopRunning=null;resolve(r)};
  const hear=e=>{if(e.source!==frame.contentWindow)return;if(e.data.type==='frame-ready')frame.contentWindow.postMessage({type:'run',code},'*');if(e.data.type==='result')end({error:e.data.error,...readResults(e.data.output)})};
  const timer=setTimeout(()=>end({error:'Stopped after '+limit+' seconds. Look for a loop that never ends, or a promise that never finishes.'}),limit*1000);
  stopRunning=()=>end({});addEventListener('message',hear);document.body.append(frame);
})}
let engine;
/** The database engine for the practice server, loaded once. */
const loadEngine=()=>engine??=fetch(sqlFile[0],{integrity:sqlFile[1],signal:AbortSignal.timeout(30000)}).then(r=>{if(!r.ok)throw Error();return r.text()}).catch(()=>{engine=null;throw Error('The practice database could not be loaded. Check your internet connection and try again.')});
async function runServer(t,files){
  try{const result=await runCode(serverProgram(t,files,needsSql(t,files)?await loadEngine():''),20),{page,output}=readPage(result.output);return{...result,page,output}}catch(e){return{error:e.message}}
}
/** The page that the learner's server sent. It can't run scripts or send anything. */
function showAnswer(t,html){
  const place=$('lessonPage');place.replaceChildren();if(!html)return;
  const p=document.createElement('p'),f=document.createElement('iframe');p.className='mute';p.textContent='For GET '+t.preview;
  f.title='Your page';f.sandbox='';f.srcdoc='<!doctype html><style>:root{color-scheme:dark}body{background:#17191c;color:#eee;font-family:sans-serif;padding:16px}a{color:#8ec5ff}</style>'+html;place.append(p,f);
}
export function runPython(t,code,call){return new Promise(resolve=>{
  const frame=document.createElement('iframe');frame.hidden=true;frame.sandbox='allow-scripts';frame.src='assets/runner-frame.html';let timer;
  const end=r=>{clearTimeout(timer);removeEventListener('message',hear);frame.remove();stopRunning=null;resolve(r)},limit=(ms,error)=>{clearTimeout(timer);timer=setTimeout(()=>end({error}),ms)};
  const hear=e=>{if(e.source!==frame.contentWindow)return;const d=e.data;
    if(d.type==='frame-ready')frame.contentWindow.postMessage({type:'run',payload:code===undefined?t:{code,tests:t.checks,function:call}},'*');
    if(d.type==='ready')limit(10000,'Stopped after 10 seconds. Look for a loop that never ends.');
    if(d.type==='result')end({error:d.error,output:d.output,results:(d.tests||[]).map(x=>({ok:x.passed,got:x.actual,error:x.error,line:x.line,text:x.text}))})};
  limit(60000,'Python could not start. Check your internet connection and try again.');stopRunning=()=>end({});addEventListener('message',hear);document.body.append(frame);
})}
let compiler;const typeCache={};
/** The real TypeScript compiler. It only reads the learner's code. What has to run goes to the sandbox, as usual. */
const loadTypeScript=()=>compiler??=Promise.all([new Promise((ok,no)=>{const s=document.createElement('script');[s.src,s.integrity]=compilerFile;s.crossOrigin='anonymous';s.onload=()=>ok(window.ts);s.onerror=()=>{s.remove();no(Error())};document.head.append(s)}),Promise.all(libraryFiles.map(async([url,integrity])=>{const r=await fetch(url,{integrity,signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error();return[url.split('/').pop(),await r.text()]}))]).catch(()=>{compiler=null;throw Error('TypeScript could not be loaded. Check your internet connection and try again.')});
async function runTypes(t,name,code){
  try{const [ts,files]=await loadTypeScript(),{results,js}=checkTypes(ts,Object.fromEntries(files),name,code,t.checks,typeCache),checks=t.checks.filter((c,i)=>!results[i]);
    const ran=checks.length?await runCode(program({...t,checks},{'main.js':js})):{},values=[...(ran.results||[])];
    return{output:ran.output,results:results.map(r=>r||values.shift()||{ok:false,error:ran.error||'The code couldn’t run.'})};
  }catch(e){return{error:e.message}}
}
let babel;
const loadBabel=()=>babel??=new Promise((ok,no)=>{const s=document.createElement('script');[s.src,s.integrity]=babelFile;s.crossOrigin='anonymous';s.onload=()=>ok(window.Babel);s.onerror=()=>{babel=null;s.remove();no(Error('The React tools could not be loaded. Check your internet connection and try again.'))};document.head.append(s)});
const libraries={};
const loadReact=code=>Promise.all(librariesFor(code).map(([url,integrity])=>libraries[url]??=fetch(url,{integrity,signal:AbortSignal.timeout(20000)}).then(r=>{if(!r.ok)throw Error();return r.text()}).catch(()=>{delete libraries[url];throw Error('React could not be loaded. Check your internet connection and try again.')})));
async function runPage(t,files){
  if(!t.react)return framePage(checks=>pageDocument({...t,checks},files),t);
  // In a testing lesson the learner writes the tests. They run on the working component, and on copies with one mistake each.
  const name=Object.keys(files)[0],code=files[name];
  try{const [babel,react]=await Promise.all([loadBabel(),loadReact(code)]),compiled=compileReact(babel,code,name),parts=[...code.matchAll(/export\s+(?:function|const|class)\s+(\w+)/g)].map(m=>m[1]),apps={};
    if(t.mistakes){const app=t.files['App.jsx'];apps.good=compileReact(babel,app);for(const [key,[from,to]] of Object.entries(t.mistakes))apps[key]=compileReact(babel,app.replace(from,()=>to))}
    return await framePage(checks=>reactDocument({...t,parts,checks},compiled,react,apps),t)}
  catch(e){return{error:String(e.message).replace(/^\/?App(\.test)?\.jsx: /,'')}}
}
function framePage(document_,t){return new Promise(resolve=>{
  const make=()=>{const f=document.createElement('iframe');f.title='Your page';f.sandbox='allow-scripts allow-forms';return f},frame=make();
  const end=r=>{clearTimeout(timer);removeEventListener('message',hear);stopRunning=null;resolve(r)};
  const hear=e=>{if(e.source!==frame.contentWindow||e.data.type!=='lesson-page')return;
    // Show a fresh copy to play with, without what the checks typed.
    const fresh=make();if(t.checks.length){fresh.srcdoc=document_([]);frame.replaceWith(fresh)};end({error:e.data.error,results:e.data.results})};
  const timer=setTimeout(()=>{frame.remove();end({error:'Stopped after 8 seconds. Look for a loop that never ends.'})},8000);
  stopRunning=()=>end({});addEventListener('message',hear);const place=$('lessonPage');if(!place)return end({});frame.srcdoc=document_(t.checks);place.replaceChildren(frame);
})}

function say(){
  const l=now.lesson,r=record();let open=false;
  shell(pair(`<p class="mute">Answer out loud first, as if someone asked you in an interview.</p><h2 style="margin:12px 0 16px;font-size:26px">${esc(l.question)}</h2>
  ${l.task.home?`<details class="study-hint" id="lessonHome"><summary>Build it on your computer, when you have time</summary><ol>${steps(l.task.home)}</ol></details>`:''}<p class="small-text" style="margin-top:32px">Want to read more? ${(l.links||[['The Odin Project lesson',l.url],['the reference',l.more]]).map(([n,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(' and ')}. You don’t need them to finish.</p>`,
  `<label for="lessonReason" class="mute">Notes, if they help</label><textarea id="lessonReason" class="say-notes">${esc(r.reason)}</textarea><div id="lessonAnswer"></div>`,`<button class="button" id="lessonShow">Compare your answer</button>`));
  $('lessonReason').oninput=()=>{r.reason=$('lessonReason').value;save()};
  $('lessonShow').onclick=()=>{
    if(!open){open=true;$('lessonAnswer').innerHTML=`<div class="say-answer"><p class="mute" style="margin:0 0 6px">${l.task.story?'How to use your text':'One good answer'}</p><p style="margin:0">${inline(l.answer)}</p>${l.task.story?l.task.story.map(([k,label])=>`<p style="margin:14px 0 0"><b>${esc(label)}:</b> ${esc(r.files[k]||'')}</p>`).join(''):''}</div>${r.card||now.again?'':'<label class="row" style="margin-top:16px"><input type="checkbox" id="lessonCard" checked> Ask me this again in my cards</label>'}`;$('lessonAnswer').scrollIntoView({block:'nearest'});$('lessonShow').textContent=r.passed?now.again?'Finish':'Finish lesson':'Go to the exercise';return}
    if(!r.passed)return jump(l.steps.length);
    if($('lessonCard')?.checked&&!r.card)r.card=Study.addCard(l.question,l.task.story?l.task.story.map(([k,label])=>label+': '+r.files[k]).join('\n\n'):l.answer,l.category||(l.task.python?'Algorithms':'Software'));
    if(!now.again){r.finished=r.known=true;keepReturns(returning.finished(returns,l.title,localDate(),!r.tries))}save();now.done();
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
  root.innerHTML=`<h1>Web development</h1><p>Tick anything you already know. Each day opens the first lesson without a tick: React on Monday, Wednesday and Friday, and the others on Tuesday, Thursday and Saturday.</p>${stageOrder.map(i=>[odinStages[i],i]).map(([s,i])=>`<h2 style="margin:28px 0 6px">${esc(s[0])}</h2><div class="list web-list">${odinLessons.map((l,j)=>l.stage!==i?'':`<div><label class="row"><input type="checkbox" data-know="${j}" ${odinState.done[j]?'checked':''}> <span>${esc(l.title)}</span></label>${hasLesson(l.title)?`<button class="button secondary small" data-open="${j}">Open</button>`:'<span class="mute small-text">Not written yet</span>'}</div>`).join('')}</div>`).join('')}`;
  root.querySelectorAll('[data-know]').forEach(b=>b.onchange=()=>{odinState.done[b.dataset.know]=b.checked;persistOdin()});
  root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openLesson(odinLessons[b.dataset.open].title,()=>{odinState.done[b.dataset.open]=true;persistOdin();toast('Lesson finished.');openList()}));
  window.scrollTo({top:0});
}
/** Every interview topic, also those still to come. */
export function openTopics(){
  leave();go('lesson');now=null;const titles=topicPlan.flatMap(p=>p[1]);
  root.innerHTML=`<h1>Interview topics</h1><p>${titles.filter(t=>topicState.done[t]).length} of ${titles.length} done. A new one comes on Tuesday, Thursday and Saturday.</p>${topicPlan.map(([group,list])=>`<h2 style="margin:28px 0 6px">${esc(group)}</h2><div class="list web-list">${list.map(t=>`<div><span>${topicState.done[t]?'<b class="gives">✓</b> ':''}${esc(t)}</span>${hasLesson(t)?`<button class="button secondary small" data-topic="${esc(t)}" aria-label="Open ${esc(t)}">Open</button>`:'<span class="mute small-text">Not written yet</span>'}</div>`).join('')}</div>`).join('')}`;
  root.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>openLesson(b.dataset.topic,()=>{finishTopic(b.dataset.topic);toast('Lesson finished.');openTopics()}));
  window.scrollTo({top:0});
}
export function leave(){stopRunning?.();now=null}
