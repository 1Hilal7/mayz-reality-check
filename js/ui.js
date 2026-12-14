import {eligible} from './prizes.js'
import {rules,campuses} from './config.js'
export {campuses}
const paths={
 play:'M6 4l13 8-13 8Z',
 cup:'M6 4h12v5a6 6 0 0 1-12 0zM6 6H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v5m-5 1h10',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.1',
 time:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4m-2 7v5l3 2',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 bolt:'M14 2L4 14h7l-1 8 10-13h-7z',
 arrow:'M4 12h16m-6-6 6 6-6 6'
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
export const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export const modal=globalThis.document?.querySelector('dialog')
export function popup(html){
 modal.innerHTML='<button class="close" aria-label="Kapat" data-do="close">×</button>'+html
 modal.showModal()
}
export function screen(content,campus){
 document.querySelector('#root').innerHTML=`<header><img src="assets/brand/mayz.svg" alt="MAYZ"><small>Marmara Yapay Zeka Kulübü</small><span class="location"><i></i>${campuses[campus]}</span><button data-do="full" aria-label="Tam ekran">${icon('full')}</button></header><main>${content}</main>`
}
export function welcome(top,data){
 const open=eligible(data)
 const {campus,events,free}=data
 const event=events[campus]
 const state=event.final?'Kesinleşti':event.open?'Açık':'Kapalı'
 screen(`<section class="hero"><article><label>MAYZ REALITY CHECK</label>
 <h1>AI mı,<br><em>Gerçek mi?</em></h1><p>Sanattan bilime, gerçek ile yapay zekâyı ayırt edebilir misin?</p>
 <div class="facts">${icon('layers')}${rules.count} soru · ${icon('time')}${rules.seconds} saniye · ${icon('bolt')}${rules.max} puan</div>
 <div class="modes"><button class="${open?'primary':''}" data-do="prize" ${open?'':'disabled'}>${icon('cup')} Ödüllü Yarışma</button>
 <button class="${open?'':'primary'}" data-do="start" ${free?'':'disabled'}>Serbest Oyna ${icon('arrow')}</button></div>
 <small class="status">Ödüllü yarışma · ${state} · Yalnız ilk katılım geçerli. Tekrar için Serbest Oyna.</small>
 <div class="links"><button data-do="board">${icon('cup')}Liderlik Tablosu</button><button data-do="help">${icon('help')}Nasıl Oynanır?</button></div></article>
 <aside aria-hidden="true"><div class="orbit"></div><div class="portrait"></div><b>A</b><b>B</b></aside></section>
 <section class="leaders card"><strong>${icon('cup')} Ödüllü · İlk üç</strong>${top||'<small>Henüz skor yok. İlk sırayı sen al!</small>'}</section>
 <footer>Öğren · Paylaş · Üret <span>Zekâyı birlikte büyüt.</span></footer>`,campus)
}
