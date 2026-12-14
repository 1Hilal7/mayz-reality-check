import {questions} from './questions.js'
import {rules,campuses} from './config.js'
import {eventDefaults,codeFor,inventory,ranking,compare} from './prizes.js'

const legacyRules={max:500,count:5,limit:60000,points:100}
const key=trial=>trial?'mayz.trial.v2':'mayz.v2'
export const empty=(trial=false)=>({version:2,trial,campus:0,sound:false,free:true,
 scores:[],stats:[],events:campuses.map(eventDefaults),legacy:{scores:[],stats:[]}})
const int=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max
const bool=v=>typeof v==='boolean'
const fields=(o,names)=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join()===names.split(' ').sort().join()
const unique=a=>new Set(a).size===a.length
const uid=s=>typeof s==='string'&&/^[a-f0-9-]{36}$/.test(s)
const known=new Set(questions.map(q=>q.id))
function base(s,r){
 return int(s.campus,campuses.length-1)&&int(s.ms,r.limit)&&int(s.points,r.max)&&s.points%r.points===0
}
function score(s,r){
 return base(s,r)&&int(s.date,8640000000000000)&&typeof s.nick==='string'&&s.nick.length<=20&&!!s.nick.trim()
}
function stat(s,r){
 return base(s,r)&&Array.isArray(s.ids)&&s.ids.length===r.count&&unique(s.ids.map(Math.abs))&&
 s.ids.every(id=>Number.isInteger(id)&&known.has(Math.abs(id)))&&s.ids.filter(id=>id>0).length*r.points===s.points
}
function legacyValid(d){
 return fields(d,'scores stats')&&Array.isArray(d.scores)&&Array.isArray(d.stats)&&
 d.scores.every(s=>fields(s,'campus date ms nick points')&&score(s,legacyRules))&&
 d.stats.every(s=>fields(s,'campus ids ms points')&&stat(s,legacyRules))
}
export function migrate(old){
 if(!fields(old,'version scores stats campus sound')||old.version!==1||!bool(old.sound)||!int(old.campus,1))throw Error('Eski kayıt okunamadı.')
 const {scores,stats,campus,sound}=old
 if(!legacyValid({scores,stats}))throw Error('Eski veri bozuk.')
 return {...empty(),campus,sound,legacy:{scores,stats}}
}
function validEvent(d,e,c){
 if(!fields(e,'open counter instant threshold stock count final delivered')||
 !bool(e.open)||!bool(e.instant)||!int(e.counter)||!int(e.threshold,rules.max)||e.threshold%rules.points||
 !int(e.stock)||!int(e.count)||!e.count||!Array.isArray(e.delivered)||!unique(e.delivered))return false
 const list=ranking(d,c)
 if(inventory(d,c).available<0||!unique(list.map(s=>s.code)))return false
 if(!list.every(s=>{
   const n=Number(s.code.split('-')[1])
   return int(n,e.counter)&&n>0&&s.code===codeFor(c,n)
 }))return false
 if(e.final===null)return !e.delivered.length
 return !e.open&&Array.isArray(e.final)&&e.final.length===list.length&&
 e.final.every((code,i)=>code===list[i].code)&&e.delivered.every(code=>e.final.slice(0,e.count).includes(code))
}
export function validate(d){
 if(!fields(d,'version trial campus sound free scores stats events legacy')||d.version!==2||
 !bool(d.trial)||!bool(d.free)||!bool(d.sound)||!int(d.campus,1)||!legacyValid(d.legacy)||
 !Array.isArray(d.scores)||!Array.isArray(d.stats)||!Array.isArray(d.events)||d.events.length!==campuses.length)return false
 if(!d.scores.every(s=>fields(s,'id campus date ms points nick code gift')&&uid(s.id)&&score(s,rules)&&
 (s.code===null?s.gift===null:typeof s.code==='string'&&s.code.length>0&&[null,'pending','given'].includes(s.gift))))return false
 const byId=new Map(d.scores.map(s=>[s.id,s]))
 if(byId.size!==d.scores.length||!d.stats.every(s=>{
   if(!fields(s,'id campus ms points ids prize')||!uid(s.id)||!bool(s.prize)||!stat(s,rules))return false
   const a=byId.get(s.id)
   return a?!!a.code===s.prize&&a.campus===s.campus&&a.ms===s.ms&&a.points===s.points:!s.prize
 }))return false
 return unique(d.stats.map(s=>s.id))&&d.events.every((e,c)=>validEvent(d,e,c))
}
export function restore(current,backup){
 const d=backup?.version===1?migrate(backup):backup
 if(!validate(d)||current.trial!==d.trial)throw Error('Geçersiz yedek veya farklı deneme alanı.')
 // Preserve the local legacy archive even when restoring a different backup.
 for(const type of ['scores','stats']){
   const entries=new Set(d.legacy[type].map(row=>JSON.stringify(row)))
   d.legacy[type].push(...current.legacy[type].filter(row=>!entries.has(JSON.stringify(row))))
 }
 const incoming=new Map(d.scores.filter(s=>s.code).map(s=>[s.code,s]))
 for(const old of current.scores.filter(s=>s.code)){
   const s=incoming.get(old.code)
   if(!s||['id','date','points','ms','campus'].some(k=>old[k]!==s[k])||
     (old.gift&& !s.gift)||(old.gift==='given'&&s.gift!=='given')||
     (current.events[old.campus].final&&old.nick!==s.nick))
     throw Error('Yedek mevcut ödül kayıtlarıyla çakışıyor.')
 }
 current.events.forEach((e,c)=>{
   const next=d.events[c]
   if(e.final&&(JSON.stringify(e.final)!==JSON.stringify(next.final)||e.count!==next.count||
      e.delivered.some(code=>!next.delivered.includes(code))))throw Error('Nihai sonuçlar korunuyor.')
   next.counter=Math.max(e.counter,next.counter)
 })
 return d
}

// Compare with the last successful read before replacing one complete snapshot.
const snapshots=new Map()
export function read(trial=false){
 const k=key(trial),raw=localStorage.getItem(k)
 const old=!trial&&!raw&&localStorage.getItem('mayz.v1')
 const d=raw!==null?JSON.parse(raw):old?migrate(JSON.parse(old)):empty(trial)
 if(!validate(d)||d.trial!==trial)throw Error('Kayıt doğrulanamadı.')
 snapshots.set(k,raw)
 return d
}
export function write(data){
 const k=key(data.trial)
 if(!validate(data))throw Error('Kayıt doğrulanamadı.')
 if(localStorage.getItem(k)!==snapshots.get(k))throw Error('Veri başka bir sekmede değişti. Sayfayı yenileyin.')
 const json=JSON.stringify(data)
 localStorage.setItem(k,json)
 snapshots.set(k,json)
}
export function csv(d,type='scores'){
 const c=d.campus,e=d.events[c],all=type==='scores'
 const list=all?[...d.scores].sort(compare):ranking(d,c)
 const rows=type==='winners'?(e.final?list.slice(0,e.count):[]):list
 const header=['Sıra','Kod','Kampüs','Puan','Süre (ms)','Bitiş (UTC)','Anlık','Gün sonu']
 if(all)header.push('Takma ad','Mod')
 const quote=v=>'"'+String(v).replace(/^[\s\u0000-\u001f]*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 return '\ufeff'+[header,...rows.map((s,i)=>{
   const event=d.events[s.campus]
   const row=[i+1,s.code||'',campuses[s.campus],s.points,s.ms,new Date(s.date).toISOString(),
     s.gift==='given'?'Teslim':s.gift?'Bekliyor':'',event.delivered.includes(s.code)?'Teslim':event.final?.slice(0,event.count).includes(s.code)?'Bekliyor':'']
   return all?[...row,s.nick,s.code?'Ödüllü':'Serbest']:row
 })].map(row=>row.map(quote).join(';')).join('\r\n')
}
