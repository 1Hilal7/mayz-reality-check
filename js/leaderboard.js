import {ranking,compare} from './prizes.js'
import {escapeText,screen,campuses,icon} from './ui.js'
import {seconds} from './result.js'

export function ranked(d,filter){
 if(filter===4)return [...d.legacy.scores].sort(compare)
 if(filter===3)return d.scores.filter(s=>!s.code).sort(compare)
 return ranking(d,filter===2?undefined:filter)
}
export function top(scores){
 return scores.slice(0,3).map((s,i)=>`<div class="top"><b>${i+1}.</b> ${escapeText(s.nick)} · ${s.points} P</div>`).join('')
}
export function board(data,filter=2,returning=false){
 const list=ranked(data,filter).slice(0,10)
 screen(`<section class="center board"><h2>Liderlik Tablosu <em>${filter>2?'':(filter===2?data.events.every(e=>e.final):data.events[filter].final)?'Kesinleşen Sonuçlar':'Geçici Sıralama'}</em></h2>
 <div class="row">${['Göztepe · Ödüllü','RTE Külliyesi · Ödüllü','Genel · Ödüllü','Serbest oyun','Geçmiş sürüm'].map((c,i)=>`<button class="${filter===i?'primary':''}" data-do="f${i}">${c}</button>`).join('')}</div>
 ${list.length?`<div class="podium">${[1,0,2].map(i=>{
 const s=list[i]
 return s?`<div class="place"><b>${icon('cup')} ${i+1}</b><span class="${s.nick.length>14?'long-name':''}">${escapeText(s.nick)}</span><strong>${s.points} P <small>${seconds(s.ms)}</small></strong></div>`:'<section></section>'
 }).join('')}</div>${list.length>3?`<table><thead><tr><th>Sıralama</th><th>Takma ad</th><th>Puan</th><th>Süre</th></tr></thead><tbody>
 ${list.slice(3).map((s,i)=>`<tr><td>${i+4}</td><td>${escapeText(s.nick)}</td><td>${s.points}</td><td>${seconds(s.ms)}</td></tr>`).join('')}</tbody></table>`:''}`:'<p>Henüz kayıtlı skor yok.</p>'}
 <div class="row">${returning?'<button data-do="back">Sonuca Dön</button>':''}<button data-do="home">Ana Ekran</button>${data.free?'<button class="primary" data-do="start">Serbest Oyna</button>':''}</div></section>`,data.campus)
}
