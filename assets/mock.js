// The Saturday mock interview: introduce yourself, code with a clock, answer questions aloud, then look back honestly.
import {read,write,esc,$} from './study-store.js';
import {finishedLessons,runPython,checkRow,inline} from './web-lessons.js';
import {python} from './algorithm-problems.js';
import * as plan from './mock-plan.js';
const key='interview-helper-mock-v1',load=()=>({now:null,past:[],...read(key,{})});
const section=document.createElement('section');section.className='view';section.id='view-mock';section.innerHTML='<div id="mockRoot"></div>';$('mainContent').append(section);
let state=load(),ticking=null;const save=()=>write(key,state),root=$('mockRoot');
const completedDays=()=>Object.keys(completed).filter(k=>completed[k]).map(k=>k.slice(0,10));
/** Saturdays from the third week. It takes the place of the web lesson, so the day stays as long as before. */
export const today=()=>new Date().getDay()===6&&(state.past.some(m=>m.date===localDate())||plan.ready(completedDays(),Study.mockFacts().solved,localDate()));
export function stop(){
  const done=state.past.some(m=>m.date===localDate()),running=state.now?.date===localDate();
  return{id:'mock',name:'Mock interview',ja:'模擬面接',code:'MI',color:'#b48ad6',time:'45 min',what:done?'':running?'Go on with your interview.':'One problem you haven’t seen, with a clock.',note:done||running?'':'You need a quiet place where you can talk out loud. It takes the place of today’s web lesson.',parts:done?[]:plan.parts.map(([n,,m])=>[n,m+' min']),action:running?'Go on':'Start',done,link:null,start:open};
}
export function leave(){clearInterval(ticking);ticking=null}
export function open(){
  go('mock');if(state.now&&state.now.date!==localDate()){state.now=null;save()}
  if(state.now)return draw();
  const last=state.past.at(-1),tip=last&&plan.advice(last);
  root.innerHTML=`<div class="narrow"><h1>Mock interview <span lang="ja">模擬面接</span></h1><p>As in a real interview, there are no hints and no help links. The clock doesn’t stop when you leave the page.</p><ol>${plan.parts.map(([n,,m])=>`<li>${n}, ${m} minutes</li>`).join('')}</ol><p>Talk out loud the whole time. Interviewers can only judge what they hear.</p>${tip?`<p class="soft"><b>Try this today:</b> ${esc(tip)}</p>`:''}<button class="button go" id="mockStart">Start the clock</button></div>`;
  $('mockStart').onclick=()=>{
    const f=Study.mockFacts(),p=plan.pick(f.problems,{...f,past:state.past});
    state.now={date:localDate(),title:p.title,group:p.group,part:0,since:Date.now(),code:p.starter,notes:'',spent:[],questions:plan.questions(p,finishedLessons(),state.past),said:[],q:0,checks:{},result:null};save();draw();
  };
}
const problem=()=>Study.mockFacts().problems.find(p=>p.title===state.now.title);
function next(){const n=state.now;n.spent.push(Math.round((Date.now()-n.since)/1000));n.part++;n.since=Date.now();save();draw();scrollTo({top:0});const h=root.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
function frame(body){
  leave();const n=state.now,[name,ja,minutes]=plan.parts[n.part];
  root.innerHTML=`<div class="desk-top"><h1>${name} <span lang="ja">${ja}</span></h1><span class="mute">Part ${n.part+1} of ${plan.parts.length}</span><span class="desk-clock" id="mockClock" role="timer"></span><button class="text-link" id="mockStop">Stop</button></div><p id="mockTime" role="status" class="mute"></p>${body}`;
  const show=()=>{if(!$('mockClock'))return leave();const left=minutes*60-Math.floor((Date.now()-n.since)/1000),abs=Math.abs(left);$('mockClock').textContent=(left<0?'+':'')+Math.floor(abs/60)+':'+String(abs%60).padStart(2,'0');$('mockClock').classList.toggle('over',left<0);const say=left<0?'Time is up. Finish your sentence, then go on.':n.part===1&&left<=300?'Five minutes left. Say what is still missing.':'';if($('mockTime').textContent!==say)$('mockTime').textContent=say};
  show();ticking=setInterval(show,1000);
  $('mockStop').onclick=()=>{if(!confirm('Stop this interview? It won’t be saved.'))return;state.now=null;save();go('today')};
}
function draw(){[introduce,code,ask,look][state.now.part]()}
function introduce(){
  frame(`<div class="narrow"><p class="lesson-say">Say hello, and tell me about yourself.</p><p>About one minute: who you are, something you built or learned, and what you are looking for.</p><button class="button go" id="mockNext">Go on to the problem</button></div>`);
  $('mockNext').onclick=next;
}
const call=args=>'solve('+args.map(python).join(', ')+')';
function code(){
  const n=state.now,p=problem(),first=p.tests[0];
  frame(`<div class="desk"><section class="desk-panel lesson-ask" aria-label="The task" tabindex="0"><p class="lesson-say">${inline(p.goal)}</p><h2>What you get</h2><ul>${p.gives.map(([a,b])=>`<li>${inline('`'+a+'`: '+b)}</li>`).join('')}</ul><h2>What to return</h2><p>${inline(p.returns)}</p><h2>Rules</h2><ul>${p.rules.map(x=>`<li>${inline(x)}</li>`).join('')}</ul><h2>Example</h2><pre class="lesson-code">${esc(call(first.args))}\n<span class="gives"># ${esc(python(first.expected))}</span></pre></section>
  <div class="desk-side"><section class="desk-panel desk-code"><textarea id="mockCode" class="code-editor" aria-label="Your Python code" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea><div class="row"><button class="button secondary" id="mockRun">Run the example</button><button class="button go" id="mockNext">I’m finished</button></div></section>
  <section class="desk-panel desk-code"><div id="mockResult" role="status"><p class="mute">All checks run when you say you are finished. Until then, test it yourself.</p></div><label for="mockNotes">Notes: your questions, simple solution, special cases</label><textarea id="mockNotes"></textarea></section></div></div>`);
  const box=$('mockCode');box.value=n.code;box.oninput=()=>{n.code=box.value;save()};$('mockNotes').value=n.notes;$('mockNotes').oninput=()=>{n.notes=$('mockNotes').value;save()};
  let escape=false;box.onkeydown=e=>{if(e.key==='Escape'){escape=true;return}if(e.key==='Tab'&&!e.shiftKey&&!escape){e.preventDefault();box.setRangeText('    ',box.selectionStart,box.selectionEnd,'end');box.oninput()}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('mockRun').click()}if(e.key!=='Tab')escape=false};
  const run=async(checks,done)=>{for(const id of ['mockRun','mockNext'])$(id).disabled=true;$('mockResult').innerHTML='<p>Running… Python takes a few seconds to start.</p>';const r=await runPython({checks},n.code,'solve');if(!box.isConnected||state.now!==n)return;for(const id of ['mockRun','mockNext'])$(id).disabled=false;done(r)};
  $('mockRun').onclick=()=>run([first],r=>{$('mockResult').innerHTML=(r.error?`<div class="problem">${esc(r.error)}</div>`:'')+(r.results||[]).map(x=>checkRow({...first,name:'The example'},x,!x.ok,'solve')).join('')+(r.output?.trim()?`<p class="mute">Printed</p><pre class="lesson-code">${esc(r.output)}</pre>`:'')});
  $('mockNext').onclick=()=>run(p.tests,r=>{
    // Without a connection there is no result. That must not count as a failed interview.
    if(/could not start/.test(r.error||'')){$('mockResult').innerHTML=`<div class="problem">${esc(r.error)}</div>`;return}
    const list=r.results||[];n.result={passed:list.filter(x=>x.ok).length,all:p.tests.length,error:r.error||'',list};next();
  });
}
const rating=[['yes','I said all of it'],['partly','Part of it'],['no','I didn’t know']];
function ask(){
  const n=state.now,[q,a]=n.questions[n.q];
  frame(`<div class="narrow"><p class="mute">Question ${n.q+1} of ${n.questions.length}</p><p class="lesson-say"><b>${esc(q)}</b></p><p>Answer out loud, as if someone sits in front of you.</p>${n.q<2?`<details class="study-hint"><summary>Look at my code</summary><pre class="lesson-code">${esc(n.code)}</pre></details>`:''}<div id="mockAnswer"><button class="button go" id="mockShow">I answered it</button></div></div>`);
  $('mockShow').onclick=()=>{$('mockAnswer').innerHTML=`<div class="soft"><p class="mute">What a good answer says</p><p>${inline(a)}</p></div><p style="margin-top:20px">How much of it did you say?</p><div class="row">${rating.map(([k,t])=>`<button class="button secondary" data-said="${k}">${t}</button>`).join('')}</div>`;
    root.querySelectorAll('[data-said]').forEach(b=>b.onclick=()=>{n.said[n.q]=b.dataset.said;if(++n.q<n.questions.length){save();ask();root.querySelector('.lesson-say').scrollIntoView({block:'nearest'})}else next()});root.querySelector('[data-said]').focus()};
}
function look(){
  const n=state.now,p=problem(),r=n.result,good=r.passed===r.all,minutes=Math.max(1,Math.round(n.spent[1]/60)),knew=n.said.filter(x=>x==='yes').length;
  frame(`<div class="split"><div><h2>Did you do this?</h2><p class="mute">Be honest. Only you see it, and next Saturday starts with one thing to try.</p><div class="stack">${plan.checklist.map(([k,t])=>`<label class="row mock-check"><input type="checkbox" data-check="${k}" ${n.checks[k]?'checked':''}><span>${esc(t)}</span></label>`).join('')}</div><button class="button go" id="mockEnd" style="margin-top:24px">Finish the interview</button></div>
  <div><h2>How it went</h2><ul><li>${esc(p.title)}: ${good?`all ${r.all} checks passed`:`${r.passed} of ${r.all} checks passed`}</li><li>${minutes} ${minutes===1?'minute':'minutes'} for the code, of ${plan.parts[1][2]}</li><li>${knew} of ${n.questions.length} questions answered completely</li></ul><p>${good?'The problem comes back in your reviews, like every solved one.':'Your code is saved. The problem waits for you in the LeetCode problems.'}</p>${r.error?`<div class="problem">${esc(r.error)}</div>`:''}${r.list.map((x,i)=>checkRow(p.tests[i],x,false,'solve')).join('')}<details class="study-hint"><summary>One good solution</summary><p>${esc(p.idea)}</p><pre class="lesson-code">${esc(p.answer)}</pre><p>${esc(p.cost)}</p></details></div></div>`);
  root.querySelectorAll('[data-check]').forEach(b=>b.onchange=()=>{n.checks[b.dataset.check]=b.checked;save()});
  $('mockEnd').onclick=()=>{
    Study.mockDone(p,n.code,good,n.notes.trim()||'Solved in a mock interview.');
    state.past.push({date:n.date,title:n.title,group:n.group,passed:r.passed,all:r.all,seconds:n.spent[1],asked:n.questions.map(q=>q[0]),said:n.said,checks:n.checks});state.now=null;save();
    Study.markExtra('mock','Mock interview: '+p.title,localDate());toast('Interview saved. Well done.');go('today');
  };
}
