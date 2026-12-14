import {rules,prefixes} from './config.js'

export const compare=(a,b)=>b.points-a.points||a.ms-b.ms||a.date-b.date
export const ranking=(d,c)=>d.scores.filter(s=>s.code&&(c===undefined||s.campus===c)).sort(compare)
export const eventDefaults=()=>({open:false,counter:0,instant:false,threshold:rules.max,
 stock:0,count:rules.winners,final:null,delivered:[]})
export const codeFor=(c,i)=>prefixes[c]+'-'+String(i).padStart(4,'0')
export function inventory(d,c){
 const gifts=d.scores.filter(s=>s.campus===c&&s.gift)
 const given=gifts.filter(s=>s.gift==='given').length
 const remaining=d.events[c].stock-given
 return {given,remaining,pending:gifts.length-given,available:d.events[c].stock-gifts.length}
}
export function eligible(d,c=d.campus){
 const event=d.events[c]
 return event.open&&!event.final
}
export function complete(d,record,ids,prize){
 const {id,campus,points,ms}=record
 if(d.stats.some(s=>s.id===id)||d.scores.some(s=>s.id===id))throw Error('Oyun zaten kayıtlı.')
 if(prize){
   if(!eligible(d,campus))throw Error('Yarışma kapalı.')
   const event=d.events[campus]
   const gift=event.instant&&points>=event.threshold&&inventory(d,campus).available>0?'pending':null
   d.scores.push({...record,code:codeFor(campus,++event.counter),gift,nick:'Anonim'})
 }
 d.stats.push({id,campus,points,ms,ids,prize})
}
export function finalize(d,c){
 const event=d.events[c]
 if(event.open||event.final)throw Error('Önce yarışmayı kapatın.')
 event.final=ranking(d,c).map(s=>s.code)
}
export function deliver(d,code,instant){
 const s=d.scores.find(s=>code&&s.code===code&&s.campus===d.campus)
 if(!s)throw Error('Bu kampüste kod bulunamadı.')
 const e=d.events[s.campus]
 if(instant&&s.gift==='pending'){s.gift='given';return}
 if(!instant&&e.final?.slice(0,e.count).includes(code)&&!e.delivered.includes(code)){
   e.delivered.push(code);return
 }
 throw Error('Teslim edilebilir ödül yok.')
}
