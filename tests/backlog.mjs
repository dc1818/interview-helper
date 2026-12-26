// A made-up WaniKani account with 523 reviews waiting: one run of 100, stopping partway, then ten lessons. No real request is sent.
import assert from 'node:assert/strict';import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE_PATH||undefined,headless:true});
const out=process.env.TEST_SCREENSHOTS||'test-results/backlog';await mkdir(out,{recursive:true});const page=await browser.newPage({viewport:{width:1120,height:900}});page.setDefaultTimeout(20000);
const errors=[],posts=[],starts=[];page.on('pageerror',e=>errors.push(e.message));
let now=Date.parse('2026-10-23T15:00:00Z');const later=ms=>new Date(now+ms).toISOString(),old='2026-01-01T00:00:00Z';
const subjects=Array.from({length:560},(_,i)=>({id:i+1,object:'kanji',data:{characters:String.fromCharCode(0x4e00+i),level:1+i%30,lesson_position:i,auxiliary_meanings:[],hidden_at:null,document_url:'https://www.wanikani.com/',meanings:[{meaning:'Item '+'abcdefghij'[i%10].repeat(3)+String(i),primary:true,accepted_answer:true}],readings:[{reading:'か',type:'onyomi',primary:true,accepted_answer:true}],component_subject_ids:[],amalgamation_subject_ids:[((i+7)%560)+1],visually_similar_subject_ids:[],meaning_mnemonic:'Made up.',reading_mnemonic:'Made up.'}}));
const work=subjects.map(s=>({id:s.id+1000,data:{subject_id:s.id,hidden:false,srs_stage:s.id<=523?2:0,started_at:s.id<=523?old:null,available_at:s.id<=523?old:null,updated:0}}));
const cors={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type,wanikani-revision','access-control-allow-methods':'GET, POST, PUT'};
const list=data=>({data,pages:{next_url:null}});
await page.route('https://api.wanikani.com/**',async route=>{
  const q=route.request(),u=new URL(q.url()),name=u.pathname.replace('/v2/',''),p=u.searchParams,send=json=>route.fulfill({status:200,headers:cors,json});if(q.method()==='OPTIONS')return route.fulfill({status:200,headers:cors});
  if(name==='user')return send({data:{level:38,current_vacation_started_at:null,preferences:{lessons_batch_size:5,reviews_presentation_order:'shuffled'}}});
  if(name==='subjects'){const ids=new Set(p.get('ids').split(',').map(Number));return send(list(subjects.filter(s=>ids.has(s.id))))}
  if(name==='study_materials')return send(list([]));
  if(name==='assignments'){
    if(p.has('immediately_available_for_lessons'))return send(list(work.filter(a=>!a.data.started_at)));
    if(p.has('updated_after'))return send(list(work.filter(a=>a.data.started_at&&a.data.updated)));
    const due=work.filter(a=>a.data.srs_stage&&Date.parse(a.data.available_at)<=now),at=Number(p.get('page_after_id')||0),part=due.filter(a=>a.id>at).slice(0,500);
    return send({data:part,pages:{next_url:part.length===500?u.origin+u.pathname+'?immediately_available_for_review=true&page_after_id='+part.at(-1).id:null}});
  }
  const id=Number(name.split('/')[1]);
  if(name.endsWith('/start')){const a=work.find(x=>x.id===id);starts.push(id);Object.assign(a.data,{srs_stage:1,started_at:later(0),available_at:later(14400000),updated:1});return send(a)}
  if(name==='reviews'){const r=q.postDataJSON().review,a=work.find(x=>x.id===r.assignment_id);posts.push(r);Object.assign(a.data,{srs_stage:3,available_at:later(28800000),updated:1});return send({data:{assignment_id:a.id,starting_srs_stage:2,ending_srs_stage:3}})}
  return route.fulfill({status:404,headers:cors,json:{}});
});
const base=process.env.TEST_URL||'http://127.0.0.1:8000',home=text=>page.waitForFunction(t=>document.querySelector('.work h2')?.textContent.trim()===t,text),saved=()=>page.waitForFunction(()=>JSON.parse(localStorage.getItem('interview-helper-wanikani-outbox-v1')||'[]').length===0);
// Nine seconds pass for each answer, as for a real person. The site itself keeps to 55 requests a minute.
const answer=async()=>{now+=9000;await page.clock.setFixedTime(now);const text=await page.locator('.hero .ch').innerText(),reading=await page.locator('.ask.reading').count();await page.fill('#wkAnswer',reading?'か':subjects.find(s=>s.data.characters===text).data.meanings[0].meaning);await page.press('#wkAnswer','Enter');await page.press('#wkAnswer','Enter')};
const narrow=async name=>{for(const width of [1120,390,320]){await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflows at '+width);if(width!==320)await page.screenshot({path:`${out}/${name}-${width}.png`})}await page.setViewportSize({width:1120,height:900})};
try{
  await page.clock.setFixedTime(now);await page.goto(base);await page.waitForFunction(()=>window.Home&&document.querySelector('.line'));
  await page.click('#homeStart');await page.fill('#wkToken','00000000-0000-4000-8000-000000000000');await page.click('#wkConnect');await page.locator('#wkReviews').waitFor();assert.match(await page.locator('#wkRoot').innerText(),/100 left today\. 523 waiting in all/);
  await page.click('#backDashboard');await home('100 reviews, then ten lessons.');assert.equal(await page.locator('#homeStart').innerText(),'Start 100 reviews');await narrow('home');
  // One run of 100. Stopping partway keeps every finished answer, and the rest are still there.
  await page.click('#homeStart');await page.locator('#wkAnswer').waitFor();assert.match(await page.locator('#wkRoot').innerText(),/1 of 100/);await narrow('review');
  for(let i=0;i<60;i++)await answer();await page.click('#backDashboard');await saved();const first=posts.length;assert.ok(first>=25&&first<=30,first+' saved after 60 answers');
  await home(`${100-first} reviews, then ten lessons.`);await page.reload();await home(`${100-first} reviews, then ten lessons.`);
  await page.click('#homeStart');await page.locator('#wkAnswer').waitFor();assert.match(await page.locator('#wkRoot').innerText(),new RegExp('1 of '+(100-first)));
  for(let i=0;i<220&&await page.locator('#wkAnswer').count();i++)await answer();
  await page.waitForFunction(()=>document.querySelector('#wkSync')?.textContent.includes('Everything is saved'));assert.equal(posts.length,100);assert.equal(new Set(posts.map(p=>p.assignment_id)).size,100);assert.ok(posts.every(p=>!p.incorrect_meaning_answers&&!p.incorrect_reading_answers));
  assert.equal(await page.locator('#wkRoot h1').innerText(),`${100-first} reviews finished`);await narrow('finished');
  // Ten lessons, in the account's groups of five, each with its quiz.
  for(const [n,label] of [[5,'Start five lessons'],[10,'Next five lessons']]){
    assert.equal(await page.locator('#wkLearn').innerText(),label);await page.click('#wkLearn');await page.locator('.lesson-foot').waitFor();
    for(let i=0;i<40&&!await page.locator('#wkAnswer').count();i++)await page.click('#wkNext');for(let i=0;i<30&&await page.locator('#wkAnswer').count();i++)await answer();
    await page.waitForFunction(()=>document.querySelector('#wkSync')?.textContent.includes('Everything is saved'));assert.equal(starts.length,n);
  }
  assert.equal(await page.locator('#wkLearn').count(),0);await page.click('#wkHome');await page.evaluate(()=>WaniKani.open());await page.locator('#wkReviews').waitFor();assert.match(await page.locator('#wkRoot').innerText(),/done\. 423 waiting in all/);
  // More than today's amount is one click away.
  await page.click('#wkReviews');await page.locator('#wkAnswer').waitFor();assert.match(await page.locator('#wkRoot').innerText(),/1 of 100/);
  assert.deepEqual(errors,[]);console.log('PASS: 523 reviews waiting, one run of 100, stopping partway without losing answers, and ten lessons in two groups.');
}catch(e){await page.screenshot({path:out+'/failure.png',fullPage:true});console.error(errors);throw e}finally{await browser.close()}
