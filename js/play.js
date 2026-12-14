import {rules,original} from './config.js'
import {screen,icon} from './ui.js'
import {summary,path,correct} from './game.js'

export function pair(q){
 return ['A','B'].map(k=>`<button class="choice" data-do="${k}"><img alt="Görsel ${k}" src="${path(q,k)}"><b>${k}</b></button>`).join('')
}
export function load(game,campus,prize){
 screen(`<div class="row stats"><strong>${prize?'Ödüllü':'Serbest'} · ${game.index+1} / ${rules.count}</strong><progress value="${game.index+1}" max="${rules.count}"></progress><strong>${icon('time')}<span id="clock">…</span></strong><strong id="points">${summary(game.rounds).points} P</strong></div>
 <h2>Hangisi yapay zekâ ile üretildi?</h2>
 <div class="pair">${pair(game.current)}</div><div id="notice" role="status">Görsele tıkla veya A / B tuşlarını kullan.</div>`,campus)
 return Promise.all([...document.querySelectorAll('.choice img')].map(img=>img.decode()))
}
export function clock(ms){
 const el=document.querySelector('#clock')
 el.textContent=Math.ceil(ms/1000)+' sn'
 el.classList.toggle('bad',ms<=10000)
}
export function reveal({current:q,rounds,index}){
 document.querySelectorAll('.choice').forEach(btn=>{
   const ai=btn.dataset.do===q.ai
   btn.classList.add(ai?'right':correct(q)?'neutral':'wrong')
   btn.disabled=true
   btn.insertAdjacentHTML('beforeend','<span>'+(ai?'AI Üretimi':original(q))+'</span>')
 })
 document.querySelector('#points').textContent=summary(rounds).points+' P'
 const notice=document.querySelector('#notice')
 notice.className='lesson'
 notice.innerHTML=`<div><b class="${correct(q)?'good':'bad'}">${correct(q)?'Doğru cevap! +'+rules.points+' P':'Bu kez olmadı!'}</b>
 <strong>Bunları biliyor muydun?</strong></div>
 <section><strong>${q.name} · ${q.author} · ${q.detail.split(' · ')[0]}</strong>${q.fact}</section>
 <button class="primary" data-do="next">${index===rules.count-1?'Sonuçları Gör':'Sonraki Soru'} ↵</button>
 <div class="countdown" style="animation-duration:${rules.feedback}ms"></div>`
}
