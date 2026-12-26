// Pure rules for the unofficial WaniKani client. No page or network access, so they can be unit tested.
const vowels='aiueo';
const rows={'':'あいうえお',k:'かきくけこ',s:'さしすせそ',t:'たちつてと',n:'なにぬねの',h:'はひふへほ',m:'まみむめも',r:'らりるれろ',l:'らりるれろ',g:'がぎぐげご',z:'ざじずぜぞ',d:'だぢづでど',b:'ばびぶべぼ',p:'ぱぴぷぺぽ'};
const table={ya:'や',yu:'ゆ',yo:'よ',wa:'わ',wi:'うぃ',we:'うぇ',wo:'を',si:'し',shi:'し',chi:'ち',tsu:'つ',fu:'ふ',ji:'じ',vu:'ゔ',je:'じぇ',she:'しぇ',che:'ちぇ',thi:'てぃ',dhi:'でぃ',xa:'ぁ',xi:'ぃ',xu:'ぅ',xe:'ぇ',xo:'ぉ',xya:'ゃ',xyu:'ゅ',xyo:'ょ',xtu:'っ',xtsu:'っ',ltu:'っ',ltsu:'っ',dzu:'づ','-':'ー',"n'":'ん'};
for(const [c,kana] of Object.entries(rows)){
  [...vowels].forEach((v,i)=>table[c+v]??=kana[i]);
  if(c&&c!=='l'&&c!=='d')for(const [v,small] of [['a','ゃ'],['u','ゅ'],['o','ょ']])table[c+'y'+v]=kana[1]+small;
}
for(const [c,k] of [['sh','し'],['ch','ち'],['j','じ']])for(const [v,small] of [['a','ゃ'],['u','ゅ'],['o','ょ']])table[c+v]=k+small;
for(const [v,small] of [['a','ぁ'],['i','ぃ'],['e','ぇ'],['o','ぉ']]){table['f'+v]='ふ'+small;table['v'+v]='ゔ'+small}

/** Convert romaji to hiragana. While typing, a lone final "n" waits, because "na" may follow. */
export function toKana(text,finished=false){
  const s=String(text).normalize('NFKC').toLowerCase();let out='',i=0;
  while(i<s.length){
    let used=0;
    for(let n=4;n>0;n--){const kana=table[s.slice(i,i+n)];if(kana&&i+n<=s.length){out+=kana;used=n;break}}
    if(used){i+=used;continue}
    const c=s[i],next=s[i+1];
    if(c==='n'&&next&&!(vowels+"y'").includes(next)){out+='ん';i++;continue}
    if(c==='n'&&!next&&finished){if(!out.endsWith('ん')||s[i-1]!=='n')out+='ん';i++;continue}
    if(/[bcdfghjklmpqrstvwxyz]/.test(c)&&(c===next||(c==='t'&&next==='c'))){out+='っ';i++;continue}
    out+=c;i++;
  }
  return out;
}
export const toHiragana=s=>String(s??'').normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
const plain=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function distance(a,b){
  let row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}
  return row[b.length];
}
export const tolerance=n=>n<=3?0:n<=5?1:n<=7?2:2+Math.floor(n/7);
export const hasReading=subject=>['kanji','vocabulary'].includes(subject.object);

/** Returns {result:'right'|'wrong'|'warn', message}. A warning never counts as a mistake. */
export function checkMeaning(subject,answer,synonyms=[]){
  const a=plain(answer),d=subject.data;if(!a)return{result:'warn',message:'Type an answer first.'};
  const aux=d.auxiliary_meanings||[];
  const accepted=[...d.meanings.filter(m=>m.accepted_answer).map(m=>m.meaning),...aux.filter(m=>m.type==='whitelist').map(m=>m.meaning),...synonyms].map(plain);
  if(accepted.includes(a))return{result:'right'};
  if(aux.some(m=>m.type==='blacklist'&&plain(m.meaning)===a))return{result:'wrong'};
  if(/[ぁ-んァ-ヶ一-龯]/.test(answer))return{result:'warn',message:'Type the meaning in English. This does not count against you.'};
  const digits=s=>s.replace(/\D/g,'');
  if(accepted.some(m=>digits(m)===digits(a)&&distance(a,m)<=tolerance(m.length)))return{result:'right',close:true};
  if(hasReading(subject)){const kana=toHiragana(toKana(a.replace(/ /g,''),true));if(d.readings.some(r=>toHiragana(r.reading)===kana))return{result:'warn',message:'That is the reading. Type the meaning in English. This does not count against you.'}}
  return{result:'wrong'};
}
export function checkReading(subject,answer){
  const raw=String(answer).trim(),a=toHiragana(toKana(raw.replace(/\s/g,''),true));if(!a)return{result:'warn',message:'Type an answer first.'};
  const readings=subject.data.readings||[];
  if(readings.some(r=>r.accepted_answer&&toHiragana(r.reading)===a))return{result:'right'};
  // The answer box turns romaji into kana while typing, so compare meanings after the same conversion.
  const asTyped=s=>toHiragana(toKana(s.replace(/\s/g,''),true));
  if(subject.data.meanings.some(m=>m.accepted_answer&&asTyped(m.meaning)===a)||checkMeaning({object:'radical',data:subject.data},raw).result==='right')return{result:'warn',message:'That is the meaning. Type the reading. This does not count against you.'};
  if(!/^[ぁ-ゖー]+$/.test(a))return{result:'warn',message:'The reading should be all kana. Check your typing.'};
  const other=readings.find(r=>!r.accepted_answer&&toHiragana(r.reading)===a);
  if(other){const names={onyomi:'on’yomi',kunyomi:'kun’yomi',nanori:'name reading'},want=readings.find(r=>r.accepted_answer);return{result:'warn',message:`That is a real reading, but we want the ${names[want?.type]||'other one'}. This does not count against you.`}}
  return{result:'wrong'};
}
export const stageName=n=>['Lesson','Apprentice 1','Apprentice 2','Apprentice 3','Apprentice 4','Guru 1','Guru 2','Master','Enlightened','Burned'][n]||'';

export function shuffle(list,random=Math.random){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/** One set of reviews, or the quiz after a group of lessons. Nothing here is sent anywhere. */
export class Quiz{
  constructor(subjects,random=Math.random){this.random=random;this.items=subjects.map(subject=>({subject,left:hasReading(subject)?['meaning','reading']:['meaning'],wrong:{meaning:0,reading:0},touched:false}));this.total=this.items.length;this.finished=[];this.current=null;this.pick()}
  pick(){
    // Only ten items are open at a time, so stopping a long run leaves few half-done and a missed one comes back soon.
    const open=this.items.filter(i=>i.left.length).slice(0,10),last=this.current;if(!open.length){this.current=null;return null}
    const choices=open.flatMap(item=>item.left.map(part=>({item,part}))),other=choices.filter(c=>!last||c.item!==last.item||(c.part!==last.part&&open.length===1));
    const pool=other.length?other:choices;this.current=pool[Math.floor(this.random()*pool.length)];this.result=null;return this.current;
  }
  answer(right){if(!this.current||this.result!==null)return;this.current.item.touched=true;if(!right)this.current.item.wrong[this.current.part]++;this.result=right}
  undo(){if(this.result===null)return;if(!this.result)this.current.item.wrong[this.current.part]--;this.result=null}
  /** Confirm the answer. Returns the item once every part is right. */
  next(){
    if(this.result===null)return null;const {item,part}=this.current;let done=null;
    if(this.result){item.left=item.left.filter(p=>p!==part);if(!item.left.length){this.finished.push(item);done=item}}
    this.pick();return done;
  }
  /** Keep only items already started. */
  wrapUp(){this.items=this.items.filter(i=>i.touched);this.total=this.items.length;if(this.current&&!this.items.includes(this.current.item)){this.current=null;this.pick()}}
}

/** Lowest level first, then radicals, kanji and vocabulary, as lessons unlock. */
const typeOrder={radical:0,kanji:1,vocabulary:2,kana_vocabulary:2};
export const lessonOrder=(a,b)=>a.data.level-b.data.level||typeOrder[a.object]-typeOrder[b.object]||a.data.lesson_position-b.data.lesson_position||a.id-b.id;

/** Split a mnemonic into plain text and named highlights, so it is never inserted as HTML. */
export function markup(text){
  const out=[];let kind=null,last=0;const s=String(text??''),re=/<(\/?)(radical|kanji|vocabulary|meaning|reading|ja)>/g;let m;
  while((m=re.exec(s))){if(m.index>last)out.push({kind,text:s.slice(last,m.index)});kind=m[1]?null:m[2];last=re.lastIndex}
  if(last<s.length)out.push({kind,text:s.slice(last)});return out;
}

/** Minutes, as a range. Uses the learner's own pace after 50 timed items. */
export function estimate(count,pace,fallback){
  if(!count)return null;const own=pace?.n>=50?pace.sec/pace.n:null,[lo,hi]=own?[own*.85,own*1.25]:fallback;
  const low=Math.max(1,Math.round(count*lo/60)),high=Math.max(low+1,Math.round(count*hi/60));return[low,high];
}
