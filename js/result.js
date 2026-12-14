import {summary,path} from './game.js'
import {screen,popup,escapeText} from './ui.js'
import {rules,original} from './config.js'

export const seconds=ms=>(ms/1000).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:3})+' sn'
export function result(run){
 const {hits,wrong,blank,title,points}=summary(run.rounds)
 const prize=run.prize
 screen(`<section class="center result ${points===rules.max?'win':''} ${prize?'competition':''}">
 <label>${prize?'ÖDÜLLÜ YARIŞMA':'SERBEST OYUN'}</label>
 <div class="headline"><h2>${title}</h2><div class="score">${points} <small>/ ${rules.max}</small></div></div>
 ${prize&&run.code?`<div class="identity"><strong>${run.code}</strong> ${escapeText(run.nick)} · Geçici sıralama #${run.rank}</div>`:''}
 <div class="metrics">
   <div class="card"><b class="good">${hits}</b>Doğru</div>
   <div class="card"><b class="bad">${wrong}</b>Yanlış</div>
   <div class="card"><b>${blank}</b>Boş</div>
   <div class="card"><b><em>%${Math.round(points/rules.max*100)}</em></b>Başarı</div>
   <div class="card"><b>${seconds(run.ms)}</b>Süre</div>
 </div>
 ${run.gift?`<div class="gift">Tebrikler! Anlık başarı ödülüne hak kazandın. Ödülünü almak için stant görevlimize başvur.</div>`:''}
 ${!run.recorded?'<div class="bad">Sonuç kaydedilemedi. Görevliye başvurun. <button data-do="retry">Tekrar dene</button></div>':
 `<form class="row"><input aria-label="Takma ad" maxlength="20" placeholder="Takma ad (isteğe bağlı)" autocomplete="off"><button>${prize?'Takma Adı Kaydet':'Skoru Kaydet'}</button></form>
 <small>${prize?'Skorun kaydedildi. Günün kazananları stant kapanışında kesinleşecektir. Ödül bildirimi almak için yarışmacı kodunu stant görevlimize iletebilirsin.':'Boş bırakırsan skorun anonim kaydedilir.'}</small>`}
 <p>Bir görselin gerçek olup olmadığını yalnızca görünüşüne bakarak kesin olarak anlayamayız.</p>
 <div class="row"><button data-do="review">Cevapları İncele</button><button data-do="board">Liderlik Tablosu</button><button class="primary" data-do="home">Yeni Yarışmacı</button></div></section>`,run.campus)
}
export function review(run,i=0){
 const q=run.rounds[i]
 popup(`<div class="review"><h3>Soru ${i+1} / ${rules.count} · ${q.name}</h3>
 <div class="row">${['A','B'].map(k=>`<section><img class="thumb" src="${path(q,k)}" alt="${k}">${k} · ${k===q.ai?'AI Üretimi':original(q)}</section>`).join('')}</div>
 <p>Seçimin <b>${q.pick||'Boş'}</b> · Doğru cevap <b>${q.ai}</b> · OpenAI ImageGen</p>
 <strong>${q.author} · ${q.detail}</strong><p>${q.fact}</p>
 <small>${q.license} · ${q.url}</small>
 <div class="row">${run.rounds.map((_,j)=>`<button class="${i===j?'primary':''}" data-do="q${j}">${j+1}</button>`).join('')}</div></div>`)
}
