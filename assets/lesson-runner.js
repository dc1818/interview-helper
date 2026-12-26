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
/** A value the way a person would write it. Also runs inside the sandbox, so it can't use anything outside itself. */
export function showValue(v,depth=0){
  if(typeof v==='string')return JSON.stringify(v);if(typeof v==='function')return/^class\b/.test(String(v))?'a class':'a function';
  if(v===null||typeof v!=='object')return String(v);if(v instanceof Error)return'the error '+JSON.stringify(v.message);if(typeof v.then==='function')return'a promise';
  if(depth>2)return'…';if(Array.isArray(v))return'['+v.map(x=>showValue(x,depth+1)).join(', ')+']';
  const parts=Object.keys(v).map(k=>k+': '+showValue(v[k],depth+1));return parts.length?'{ '+parts.join(', ')+' }':'{}';
}
/** Same contents, whatever order an object's keys are in. */
export function sameValue(a,b){
  if(Object.is(a,b))return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&sameValue(a[k],b[k]));
}
// Runs each check. The last line of a check is the value to compare. "after" cleans up, even when a check fails.
const runner=(checks,after='')=>{
  const body=c=>{const lines=c.run.split('\n'),last=lines.pop();return`async()=>{try{${lines.join('\n')}\nreturn(${last}\n)}finally{${after}}}`};
  return`
;const __results=[];${showValue}
${sameValue}
for(const [run,test,words] of [${checks.map(c=>`[${body(c)},got=>${c.ok?`!!(${c.ok})`:`sameValue(got,${js(c.want)})`},${!!c.did}]`).join(',')}]){
  try{const got=await run();__results.push({ok:test(got),got:words&&typeof got==='string'?got:showValue(got)})}catch(e){__results.push({ok:false,error:e instanceof Error?e.name+': '+e.message:String(e)})}
}`};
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
// React 18 is the last version that comes as plain script files. The parts taught here work the same in newer versions.
const cdn='https://cdn.jsdelivr.net/npm/';
/** Address and fingerprint of each file. The site downloads them once, because a sandboxed page can't keep a copy. */
export const reactFiles=[['react@18.3.1/umd/react.development.js','hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L'],['react-dom@18.3.1/umd/react-dom.development.js','u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm']].map(([file,hash])=>[cdn+file,'sha384-'+hash]);
export const babelFile=[cdn+'@babel/standalone@7.26.4/babel.min.js','sha384-x/ilTFv/u/eu6YSmkFDZl5V5Mm/pkxxcVv2cVJOrr1J0rvILhMvRBCy6yA75wYBj'];
/** Turn one JSX file into plain JavaScript. The Babel library is passed in. */
export function compileReact(babel,code){
  if(!/export\s+default/.test(code))code+='\nexport default App;';
  return babel.transform(code,{filename:'App.jsx',presets:[['react',{runtime:'classic'}]],plugins:['transform-modules-commonjs']}).code;
}
/** A page that shows a React component, then runs the checks on fresh copies of it. */
export function reactDocument(task,compiled,libraries){
  const safe=s=>s.replace(/<\/script/gi,'<\\/script');
  return`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;"><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:dark;background:#26272b;color:#e6e6e1}body{font:18px sans-serif;padding:16px}button,input{font:inherit;padding:6px 12px;margin:3px}input[type=checkbox]{width:20px;height:20px}</style></head><body><div id="root"></div>
<script>const __errors=[],warnings=[],timers=new Set();const __note=m=>{m=String(m);if(!__errors.includes(m))__errors.push(m)};
addEventListener('error',e=>{if(e.message)__note(e.message)});addEventListener('unhandledrejection',e=>__note(e.reason&&e.reason.message||e.reason));
console.error=(...a)=>{let i=1;warnings.push(typeof a[0]==='string'?a[0].replace(/%s/g,()=>String(a[i++])):String(a[0]))};console.warn=console.info=()=>{};
const __set=setInterval,__clear=clearInterval;window.setInterval=(...a)=>{const id=__set(...a);timers.add(id);return id};window.clearInterval=id=>{timers.delete(id);__clear(id)};
addEventListener('submit',e=>{if(!e.defaultPrevented){e.preventDefault();__note('The form would reload the page here. Call event.preventDefault() first.')}});</script>
${libraries.map(text=>`<script>${safe(text)}</script>`).join('\n')}
<script>const exports={};(function(exports,require){${safe(compiled)}
})(exports,name=>{if(name==='react')return React;throw new Error('This practice page only has react, not '+name)});</script>
<script>(async()=>{
const wait=ms=>new Promise(r=>setTimeout(r,ms)),h=window.React&&React.createElement,send=(results,error)=>parent.postMessage({type:'lesson-page',results,error},'*');
if(!window.React||!window.ReactDOM)return send(null,'React could not start. Reload the page and try again.');
const {default:App,...parts}=exports;if(!App)return send(null,__errors.join('\\n')||'App.jsx needs a default export.');
const show=async element=>{const el=document.createElement('div');document.body.append(el);const root=ReactDOM.createRoot(el);root.render(element);await wait(20);const v={el,text:()=>el.innerText,
  click:async s=>{const x=el.querySelector(s);if(!x)throw new Error('There is no '+s+' on the page.');x.click();await wait(20)},press:async label=>{const b=[...el.querySelectorAll('button')].find(x=>x.textContent.trim()===label);if(!b)throw new Error('There is no '+label+' button.');b.click();await wait(20)},
  type:async(s,text)=>{const x=el.querySelector(s);if(!x)throw new Error('There is no '+s+' on the page.');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,text);x.dispatchEvent(new Event('input',{bubbles:true}));await wait(20)},
  update:async e=>{root.render(e);await wait(20)},gone:async()=>{root.unmount();el.remove();await wait(10)}};__open.push(v);return v},__open=[];
ReactDOM.createRoot(document.getElementById('root')).render(h(App));await wait(30);
${safe(`const {${task.parts?.join(',')||''}}=parts;`+runner(task.checks,'for(const v of __open.splice(0))await v.gone()'))}
send(__results,__errors.join('\\n'))})()</script></body></html>`;
}
export function readResults(output){
  const text=String(output||''),i=text.lastIndexOf(marker);if(i<0)return{output:text,results:null};
  return{output:text.slice(0,i),results:JSON.parse(text.slice(i+marker.length).split('\n')[0])};
}
