// The home page: today as a train line. Every stop comes from the real schedule and saved progress.
import {read,write,esc,$} from './study-store.js';
import * as wanikani from './wanikani.js';
import * as japanese from './japanese.js';
import * as web from './web-lessons.js';
import * as mock from './mock.js';
import * as backup from './backup.js';
import {problems} from './algorithm-problems.js';
const key='interview-helper-home-v1',green='#3a9d70';
// Also on the cards stop, because the Algorithms stop is only there three days a week.
const allProblems=['See all LeetCode problems',()=>window.Study.algorithms()];
const names={code:['Algorithms','アルゴリズム','AL',green],sql:['SQL','データベース','SQ',green],math:['Discrete math','離散数学','DM','#f0b400'],python:['Python','パイソン','PY',green],topic:['Interview topics','面接準備','IT','#b48ad6'],odin:['Web development','ウェブ開発','WB',green],rust:['Rust','ラスト','RS',green]};
const order=['mock','code','sql','math','python','topic','odin','rust'];
let at=null,shown='';
const day=()=>{const s=read(key,null);return s?.date===localDate()?s:{date:localDate(),skipped:[],cards:false}};
const change=f=>{const s=day();f(s);write(key,s)};
const resting=()=>new Date().getDay()===0;

function sqlStop(t){
  const [name,ja,code,color]=names.sql,s=Study.sqlStep(),left=t.minutes-Study.sqlDay().used,done=t.complete||!s;
  return{id:'sql',name,ja,code,color,time:left+' min',what:done?'':s.again?`Solve ${s.p.title} again.`:s.p.title+'.',parts:done?[]:[[s.again?'Solve it again from memory':'Solve the first one',s.minutes+' min'],...left>s.minutes?[['Go on with the next ones',left-s.minutes+' min']]:[]],action:'Start',done,link:['See all SQL problems',()=>Study.algorithms('sql')],start:()=>openAssignment(t.w,t.d,t.i)};
}
function lessonStop(t){
  if(t.assignment.kind==='sql')return sqlStop(t);
  const a=t.assignment,[name,ja,code,color]=names[a.kind]||['Practice','練習','PR',green],timed=/^Timed practice: /.test(a.title);
  const title=(t.complete?completionTitles[t.id]||name:a.title).replace(/^(Odin: |CS50P: |LeetCode: |Interview topic: |Timed practice: )/,'');
  const again=a.kind==='code'&&!t.complete&&Study.dailyReview(title),parts=a.kind!=='code'?[]:again?[['Solve it again from memory','15 min'],['Try a second way, or explain it aloud','30 min']]:timed?[['Solve it with a timer','25 min'],['Write down how it went','5 min']]:[['Try it on your own','30 min'],['Test it and explain it','15 min']];
  const group=a.kind==='code'&&!t.complete&&!again&&problems.find(p=>p.title===title&&p.stage!==3)?.group,learn=group&&!web.known(group);if(learn)parts.unshift(['Learn the technique','15 min']);
  return{id:a.kind,name,ja,code,color,time:t.minutes+(learn?15:0)+' min',what:learn?`${group}: a short lesson, then ${title}.`:again?`Solve ${title} again.`:title.replace(/[^.?!]$/,'$&.'),parts,action:'Start',done:t.complete||!!a.finished,link:a.kind==='odin'?['See all web development lessons',web.openList]:a.kind==='topic'?['See all interview topics',web.openTopics]:a.kind==='code'?allProblems:null,start:()=>t.open?t.open():openAssignment(t.w,t.d,t.i)};
}
function cardStop(){
  const ready=scheduledCards(),due=ready.filter(c=>stateFor(c).reviews>0).length,fresh=ready.length-due,s=day();
  const task=dailyPlan().find(t=>weekdays[t.d].tasks[t.i][3]==='srs'),cardsDone=!ready.length||s.cards||!!(task&&completed[task.id]),lesson=resting()?null:Study.dueLesson(),again=lesson?{title:lesson}:resting()?null:Study.dueProblem(),againTime=lesson?20:again?.sql?Study.sqlMinutes(again):15,verb=lesson?'Write ':'Solve ',done=cardsDone&&!again,minutes=cardsDone?0:task?.minutes||15;
  if(!ready.length&&!s.cards)change(x=>{x.cards=true});
  return{id:'cards',name:'Code and math cards',ja:'復習',code:'CM',color:'#4a90c2',time:minutes+(again?againTime:0)+' min',what:done?'Nothing left for now.':[again&&verb+again.title+' again',!cardsDone&&due&&due+(due===1?' review':' reviews'),!cardsDone&&fresh&&fresh+(fresh===1?' new idea':' new ideas')].filter(Boolean).join(', then ')+'.',parts:again?[[verb+again.title+' from memory',againTime+' min'],...cardsDone?[]:[['Go through your cards',minutes+' min']]]:[],action:'Start',done,link:allProblems,start:()=>{const cards=()=>{$('deckFilter').value='due';go('flashcards')};const after=cardsDone?()=>go('today'):cards;if(lesson)Study.reviewLesson(lesson,after);else if(again)Study.reviewProblem(again,after);else cards()}};
}
export function stops(){
  const lessons=dashboardLessons().map(t=>t.assignment.kind==='odin'&&!t.complete&&mock.today()?mock.stop():lessonStop(t)).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  // Without a textbook there is no math lesson yet, so the stop is where it gets added.
  if(!resting()&&Study.needsTextbook()){const [name,ja,code,color]=names.math;lessons.splice(lessons[0]?.id==='code'?1:0,0,{id:'math',name,ja,code,color,time:'5 min',what:'Add your textbook to begin.',parts:[],action:'Add textbook',done:false,start:Study.math})}
  const skipped=day().skipped;
  return[wanikani.stop(),...lessons,cardStop(),japanese.stop()].map(s=>({...s,skipped:!s.done&&skipped.includes(s.id)}));
}
export function render(){
  const list=stops(),rest=resting(),open=list.filter(s=>!s.done&&!s.skipped);
  if(at&&!list.some(s=>s.id===at))at=null;
  const chosen=list.find(s=>s.id===at)||(rest?null:open[0]),i=list.indexOf(chosen),next=chosen?list.find((s,j)=>j>i&&!s.done&&!s.skipped)||open.find(s=>s!==chosen):null;
  const look=JSON.stringify([list,chosen?.id,rest]);if(look===shown&&$('homeRoot').firstChild)return;shown=look;
  const focus=$('homeRoot').contains(document.activeElement)?document.activeElement.id||document.activeElement.dataset.stop:null;
  const sign=chosen?[chosen.name,chosen.ja,chosen.color]:rest?['Rest day','休み','#4a90c2']:['Last stop','終点','#e5482d'];
  $('homeRoot').innerHTML=`<section class="sign" aria-live="polite"><div class="name"><h1>${sign[0]}</h1><p class="ja" lang="ja">${sign[1]}</p></div><div class="band" style="background:${sign[2]}"><i></i></div><div class="ends"><span>${chosen&&i?'← '+list[i-1].name:''}</span><span>${!chosen?rest?'Your lessons wait until tomorrow':'You are done for today':next?'Next: '+next.name:'Then you are done'}</span></div></section>
  ${chosen?`<section class="work"><div><h2>${chosen.done?'Done for today.':esc(chosen.what)}</h2>${chosen.note?`<p class="mute" style="margin:8px 0 0">${esc(chosen.note)}</p>`:''}${!chosen.done&&chosen.parts.length?`<div class="parts">${chosen.parts.map(p=>`<span>${p[0]}</span><span class="mute">${p[1]}</span>`).join('')}</div>`:!chosen.done?`<p class="mute" style="margin:8px 0 0">${esc(chosen.time)}</p>`:''}${chosen.link?`<button class="text-link" id="homeLink">${esc(chosen.link[0])}</button>`:''}</div><div class="row">${chosen.done?open.length?'<button class="button go" id="homeNext">Next stop</button>':'':`<button class="button go" id="homeStart">${esc(chosen.action)}</button><button class="button secondary" id="homeSkip">Not today</button>`}</div></section>`:`<section class="work"><h2>${rest?'Nothing you have to do. Pick a stop only if you feel like it.':'Good work. Go and rest.'}</h2></section>`}
  <nav class="line" style="--stops:${list.length}" aria-label="Today’s stops">${list.map(s=>`<button data-stop="${s.id}" ${s===chosen?'aria-current="step"':''}><span class="code-badge" style="border-color:${s.done||s.skipped?'#b0b3b7':s.color}"><span>${s.done?'✓':s.code}</span></span><span><b>${s.name}</b><small>${s.done?s.time==='On vacation'?s.time:'Done':s.skipped?'Not today':esc(s.time)}</small></span></button>`).join('')}</nav>`;
  $('homeRoot').querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>{at=b.dataset.stop;render()});
  if($('homeStart'))$('homeStart').onclick=()=>{change(s=>{s.skipped=s.skipped.filter(x=>x!==chosen.id)});at=null;chosen.start()};
  if($('homeLink'))$('homeLink').onclick=chosen.link[1];
  if($('homeSkip'))$('homeSkip').onclick=()=>{change(s=>{if(!s.skipped.includes(chosen.id))s.skipped.push(chosen.id)});at=null;render();$('homeStart')?.focus()};
  if($('homeNext'))$('homeNext').onclick=()=>{at=null;render();$('homeStart')?.focus()};
  if(focus)($(focus)||$('homeRoot').querySelector(`[data-stop="${focus}"]`))?.focus({preventScroll:true});
}
window.Home={render,stops};window.Mock=mock;window.WaniKani=wanikani;window.Japanese=japanese;window.WebLessons=web;
const before=go;go=function(view){if(view!=='wanikani')wanikani.leave();if(view!=='japanese')japanese.leave();if(view!=='lesson'&&view!=='mock')web.leave();if(view!=='mock')mock.leave();before(view);backup.footer(view);if(view==='today'){render();wanikani.update()}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wanikani.update()});
render();backup.footer('today');wanikani.update();
