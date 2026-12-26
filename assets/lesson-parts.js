// Small helpers for writing interview topic lessons. py() steps and code() exercises are Python; a test runs all of them.
export const q=(say,ask,options,answer,because,code)=>({say,ask,options,answer,because,code});
export const py=(say,code,options,answer,because)=>({say,code,py:true,options,answer,because});
/** An exercise in Python. tests: [name, arguments, expected]. The first def in the starter is the function we call. */
export const code=(goal,todo,example,starter,hint,tests,solution,note)=>({python:true,goal,todo,example,starter,hint,note,solution,files:{'solution.py':starter},checks:tests.map(([name,args,expected])=>({name,args,expected}))});
export const lesson=(title,category,why,words,links,steps,task,question,answer)=>({title,category,why,words,links,steps,task,question,answer});
const words=v=>(v||'').trim().split(/\s+/).filter(Boolean).length;
/** An exercise in your own words. fields: [key, label, question, least number of words]. start: how an answer could begin, or {title,code} to show. */
export const write=(goal,fields,todo,start,hint,solution,more=[])=>({story:fields,goal,todo,...(start.code?{look:[start.code],lookCode:true,lookTitle:start.title}:{look:[start],lookTitle:'How it could start'}),hint,solution,
  note:'This is saved only in this browser. We check a few simple things. Whether it is good is up to you.',
  checks:[{name:'Every part is there',did:'Counted the words: '+fields.map(([,label,,n])=>`${label} at least ${n}`).join(', '),want:'every part is long enough',got:v=>{const low=fields.filter(([k,,,n])=>words(v[k])<n).map(([,label])=>label);return low.length?'too short: '+low.join(', '):'every part is long enough'},tip:'Write it the way you would say it.'},...more]});
/** A check that one part of a written answer contains something. */
export const has=(name,key,label,pattern,what,tip)=>({name,did:`Looked in “${label}” for ${what}`,want:'found',got:v=>pattern.test(v[key]||'')?'found':'not found',tip});
