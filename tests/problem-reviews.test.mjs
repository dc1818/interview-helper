import test from 'node:test';import assert from 'node:assert/strict';import {addDays,firstSolved,reviewed,covered,due} from '../assets/problem-reviews.js';
const days=(a,b)=>(Date.parse(b)-Date.parse(a))/864e5;
test('a solved problem comes back after 3, 7, 21 and 60 days, and then it is known',()=>{
  let s=firstSolved({},'Two Sum','2026-12-26');assert.equal(s['Two Sum'].due,'2026-12-29');const seen=[];
  for(let i=0;i<3;i++){const day=s['Two Sum'].due;s=reviewed(s,'Two Sum',day,true);seen.push([days(day,s['Two Sum'].due),s['Two Sum'].kept])}assert.deepEqual(seen,[[7,3],[21,7],[60,21]]);
  s=reviewed(s,'Two Sum',s['Two Sum'].due,true);assert.deepEqual([s['Two Sum'].known,s['Two Sum'].due,s['Two Sum'].kept],[true,null,60]);assert.deepEqual(due(s,'2099-01-01'),[]);
});
test('a clean first solution waits longer',()=>assert.equal(firstSolved({},'A','2027-01-01',true).A.due,'2027-01-08'));
test('needing the answer starts the waits over, and solving it twice changes nothing',()=>{const s=reviewed({A:{step:2,due:'2027-01-01',kept:7,clean:true}},'A','2027-01-01',false);assert.deepEqual(s.A,{step:0,due:'2027-01-04',kept:0,clean:false});assert.equal(firstSolved(s,'A','2027-01-02'),s)});
test('a harder problem counts for easier ones that are due soon, but never makes one known',()=>{const s=covered({A:{step:0,due:'2027-01-02'},B:{step:1,due:'2027-02-01'},C:{step:3,due:'2027-01-01'},D:{step:3,due:null,known:true}},['A','B','C','D','E'],'2027-01-01');assert.deepEqual([s.A.step,s.A.due],[1,'2027-01-08']);assert.equal(s.B.due,'2027-02-01');assert.equal(s.C.due,'2027-01-01');assert.equal(s.D.due,null);assert.equal(s.E,undefined)});
test('only due problems are offered, longest waiting first',()=>{assert.deepEqual(due({A:{due:'2027-01-02'},B:{due:'2027-01-01'},C:{due:'2027-01-03'}},'2027-01-02'),['B','A']);assert.equal(addDays('2026-12-31',1),'2027-01-01');assert.equal(addDays('2027-03-13',1),'2027-03-14')});
test('a harder problem on the same day is no review of an easier one',()=>{const day='2027-01-09',one=firstSolved({},'Easy one',day);assert.deepEqual(covered(one,['Easy one'],day),one);assert.equal(covered(one,['Easy one'],addDays(day,1))['Easy one'].step,1)});
