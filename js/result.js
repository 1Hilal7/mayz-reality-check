import {summary,path} from './game.js'
import {screen,popup} from './ui.js'

export const seconds=ms=>(ms/1000).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:3})+' sn'
export function result(run){
 const {hits,wrong,blank,title,points}=summary(run.rounds)
 screen(`<section class="center result ${hits>=4?'win':''}">
 <label>YARIŞMA SONUCU</label><h2>${title}</h2>
 <div class="score">${points} <small>/ 500</small></div>
 <div class="metrics">
   <div class="card"><b class="good">${hits}</b>Doğru</div>
   <div class="card"><b class="bad">${wrong}</b>Yanlış</div>
   <div class="card"><b>${blank}</b>Boş</div>
   <div class="card"><b><em>%${hits*20}</em></b>Başarı</div>
   <div class="card"><b>${seconds(run.ms)}</b>Süre</div>
 </div>
 <p>Bir görselin gerçek olup olmadığını yalnızca görünüşüne bakarak kesin olarak anlayamayız.</p>
 <form class="row"><input aria-label="Takma ad" maxlength="20" placeholder="Takma ad (isteğe bağlı)" autocomplete="off"><button>Skoru Kaydet</button></form>
 <small>Boş bırakırsan skorun anonim kaydedilir.</small>
 <div class="row"><button data-do="review">Cevapları İncele</button><button data-do="board">Liderlik Tablosu</button><button class="primary" data-do="home">Yeni Yarışmacı</button></div></section>`,run.campus)
}
export function review(run,i=0){
 const q=run.rounds[i]
 popup(`<div class="review"><h3>Soru ${i+1} / 5 · ${q.name}</h3>
 <div class="row">${['A','B'].map(k=>`<section><img class="thumb" src="${path(q,k)}" alt="${k}">${k} · ${k===q.ai?'AI Üretimi':'Gerçek Fotoğraf'}</section>`).join('')}</div>
 <p>Seçimin <b>${q.pick||'Boş'}</b> · Doğru cevap <b>${q.ai}</b></p>
 <small>OpenAI ImageGen · © ${q.author} / Unsplash<br>${q.url}</small>
 <div class="row">${run.rounds.map((_,j)=>`<button class="${i===j?'primary':''}" data-do="q${j}">${j+1}</button>`).join('')}</div></div>`)
}
