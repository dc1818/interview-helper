import test from 'node:test';import assert from 'node:assert/strict';import {addDays,firstSolved,reviewed,due} from '../assets/problem-reviews.js';
test('a solved problem comes back after 3, 7, 21 and then every 60 days',()=>{
  let s=firstSolved({},'Two Sum','2026-12-26');assert.equal(s['Two Sum'].due,'2026-12-29');const seen=[];
  for(let i=0;i<4;i++){const day=s['Two Sum'].due;s=reviewed(s,'Two Sum',day,true);seen.push((Date.parse(s['Two Sum'].due)-Date.parse(day))/864e5)}assert.deepEqual(seen,[7,21,60,60]);
});
test('needing the answer starts the waits over, and solving it twice changes nothing',()=>{const s=reviewed({A:{step:2,due:'2027-01-01'}},'A','2027-01-01',false);assert.deepEqual(s.A,{step:0,due:'2027-01-04'});assert.equal(firstSolved(s,'A','2027-01-02'),s)});
test('only due problems are offered, longest waiting first',()=>{assert.deepEqual(due({A:{due:'2027-01-02'},B:{due:'2027-01-01'},C:{due:'2027-01-03'}},'2027-01-02'),['B','A']);assert.equal(addDays('2026-12-31',1),'2027-01-01');assert.equal(addDays('2027-03-13',1),'2027-03-14')});
