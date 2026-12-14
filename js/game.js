import {questions} from './questions.js'

export function draw(pool=questions){
 if(pool.length<5) throw Error('En az 5 çift gerekiyor.')
 const rest=[...pool]
 return [1,2,2,3,3].map(level=>{
   const group=rest.filter(q=>q.level===level)
   const options=group.length?group:rest
   const q=options[Math.floor(Math.random()*options.length)]
   rest.splice(rest.indexOf(q),1)
   return {...q,ai:Math.random()<.5?'A':'B',pick:null}
 })
}
export const path=(q,key)=>`assets/images/${q.id}${q.ai===key?'a':'r'}.webp`
export const correct=q=>q.ai===q.pick
export function summary(rounds){
 const hits=rounds.filter(correct).length
 const blank=rounds.filter(q=>!q.pick).length
 const title=['AI Çırağı','AI Çırağı','AI Kaşifi','Dijital Dedektif','AI Uzmanı','AI Avcısı'][hits]
 return {hits,blank,wrong:5-hits-blank,title,points:hits*100}
}

export class Game{
 rounds=draw()
 index=0
 left=60000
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
   this.timer=setTimeout(()=>++this.index===5?this.finish():this.show(),2500)
 }
 stop(){clearTimeout(this.timer);this.phase='done'}
 finish(){
   if(this.phase==='done')return
   this.stop()
   this.view.end(this)
 }
}
