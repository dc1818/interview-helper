// Runs back-end lessons in Node, on the same practice server that the site uses in the browser.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {createHash} from 'node:crypto';
import {serverProgram,readResults,readPage,sqlFile,needsSql} from '../assets/lesson-runner.js';
const Async=Object.getPrototypeOf(async function(){}).constructor;let text;
/** The database engine is downloaded once, checked, and kept in the computer's temporary folder. */
export async function engine(){
  if(text)return text;const [url,hash]=sqlFile,file=path.join(os.tmpdir(),'interview-helper-sql-asm-1.13.0.js'),good=t=>'sha384-'+createHash('sha384').update(t).digest('base64')===hash;
  if(fs.existsSync(file)&&good(fs.readFileSync(file,'utf8')))return text=fs.readFileSync(file,'utf8');
  const t=await (await fetch(url)).text();if(!good(t))throw new Error('The database engine is not the expected file.');fs.writeFileSync(file,t);return text=t;
}
export async function runServer(task,files){
  let o='';const say=(...a)=>{o+=a.map(x=>typeof x==='string'?x:JSON.stringify(x)??String(x)).join(' ')+'\n'};
  await new Async('console','process',serverProgram(task,files,needsSql(task,files)?await engine():''))({log:say,error:say,warn:say},undefined);const p=readPage(o);return{...readResults(p.output),page:p.page};
}
