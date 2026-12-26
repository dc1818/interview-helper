// Small helpers for writing back-end lessons. A test runs every example, starter and answer on the practice server.
export {q,lesson} from './lesson-parts.js';
/** A step that shows a server and asks what it does. "visit" is what the test does with it, and its last line has to give the right option. */
export const sv=(say,code,ask,options,answer,because,visit,files,more)=>({say,code,ask,options,answer,because,visit,files,with:more});
/** A check on a freshly started server, called s. The last line of "run" is compared with "want". */
export const on=(name,did,run,want,tip)=>({name,did,run:'const s=await start();\n'+run,want,tip:got=>typeof tip==='function'?tip(got):tip||''});
/** The same, but the check starts the server itself. */
export const by=(name,did,run,want,tip)=>({name,did,run,want,tip:got=>typeof tip==='function'?tip(got):tip||''});
/** An exercise on the practice server. The files that are not in the solution stay as they are. home: how to build it for real. */
export const server=(goal,todo,look,files,hint,checks,solution,more={})=>({server:true,goal,todo,look,hint,files,checks,solution:{...files,...solution},...more});
export const sq=(say,tables,code,options,answer,because)=>({say,tables,code,sql:true,options,answer,because});
export const sql=(goal,todo,look,tables,start,hint,checks,solution,more={})=>({sql:true,goal,todo,look:[look],lookCode:true,hint,tables,files:{'query.sql':start},checks:checks.map(([name,did,want,o={}])=>({name,did,want,...o,tip:typeof o.tip==='string'?()=>o.tip:o.tip})),solution,...more});
