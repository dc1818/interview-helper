// Turns a lesson's files and checks into code that runs in the sandbox. Pure, so tests can run it in Node too.
import {serverKit} from './server-kit.js';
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
  out=out.replace(/^[ \t]*import\s+(['"][^'"]+['"]);?/gm,'await load($1);').replace(/\bimport\.meta\b/g,'__meta').replace(/(^|[^.\w])import\(/gm,'$1load(');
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
const pageMarker='\u0001page:';
/** Code for the sandbox: the learner's back end on the practice server. "changes" are copies with one mistake, for lessons about testing. */
export function serverProgram(task,files,sqlText=''){
  const compile=list=>Object.fromEntries(Object.entries(list).filter(([n])=>n.endsWith('.js')).map(([n,c])=>[n,moduleSource(c)])),all={...task.hidden,...files};
  const changes=Object.fromEntries(Object.entries(task.changes||{}).map(([k,[file,from,to]])=>{if(!all[file].includes(from))throw new Error('Nothing to change for '+k);return[k,{[file]:moduleSource(all[file].replace(from,()=>to))}]}));
  return`const SQL=${sqlText?`await (function(module,exports,define){${sqlText}\n;return initSqlJs})(undefined,undefined,undefined)()`:'null'};
const serverKit=${serverKit};
const files=${js(all)},sources=${js(compile(all))},changes=${js(changes)},printed=new Set;
const begin=(o={})=>serverKit({sources:{...sources,...(o.change?changes[o.change]:{})},files:{...files,...o.files},env:o.env||${js(task.env||{})},db:o.db??${js(task.dbFile?all[task.dbFile]:task.db||'')},entry:${js(task.entry||'')},SQL,printed});
const start=o=>begin(o).start(),wait=ms=>new Promise(r=>setTimeout(r,ms));
${task.setup||''}
${runner(task.checks)}
${task.preview?`try{const s=await start(),r=await s.get(${js(task.preview)});let page=r.text;for(const m of page.matchAll(/<link[^>]*href="([^"]+\.css)"[^>]*>/g)){const c=await s.get(m[1]);if(c.status===200)page=page.replace(m[0],()=>'<style>'+c.text+'</style>')}if(r.type==='text/html')console.log(${js(pageMarker)}+JSON.stringify(page))}catch{}`:''}
console.log(${js(marker)}+JSON.stringify(__results));`;
}
/** Takes the page to show out of what was printed. */
export function readPage(output){const m=String(output||'').match(new RegExp(pageMarker+'(.*)\n'));return m?{page:JSON.parse(m[1]),output:output.replace(m[0],'')}:{output}}
/** The database engine, only downloaded by lessons that use it. */
export const sqlFile=['https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/sql-asm.js','sha384-04xICOv9QH4nIHeW9MhVi+rzSYpaWEc5wgg8nNu0tjhZAnVs2EtQj0JgwqQRDW+x'];
export const needsSql=(task,files)=>!!task.db||!!task.dbFile||Object.values({...task.hidden,...files}).some(c=>/from\s+['"]pg['"]/.test(c));
/** A whole page for the preview, which also checks itself. */
export function pageDocument(task,files){
  const safe=s=>s.replace(/<\/script/gi,'<\\/script');
  return`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${files['style.css']||''}</style></head><body>${files['index.html']||''}
<script>const __errors=[];addEventListener('error',e=>__errors.push(e.message));addEventListener('unhandledrejection',e=>__errors.push(String(e.reason&&e.reason.message||e.reason)));addEventListener('submit',e=>{if(!e.defaultPrevented){e.preventDefault();const m='The form would reload the page here. Call event.preventDefault() first.';if(!__errors.includes(m))__errors.push(m)}});${safe(task.setup||'')}</script>
<script>${safe(files['app.js']||'')}</script>
<script>(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<200&&!(document.readyState==='complete'&&innerWidth&&document.documentElement.clientWidth);i++)await wait(10); // on a busy computer, the preview gets its size a little later
${safe(runner(task.checks))}
parent.postMessage({type:'lesson-page',results:__results,error:__errors.join('\\n')},'*')})()</script></body></html>`;
}
// React 18 is the last version that comes as plain script files. The parts taught here work the same in newer versions.
const cdn='https://cdn.jsdelivr.net/npm/';
/** Address and fingerprint of each file. The site downloads them once, because a sandboxed page can't keep a copy. */
export const reactFiles=[['react@18.3.1/umd/react.development.js','hD6/rw4ppMLGNu3tX5cjIb+uRZ7UkRJ6BPkLpg4hAu/6onKUg4lLsHAs9EBPT82L'],['react-dom@18.3.1/umd/react-dom.development.js','u6aeetuaXnQ38mYT8rp6sbXaQe3NL9t+IBXmnYxwkUI2Hw4bsp2Wvmx4yRQF1uAm']].map(([file,hash])=>[cdn+file,'sha384-'+hash]);
export const babelFile=[cdn+'@babel/standalone@7.26.4/babel.min.js','sha384-x/ilTFv/u/eu6YSmkFDZl5V5Mm/pkxxcVv2cVJOrr1J0rvILhMvRBCy6yA75wYBj'];
/** The real router and testing library, only downloaded by lessons that use them. */
const extras={router:[['@remix-run/router@1.21.0/dist/router.umd.min.js','TsZAEUnc96U6EyD3PdNTKE28pCOXgD6CaThNr0v8WoTuJvoon+QhTwq3TSAwjIPR'],['react-router@6.28.0/dist/umd/react-router.production.min.js','t2jQgp8uR53SxSbaL4L2haaxo2se9xQOzhCiym+H3Yyh2JupXXxwvj/+V/EQeg7e'],['react-router-dom@6.28.0/dist/umd/react-router-dom.production.min.js','LxdpoWty3Vy3pjjECHDsT/D8M7c7kVmvRHxxmvlkU/E/ZpO09nOmRl78Qqa0jE4e']],
  testing:[['@testing-library/dom@10.4.0/dist/@testing-library/dom.umd.min.js','wCOkVm/gozRb+Sz4QEFzJMNenAdan6bcTzVzotFH446wvQztmzY2I2yrVz6sG+Uz'],['@testing-library/react@16.1.0/dist/@testing-library/react.umd.min.js','3j/heGBcHKmwfqAaRabFgLASazqWkd9kXb3CIc5d0T17EmVp02ilbOQNPhCFix1n']]};
const usesTests=code=>/\bexpect\(/.test(code)||/from ['"]vitest['"]/.test(code);
/** Every library file that this code needs. */
export function librariesFor(code){return[...reactFiles,...[/from ['"]react-router/.test(code)&&'router',usesTests(code)&&'testing'].filter(Boolean).flatMap(k=>extras[k].map(([file,hash])=>[cdn+file,'sha384-'+hash]))]}
/** Turn one JSX file into plain JavaScript. The Babel library is passed in. */
export function compileReact(babel,code,filename='App.jsx'){
  if(!/export\s+default/.test(code)&&/\b(function|const|let|class)\s+App\b/.test(code))code+='\nexport default App;';
  return babel.transform(code,{filename,presets:[['react',{runtime:'classic'}]],plugins:['transform-modules-commonjs']}).code;
}
// A pretend server for lessons about fetching. Checks can make it slow, broken or offline.
const pretendServer=`const server={};const resetServer=()=>Object.assign(server,{delay:5,status:200,offline:false,calls:[]});resetServer();
const __drinks=[{id:1,name:'Green tea',price:3},{id:2,name:'Coffee',price:4},{id:3,name:'Milk',price:2}];
window.fetch=(url,{signal}={})=>new Promise((ok,no)=>{url=String(url);server.calls.push(url);const stop=()=>no(new DOMException('The request was aborted.','AbortError'));if(signal?.aborted)return stop();signal?.addEventListener('abort',stop);
  const id=url.match(/^\\/api\\/drinks\\/(\\d+)$/)?.[1],body=url==='/api/drinks'?__drinks:id&&__drinks.find(d=>d.id===Number(id)),status=server.status!==200?server.status:url==='/api/broken'?500:body?200:404,{offline}=server;
  setTimeout(()=>offline?no(new TypeError('Failed to fetch')):ok(new Response(JSON.stringify(status===200?body:{message:'Something is wrong on the server'}),{status})),typeof server.delay==='function'?server.delay(url):server.delay)});`;
// Small versions of Vitest and user-event. The render and screen functions are the real React Testing Library.
const testingTools=`window.dom=window.TestingLibraryDom;window.ReactDOMClient=ReactDOM;window.ReactTestUtils={act:React.act};window.IS_REACT_ACT_ENVIRONMENT=true;`;
const testTools2=`const __tests=[];let __group='';const RTL=window.TestingLibraryReact,act=f=>new Promise((ok,no)=>RTL.act(f).then(ok,no)),__show=x=>x instanceof Element?'<'+x.tagName.toLowerCase()+'>':x instanceof Event||x?.nativeEvent?'an event object':showValue(x);
const it=(name,f)=>{__tests.push([__group+name,f])},describe=(name,f)=>{const old=__group;f();__group=old};
const vi={fn(f){let next=f;const mock=(...a)=>{mock.mock.calls.push(a);return next?.(...a)};mock.mock={calls:[]};mock.mockReturnValue=v=>{next=()=>v;return mock};mock.mockResolvedValue=v=>{next=async()=>v;return mock};mock.mockImplementation=g=>{next=g;return mock};mock.mockClear=()=>{mock.mock.calls=[];return mock};return mock}};
const expect=value=>{const make=not=>{const ok=(pass,text)=>{if(!!pass===not)throw new Error((not?'Did not expect ':'Expected ')+text)},text=()=>value.textContent.replace(/\\s+/g,' ').trim(),has=(t,x)=>x instanceof RegExp?x.test(t):t.includes(x),calls=()=>{if(!value?.mock)throw new Error('This only works on a mock, made with vi.fn().');return value.mock.calls},list=()=>calls().length?calls().map(c=>'('+c.map(__show).join(', ')+')').join(' and '):'nothing, because it was never called';return{
  toBe:x=>ok(Object.is(value,x),__show(value)+' to be '+__show(x)),toEqual:x=>ok(sameValue(value,x),__show(value)+' to equal '+__show(x)),toBeNull:()=>ok(value===null,__show(value)+' to be null'),toBeTruthy:()=>ok(value,__show(value)+' to be truthy'),toBeFalsy:()=>ok(!value,__show(value)+' to be falsy'),
  toHaveLength:n=>ok(value.length===n,'a length of '+value.length+' to be '+n),toContain:x=>ok(value.includes(x),__show(value)+' to contain '+__show(x)),toMatch:x=>ok(has(value,x),__show(value)+' to match '+x),
  toBeInTheDocument:()=>ok(value&&document.contains(value),(value?__show(value):'nothing')+' to be on the page'),toBeVisible:()=>ok(value&&document.contains(value),'it to be visible'),toHaveTextContent:x=>ok(has(text(),x),JSON.stringify(text())+' to contain '+(x instanceof RegExp?x:JSON.stringify(x))),
  toBeDisabled:()=>ok(value.disabled,'the '+__show(value)+' to be disabled'),toBeEnabled:()=>ok(!value.disabled,'the '+__show(value)+' to be enabled'),toHaveValue:x=>ok((value.type==='number'?Number(value.value):value.value)===x,'the value '+__show(value.value)+' to be '+__show(x)),toBeChecked:()=>ok(value.checked,'the box to be checked'),
  toHaveBeenCalled:()=>ok(calls().length,'the mock to have been called'),toHaveBeenCalledOnce:()=>ok(calls().length===1,'one call, got '+calls().length),toHaveBeenCalledTimes:n=>ok(calls().length===n,n+' calls, got '+calls().length),toHaveBeenCalledWith:(...x)=>ok(calls().some(c=>sameValue(c,x)),'a call with ('+x.map(__show).join(', ')+'), got '+list())}};return{...make(false),not:make(true)}};
const __put=(x,value)=>RTL.fireEvent.change(x,{target:{value}}),userEvent={click:x=>act(async()=>{await null;if(!x.disabled)RTL.fireEvent.click(x)}),clear:x=>act(async()=>{await null;__put(x,'')}),
  type:async(x,text)=>{for(const key of String(text).match(/{Enter}|[\\s\\S]/g)||[])await act(async()=>{await null;if(key==='{Enter}')x.form?.requestSubmit();else __put(x,x.value+key)})}};userEvent.setup=()=>userEvent;
const {render,screen,within,waitFor,fireEvent}=RTL;
const runTests=async name=>{__tests.length=0;let app={};if(name)__apps[name](app,__require);__main({},from=>/^\\.\\/App(\\.jsx)?$/.test(from)&&name?app:__require(from));const results=[];
  for(const [title,f] of __tests.slice()){try{await f();results.push([title,null])}catch(e){results.push([title,String(e.message||e).split('\\n')[0]])}await new Promise(r=>setTimeout(r,5));RTL.cleanup();resetServer()}return results};
/** For the checks: does the learner's test file pass, and does it notice a mistake? */
const onWorking=async()=>{const all=await runTests('good'),bad=all.filter(x=>x[1]);return!all.length?'there are no tests yet':bad.length?bad.map(x=>'"'+x[0]+'" failed: '+x[1]).join(' '):'every test passed'};
const onBroken=async name=>(await runTests(name)).some(x=>x[1])?'at least one test failed':'every test passed, so the mistake got through';
`;
/** A page that shows a React component, then runs the checks on fresh copies of it. When the code has tests, the page shows their results instead. */
export function reactDocument(task,compiled,libraries,apps={}){
  const safe=s=>s.replace(/<\/script/gi,'<\\/script'),testing=usesTests(compiled)||/\(0, _vitest/.test(compiled);
  return`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;"><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{color-scheme:dark;background:#26272b;color:#e6e6e1}body{font:18px sans-serif;padding:16px}button,input{font:inherit;padding:6px 12px;margin:3px}input[type=checkbox]{width:20px;height:20px}input[type=number]{width:70px}a{color:#8ec5ff}.why{white-space:pre-wrap;color:#ff9a86;font-size:15px;margin:0 0 12px 22px}.test{margin:6px 0}</style></head><body><div id="root"></div>
<script>const __errors=[],warnings=[],timers=new Set();const __note=m=>{m=String(m);if(!__errors.includes(m))__errors.push(m)};
addEventListener('error',e=>{if(e.message)__note(e.message)});addEventListener('unhandledrejection',e=>__note(e.reason&&e.reason.message||e.reason));
console.error=(...a)=>{let i=1;warnings.push(typeof a[0]==='string'?a[0].replace(/%s/g,()=>String(a[i++])):String(a[0]))};console.warn=console.info=()=>{};
const __set=setInterval,__clear=clearInterval;window.setInterval=(...a)=>{const id=__set(...a);timers.add(id);return id};window.clearInterval=id=>{timers.delete(id);__clear(id)};
addEventListener('submit',e=>{if(!e.defaultPrevented){e.preventDefault();__note('The form would reload the page here. Call event.preventDefault() first.')}});
addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!e.defaultPrevented){e.preventDefault();__note('A normal <a> loads a whole new page here, and the app starts over. Use <Link> instead.')}});
${pretendServer}</script>
${libraries.map(text=>`<script>${safe(text)}</script>`).join(`\n<script>if(window.TestingLibraryDom){${testingTools}}</script>\n`)}
<script>const __router=window.ReactRouterDOM&&{...ReactRouterDOM,createBrowserRouter:(routes,o)=>ReactRouterDOM.createMemoryRouter(routes,o),BrowserRouter:ReactRouterDOM.MemoryRouter};
const __require=name=>{if(name==='react')return React;if(/^react-router(-dom)?$/.test(name)&&__router)return __router;
  ${testing?"if(name==='vitest')return{it,test:it,describe,expect,vi};if(name==='@testing-library/react')return RTL;if(name==='@testing-library/user-event')return{__esModule:true,default:userEvent};if(name.startsWith('@testing-library/jest-dom'))return{};":''}
  throw new Error('This practice page has no '+name+'. Check the spelling of the import.')};
${testing?`${showValue}\n${sameValue}\n${safe(testTools2)}\nconst test=it;`:''}</script>
<script>const __main=function(exports,require){${safe(compiled)}
},__apps={${Object.entries(apps).map(([name,code])=>`${name}(exports,require){${safe(code)}\n}`).join(',')}};${testing?'':'const exports={};__main(exports,__require);'}</script>
<script>(async()=>{
const wait=ms=>new Promise(r=>setTimeout(r,ms)),h=window.React&&React.createElement,send=(results,error)=>parent.postMessage({type:'lesson-page',results,error},'*');
for(let i=0;i<200&&!innerWidth;i++)await wait(10);
if(!window.React||!window.ReactDOM)return send(null,'React could not start. Reload the page and try again.');
${testing?`let __list;try{__list=typeof __main==='function'?await runTests(__apps.good?'good':''):[]}catch(e){__note(e.message)}if(!__list)return send(null,__errors.join('\\n')||'The test file could not run.');
const __root=document.getElementById('root'),__row=(tag,name,text)=>{const x=document.createElement(tag);x.className=name;x.textContent=text;__root.append(x)};
${runner(task.checks)}
if(!__list.length)__row('p','test','No tests yet.');for(const [name,why] of __list){__row('p','test',(why?'× ':'✓ ')+name);if(why)__row('p','why',why)}`:`if(typeof exports==='undefined')return send(null,__errors.join('\\n')||'App.jsx could not run.');
const {default:App,...parts}=exports;if(!App)return send(null,__errors.join('\\n')||'App.jsx needs a default export.');
const show=async element=>{const el=document.createElement('div');document.body.append(el);const root=ReactDOM.createRoot(el);root.render(element);await wait(20);const v={el,text:()=>el.innerText,
  click:async s=>{const x=el.querySelector(s);if(!x)throw new Error('There is no '+s+' on the page.');x.click();await wait(20)},press:async label=>{const b=[...el.querySelectorAll('button')].find(x=>x.textContent.trim()===label);if(!b)throw new Error('There is no '+label+' button.');b.click();await wait(20)},
  follow:async label=>{const a=[...el.querySelectorAll('a')].find(x=>x.textContent.trim().startsWith(label));if(!a)throw new Error('There is no '+label+' link.');a.click();await wait(30)},
  type:async(s,text)=>{const x=el.querySelector(s);if(!x)throw new Error('There is no '+s+' on the page.');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(x,text);x.dispatchEvent(new Event('input',{bubbles:true}));await wait(20)},
  update:async e=>{root.render(e);await wait(20)},gone:async()=>{root.unmount();el.remove();await wait(10)}};__open.push(v);return v},__open=[];
/** Open the learner's routes at an address, as if it had been typed in. */
const openAt=path=>{if(!Array.isArray(parts.routes))throw new Error('There is no exported list called routes.');return show(h(__router.RouterProvider,{router:__router.createMemoryRouter(parts.routes,{initialEntries:[path]})}))};
ReactDOM.createRoot(document.getElementById('root')).render(h(App));await wait(30);
${safe(`const {${task.parts?.filter(p=>p!=='routes').join(',')||''}}=parts;`+runner(task.checks,'for(const v of __open.splice(0))await v.gone();resetServer()'))}`}
send(__results,__errors.join('\\n'))})()</script></body></html>`;
}
export function readResults(output){
  const text=String(output||''),i=text.lastIndexOf(marker);if(i<0)return{output:text,results:null};
  return{output:text.slice(0,i),results:JSON.parse(text.slice(i+marker.length).split('\n')[0])};
}
