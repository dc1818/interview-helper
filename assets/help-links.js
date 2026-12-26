// Lessons elsewhere for the syntax an exercise needs. They open in a new tab, so the exercise stays as it is.
import {esc} from './study-store.js';
import {techniqueLessons} from './technique-lessons-data.js';
const bolt=n=>'https://sqlbolt.com/lesson/'+n,pg=n=>'https://www.postgresql.org/docs/current/'+n+'.html',mdn='https://developer.mozilla.org/en-US/docs/';
const pythonBasics=['Python loops, conditions and functions (Python tutorial)','https://docs.python.org/3/tutorial/controlflow.html'],pythonLists=['Python lists, sets and dictionaries (Python tutorial)','https://docs.python.org/3/tutorial/datastructures.html'];
/** For each SQL skill: a lesson with small exercises where there is one, then the full explanation. */
export const sqlHelp={
  'Choosing rows':[['Choosing rows with WHERE (SQLBolt)',bolt('select_queries_with_constraints')],['Sorting and limiting rows (SQLBolt)',bolt('filtering_sorting_query_results')],['Rows with NULL (SQLBolt)',bolt('select_queries_with_nulls')]],
  Joins:[['Joining two tables (SQLBolt)',bolt('select_queries_with_joins')],['Outer joins (SQLBolt)',bolt('select_queries_with_outer_joins')],['Joins, step by step (PostgreSQL)',pg('tutorial-join')]],
  Grouping:[['GROUP BY and counting (SQLBolt)',bolt('select_queries_with_aggregates')],['HAVING (SQLBolt)',bolt('select_queries_with_aggregates_pt_2')],['Grouping, step by step (PostgreSQL)',pg('tutorial-agg')]],
  'Text, dates and CASE':[['CASE (PostgreSQL)',pg('functions-conditional')],['Text functions (SQLite, which runs here)','https://sqlite.org/lang_corefunc.html'],['Date functions (SQLite, which runs here)','https://sqlite.org/lang_datefunc.html']],
  Subqueries:[['Subqueries (SQLBolt)','https://sqlbolt.com/topic/subqueries'],['EXISTS and IN (PostgreSQL)',pg('functions-subquery')]],
  'Window functions':[['Window functions, step by step (PostgreSQL)',pg('tutorial-window')],['All window functions (SQLite, which runs here)','https://sqlite.org/windowfunctions.html']],
  'Step by step with WITH':[['WITH (PostgreSQL)',pg('queries-with')],['Subqueries (SQLBolt)','https://sqlbolt.com/topic/subqueries']]
};
// When finding the skill is part of the task, the links must not give it away.
const anySql=[['All SQL lessons in order (SQLBolt)','https://sqlbolt.com/'],['The parts of a SELECT (SQLBolt)',bolt('select_queries_order_of_execution')]];
const kinds={
  sql:anySql,python:[pythonBasics,pythonLists],
  server:[['Writing routes (Express)','https://expressjs.com/en/guide/routing.html'],['JavaScript guide (MDN)',mdn+'Web/JavaScript/Guide']],
  react:[['React, a quick start (React)','https://react.dev/learn']],types:[['The everyday types (TypeScript)','https://www.typescriptlang.org/docs/handbook/2/everyday-types.html'],['TypeScript for JavaScript programmers (TypeScript)','https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html']],
  page:[['HTML, CSS and JavaScript for beginners (MDN)',mdn+'Learn_web_development/Core']],code:[['JavaScript guide (MDN)',mdn+'Web/JavaScript/Guide']]
};
const once=list=>list.filter(([,url],i)=>list.findIndex(x=>x[1]===url)===i),big=s=>s[0].toUpperCase()+s.slice(1);
/** A LeetCode or SQL problem. hidden: the skill is not told yet. */
export function problemHelp(p,hidden=false){
  if(p.sql)return hidden?anySql:sqlHelp[p.group];
  return once([...hidden?[]:(techniqueLessons.find(l=>l.title===p.group)?.links||[]).map(([n,u],i)=>[i?p.group+' in Python ('+n.replace(/^the /,'')+')':p.group+' ('+n.replace(/^the /,'')+')',u]),pythonBasics,pythonLists]);
}
/** A lesson: its own pages first, then the basics of the language it uses. */
export function lessonHelp(l){
  const t=l.task,kind=['sql','python','server','react','types','page'].find(k=>t[k])||'code';
  return once([...(l.links||[['The Odin Project lesson',l.url],['the reference',l.more]]),...t.story?[]:kinds[kind]]).map(([n,u])=>[big(n),u]);
}
export const pythonHelp=[pythonBasics,pythonLists,['Errors and exceptions (Python tutorial)','https://docs.python.org/3/tutorial/errors.html']];
export const allHelp=[...Object.values(sqlHelp).flat(),...Object.values(kinds).flat(),...pythonHelp];
export const helpHtml=links=>`<details class="study-hint help-links"><summary>Stuck on the syntax? Read a lesson</summary><ul>${links.map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul><p class="mute">These open in a new tab. What you wrote stays here.</p></details>`;
