// Turns a lesson's files and checks into code that runs in the sandbox. Pure, so tests can run it in Node too.
export const marker='\u0001checks:';
const js=JSON.stringify;

/** Small stand-in for real modules: enough import and export forms for practice files. */
export function moduleSource(text){
  const names=[];let out=String(text);
  const pairs=list=>list.split(',').map(x=>x.trim()).filter(Boolean).map(x=>x.split(/\s+as\s+/).map(y=>y.trim()));
  out=out.replace(/^[ \t]*import\s+([^'"]+?)\s+from\s+['"]([^'"]+)['"];?/gm,(m,what,from)=>{
    const whole=what.match(/^\*\s+as\s+(\w+)$/);if(whole)return`const ${whole[1]}=await load(${js(from)});`;
    const named=what.match(/\{([^}]*)\}/),main=what.replace(/\{[^}]*\}/,'').replace(/,/g,'').trim(),parts=[];
    if(main)parts.push(`default:${main}`);if(named)pairs(named[1]).forEach(([a,b])=>parts.push(b?`${a}:${b}`:a));
    return`const {${parts.join(',')}}=need(await load(${js(from)}),${js(parts.map(p=>p.split(':')[0]))},${js(from)});`;
  });
  out=out.replace(/^([ \t]*)export\s+default\s+(async\s+function\*?|function\*?|class)\s+(\w+)/gm,(m,s,kind,name)=>{names.push(['default',name]);return`${s}${kind} ${name}`})
    .replace(/^([ \t]*)export\s+default\s+/gm,(m,s)=>{names.push(['default','__default']);return`${s}const __default=`})
    .replace(/^([ \t]*)export\s+(const|let|var|async\s+function\*?|function\*?|class)\s+(\w+)/gm,(m,s,kind,name)=>{names.push([name,name]);return`${s}${kind} ${name}`})
    .replace(/^[ \t]*export\s*\{([^}]*)\};?/gm,(m,list)=>{pairs(list).forEach(([a,b])=>names.push([b||a,a]));return''});
  return`${out}\nreturn {${names.map(([to,from])=>js(to)+':'+from).join(',')}};`;
}
const moduleTools=`const Async=Object.getPrototypeOf(async function(){}).constructor,loaded={};
const need=(m,names,from)=>{for(const n of names)if(!(n in m))throw new SyntaxError(from+' does not export '+(n==='default'?'a default':n));return m};
const load=name=>{name=name.replace(/^\\.\\//,'');if(!(name in sources))throw new Error('There is no file called '+name);return loaded[name]??=new Async('load','need',sources[name])(load,need)};`;
/** A tiny version of Jest's test and expect. */
export const testTools=`function runTests(source,things){
  const results=[],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)&&typeof a===typeof b;
  const test=(name,f)=>{try{f();results.push([name,null])}catch(e){results.push([name,String(e.message||e)])}};
  const expect=value=>{const make=not=>{const ok=(pass,text)=>{if(pass===not)throw new Error((not?'Did not expect ':'Expected ')+text)};const show=x=>typeof x==='function'?'a function':JSON.stringify(x);return{
    toBe:x=>ok(Object.is(value,x),show(value)+' to be '+show(x)),toEqual:x=>ok(same(value,x),show(value)+' to equal '+show(x)),toBeCloseTo:x=>ok(Math.abs(value-x)<0.005,show(value)+' to be close to '+x),
    toContain:x=>ok(value.includes(x),show(value)+' to contain '+show(x)),toBeTruthy:()=>ok(!!value,show(value)+' to be truthy'),toBeFalsy:()=>ok(!value,show(value)+' to be falsy'),
    toThrow:()=>{let threw=false;try{value()}catch{threw=true}ok(threw,'the function to throw')}}};return{...make(false),not:make(true)}};
  new Function('test','it','expect','describe',...Object.keys(things),source)(test,test,expect,(n,f)=>f(),...Object.values(things));
  return{total:results.length,failed:results.filter(r=>r[1]).length,results};
}`;
const runner=checks=>`
;const __results=[];
for(const [name,body] of ${js(checks.map(([name])=>[name]))}.map((c,i)=>[c[0],[${checks.map(([,code])=>`async()=>{${code}\n}`).join(',')}][i]])){
  try{const said=await body();__results.push([name,said===true?null:said===false||said===undefined?'Not yet.':String(said)])}catch(e){__results.push([name,String(e&&e.message||e)])}
}`;
/** Code for the JavaScript sandbox. */
export function program(task,files){
  const setup=task.setup||'',names=Object.keys(files);
  if(names.length===1&&!task.modules&&!task.text)return setup+'\n'+files[names[0]]+'\n'+runner(task.checks)+`\nconsole.log(${js(marker)}+JSON.stringify(__results));`;
  const sources=Object.fromEntries(names.filter(n=>n.endsWith('.js')&&task.modules).map(n=>[n,moduleSource(files[n])]));
  return`${setup}\n${task.tests?testTools:''}\nconst files=${js(files)},sources=${js(sources)};\n${moduleTools}\n${runner(task.checks)}\nconsole.log(${js(marker)}+JSON.stringify(__results));`;
}
/** A whole page for the preview, which also checks itself. */
export function pageDocument(task,files){
  const safe=s=>s.replace(/<\/script/gi,'<\\/script');
  return`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${files['style.css']||''}</style></head><body>${files['index.html']||''}
<script>const __errors=[];addEventListener('error',e=>__errors.push(e.message));addEventListener('unhandledrejection',e=>__errors.push(String(e.reason&&e.reason.message||e.reason)));addEventListener('submit',e=>{if(!e.defaultPrevented){e.preventDefault();const m='The form would reload the page here. Call event.preventDefault() first.';if(!__errors.includes(m))__errors.push(m)}});${safe(task.setup||'')}</script>
<script>${safe(files['app.js']||'')}</script>
<script>(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));${safe(runner(task.checks))}
parent.postMessage({type:'lesson-page',results:__results,error:__errors.join('\\n')},'*')})()</script></body></html>`;
}
export function readResults(output){
  const text=String(output||''),i=text.lastIndexOf(marker);if(i<0)return{output:text,results:null};
  return{output:text.slice(0,i),results:JSON.parse(text.slice(i+marker.length).split('\n')[0])};
}
