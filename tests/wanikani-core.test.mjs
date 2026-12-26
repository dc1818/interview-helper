import test from 'node:test';import assert from 'node:assert/strict';
import {toKana,checkMeaning,checkReading,Quiz,markup,lessonOrder,estimate,distance} from '../assets/wanikani-core.js';
const vocab={id:1,object:'vocabulary',data:{level:3,lesson_position:1,meanings:[{meaning:'Sample Contest',accepted_answer:true,primary:true},{meaning:'Match',accepted_answer:true},{meaning:'Hidden',accepted_answer:false}],auxiliary_meanings:[{meaning:'Bout',type:'whitelist'},{meaning:'Sample Context',type:'blacklist'}],readings:[{reading:'しょうぶ',accepted_answer:true,primary:true}]}};
const kanji={id:2,object:'kanji',data:{level:3,lesson_position:0,meanings:[{meaning:'Win',accepted_answer:true,primary:true}],auxiliary_meanings:[],readings:[{reading:'しょう',type:'onyomi',accepted_answer:true},{reading:'か',type:'kunyomi',accepted_answer:false}]}};
const radical={id:3,object:'radical',data:{level:3,lesson_position:0,meanings:[{meaning:'Moon',accepted_answer:true,primary:true}],auxiliary_meanings:[]}};
const typed=word=>[...word].reduce((value,key)=>toKana(value+key),'');
test('romaji typed one key at a time becomes kana',()=>{
  for(const [romaji,kana] of [['shoubu','しょうぶ'],['kitte','きって'],['matcha','まっちゃ'],['onna','おんな'],['konnichiha','こんにちは'],['ryokou','りょこう'],["kin'you",'きんよう'],['tsuzuku','つずく'],['zasshi','ざっし'],['jugyou','じゅぎょう'],['pa-ti-','ぱーちー'],['fairu','ふぁいる'],['tsudzuku','つづく']])assert.equal(typed(romaji),kana,romaji);
  assert.equal(typed('hon'),'ほn');assert.equal(toKana('ほn',true),'ほん');assert.equal(toKana('honn',true),'ほん');assert.equal(typed('hyaku'),'ひゃく');assert.equal(typed('kudasai'),'ください');assert.equal(typed('happyou'),'はっぴょう');
});
test('meanings accept synonyms and small typos, and refuse blocked answers',()=>{
  for(const a of ['sample contest','MATCH','bout','sampel contest','my word'])assert.equal(checkMeaning(vocab,a,['My word']).result,'right',a);
  assert.equal(checkMeaning(vocab,'sample context').result,'wrong');assert.equal(checkMeaning(vocab,'hidden').result,'wrong');assert.equal(checkMeaning(kanji,'win').result,'right');assert.equal(checkMeaning(kanji,'won').result,'wrong');
  assert.equal(checkMeaning(vocab,'shoubu').result,'warn');assert.equal(checkMeaning(vocab,'しょうぶ').result,'warn');assert.equal(checkMeaning(vocab,'  ').result,'warn');
});
test('readings warn without a mistake for another real reading or a meaning',()=>{
  assert.equal(checkReading(kanji,'しょう').result,'right');assert.equal(checkReading(kanji,'ショウ').result,'right');assert.equal(checkReading(kanji,'か').result,'warn');for(const a of ['win','うぃn','うぃん'])assert.match(checkReading(kanji,a).message,/meaning/);assert.equal(checkReading(kanji,'きn').result,'wrong');assert.equal(checkReading(kanji,'xq').result,'warn');
});
test('a quiz finishes an item only when both parts are right, and undo removes the mistake',()=>{
  const q=new Quiz([kanji],()=>0);assert.equal(q.current.part,'meaning');q.answer(false);q.undo();assert.equal(q.items[0].wrong.meaning,0);
  q.answer(false);assert.equal(q.next(),null);while(q.current.part!=='meaning'){q.answer(true);assert.equal(q.next(),null)}q.answer(true);let done=q.next();if(!done){q.answer(true);done=q.next()}
  assert.equal(done.subject,kanji);assert.deepEqual(done.wrong,{meaning:1,reading:0});assert.equal(q.current,null);
  const r=new Quiz([radical]);r.answer(true);assert.equal(r.next().subject,radical);
});
test('wrapping up keeps only started items',()=>{const q=new Quiz([kanji,vocab,radical],()=>0);const first=q.current.item;q.answer(true);q.next();q.wrapUp();assert.deepEqual(q.items,[first]);assert.equal(q.current.item,first)});
test('markup is split, never treated as HTML',()=>{assert.deepEqual(markup('a <kanji>win</kanji> <img src=x>'),[{kind:null,text:'a '},{kind:'kanji',text:'win'},{kind:null,text:' <img src=x>'}])});
test('lesson order, estimates and distance',()=>{assert.deepEqual([vocab,kanji,radical].sort(lessonOrder).map(x=>x.object),['radical','kanji','vocabulary']);assert.equal(estimate(0),null);assert.deepEqual(estimate(60,null,[10,20]),[10,20]);assert.deepEqual(estimate(60,{n:50,sec:500},[1,2]),[9,13]);assert.equal(distance('kitten','sitting'),3)});
test('a long run keeps at most ten items half-done',()=>{
  const many=Array.from({length:120},(_,i)=>({...kanji,id:i+1})),q=new Quiz(many);let answers=0;
  while(q.current){q.answer(++answers%7!==0);q.next();assert.ok(q.items.filter(i=>i.touched&&i.left.length).length<=10)}
  assert.equal(q.finished.length,120);assert.equal(new Set(q.finished.map(i=>i.subject.id)).size,120);
});
