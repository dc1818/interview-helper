// Brings the exercises of important lessons back after a few weeks. Pure: the record is {title: {step, due, clean, known}}.
import {addDays} from './problem-reviews.js';
export const gaps=[14,45];
/** Lessons that interviews ask about and that are easy to forget. Projects are too long to repeat, and techniques come back as LeetCode problems. */
export const important=[
  'Factory Functions and the Module Pattern','Asynchronous Code','Async and Await','Scope And Hoisting','Types, Equality And Coercion','What this Means','Prototypes','Debounce And Throttle','The Event Loop','Events And Delegation','Copies, Maps And Sets',
  'Keys In React','Introduction To State','More On State','How To Deal With Side Effects','Fetching Data In React','How React Updates The Page','Forms In React','State With useReducer','Avoiding Needless Work','Writing Your Own Hooks',
  'Semantic HTML And Accessibility','Flexbox And Grid','Unions And Narrowing','Generics','Python Traps','Generators And Decorators',
  'Routes','Controllers','Forms and Data Handling','Using PostgreSQL','Authentication Basics','API Security','Testing Routes and Controllers',
  'HTTP And HTTPS','Cookies, Sessions, Tokens And CORS','Indexes And Query Plans','Transactions, And SQL Or NoSQL','Race Conditions And Locks','Designing A REST API','Injection, XSS And CSRF','Caching','Designing A URL Shortener','Composition Or Inheritance'
];
/** Finished for the first time. If every check passed right away, once more after 45 days is enough. */
export function finished(saved,title,today,clean){
  if(saved[title]||!important.includes(title))return saved;const step=clean?1:0;return{...saved,[title]:{step,due:addDays(today,gaps[step]),clean}};
}
/** Done again. Alone: wait longer, then it is known and stays away. With help: back in two weeks. */
export function again(saved,title,today,alone){
  const r=saved[title]||{step:0};if(!alone)return{...saved,[title]:{step:0,due:addDays(today,gaps[0]),clean:false}};
  if(r.step>=gaps.length-1)return{...saved,[title]:{...r,due:null,known:true}};
  return{...saved,[title]:{...r,step:r.step+1,due:addDays(today,gaps[r.step+1])}};
}
/** A lesson gives way to a waiting problem, but not for longer than a week. */
export const pressing=(r,today)=>addDays(r.due,7)<=today;
