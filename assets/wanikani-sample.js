// A small made-up account for trying the screens and for tests. The stories are written for this site, not taken from WaniKani.
const m=(...names)=>names.map((meaning,i)=>({meaning,primary:i===0,accepted_answer:true}));
const make=(id,object,characters,data)=>({id,object,data:{characters,level:1,lesson_position:id,auxiliary_meanings:[],document_url:'https://www.wanikani.com/',hidden_at:null,...data}});
const kanji=(id,c,names,on,kun,parts,words,story,sound,like=[])=>make(id,'kanji',c,{meanings:m(...names),readings:[...on.map((reading,i)=>({reading,type:'onyomi',primary:i===0,accepted_answer:true})),...kun.map(reading=>({reading,type:'kunyomi',primary:false,accepted_answer:false}))],component_subject_ids:parts,amalgamation_subject_ids:words,visually_similar_subject_ids:like,meaning_mnemonic:story,meaning_hint:'Picture it for a few seconds.',reading_mnemonic:sound,reading_hint:'Say it out loud twice.'});
const word=(id,c,names,reading,parts,kind,story,sentences)=>make(id,'vocabulary',c,{meanings:m(...names),readings:[{reading,primary:true,accepted_answer:true}],component_subject_ids:parts,parts_of_speech:kind,meaning_mnemonic:story,reading_mnemonic:'Put the sounds of the <kanji>kanji</kanji> together to get <reading>'+reading+'</reading>.',context_sentences:sentences.map(([ja,en])=>({ja,en})),pronunciation_audios:[]});
const radical=(id,c,name,used,story)=>make(id,'radical',c,{meanings:m(name),amalgamation_subject_ids:used,character_images:[],meaning_mnemonic:story});
const subjects=[
  radical(1,'日','Sun',[11,16],'A window with one bar across it. Every morning the <radical>sun</radical> comes through.'),
  radical(2,'木','Tree',[12,13],'A trunk, two branches and two roots. It is a <radical>tree</radical>.'),
  radical(3,'水','Water',[14],'Drops fly out on both sides of a stream of <radical>water</radical>.'),
  kanji(11,'日',['Sun','Day'],['にち','じつ'],['ひ','か'],[1],[21],'The <radical>sun</radical> rises once a <kanji>day</kanji>.','A <kanji>day</kanji> at the <reading>niche</reading> flower shop.'),
  kanji(12,'木',['Tree','Wood'],['もく','ぼく'],['き'],[2],[],'One <radical>tree</radical> is just a <kanji>tree</kanji>.','The tree has <reading>moc</reading>ha instead of sap.',[13]),
  kanji(13,'本',['Book','Origin'],['ほん'],['もと'],[2],[22],'Mark the root of a <radical>tree</radical>: the <kanji>origin</kanji> of paper, and so of every <kanji>book</kanji>.','You <reading>hon</reading>k when you finish a good book.',[12]),
  kanji(14,'水',['Water'],['すい'],['みず'],[3],[23],'The same drawing as the <radical>water</radical> part.','<reading>Swee</reading>t water.'),
  kanji(15,'人',['Person'],['にん','じん'],['ひと'],[],[24],'Two legs, walking. A <kanji>person</kanji>.','A <reading>nin</reading>ja is a person too.'),
  kanji(16,'明',['Bright'],['めい'],['あか'],[1],[],'The <radical>sun</radical> next to the moon is very <kanji>bright</kanji>.','It is bright in <reading>May</reading>.'),
  word(21,'日本',['Japan'],'にほん',[11,13],['proper noun'],'The <kanji>origin</kanji> of the <kanji>sun</kanji> is <vocabulary>Japan</vocabulary>.',[['日本に行きたいです。','I want to go to Japan.']]),
  word(22,'本',['Book'],'ほん',[13],['noun'],'The same as the kanji: a <vocabulary>book</vocabulary>.',[['この本は長い。','This book is long.'],['本を二さつ買った。','I bought two books.']]),
  word(23,'水',['Water'],'みず',[14],['noun'],'Plain <vocabulary>water</vocabulary>.',[['水をください。','Water, please.']]),
  word(24,'人',['Person'],'ひと',[15],['noun'],'A <vocabulary>person</vocabulary> on their own.',[['あの人はだれですか。','Who is that person?']]),
  make(31,'kana_vocabulary','これ',{meanings:m('This','This one'),parts_of_speech:['pronoun'],meaning_mnemonic:'Point at something close to you: <vocabulary>this</vocabulary>.',context_sentences:[{ja:'これは何ですか。',en:'What is this?'}],pronunciation_audios:[]}),
];
const start=()=>subjects.map(s=>({id:s.id+100,object:'assignment',data:{subject_id:s.id,subject_type:s.object,hidden:false,srs_stage:[1,2,16,12,23,31].includes(s.id)?0:s.id%2?4:2,started_at:[1,2,16,12,23,31].includes(s.id)?null:'2026-01-01T00:00:00Z',available_at:[1,2,16,12,23,31].includes(s.id)?null:'2026-01-02T00:00:00Z',unlocked_at:'2026-01-01T00:00:00Z'}}));
let assignments=start(),notes=[],nextNote=1;
export function resetSample(){assignments=start();notes=[]}
const collection=data=>({object:'collection',data:structuredClone(data),pages:{next_url:null}});
/** Answers the few API requests this site makes, from memory. */
export function sampleRequest(method,path,body){
  const url=new URL(path,'https://api.wanikani.com/v2/'),name=url.pathname.replace('/v2/',''),q=url.searchParams,list=k=>q.get(k)?.split(',').map(Number),now=new Date();
  const part=name.split('/'),a=assignments.find(x=>x.id===Number(part[1]));
  if(name==='user')return{data:{level:1,username:'sample',current_vacation_started_at:null,preferences:{lessons_batch_size:3,reviews_presentation_order:'shuffled'}}};
  if(name==='summary')return{data:{next_reviews_at:new Date(now.getTime()+4*3600000).toISOString()}};
  if(name==='subjects')return collection(subjects.filter(s=>list('ids').includes(s.id)));
  if(name==='assignments'){
    if(q.has('immediately_available_for_review'))return collection(assignments.filter(x=>x.data.srs_stage&&x.data.available_at&&new Date(x.data.available_at)<=now));
    if(q.has('immediately_available_for_lessons'))return collection(assignments.filter(x=>!x.data.started_at));
    return collection(assignments.filter(x=>x.data.started_at&&new Date(x.data.started_at)>=new Date(q.get('updated_after'))));
  }
  if(part[0]==='assignments'&&method==='GET')return structuredClone(a);
  if(part[2]==='start'){a.data.srs_stage=1;a.data.started_at=now.toISOString();a.data.available_at=new Date(now.getTime()+4*3600000).toISOString();return structuredClone(a)}
  if(name==='reviews'){
    const x=assignments.find(y=>y.id===body.review.assignment_id),from=x.data.srs_stage,wrong=body.review.incorrect_meaning_answers+body.review.incorrect_reading_answers;
    x.data.srs_stage=wrong?Math.max(1,from-Math.ceil(wrong/2)*(from>=5?2:1)):from+1;x.data.available_at=new Date(now.getTime()+4*3600000).toISOString();
    return{data:{assignment_id:x.id,starting_srs_stage:from,ending_srs_stage:x.data.srs_stage}};
  }
  if(name==='study_materials'&&method==='GET')return collection(notes.filter(n=>list('subject_ids').includes(n.data.subject_id)));
  if(part[0]==='study_materials'){let n=notes.find(x=>x.id===Number(part[1]));if(!n)notes.push(n={id:nextNote++,data:{meaning_synonyms:[],meaning_note:null,reading_note:null}});Object.assign(n.data,body.study_material);return structuredClone(n)}
  throw Error('Not in the sample account: '+method+' '+path);
}
