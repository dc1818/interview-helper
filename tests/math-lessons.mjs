// Lesson readings, in-place rewatching and bounded reading, using the synthetic fixture.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox'],headless:true});
const page=await browser.newPage({viewport:{width:1536,height:1024},timezoneId:'America/Asuncion'});
page.setDefaultTimeout(30000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
const out=process.env.TEST_SCREENSHOTS||'/tmp/interview-helper-qa';await mkdir(out,{recursive:true});
try{
 if(process.env.TEST_PDFJS_DIR)await page.route('https://cdn.jsdelivr.net/npm/pdfjs-dist@6.4.299/build/*',route=>route.fulfill({path:process.env.TEST_PDFJS_DIR+'/'+new URL(route.request().url()).pathname.split('/').pop(),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:8000');await page.waitForFunction(()=>window.Study);await page.evaluate(()=>Study.math());
 await page.locator('#mathPDF').setInputFiles(fileURLToPath(new URL('./fixtures/textbook-fixture.pdf',import.meta.url)));await page.locator('#saveTextbook').click();await page.locator('#mathUnit').selectOption('1');
 // Choosing a reading keeps the same lesson.
 await page.locator('[data-section="0"]').click();assert.equal(await page.locator('#mathUnit').inputValue(),'1');assert.equal(await page.locator('[data-step="read"]').getAttribute('class'),'active');
 await page.waitForFunction(()=>/in this reading/.test(document.getElementById('pdfScopeCount')?.textContent));
 const first=Number(await page.locator('#pdfPage').getAttribute('min')),last=Number(await page.locator('#pdfPage').getAttribute('max'));
 assert.equal(await page.locator('#pdfPrev').isDisabled(),true);await page.locator('#pdfPage').fill(String(last+1));await page.locator('#pdfPage').dispatchEvent('change');assert.equal(await page.locator('#pdfPage').inputValue(),String(first));
 await page.screenshot({path:out+'/lesson-read.png',fullPage:true});
 if(last>first){await page.locator('#pdfNext').click();assert.equal(await page.locator('#pdfPage').inputValue(),String(first+1))}
 const where=await page.locator('#pdfPage').inputValue();
 // Rewatching opens on the material side without touching the lesson, notes or page.
 await page.locator('#mathNotes').fill('Kept while rewatching');await page.locator('#lessonList>summary').click();const count=await page.locator('[data-rewatch]').count();assert.ok(count>1);
 for(const i of [0,count-1]){await page.locator('[data-rewatch]').nth(i).click();await page.locator('#sectionVideo iframe').waitFor({state:'attached'});assert.equal(await page.locator('#sectionVideo').count(),1);assert.equal(await page.locator('#pdfCanvas').count(),0);assert.equal(await page.locator('#mathMessage').textContent(),'');assert.equal(await page.locator('#mathUnit').inputValue(),'1')}
 const box=await page.evaluate(()=>[document.querySelector('.study-working').getBoundingClientRect().x,document.getElementById('sectionVideo').getBoundingClientRect().x]);assert.ok(box[1]>box[0]);
 await page.screenshot({path:out+'/lesson-rewatch.png',fullPage:true});
 await page.locator('#markRewatch').click();assert.match(await page.locator('[data-rewatch]').nth(count-1).textContent(),/Watched/);await page.locator('#markRewatch').click();assert.doesNotMatch(await page.locator('[data-rewatch]').nth(count-1).textContent(),/Watched/);
 await page.locator('#backToPage').click();assert.equal(await page.locator('#pdfPage').inputValue(),where);assert.equal(await page.locator('#mathNotes').inputValue(),'Kept while rewatching');assert.equal(await page.locator('#sectionVideo').count(),0);
 // Completed readings stay listed in a later lesson that uses the same section.
 await page.locator('#markMathRead').click();const label=(await page.locator('[data-section="0"]').textContent()).split(/Read ✓|Not read/)[0];
 const units=await page.locator('#mathUnit option').count();let shared=0;
 for(let i=2;i<units;i++){await page.locator('#mathUnit').selectOption(String(i));const rows=page.locator('[data-section]').filter({hasText:label});if(await rows.count()){shared++;assert.match(await rows.first().textContent(),/Read ✓/)}}
 assert.ok(shared>0,'fixture section is reused by a later lesson');
 // The page position and the reading limit survive a reload; free browsing is opt-in.
 await page.reload();await page.waitForFunction(()=>window.Study);await page.evaluate(()=>Study.math());await page.locator('#mathUnit').selectOption('1');await page.locator('[data-step="read"]').click();await page.waitForFunction(()=>/in this reading/.test(document.getElementById('pdfScopeCount')?.textContent));assert.equal(await page.locator('#pdfPage').inputValue(),where);
 await page.locator('#pdfScope').click();assert.equal(await page.locator('#pdfPage').getAttribute('min'),'1');await page.locator('#pdfPage').fill('7');await page.locator('#pdfPage').dispatchEvent('change');assert.equal(await page.locator('#pdfPage').inputValue(),'7');
 await page.locator('#pdfScope').click();await page.waitForFunction(()=>/in this reading/.test(document.getElementById('pdfScopeCount').textContent));
 // Watching from Practice keeps the current question.
 await page.locator('[data-step="practice"]').click();await page.locator('#exerciseWork').fill('Draft');if(!await page.locator('#lessonList').evaluate(x=>x.open))await page.locator('#lessonList>summary').click();await page.locator('[data-rewatch]').first().click();await page.locator('#sectionVideo').waitFor();assert.equal(await page.locator('#exerciseWork').inputValue(),'Draft');
 for(const width of [1920,1366,768,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'overflow '+width)}
 await page.screenshot({path:out+'/lesson-phone.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('PASS: readings stay in their lesson, rewatching keeps notes and page, reading is bounded, finished sections stay listed as read.');
}catch(e){await page.screenshot({path:out+'/failure.png',fullPage:true});throw e}finally{await browser.close()}
