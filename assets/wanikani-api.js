// Unofficial WaniKani API client. The token stays in this browser and is only ever sent to api.wanikani.com.
import {read,write} from './study-store.js';
import {sampleRequest} from './wanikani-sample.js';
const base='https://api.wanikani.com/v2/',prefix='interview-helper-wanikani-';
const keys={token:prefix+'token-v1',state:prefix+'state-v1',outbox:prefix+'outbox-v1',settings:prefix+'settings-v1',pace:prefix+'pace-v1'};
export class WkError extends Error{constructor(kind,message){super(message);this.kind=kind}}

let sample=false,sampleState=null,sampleOutbox=[],memory=new Map();
export const isSample=()=>sample;
export function useSample(on){sample=on;sampleState=null;sampleOutbox=[];memory=new Map()}
export const connected=()=>sample||!!localStorage.getItem(keys.token);
export const state=()=>sample?sampleState:read(keys.state,null);
const saveState=s=>{if(sample)sampleState=s;else write(keys.state,s)};
export const outbox=()=>sample?sampleOutbox:read(keys.outbox,[]);
const saveOutbox=list=>{if(sample){sampleOutbox=list;return true}return write(keys.outbox,list)};
export const settings=()=>({lessons:10,reviews:100,...read(keys.settings,{})});
export const saveSettings=s=>write(keys.settings,{...settings(),...s});
export const pace=()=>read(keys.pace,{reviews:{n:0,sec:0}});
export function addPace(seconds){if(sample)return;const p=pace();p.reviews.n++;p.reviews.sec+=Math.min(seconds,60);write(keys.pace,p)}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
let recent=[];
async function request(path,{method='GET',body,token}={}){
  if(sample)return sampleRequest(method,path,body);
  const url=path.startsWith('http')?path:base+path;if(!url.startsWith(base))throw new WkError('rejected','Unexpected address in a WaniKani response.');
  token??=localStorage.getItem(keys.token);if(!token)throw new WkError('token','Connect your WaniKani account first.');
  for(let tries=0;;tries++){
    // WaniKani allows 60 requests a minute.
    recent=recent.filter(t=>Date.now()-t<60000);if(recent.length>=55)await wait(60000-(Date.now()-recent[0]));recent.push(Date.now());
    let r;try{r=await fetch(url,{method,signal:AbortSignal.timeout(25000),headers:{Authorization:'Bearer '+token,'Wanikani-Revision':'20170710',...(body?{'Content-Type':'application/json; charset=utf-8'}:{})},body:body&&JSON.stringify(body)})}
    catch{throw new WkError('network','Could not reach WaniKani. Check your connection.')}
    if(r.ok)return r.json();
    if(r.status===429&&tries<4){await wait(15000);continue}
    if(r.status===429)throw new WkError('busy','WaniKani asked us to slow down. Try again in a minute.');
    if(r.status===401)throw new WkError('token','WaniKani did not accept the token. Make a new one and connect again.');
    if(r.status===403)throw new WkError('permission','Your token is missing a permission. Make a new one with the four permissions listed on the connect page.');
    if(r.status>=500)throw new WkError('server','WaniKani is having trouble right now. Try again later.');
    throw new WkError('rejected','WaniKani did not accept this ('+r.status+').');
  }
}
async function pages(path){const out=[];while(path){const r=await request(path);out.push(...r.data);path=r.pages?.next_url}return out}

export async function connect(token){
  if(!/^[0-9a-f-]{30,}$/i.test(token))throw new WkError('token','That does not look like a WaniKani token.');
  await request('user',{token});
  try{localStorage.setItem(keys.token,token)}catch{throw new WkError('storage','This browser would not save the token.')}
}
/** Forget the account: token, counts, unsent answers and the saved WaniKani content. */
export async function disconnect(){
  for(const k of ['token','state','outbox'])localStorage.removeItem(keys[k]);
  try{const db=await database();db.transaction('subjects','readwrite').objectStore('subjects').clear()}catch{}
}

export const midnight=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
let refreshing=null;
export function refresh(){return refreshing??=load().finally(()=>{refreshing=null})}
async function load(){
  const wasSample=sample;
  const [user,reviews,lessons,today]=await Promise.all([request('user'),pages('assignments?immediately_available_for_review=true'),pages('assignments?immediately_available_for_lessons=true'),pages('assignments?started=true&updated_after='+midnight().toISOString())]);
  const u=user.data,p=u.preferences||{},open=list=>list.filter(a=>!a.data.hidden).map(a=>({id:a.id,subject:a.data.subject_id,stage:a.data.srs_stage}));
  const next=reviews.length?null:(await request('summary')).data.next_reviews_at;
  if(wasSample!==sample||!connected())return null;
  const s={at:Date.now(),level:u.level,vacation:!!u.current_vacation_started_at,batch:p.lessons_batch_size||5,order:p.reviews_presentation_order||'shuffled',playLessons:!!p.lessons_autoplay_audio,playReviews:!!p.reviews_autoplay_audio,next,
    reviews:open(reviews),lessons:open(lessons),started:today.filter(a=>a.data.started_at&&new Date(a.data.started_at)>=midnight()).map(a=>a.id),
    // Items learned earlier that changed today: the closest the account gives to "reviewed today", wherever that happened.
    reviewed:today.filter(a=>a.data.started_at&&new Date(a.data.started_at)<midnight()).map(a=>a.id)};
  saveState(s);return s;
}
/** What is left to do, not counting answers still waiting to be sent. */
export function available(){
  const s=state();if(!s||s.vacation)return{reviews:[],lessons:[],lessonsToday:0,reviewsToday:0};
  const waiting=outbox(),busy=new Set(waiting.map(x=>x.assignment)),fresh=s.at>=midnight().getTime();
  const started=new Set(fresh?s.started:[]);waiting.filter(x=>x.kind==='start').forEach(x=>started.add(x.assignment));
  const reviewed=new Set(fresh?s.reviewed:[]);waiting.filter(x=>x.kind==='review').forEach(x=>reviewed.add(x.assignment));
  const reviews=s.reviews.filter(a=>!busy.has(a.id)),lessons=s.lessons.filter(a=>!busy.has(a.id));
  return{reviews,lessons,reviewsToday:Math.min(reviews.length,Math.max(0,settings().reviews-reviewed.size)),lessonsToday:Math.min(lessons.length,Math.max(0,settings().lessons-started.size))};
}

// ---- WaniKani content, kept only in this browser
let dbPromise;
function database(){return dbPromise??=new Promise((resolve,reject)=>{const r=indexedDB.open('interview-helper-wanikani',1);r.onupgradeneeded=()=>r.result.createObjectStore('subjects');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
const fortnight=14*86400000;
async function cached(ids){
  if(sample)return ids.map(id=>memory.get(id));
  try{const db=await database(),store=db.transaction('subjects').objectStore('subjects');return await Promise.all(ids.map(id=>new Promise((ok,no)=>{const r=store.get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})))}catch{return ids.map(()=>undefined)}
}
async function keep(list){
  if(sample){list.forEach(s=>memory.set(s.id,{at:Date.now(),s}));return}
  try{const db=await database(),store=db.transaction('subjects','readwrite').objectStore('subjects');list.forEach(s=>store.put({at:Date.now(),s},s.id))}catch{}
}
export async function subjects(ids){
  ids=[...new Set(ids)];const out=new Map(),missing=[];
  (await cached(ids)).forEach((hit,i)=>{if(hit&&Date.now()-hit.at<fortnight)out.set(ids[i],hit.s);else missing.push(ids[i])});
  for(let i=0;i<missing.length;i+=300){const got=await pages('subjects?ids='+missing.slice(i,i+300).join(','));got.forEach(s=>out.set(s.id,s));await keep(got)}
  return out;
}
export async function materials(ids){const out=new Map();for(let i=0;i<ids.length;i+=300)(await pages('study_materials?subject_ids='+ids.slice(i,i+300).join(','))).forEach(m=>out.set(m.data.subject_id,m));return out}
export function saveMaterial(subject,existing,changes){
  return existing?request('study_materials/'+existing.id,{method:'PUT',body:{study_material:changes}}):request('study_materials',{method:'POST',body:{study_material:{subject_id:subject,...changes}}});
}

// ---- Answers waiting to be sent. Saved before sending, so closing the page never loses one.
export function queue(item){const list=outbox();return list.some(x=>x.assignment===item.assignment)||saveOutbox([...list,{...item,tried:false}])}
const update=(id,f)=>saveOutbox(outbox().flatMap(x=>x.assignment===id?f(x):[x]));
function forget(item){
  update(item.assignment,()=>[]);const s=state();if(!s)return;
  s.reviews=s.reviews.filter(a=>a.id!==item.assignment);
  if(s.at<midnight().getTime()){s.started=[];s.reviewed=[];s.at=Date.now()}
  if(item.kind==='start')s.lessons=s.lessons.filter(a=>a.id!==item.assignment);
  const list=item.kind==='start'?s.started:s.reviewed??=[];if(!list.includes(item.assignment))list.push(item.assignment);
  saveState(s);
}
const locked=f=>navigator.locks?navigator.locks.request('interview-helper-wanikani-send',f):f();
let sending=null;
/** Send everything waiting. onSaved(item, newStage, problem) runs for each. A review can't be taken back, so
    after any unclear failure we first ask WaniKani whether the answer already arrived. */
export function flush(onSaved=()=>{}){
  const run=async()=>{
    for(const item of outbox()){
      if(!outbox().some(x=>x.assignment===item.assignment))continue;
      if(item.tried){
        const a=(await request('assignments/'+item.assignment)).data;
        const arrived=item.kind==='start'?!!a.started_at:a.srs_stage!==item.stage||!a.available_at||new Date(a.available_at)>new Date();
        if(arrived){forget(item);onSaved(item,a.srs_stage);continue}
      }
      if(!update(item.assignment,x=>[{...x,tried:true}]))throw new WkError('storage','This browser could not save your answer, so it was not sent.');
      try{
        const r=item.kind==='start'?await request('assignments/'+item.assignment+'/start',{method:'PUT',body:{assignment:{}}}):await request('reviews',{method:'POST',body:{review:{assignment_id:item.assignment,incorrect_meaning_answers:item.meaning,incorrect_reading_answers:item.reading}}});
        forget(item);onSaved(item,item.kind==='start'?r.data.srs_stage:r.data.ending_srs_stage);
      }catch(e){
        if(e.kind==='rejected'){forget(item);onSaved(item,null,e.message);continue}
        if(['busy','token','permission'].includes(e.kind))update(item.assignment,x=>[{...x,tried:false}]);
        throw e;
      }
    }
  };
  return sending=(sending||Promise.resolve()).catch(()=>{}).then(()=>locked(run));
}
