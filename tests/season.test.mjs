import test from 'node:test'
import assert from 'node:assert/strict'
import {make,when,plan,test as race,cycleMax,initial,best,weekValues,effort,high,calc,effortLabel,asAdded,asConfig,raceEntry} from '../src/plan.ts'
const c={...initial,body:80,max:50,post:52.5,april:56,step:.5}
const sessions=Array.from({length:plan.length*3},(_,i)=>i)
test('18 viikkoa ja kaksi kilpailua',()=>{
 assert.equal(sessions.length,54)
 assert.deepEqual(sessions.filter(race).map(when),['2027-02-13','2027-04-10'])
 for(const i of sessions){
  const e=make(i,c)
  assert.ok(e.rows.length>0)
  assert.ok(e.rows.every(r=>r.target===null||r.target>=0))
  assert.equal(e.max,i<18?50:i<42?52.5:56)
 }
 assert.equal(when(53),'2027-05-08')
 assert.equal(race(53),false)
 assert.equal(cycleMax(44,{...c,april:undefined}),52.5)
})
test('Huhtikuun viimeistely ja avauspaino',()=>{
 assert.equal(when(35),'2027-03-27')
 assert.equal(high(35),87.5)
 assert.equal(when(38),'2027-04-03')
 assert.equal(high(38),82)
 const reps=w=>sessions.filter(i=>Math.floor(i/3)===w&&!race(i)).flatMap(i=>make(i,c).rows).reduce((n,r)=>n+r.count,0)
 assert.deepEqual([9,10,11,12,13].map(reps),[29,23,17,14,6])
 assert.deepEqual([39,40].map(high),[36,24])
 assert.equal(when(40),'2027-04-07')
 assert.ok(sessions.filter(i=>i>41).every(i=>high(i)<=59))
})
test('Kisapäivänä kolme yritystä, nollatoisto ei ole tulos',()=>{
 for(const id of [17,41]){
  const e=make(id,c)
  assert.deepEqual(e.rows.map(r=>r.pct),[82,97.5,null])
  e.rows.forEach((s,i)=>{s.kg=[45,52,55][i];s.reps=i===2?0:1})
  assert.equal(best(e),52)
 }
})
test('Aamupaino siirtyy eteenpäin, viikon maksimi ei',()=>{
 const weeks={13:{day:'2027-04-05',body:79,max:51}}
 assert.equal(weekValues(13,c,weeks,{}).total,130)
 assert.equal(weekValues(14,c,weeks,{}).body,79)
 assert.equal(weekValues(14,c,weeks,{}).max,56)
 assert.equal(effort(51,25),49)
})
test('Lisäpaino määrää tavoitteen ja toteutuneen tehon',()=>{
 assert.equal(calc(55,80,.5),44)
 assert.equal(calc(55,100,.5),55)
 assert.equal(calc(60,80,1),48)
 assert.equal(effort(55,44),80)
 assert.equal(effort(55,0),0)
 assert.equal(effort(55,60),109.1)
 assert.equal(effortLabel(55,40),'72,7 %')
 assert.equal(effortLabel(0,0),'–')
})
test('Kaikki 54 harjoitusta ovat riippumattomia aamupainosta',()=>{
 for(const step of [.25,.5,1,1.25,2.5]){
  for(const i of sessions){
   const w=Math.floor(i/3)
   const conf={...c,step}
   const unchanged=make(i,conf).rows
   for(const body of [70,80,85,90,100]){
    const v=weekValues(w,conf,{[w]:{body,max:null,day:when(w*3)}},{})
    const e=make(i,asConfig(conf,v))
    assert.deepEqual(e.rows,unchanged)
    for(const row of e.rows)if(row.pct!==null){
     assert.equal(row.target,Math.round((row.pct*e.max/100+1e-8)/step)*step)
    }
   }
  }
 }
})
test('Aamupaino muuttaa vain kokonaismassaa. Viikon oma maksimi ohjaa sarjoja.',()=>{
 const e=make(8,c)
 Object.assign(e.rows[0],{kg:44,reps:1})
 for(const body of [85,80]){
  const v=weekValues(2,c,{2:{body,max:55,day:when(6)}},{8:e})
  assert.equal(v.top,44)
  assert.equal(v.total,body+55)
  assert.equal(v.topMass,body+44)
  assert.equal(effort(v.max,v.top),80)
  assert.equal(make(8,asConfig(c,v)).rows[0].target,44)
 }
})
test('Vanha loki säilyttää kilot, toistot ja muistiinpanot myös toisella avauksella',()=>{
 const legacy={body:85,max:55,note:'onnistui',day:when(0),skip:false,rows:[
 {count:3,pct:80,target:27,kg:28,reps:3},
 {count:null,pct:null,target:null,kg:40,reps:1}]}
 const updated=asAdded(legacy)
 assert.equal(updated.rows[0].pct,49.1)
 assert.equal(updated.rows[1].pct,null)
 assert.equal(best(updated),40)
 assert.deepEqual(updated,{...legacy,basis:'added',rows:[{...legacy.rows[0],pct:49.1},legacy.rows[1]]})
 assert.deepEqual(asAdded(updated),updated)
 assert.equal(legacy.rows[0].pct,80)
 assert.ok(raceEntry(make(41,c)))
 assert.ok(!raceEntry(make(40,c)))
})
