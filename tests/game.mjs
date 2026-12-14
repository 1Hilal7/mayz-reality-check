import assert from 'node:assert/strict'
import {draw,summary,Game} from '../js/game.js'
import {ranked} from '../js/leaderboard.js'
import {validate,empty,csv} from '../js/storage.js'
let sides=new Set(),ended=0
for(let i=0;i<10000;i++){
 const g=new Game({load(){},clock(){},reveal(){},end(){ended++}})
 const qs=g.rounds
 assert.deepEqual(qs.map(q=>q.level),[1,2,2,3,3])
 assert.equal(new Set(qs.map(q=>q.id)).size,5)
 await g.show()
 sides.add(g.current.ai)
 g.answer(g.current.ai)
 g.answer('B')
 assert.equal(summary(qs).points,100)
 assert.equal(summary(qs).blank,4)
 g.finish();g.finish()
}
assert.equal(ended,10000)
assert.equal(sides.size,2)
assert.throws(()=>draw([]))
const scores=[[100,1,1,0],[200,5,3,1],[200,5,2,0],[200,4,4,0]].map(([points,ms,date,campus])=>({points,ms,date,campus,nick:'=test'}))
assert.deepEqual(ranked(scores).map(s=>s.date),[4,2,3,1])
assert.equal(ranked(scores,1).length,1)
assert(validate({...empty(),scores}))
assert(!validate({...empty(),scores:[{...scores[0],ms:-1}]}))
assert(csv({scores},['a','b']).includes("'=test"))
console.log('PASS')
