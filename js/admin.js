import {questions} from './questions.js'
import {modal,popup,campuses} from './ui.js'
import {validate,csv} from './storage.js'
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
export function admin(data,change){
 const {stats,scores,campus,sound}=data
 const avg=k=>stats.reduce((a,s)=>a+s[k],0)/(stats.length||1)
 popup(`<h2>Görevli paneli</h2><select aria-label="Aktif kampüs">${campuses.map((c,i)=>`<option ${i===campus?'selected':''}>${c}</option>`).join('')}</select>
 <div class="row"><button id="sound">Ses · ${sound?'Açık':'Kapalı'}</button><button data-do="full">Tam ekran</button></div>
 <p>Tüm kampüsler · ${stats.length} tamamlanan yarışma · ${scores.length} kayıtlı skor</p>
 Ortalama başarı %${(avg('points')/5).toFixed(1)} · En yüksek ${stats.reduce((m,s)=>Math.max(m,s.points),0)} P · Ortalama ${seconds(avg('ms'))}
 <div class="row"><button id="csv">Skor CSV</button><button id="json">JSON yedekle</button><button id="restore">JSON yükle</button><input hidden type="file" accept=".json"></div>
 <div class="row"><button id="scores">Skorları temizle</button><button id="stats">İstatistikleri temizle</button></div>
 <h3>Kategori başarısı</h3><table>${breakdown(stats,'category')}</table><h3>Soru başarısı</h3><table>${breakdown(stats,'name')}</table>`)
 const get=s=>modal.querySelector(s)
 function update(patch){
   const next={...data,...patch}
   if(change(next))admin(next,change)
 }
 function confirmChange(message,patch){
   popup(`<p>${message}</p><div class="row"><button data-do="close">Vazgeç</button><button id="yes" class="bad">Onayla</button></div>`)
   get('#yes').onclick=()=>update(patch)
 }
 get('select').onchange=e=>update({campus:e.target.selectedIndex})
 get('#sound').onclick=()=>update({sound:!sound})
 get('#csv').onclick=()=>download('csv',csv(data,campuses))
 get('#json').onclick=()=>download('json',JSON.stringify(data))
 get('#restore').onclick=()=>get('input').click()
 get('input').onchange=async e=>{
   const input=e.target
   try{
     const file=input.files[0]
     if(!file)return
     if(file.size>12000000)throw Error()
     const parsed=JSON.parse(await file.text())
     if(!validate(parsed))throw Error()
     if(input.isConnected&&modal.open)confirmChange('Mevcut verilerin üzerine yedek yüklensin mi?',parsed)
   }catch{if(input.isConnected&&modal.open)popup('<p>Geçersiz yedek. Veriler korunuyor.</p>')}
 }
 for(const key of ['stats','scores']){
   const btn=get('#'+key)
   btn.onclick=()=>confirmChange(btn.textContent+' işlemi geri alınamaz. Devam edilsin mi?',{[key]:[]})
 }
}
