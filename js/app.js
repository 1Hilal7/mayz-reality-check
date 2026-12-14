import {modal,popup,welcome} from './ui.js'
import {Game,summary,correct} from './game.js'
import * as play from './play.js'
import {result,review} from './result.js'
import {board,top} from './leaderboard.js'
import {read,write,empty} from './storage.js'
import {admin} from './admin.js'

let data,game,run,page,audio,wake
async function keepAwake(){
 try{if(!document.hidden&&(!wake||wake.released))wake=await navigator.wakeLock?.request('screen')}catch{}
}
document.addEventListener('visibilitychange',keepAwake)
keepAwake()
function home(){
 game?.stop()
 game=run=null
 page='home'
 welcome(top(data.scores),data.campus)
}
function commit(next){
 try{write(next);data=next;return true}
 catch{popup('<p>Kayıt başarısız. Tarayıcı depolama iznini ve boş alanı kontrol edin.</p>');return false}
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
 function saved(){form.innerHTML='<strong class="good">Skor kaydedildi</strong>';form.nextElementSibling.hidden=true}
 if(run.saved)return saved()
 form.querySelector('input').value=run.draft||''
 form.onsubmit=e=>{
   e.preventDefault()
   if(run.saved||page!=='result')return
   const nick=form.querySelector('input').value.trim().slice(0,20)||'Anonim'
   const {date,ms,points,campus}=run
   if(commit({...data,scores:[...data.scores,{date,ms,points,campus,nick}]})){
     run.saved=true
     saved()
   }
 }
}
function end({rounds,left}){
 const ms=Math.round(60000-left),{points}=summary(rounds),campus=data.campus
 run={date:Date.now(),ms,points,campus,rounds}
 const ids=rounds.map(q=>correct(q)?q.id:-q.id)
 showResult()
 commit({...data,stats:[...data.stats,{ms,points,campus,ids}]})
}
function start(){
 if(page==='play')return
 home()
 keepAwake()
 try{if(data.sound){audio??=new AudioContext();audio.resume().catch(()=>{})}}catch{}
 try{
   game=new Game({
     load:g=>play.load(g,data.campus),clock:play.clock,
     reveal:g=>{play.reveal(g);tone(correct(g.current))},end,
     error:()=>{home();popup('<p>Görseller açılamadı. Yerel dosyaları kontrol edin.</p>')}
   })
   page='play'
   game.show()
 }catch{home();popup('<p>Soru havuzu yetersiz.</p>')}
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
 if(action==='help')popup('<h2>Nasıl Oynanır?</h2><p>Her çiftte yapay zekâ ile üretilen görseli bul. Soldaki için A, sağdaki için B tuşuna bas veya görsele tıkla.</p><p>5 soru için toplam 60 saniyen var. Her doğru cevap 100 puan. Yanlış ve boş cevaplar 0 puan. Açıklama sırasında süre durur.</p><p>Eşit puanda daha hızlı olan öne geçer.</p>')
 if(action==='start')start()
 if(action==='home')home()
 if(action==='back')showResult()
 if(action==='board'||/^f[012]$/.test(action)){
   if(page==='result')run.draft=document.querySelector('form input')?.value
   page='board'
   board(data,action==='board'?2:Number(action[1]),!!run)
 }
 if(action==='review'||/^q[0-4]$/.test(action))review(run,Number(action[1])||0)
 if(action==='A'||action==='B')game?.answer(action)
})
document.addEventListener('keydown',e=>{
 if(e.repeat){if(['Enter',' ','a','b'].includes(e.key.toLowerCase()))e.preventDefault();return}
 if(modal.open)return
 if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.code==='KeyM'){
   e.preventDefault()
   if(page!=='play')admin(data,next=>{if(!commit(next))return false;home();return true})
   return
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(page==='home'&&e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();start()}
 if(page==='play')game.answer(e.key.toUpperCase())
})
try{data=read();home()}catch{
 data=empty()
 home()
 popup('<p>Yerel kayıt okunamadı. Yeni kayıtlar eski veriyi değiştirebilir. Yedekten geri yükleyin.</p>')
}
