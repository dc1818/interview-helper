// The rules of the Saturday mock interview: when it starts, which problem and questions come. Pure, so it can be tested.
import {addDays} from './problem-reviews.js';
/** [name, Japanese, minutes]. Together 45, the time of the lesson it replaces. */
export const parts=[['Introduce yourself','自己紹介',2],['Coding','コーディング',25],['Questions','質問',12],['Look back','振り返り',6]];
/** From the third week, and only once a few problems have been solved. days: when something was completed. */
export function ready(days,solved,today){const first=[...days].filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort()[0];return !!first&&addDays(first,14)<=today&&solved>=4}
/** An unseen problem that is fair: a technique the learner has met, medium if possible, and not the same technique every week. */
export function pick(problems,{seen,met,open,past}){
  const times=g=>past.filter(m=>m.group===g).length,done=new Set(past.map(m=>m.title)),rank=p=>[met(p.group)?0:1,open(p)?0:1,p.level==='Medium'?0:p.level==='Easy'?1:2,times(p.group),p.stage===3?0:1];
  const fresh=problems.filter(p=>!seen(p)&&!done.has(p.title)),list=fresh.length?fresh:problems.filter(p=>!done.has(p.title)),from=list.length?list:problems;
  return from.map((p,i)=>[rank(p),i,p]).sort((a,b)=>{for(let i=0;i<a[0].length;i++)if(a[0][i]!==b[0][i])return a[0][i]-b[0][i];return a[1]-b[1]})[0][2];
}
const story=['Tell me about something difficult you built or learned, and what you did yourself.','Say the situation, your task, what you did, and how it ended. Most of the time belongs to what you did.'];
const basics=[['What happens when you open a web page?','The browser finds the address with DNS, connects to the server, asks for the page over HTTPS, and draws what comes back.'],['When would you use a dictionary instead of a list?','When you look things up by a key. That takes about the same time however much is stored, while a list has to be searched.']];
/** Two questions about the solution, two from finished lessons, and one about the learner. The least asked come first. */
export function questions(p,lessons,past){
  const asked=q=>past.filter(m=>m.asked?.includes(q)).length,least=list=>list.map((x,i)=>[asked(x[0]),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]);
  const facts=least([...lessons.filter(l=>!l.story).map(l=>[l.question,l.answer]).reverse(),...basics]).slice(0,2),you=least([...lessons.filter(l=>l.story).map(l=>[l.question,l.answer]),story])[0];
  return[['How much time and memory does your solution take, and why?',p.cost],['Is there another way to solve it? What would be better or worse?',p.idea],...facts,you];
}
/** What interviewers look at, as things the learner can honestly answer. The advice is shown before the next interview. */
export const checklist=[
  ['asked','I said the task in my own words and asked about unclear inputs before I wrote code.','Say the task in your own words first, and ask what the inputs can look like.'],
  ['simple','I named a simple solution and its cost before a faster one.','Name the simplest solution first, and what it costs.'],
  ['aloud','I talked while I was writing.','Keep talking while you write, even if it feels strange.'],
  ['tested','I went through my code with an example before I said it was finished.','Go through your code line by line with an example before you say you are finished.'],
  ['edges','I named special cases, such as an empty list.','Name special cases: nothing, one item, equal items.'],
  ['calm','When I was stuck, I said what I was thinking.','When you are stuck, say what you know and what you would try next.']
];
export const advice=m=>checklist.find(([k])=>!m?.checks?.[k])?.[2]||'';
