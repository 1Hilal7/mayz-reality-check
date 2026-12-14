import {dates,rules} from './config.js'
import {ranking,inventory,deliver,finalize} from './prizes.js'
import {questions} from './questions.js'
import {modal,popup,campuses,escapeText} from './ui.js'
import {csv,empty,restore} from './storage.js'
import {seconds} from './result.js'

function breakdown(stats,field){
 const groups=new Map(questions.map(q=>[q[field],[0,0]]))
 for(const {ids} of stats) for(const id of ids){
   const counts=groups.get(questions.find(q=>q.id===Math.abs(id))[field])
   counts[0]+=Number(id>0)
   counts[1]++
 }
 return [...groups].map(([name,[n,total]])=>`<tr><td>${name}</td><td>${n} / ${total}</td><td>${total?'%'+Math.round(n*100/total):'—'}</td></tr>`).join('')
}
function download(ext,text){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:ext==='csv'?'text/csv':'application/json'}))
 a.download='MAYZ-'+Date.now()+'.'+ext
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const button=(id,text,disabled=false)=>`<button id="${id}" ${disabled?'disabled':''}>${text}</button>`
const state=flag=>flag?'Açık':'Kapalı'
function eventView(d,c,e){
 return `<h3>${dates[c]} · ${e.final?'Kesinleşen Sonuçlar':state(e.open)}</h3>
 <select aria-label="Aktif kampüs">${campuses.map((name,i)=>`<option ${c===i?'selected':''}>${name}</option>`).join('')}</select>
 <div class="row">${button('toggle',e.open?'Ödüllü yarışmayı kapat':'Ödüllü yarışmayı aç',!!e.final)}
 ${button('arm','Tek oyun hakkı ver',!e.open)}
 ${button('final','Kazananları kesinleştir',e.open||!!e.final||!ranking(d,c).length)}</div>
 <p>İlk katılımı görevli kontrol eder. Kesinleştirme geri alınamaz.</p>
 <div class="row">${button('free','Serbest oyun · '+state(d.free))}${button('sound','Ses · '+state(d.sound))}<button data-do="full">Tam ekran</button></div>
 ${campuses.map((name,i)=>`<p>${name} · ${ranking(d,i).length} ödüllü · ${d.stats.filter(s=>!s.prize&&s.campus===i).length} serbest</p>`).join('')}
 ${button('trial',d.trial?'Gerçek etkinliğe dön':'Deneme alanına geç')}
 <p>Kısayol kimlik doğrulaması veya güvenlik sağlamaz.</p>`
}
function prizesView(d,c,e){
 const inv=inventory(d,c)
 return `<p>${campuses[c]} · ${e.final?'Kesinleşen Sonuçlar':'Geçici Sıralama'}</p>
 <form id="settings"><div class="row">
 <label>İlk kaç kişi?<input name="count" type="number" min="1" required value="${e.count}" ${e.final?'disabled':''}></label>
 <label>Toplam stok<input name="stock" type="number" min="${inv.given+inv.pending}" required value="${e.stock}"></label>
 <label>Eşik<input name="threshold" type="number" min="0" max="${rules.max}" step="${rules.points}" required value="${e.threshold}"></label>
 <label>Anlık ödül<input type="checkbox" name="instant" ${e.instant?'checked':''}></label>
 <button class="primary">Uygula</button></div></form>
 <p>Verilen ${inv.given} · Kalan ${inv.remaining} · Bekleyen ${inv.pending} · Kullanılabilir ${inv.available}</p>
 <input id="search" placeholder="Yarışmacı kodu" aria-label="Yarışmacı kodu">
 <table><thead><tr><th>Sıra</th><th>Kod</th><th>Puan</th><th>Süre</th><th>Anlık</th><th>Gün sonu</th></tr></thead>
 <tbody>${ranking(d,c).map((s,i)=>`<tr data-code="${s.code}"><td>${i+1}</td><td>${s.code}</td><td>${s.points}</td><td>${seconds(s.ms)}</td>
 <td>${s.gift==='pending'?button('gift'+s.code,'Teslim et'):s.gift?'Verildi':'—'}</td>
 <td>${e.final&&i<e.count?e.delivered.includes(s.code)?'Verildi':button('award'+s.code,'Kazanan · Teslim et'):'—'}</td></tr>`).join('')}</tbody></table>
 <p id="missing" hidden>Kod bulunamadı.</p>`
}
function statistics({stats,scores}){
 const avg=k=>stats.reduce((a,s)=>a+s[k],0)/(stats.length||1)
 return `<p>Toplam ${stats.length} · Ödüllü ${stats.filter(s=>s.prize).length} · Serbest ${stats.filter(s=>!s.prize).length}</p>
 Ortalama başarı %${(avg('points')*100/rules.max).toFixed(1)} · En yüksek ${stats.reduce((m,s)=>Math.max(m,s.points),0)} P · Ortalama ${seconds(avg('ms'))}
 <p>${campuses.map((c,i)=>c+' · '+stats.filter(s=>s.campus===i).length).join(' / ')}</p>
 <p>${rules.max} puan · ${stats.filter(s=>s.points===rules.max).length} oyun</p>
 <small>${scores.filter(s=>s.points===rules.max).map(s=>s.code||escapeText(s.nick)).join(' · ')}</small>
 <h3>Kategori başarısı</h3><table>${breakdown(stats,'category')}</table><h3>Soru başarısı</h3><table>${breakdown(stats,'name')}</table>`
}
function files(d,c,e){
 return `<p>Ödül ve kazanan listesi · ${campuses[c]} · Takma ad içermez</p>
 <div class="row">${button('scoresCsv','Skor CSV')}${button('prizeCsv','Ödüllü CSV')}${button('winnersCsv','Kazanan CSV',!e.final)}</div>
 <div class="row">${button('json','JSON yedekle')}${button('restore','JSON geri yükle')}<input type="file" accept=".json" hidden></div>
 <p>Temizlik işlemleri ödüllü kayıtları ve geçmiş sürümü korur.</p>
 <div class="row">${button('clear','Serbest skorları temizle')}${button('stats','İstatistikleri temizle')}${button('reset','Denemeleri temizle',!d.trial)}</div>`
}
const tabs=['Etkinlik','Ödüller','İstatistikler','Veri']
export function admin(d,tab,actions){
 const c=d.campus,e=d.events[c]
 popup(`<div class="panel"><h2>Görevli paneli ${d.trial?'· DENEME':''}</h2>
 <nav class="row">${tabs.map((t,i)=>`<button class="${i===tab?'primary':''}" data-tab="${i}">${t}</button>`).join('')}</nav>
 ${[eventView,prizesView,statistics,files][tab](d,c,e)}</div>`)
 modal.scrollTop=0
 const get=s=>modal.querySelector(s)
 const on=(id,fn)=>{const el=get('#'+id);if(el)el.onclick=fn}
 const next=structuredClone(d),event=next.events[c]
 const save=()=>actions.change(next,tab)
 const back=()=>admin(d,tab,actions)
 function confirm(message,fn){
   popup(`<p>${message}</p><div class="row">${button('cancel','Vazgeç')}${button('yes','Onayla')}</div>`)
   on('cancel',back)
   on('yes',()=>{try{fn()}catch{popup('<p>İşlem reddedildi. Kayıtlar korunuyor.</p>')}})
 }
 modal.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>admin(d,Number(b.dataset.tab),actions))
 if(tab===0){
   get('select').onchange=ev=>{next.campus=ev.target.selectedIndex;save()}
   on('trial',actions.switchMode)
   on('sound',()=>{next.sound=!d.sound;save()})
   on('free',()=>{next.free=!d.free;save()})
   on('toggle',()=>{
     if(e.final)return
     event.open=!event.open
     if(e.open)confirm('Bu kampüsün ödüllü yarışması kapatılsın mı?',save)
     else save()
   })
   on('arm',actions.arm)
   on('final',()=>confirm('İlk '+e.count+' kişi için sonuçlar kilitlenecek. Bu kampüs tekrar açılamaz. Onaylıyor musunuz?',()=>{finalize(next,c);save()}))
 }
 if(tab===1){
   get('#settings').onsubmit=ev=>{
     ev.preventDefault()
     const inputs=ev.target.elements
     event.threshold=inputs.threshold.valueAsNumber
     event.instant=inputs.instant.checked
     event.stock=inputs.stock.valueAsNumber
     if(!e.final)event.count=inputs.count.valueAsNumber
     save()
   }
   get('#search').oninput=ev=>{
     const code=ev.target.value.trim().toUpperCase()
     let found=false
     modal.querySelectorAll('tr[data-code]').forEach(row=>{
       row.hidden=!row.dataset.code.includes(code)
       if(!row.hidden)found=true
     })
     get('#missing').hidden=found
   }
   for(const {code} of ranking(d,c))for(const type of ['gift','award']){
     const instant=type==='gift'
     on(type+code,()=>confirm(code+' · '+(instant?'Anlık hediye':'Gün sonu ödülü')+' teslim edildi mi?',()=>{deliver(next,code,instant);save()}))
   }
 }
 if(tab===3){
   for(const type of ['scores','prize','winners'])on(type+'Csv',()=>download('csv',csv(d,type)))
   on('json',()=>download('json',JSON.stringify(d)))
   on('restore',()=>get('input').click())
   get('input').onchange=async ev=>{
     const input=ev.target,file=input.files[0]
     if(!file)return
     try{
       if(file.size>12000000)throw Error()
       const recovered=restore(d,JSON.parse(await file.text()))
       if(input.isConnected&&modal.open)confirm('Yedek geçerli. Bu alandaki verilerin üzerine yazılsın mı?',()=>actions.change(recovered,tab))
     }catch{if(input.isConnected&&modal.open)popup('<p>Geçersiz veya ödül kayıtlarıyla çakışan yedek. Veriler korunuyor.</p>')}
   }
   on('clear',()=>confirm('Tüm serbest oyun skorları silinsin mi?',()=>{next.scores=d.scores.filter(s=>s.code);save()}))
   on('stats',()=>confirm('Tüm yeni oyun istatistikleri silinsin mi?',()=>{next.stats=[];save()}))
   on('reset',()=>{if(d.trial)confirm('Deneme alanındaki tüm kayıtlar silinsin mi?',()=>actions.change(empty(true),tab))})
 }
}
