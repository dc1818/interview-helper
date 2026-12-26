// The back-end lessons in a real browser: the practice server, the database, saved progress, narrow screens.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {serverLessons} from '../assets/server-lessons-data.js';import {solutionFiles} from '../assets/web-lessons-data.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/server-lessons';await mkdir(out,{recursive:true});const base=process.env.TEST_URL||'http://127.0.0.1:8000',errors=[],ready=page=>page.waitForFunction(()=>window.WebLessons&&document.querySelector('.line'));
const setDate=(page,date)=>page.addInitScript(t=>{const Real=window.RealDate||=Date;window.Date=class extends Real{constructor(...a){a.length?super(...a):super(t)}static now(){return t}}},Date.parse(date));
const sizes=async(page,name)=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const first=22,[part,parts]=(process.env.TEST_PART||'1/1').split('/').map(Number);
async function lesson(page,l){
  const name=l.title.replace(/\W+/g,'-').toLowerCase(),t=l.task;assert.equal(await page.locator('#lessonRoot h1').innerText(),l.title);
  for(const s of l.steps){await page.click(`[data-answer="${s.answer}"]`);
    await page.click('#lessonNext')}
  const check=async()=>{await page.click('#lessonRun');await page.waitForFunction(()=>!document.querySelector('#lessonRun').disabled&&document.querySelector('.test-result,.problem'),null,{timeout:40000})},names=Object.keys(t.files);
  await check();assert.equal(await page.locator('.test-result').count(),t.checks.length,l.title+await page.locator('#lessonResults').innerText());assert.equal(await page.locator('#lessonNext').isVisible(),false,l.title+' passes before anything is written');await sizes(page,name+'-fail');
  for(const [file,text] of Object.entries(t.sql?{'query.sql':t.solution}:Object.fromEntries(Object.entries(solutionFiles(l)).filter(([n,c])=>c!==t.files[n])))){if(names.length>1)await page.click(`[data-file="${file}"]`);await page.fill('#lessonCode',text)}
  await check();assert.equal(await page.locator('.test-result.passed').count(),t.checks.length,l.title+': '+(await page.locator('.test-result.failed').allTextContents()).join());assert.equal(await page.locator('#lessonResults .problem').count(),0,await page.locator('#lessonResults').innerText());
  if(t.preview){const frame=page.locator('#lessonPage iframe');await frame.scrollIntoViewIfNeeded();await page.frameLocator('#lessonPage iframe').locator('body').getByText(/\S/).first().waitFor();const box=await frame.boundingBox();assert.ok(box.height>100);await page.waitForTimeout(100);await frame.screenshot({path:`${out}/${name}-preview.png`})}
  await sizes(page,name+'-write');await page.click('#lessonNext');await page.click('#lessonShow');await page.click('#lessonShow');
}
try{
  const page=await browser.newPage({viewport:{width:1120,height:900}});page.on('pageerror',e=>errors.push(e.message));await setDate(page,'2026-10-27T15:00:00Z');await page.goto(base);await ready(page);
  for(const [i,l] of serverLessons.entries()){if(i%parts!==part-1)continue;await page.evaluate(()=>WebLessons.openList());await page.click(`[data-open="${first+i}"]`);await lesson(page,l);assert.equal(await page.evaluate(n=>!!odinState.done[n],first+i),true,l.title+' is not marked as done')}
  assert.deepEqual(errors,[]);console.log('PASS: back-end lessons, part '+part+' of '+parts);
}finally{await browser.close()}
