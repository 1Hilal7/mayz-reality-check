import {rules} from './config.js'
import {ranking,eligible,complete} from './prizes.js'
import {modal,popup,welcome} from './ui.js'
import {Game,summary,correct} from './game.js'
import * as play from './play.js'
import {result,review} from './result.js'
import {board,top} from './leaderboard.js'
import {read,write} from './storage.js'
import {admin} from './admin.js'

let armed=false,prize=false,data,game,run,page,audio,wake
async function keepAwake(){
 try{if(!document.hidden&&(!wake||wake.released))wake=await navigator.wakeLock?.request('screen')}catch{}
}
document.addEventListener('visibilitychange',keepAwake)
keepAwake()
function home(){
 game?.stop()
 game=run=null
 page='home'
 welcome(top(ranking(data,data.campus)),data,armed)
}
function commit(next){
 try{write(next);data=next;return true}
 catch(e){popup('<p>Kayıt başarısız. Veriler değişmedi. Depolama iznini, boş alanı ve diğer sekmeleri kontrol edin.</p>');return false}
}
function tone(ok){
 try{
   if(!audio||!data.sound)return
   const wave=audio.createOscillator(),gain=audio.createGain()
   wave.frequency.value=ok?740:220
   gain.gain.value=.08
   gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.32)
   wave.connect(gain).connect(audio.destination)
   wave.start()
   wave.stop(audio.currentTime+.33)
 }catch{}
}
function showResult(){
 page='result'
 result(run)
 const form=document.querySelector('form')
 if(!form)return
 if(run.saved){form.innerHTML='<strong class="good">Kaydedildi</strong>';return}
 form.querySelector('input').value=run.draft||''
 form.onsubmit=e=>{
   e.preventDefault()
   if(run.saved||page!=='result')return
   const nick=form.querySelector('input').value.trim().slice(0,20)||'Anonim'
   const {id,date,ms,points,campus}=run
   const next=structuredClone(data)
   if(run.prize)next.scores.find(s=>s.id===id).nick=nick
   else next.scores.push({id,date,ms,points,campus,nick,code:null,gift:null})
   if(commit(next)){
     run.nick=nick
     run.saved=true
     showResult()
   }
 }
}
function record(){
 if(!run||run.recorded)return
 const {id,date,ms,points,campus,rounds}=run
 const next=structuredClone(data)
 complete(next,{id,date,ms,points,campus},rounds.map(q=>correct(q)?q.id:-q.id),run.prize)
 run.recorded=commit(next)
 if(run.recorded&&run.prize){
   const list=ranking(data,campus)
   const index=list.findIndex(s=>s.id===id)
   Object.assign(run,list[index],{rank:index+1})
 }
 showResult()
}
function end({rounds,left}){
 run={id:crypto.randomUUID(),date:Date.now(),ms:Math.round(rules.limit-left),
   points:summary(rounds).points,campus:data.campus,rounds,prize}
 record()
}
function start(paid=false){
 if(page==='play'||(paid?(!armed||!eligible(data)):!data.free))return
 armed=false
 prize=paid
 home()
 keepAwake()
 try{if(data.sound){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
 try{
   game=new Game({
     load:g=>play.load(g,data.campus,prize),clock:play.clock,
     reveal:g=>{play.reveal(g);tone(correct(g.current))},end,
     error:()=>{home();popup('<p>Görseller açılamadı. Yerel dosyaları kontrol edin.</p>')}
   })
   page='play'
   game.show()
 }catch{home();popup('<p>Görevli uyarısı · Soru havuzu kategori ve zorluk koşullarını karşılamıyor.</p>')}
}
async function full(){
 try{
   if(document.fullscreenElement)await document.exitFullscreen()
   else await document.documentElement.requestFullscreen()
 }catch{if(page!=='play')popup('<p>Tarayıcının tam ekran menüsünü kullanın.</p>')}
}
document.addEventListener('click',e=>{
 const action=e.target.closest('button')?.dataset.do
 if(!action)return
 if(action==='close')modal.close()
 if(action==='full')full()
 if(action==='help')popup(`<h2>Nasıl Oynanır?</h2><p>AI üretimini bul. Soldaki için A, sağdaki için B tuşuna bas veya görsele tıkla.</p><p>${rules.count} soru için ${rules.seconds} saniyen var. Her doğru ${rules.points} puan. Yanlış ve boş cevaplar puan getirmez. Bilgi kartında süre durur. Enter ile ilerleyebilirsin.</p><p>Ödül için yalnızca ilk katılımın geçerli. Eşit puanda kısa süre, sonra erken bitiş öncelikli. Serbest oyunda ödül yok.</p>`)
 if(action==='prize')start(true)
 if(action==='next')game?.next()
 if(action==='retry')record()
 if(action==='start')start()
 if(action==='home')home()
 if(action==='back')showResult()
 if(action==='board'||/^f[0-4]$/.test(action)){
   if(page==='result')run.draft=document.querySelector('form input')?.value
   page='board'
   board(data,action==='board'?(run&&!run.prize?3:data.campus):Number(action[1]),!!run)
 }
 if(action==='review'||(/^q[0-9]+$/.test(action)&&Number(action.slice(1))<rules.count))review(run,Number(action.slice(1))||0)
 if(action==='A'||action==='B')game?.answer(action)
})
document.addEventListener('keydown',e=>{
 if(e.repeat){if(['Enter',' ','a','b'].includes(e.key.toLowerCase()))e.preventDefault();return}
 if(modal.open)return
 if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.code==='KeyM'){
   e.preventDefault()
   if(page!=='play')openAdmin()
   return
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Enter'&&page==='play'&&game.phase==='feedback'){e.preventDefault();game.next();return}
 if(page==='home'&&e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();start(armed)}
 if(page==='play')game.answer(e.key.toUpperCase())
})
function openAdmin(tab=0){
 if(!data)return
 admin(data,tab,{
   change(next,section){
     if(!commit(next))return
     armed=false
     home()
     openAdmin(section)
   },
   switchMode(){
     try{data=read(!data.trial)}catch{popup('<p>Alan okunamadı.</p>');return}
     document.body.classList.toggle('trial',data.trial)
     armed=false
     home()
     openAdmin()
   },
   arm(){
     if(!eligible(data))return
     armed=true
     modal.close()
     home()
   }
 })
}
try{data=read();home()}catch{
 popup('<p>Yerel kayıt okunamadı. Veri kaybını önlemek için oyun durduruldu. Tarayıcı depolama ayarlarını ve yedeği kontrol edin.</p>')
}
