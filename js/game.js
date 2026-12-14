import {questions} from './questions.js'

import {rules,group} from './config.js'

function shuffled(values){
 const a=[...values]
 for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}

// Search category/level capacities first. Failed partial allocations are equivalent
// regardless of which individual picture was used from the same bucket.
export function draw(pool=questions){
 const slots=Object.entries(rules.quotas).flatMap(([k,n])=>Array(n).fill(k))
 const remaining=[...rules.levels], chosen=[],seen=new Set()
 const buckets=Object.fromEntries(Object.keys(rules.quotas).map(k=>[k,remaining.map(()=>[])]))
 for(const q of shuffled(pool)){
   if(seen.has(q.id))continue
   seen.add(q.id)
   buckets[group(q)][q.level-1]?.push(q)
 }
 function search(i){
   if(i===slots.length)return chosen.length===rules.count
   const options=buckets[slots[i]]
   for(const level of shuffled(remaining.keys())){
     if(!remaining[level]||!options[level].length)continue
     remaining[level]--
     chosen.push(options[level].pop())
     if(search(i+1))return true
     options[level].push(chosen.pop())
     remaining[level]++
   }
   return false
 }
 if(!search(0))throw Error('Havuz kategori ve zorluk kotalarını karşılamıyor. Görevliye başvurun.')
 return shuffled(chosen).map(q=>({...q,ai:Math.random()<.5?'A':'B',pick:null}))
}
export const path=(q,key)=>`assets/images/${q.id}${q.ai===key?'a':'r'}.webp`
export const correct=q=>q.ai===q.pick
export function summary(rounds){
 const hits=rounds.filter(correct).length
 const blank=rounds.filter(q=>!q.pick).length
 const title=rules.titles[hits]
 return {hits,blank,wrong:rules.count-hits-blank,title,points:hits*rules.points}
}

export class Game{
 rounds=draw()
 index=0
 left=rules.limit
 phase='loading'
 constructor(view){this.view=view}
 get current(){return this.rounds[this.index]}
 async show(){
   this.phase='loading'
   try{await this.view.load(this)}
   catch{if(this.phase==='loading'){this.stop();this.view.error()}return}
   if(this.phase!=='loading') return
   this.phase='playing'
   this.deadline=performance.now()+this.left
   this.tick()
 }
 tick(){
   if(this.phase!=='playing') return
   this.left=Math.max(0,this.deadline-performance.now())
   this.view.clock(this.left)
   if(!this.left) return this.finish()
   this.timer=setTimeout(()=>this.tick(),Math.min(75,this.left))
 }
 answer(key){
   if(this.phase!=='playing'||!['A','B'].includes(key))return
   clearTimeout(this.timer)
   this.left=Math.max(0,this.deadline-performance.now())
   if(!this.left)return this.finish()
   this.phase='feedback'
   this.current.pick=key
   this.view.clock(this.left)
   this.view.reveal(this)
   this.timer=setTimeout(()=>this.next(),rules.feedback)
 }
 next(){
   if(this.phase!=='feedback')return
   clearTimeout(this.timer)
   if(++this.index===rules.count)this.finish()
   else return this.show()
 }
 stop(){clearTimeout(this.timer);this.phase='done'}
 finish(){
   if(this.phase==='done')return
   this.stop()
   this.view.end(this)
 }
}
