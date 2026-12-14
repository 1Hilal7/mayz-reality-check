import {questions} from './questions.js'
const key='mayz.v1'
export const empty=()=>({version:1,campus:0,sound:false,scores:[],stats:[]})
const integer=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max
const fields=(o,keys)=>o&&Object.keys(o).sort().join()===keys
export function validate(d){
 const base=s=>integer(s.campus,1)&&integer(s.ms,60000)&&integer(s.points,500)&&s.points%100===0
 const score=s=>fields(s,'campus,date,ms,nick,points')&&base(s)&&integer(s.date,8640000000000000)&&typeof s.nick==='string'&&s.nick.length<=20&&s.nick.trim()
 const stat=s=>fields(s,'campus,ids,ms,points')&&base(s)&&Array.isArray(s.ids)&&s.ids.length===5&&
 new Set(s.ids.map(Math.abs)).size===5&&s.ids.every(id=>Number.isInteger(id)&&questions.some(q=>q.id===Math.abs(id)))&&s.ids.filter(id=>id>0).length*100===s.points
 return !!(fields(d,'campus,scores,sound,stats,version')&&d.version===1&&integer(d.campus,1)&&typeof d.sound==='boolean'&&Array.isArray(d.scores)&&d.scores.every(score)&&Array.isArray(d.stats)&&d.stats.every(stat))
}
export function read(){
 const raw=localStorage.getItem(key)
 if(raw===null)return empty()
 const data=JSON.parse(raw)
 if(!validate(data))throw Error()
 return data
}
export function write(data){localStorage.setItem(key,JSON.stringify(data))}
export function csv(data,names){
 const quote=value=>'"'+String(value).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"'
 return '\ufeff'+[['Takma ad','Kampüs','Puan','Süre (ms)','Bitiş (UTC)'],...data.scores.map(s=>[s.nick,names[s.campus],s.points,s.ms,new Date(s.date).toISOString()])].map(row=>row.map(quote).join(';')).join('\r\n')
}
