// Every web development lesson in a real browser: examples show what they claim, starters fail, answers pass, progress survives.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {webLessons,solutionFiles} from '../assets/web-lessons-data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/web';await mkdir(out,{recursive:true});const base=process.env.TEST_URL||'http://127.0.0.1:8000';
const errors=[],ready=page=>page.waitForFunction(()=>window.WebLessons&&document.querySelector('.line'));
// Only the date is faked. Playwright's own clock also replaces timers, which the stopwatch lesson has to count.
const setDate=(page,date)=>page.addInitScript(t=>{const Real=window.RealDate||=Date;window.Date=class extends Real{constructor(...a){a.length?super(...a):super(t)}static now(){return t}}},Date.parse(date));
async function open(date){const page=await (await browser.newContext({viewport:{width:1120,height:900}})).newPage();page.setDefaultTimeout(20000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await setDate(page,date);await page.goto(base);await ready(page);return page}
const sizes=async(page,name)=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const flat=s=>s.replace(/\s+/g,' ').trim();
async function lesson(page,i){
  const l=webLessons[i],shots=i===0||i===1||i===13||i===14||i===17;
  const check=async()=>{await page.click('#lessonRun');await page.waitForFunction(()=>!document.querySelector('#lessonRun').disabled)};
  const type=async files=>{for(const [name,text] of Object.entries(files)){if(Object.keys(files).length>1)await page.click(`[data-file="${name}"]`);if(l.task.fixed?.includes(name)){assert.equal(await page.locator('#lessonCode').evaluate(x=>x.readOnly),true);continue}await page.fill('#lessonCode',text)}};
  assert.equal(await page.locator('#lessonRoot h1').innerText(),l.title);
  for(const [j,s] of l.steps.entries()){
    await page.click(`[data-answer="${j%2?s.answer:(s.answer+1)%3}"]`);assert.match(await page.locator('#lessonRoot .desk-because b').innerText(),j%2?/Yes/:/Not quite/);
    if(s.react){const handle=await page.locator('#lessonPage iframe').elementHandle(),frame=await handle.contentFrame();await frame.waitForFunction(()=>document.querySelector('#root')?.childElementCount);const shown=await frame.evaluate(`(async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));${s.after}document.querySelectorAll('.why').forEach(x=>x.remove());return document.querySelector('#root').innerText})()`);assert.equal(flat(shown),flat(s.options[s.answer]),l.title+' step '+(j+1))}
    if(shots&&j===0)await sizes(page,'learn-'+i);await page.click('#lessonNext');
  }
  assert.ok(await page.locator('.lesson-ask ol>li').count()>=2);if(shots)await sizes(page,'ask-'+i);
  await check();if(shots)await sizes(page,'fail-'+i);assert.equal(await page.locator('.test-result[open]').count(),1);assert.match(await page.locator('.test-result[open]').innerText(),/It should give[\s\S]+Your code gave[\s\S]+/);assert.equal(await page.locator('.test-result').count(),l.task.checks.length);
  assert.ok(await page.locator('.test-result.failed').count(),l.title+' starter should fail: '+await page.locator('#lessonResults').innerText());assert.equal(await page.locator('#lessonNext').isVisible(),false);
  if(l.title.includes('Weather'))assert.match(await page.locator('#lessonResults .problem').innerText(),/preventDefault/);
  await type(solutionFiles(l));await check();assert.equal(await page.locator('.test-result.passed').count(),l.task.checks.length,l.title+': '+await page.locator('#lessonResults').innerText());assert.equal(await page.locator('#lessonResults .problem').count(),0,await page.locator('#lessonResults').innerText());
  if(l.task.page){const frame=await (await page.locator('#lessonPage iframe').elementHandle()).contentFrame();await frame.waitForFunction(()=>document.body?.innerText.trim());const light=await frame.evaluate(()=>[document.documentElement,document.body].map(x=>getComputedStyle(x).backgroundColor.match(/[\d.]+/g).map(Number)).some(([r,g,b,a=1])=>a&&r+g+b>380));assert.equal(light,false,l.title+' preview is too bright')}
  if(shots||l.task.page)await sizes(page,'write-'+i);
  if(i===1){await page.fill('#lessonCode','while(true){}');await page.click('#lessonRun');await page.waitForFunction(()=>document.querySelector('#lessonResults').textContent.includes('Stopped after 8'));await type(solutionFiles(l));await check()}
  if(i===13){await page.fill('#lessonCode','export default function App() { return <p>oops; }');await check();assert.match(await page.locator('#lessonResults .problem').innerText(),/\(1:\d+\)/);await type(solutionFiles(l));await check()}
  if(l.title.includes('Weather')){const f=page.frameLocator('#lessonPage iframe');await f.locator('#search').fill('Oslo');await f.locator('form button').click();await f.locator('text=Oslo, Norway').waitFor()}
  await page.click('#lessonNext');await page.fill('#lessonReason','my notes');await page.click('#lessonShow');if(!i)await sizes(page,'say');await page.click('#lessonShow');
}
async function part(from,to,date,first){
  const page=await open(date);await page.click('[data-stop=odin]');assert.ok((await page.locator('.work h2').innerText()).startsWith(first));await page.click('#homeStart');
  try{for(let i=from;i<to;i++){
    if(i>from)await page.locator(`[data-open="${i}"]`).click();await lesson(page,i);
    if(i===from){await page.locator('[data-stop=odin]').waitFor();assert.match(await page.locator('[data-stop=odin]').innerText(),/Done/);await page.reload();await ready(page);assert.deepEqual(await page.evaluate(i=>[odinState.done[i],custom.length],i),[true,1]);await page.evaluate(()=>WebLessons.openList());await sizes(page,'list')}
  }await page.locator('[data-open="0"]').waitFor()}catch(e){await page.screenshot({path:`${out}/failure-${from}.png`,fullPage:true});throw e}
  return page;
}
try{
  // Saturday starts with JavaScript and Friday with React.
  const [page]=await Promise.all([part(0,11,'2026-10-24T15:00:00Z','Factory Functions'),part(11,14,'2026-10-23T15:00:00Z','Passing Data Between Components'),(async()=>{const p=await open('2026-10-23T15:00:00Z');await p.evaluate(()=>{[11,12,13].forEach(i=>odinState.done[i]=true);persistOdin();go('today')});await p.click('[data-stop=odin]');await p.click('#homeStart');for(const i of [14,15,16]){if(i>14)await p.locator(`[data-open="${i}"]`).click();await lesson(p,i);if(i===14)await p.evaluate(()=>WebLessons.openList())}})(),...[[17,18],[19,20],[21]].map(async list=>{const p=await open('2026-10-23T15:00:00Z');try{for(const i of list){await p.evaluate(()=>WebLessons.openList());await p.locator(`[data-open="${i}"]`).click();await lesson(p,i)}}catch(e){await p.screenshot({path:`${out}/failure-${list[0]}.png`,fullPage:true});throw e}})]);
  // When one side runs out the other fills in, and every lesson is there.
  const stop=async date=>{await setDate(page,date);await page.reload();await ready(page);await page.click('[data-stop=odin]');return page.locator('.work h2').innerText()};
  await page.evaluate(()=>{odinLessons.forEach((l,i)=>{if(i>=53&&l.stage!==1)odinState.done[i]=true});persistOdin()});assert.match(await stop('2026-10-27T15:00:00Z'),/^Databases\./);assert.match(await stop('2026-10-26T15:00:00Z'),/Passing Data/);
  await page.evaluate(()=>{odinLessons.forEach((l,i)=>{if(l.stage===1)odinState.done[i]=true});persistOdin()});assert.match(await stop('2026-10-28T15:00:00Z'),/^Databases\./);await page.evaluate(()=>{for(let i=22;i<41;i++)odinState.done[i]=true;persistOdin()});assert.match(await stop('2026-10-28T15:00:00Z'),/^Authentication Basics\./);await page.click('#homeStart');assert.equal(await page.locator('#lessonRoot h1').innerText(),'Authentication Basics');
  assert.deepEqual(await page.evaluate(()=>odinLessons.filter(l=>!WebLessons.hasLesson(l.title)).map(l=>l.title)),[]);
  await page.evaluate(()=>{odinLessons.forEach((l,i)=>odinState.done[i]=true);persistOdin()});await page.reload();await ready(page);await page.locator('.line').first().waitFor();await sizes(page,'all-done');
  assert.deepEqual(errors,[]);console.log('PASS: all '+webLessons.length+' web development lessons, every React example, mistakes, endless loop, page previews, cards, saved progress, day mix and narrow screens.');
}catch(e){console.error(errors);throw e}finally{await browser.close()}
