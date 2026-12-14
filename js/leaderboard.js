import {escapeText,screen,campuses,icon} from './ui.js'
import {seconds} from './result.js'

export function ranked(scores,filter=2){
 return scores.filter(s=>filter===2||filter===s.campus)
 .sort((a,b)=>b.points-a.points||a.ms-b.ms||a.date-b.date)
}
export function top(scores){
 return ranked(scores).slice(0,3).map((s,i)=>`<div class="top"><b>${i+1}.</b> ${escapeText(s.nick)} · ${s.points} P</div>`).join('')
}
export function board(data,filter=2,returning=false){
 const list=ranked(data.scores,filter).slice(0,10)
 screen(`<section class="center board"><h2>Liderlik Tablosu</h2>
 <div class="row">${[...campuses,'Genel sıralama'].map((c,i)=>`<button class="${filter===i?'primary':''}" data-do="f${i}">${c}</button>`).join('')}</div>
 ${list.length?`<div class="podium">${[1,0,2].map(i=>{
 const s=list[i]
 return s?`<div class="place"><b>${icon('cup')} ${i+1}</b><span class="${s.nick.length>14?'long-name':''}">${escapeText(s.nick)}</span><strong>${s.points} P <small>${seconds(s.ms)}</small></strong></div>`:'<section></section>'
 }).join('')}</div>${list.length>3?`<table><thead><tr><th>Sıralama</th><th>Takma ad</th><th>Puan</th><th>Süre</th></tr></thead><tbody>
 ${list.slice(3).map((s,i)=>`<tr><td>${i+4}</td><td>${escapeText(s.nick)}</td><td>${s.points}</td><td>${seconds(s.ms)}</td></tr>`).join('')}</tbody></table>`:''}`:'<p>Henüz kayıtlı skor yok.</p>'}
 <div class="row">${returning?'<button data-do="back">Sonuca Dön</button>':''}<button data-do="home">Ana Ekran</button><button class="primary" data-do="start">Yeni Yarışma</button></div></section>`,data.campus)
}
