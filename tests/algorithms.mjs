// The LeetCode-style problems in a real browser: the list, clear results, line numbers, the answer after two tries, saved progress.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';import {problems} from '../assets/algorithm-problems.js';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/algorithms';await mkdir(out,{recursive:true});const errors=[];
async function open(){const page=await (await browser.newContext({viewport:{width:1120,height:900}})).newPage();page.setDefaultTimeout(45000);page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-10-23T15:00:00Z'));await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000');await page.waitForFunction(()=>window.Home&&window.Study&&document.querySelector('.line'));return page}
const sizes=async(page,name)=>{for(const width of [1920,1120,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width===1120||width===390)await page.screenshot({path:`${out}/${name}-${width}.png`,fullPage:true})}await page.setViewportSize({width:1120,height:900})};
const run=async(page,code)=>{if(code)await page.fill('#studyCode',code);await page.click('#studyRun');await page.waitForFunction(()=>!document.querySelector('#studyRun').disabled)};
try{
  await Promise.all([(async()=>{
    const page=await open();await page.click('[data-stop=code]');await page.getByText('See all LeetCode problems').click();assert.equal(await page.locator('[data-problem]').count(),27);await sizes(page,'list');
    await page.click('[data-problem="0"]');assert.equal(await page.locator('.lesson-ask a').getAttribute('href'),'https://leetcode.com/problems/two-sum/');await sizes(page,'problem');
    await run(page);assert.match(await page.locator('#runStatus').innerText(),/^0 of 5 tests passed/);assert.equal(await page.locator('.test-result[open]').count(),1);assert.match(await page.locator('.test-result[open]').innerText(),/solve\(\[4, 7, 2, 9\], 11\)[\s\S]+\[0, 1\][\s\S]+None[\s\S]+return missing/);assert.equal(await page.locator('#problemAnswer').isVisible(),false);await sizes(page,'failed');
    await run(page,'def solve(values, target):\n    return valeus');assert.match(await page.locator('.test-result[open]').innerText(),/NameError[\s\S]+line 2[\s\S]+nothing called valeus/);assert.equal(await page.locator('#problemAnswer').isVisible(),true);
    await run(page,'def solve(values, target)\n    pass');assert.match(await page.locator('#runOutput').innerText(),/line 1[\s\S]+SyntaxError/);assert.equal(await page.locator('.test-result').count(),0);
    await run(page,problems[0].answer);assert.equal(await page.locator('#runStatus').innerText(),'All 5 tests passed.');await sizes(page,'passed');
    await page.fill('#studyReason','A dictionary remembers what I have seen.');await page.click('#studyFinish');await page.getByText('1 of 27 solved').waitFor();
    assert.equal(await page.evaluate(()=>localStorage.getItem('interview-helper-code-next-v1')),null,'extra practice leaves the daily order alone');
    await page.reload();await page.waitForFunction(()=>window.Study);await page.evaluate(()=>Study.algorithms());await page.getByText('1 of 27 solved').waitFor();
  })(),...[[9,21],[15,17]].map(async list=>{const page=await open();for(const i of list){await page.evaluate(()=>Study.algorithms());await page.click(`[data-problem="${i}"]`);await run(page,problems[i].answer);assert.equal(await page.locator('#runStatus').innerText(),`All ${problems[i].tests.length} tests passed.`,problems[i].title)}})]);
  assert.deepEqual(errors,[]);console.log('PASS: LeetCode-style problem list, clear results, line numbers, answer after two tries, links, saved progress and narrow screens.');
}catch(e){console.error(errors);throw e}finally{await browser.close()}
