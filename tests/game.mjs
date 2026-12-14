import assert from 'node:assert/strict'
import fs from 'node:fs'
import {questions} from '../js/questions.js'
import {Game,summary,draw} from '../js/game.js'
import {group,rules as r} from '../js/config.js'
import {complete,ranking,inventory,finalize,deliver,eligible} from '../js/prizes.js'
import {validate,restore,migrate,csv,empty} from '../js/storage.js'

assert.equal(questions.length,50)
assert.equal(new Set(questions.map(q=>q.id)).size,50)
assert.equal(fs.readdirSync('assets/images').filter(f=>f.endsWith('.webp')).length,100)
for(const q of questions){
 assert(q.author&&q.fact&&q.url&&q.license&&q.detail)
 for(const t of ['a','r'])assert(fs.statSync('assets/images/'+q.id+t+'.webp').size>1024)
}
assert.throws(()=>draw(questions.filter(q=>group(q)!=='art')))
assert.throws(()=>draw(questions.filter(q=>q.level!==1)))
const sides=new Map(),groups={}
for(const q of questions)(groups[group(q)]??=[0,0,0])[q.level-1]++
console.log(groups)
let ends=0
for(let i=0;i<10000;i++){
 const game=new Game({load(){},clock(){},reveal(){},end(){ends++}})
 const qs=game.rounds
 assert.equal(game.left,90000)
 assert.equal(new Set(qs.map(q=>q.id)).size,7)
 assert.deepEqual([1,2,3].map(l=>qs.filter(q=>q.level===l).length),[2,3,2])
 for(const [k,n] of Object.entries(r.quotas))assert.equal(qs.filter(q=>group(q)===k).length,n)
 await game.show()
 for(const q of qs){
   if(!sides.has(q.id))sides.set(q.id,new Set())
   sides.get(q.id).add(q.ai)
   game.answer(q.ai);game.answer(q.ai==='A'?'B':'A')
   assert.equal(q.pick,q.ai)
   await game.next()
 }
 assert.equal(summary(qs).points,700)
 game.finish()
}
assert.equal(ends,10000)
assert.equal(sides.size,50)
for(const set of sides.values())assert.equal(set.size,2)
const qs=draw()
for(let i=0;i<=r.count;i++){
 assert.equal(summary(qs).title,r.titles[i])
 if(qs[i])qs[i].pick=qs[i].ai
}
const ids=qs.map(q=>q.id)
const old={version:1,campus:1,sound:true,scores:[{points:500,date:12,campus:1,ms:123,nick:'Eski'}],stats:[]}
const d=migrate(old)
assert(validate(d)&&d.campus===1&&d.sound&&d.legacy.scores.length===1&&!d.scores.length)
const rec=(campus=1,ms=100,date=2)=>({campus,id:crypto.randomUUID(),ms,date,points:r.max})
const e=d.events[1],first=rec()
assert.throws(()=>complete(d,first,ids,true))
Object.assign(e,{open:true,stock:1,instant:true,count:2})
complete(d,first,ids,true)
assert.throws(()=>complete(d,first,ids,true))
assert.equal(d.scores[0].code,'RTE-0001')
assert.equal(inventory(d,1).available,0)
assert.equal(inventory(d,1).remaining,1)
const before=structuredClone(d)
complete(d,rec(1,100,1),ids,true)
complete(d,rec(1,80),ids,true)
assert.equal(d.scores[1].gift,null)
assert.deepEqual(ranking(d,1).map(s=>s.code),['RTE-0003','RTE-0002','RTE-0001'])
deliver(d,'RTE-0001',true)
assert.equal(inventory(d,1).remaining,0)
assert.throws(()=>deliver(d,'RTE-0001',true))
assert.throws(()=>restore(d,before))
d.events[0].open=true
complete(d,rec(0),ids,true)
assert.equal(ranking(d,0)[0].code,'GZ-0001')
assert.equal(ranking(d,0)[0].gift,null)
assert.throws(()=>finalize(d,1))
e.open=false
finalize(d,1)
assert(!eligible(d))
assert.throws(()=>finalize(d,1))
const frozen=JSON.stringify(e.final)
complete(d,rec(),ids,false)
assert.equal(frozen,JSON.stringify(e.final))
deliver(d,e.final[0],false)
assert.throws(()=>deliver(d,e.final[0],false))
assert.throws(()=>deliver(d,e.final[2],false))
assert(validate(d))
assert.deepEqual(restore(empty(),JSON.parse(JSON.stringify(d))),d)
for(const mutate of [a=>a.events[1].stock=0,a=>a.events[1].final.reverse(),a=>a.scores[1].code=a.scores[0].code,a=>a.events[1].open=true,a=>a.scores[0].ms=-1,a=>a.events[1].counter=0,a=>a.stats[0].ids=[]]){
 const a=structuredClone(d);mutate(a);assert(!validate(a))
}
d.scores[0].nick=' =SUM()'
assert(csv(d).includes("' =SUM()"))
assert(!csv(d,'prize').includes('SUM'))
assert.equal(csv(d,'winners').split('\n').length,3)
console.log('PASS · 10,000 games, migration, prizes, ranking, backup, CSV')
const restored=restore(empty(),JSON.parse(JSON.stringify(before)))
complete(restored,rec(),ids,true)
assert.equal(restored.scores.at(-1).code,'RTE-0002')
const threshold=empty()
Object.assign(threshold.events[0],{open:true,instant:true,stock:1})
complete(threshold,{...rec(0),points:r.max-r.points},ids.map((n,i)=>i?n:-n),true)
assert.equal(threshold.scores[0].gift,null)
assert.equal(inventory(threshold,0).available,1)
complete(threshold,rec(0),ids,false)
assert.equal(inventory(threshold,0).available,1)
console.log('PASS · counter after restore, threshold and free mode')
