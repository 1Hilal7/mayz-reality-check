export const rules = Object.freeze({
  version: '1.1.0', seconds: 90, feedback: 8000, points: 100, winners: 3,
  levels: [2,3,2],
  quotas: {art:2, history:1, science:1, nature:2, other:1},
  titles: ['AI Çırağı','AI Çırağı','AI Kaşifi','AI Kaşifi','Dijital Dedektif','Dijital Dedektif','AI Uzmanı','AI Avcısı'],
  get count(){return this.levels.reduce((a,b)=>a+b,0)},
  get max(){return this.count*this.points},
  get limit(){return this.seconds*1000}
})
export const campuses=['Göztepe','Recep Tayyip Erdoğan Külliyesi']
export const prefixes=['GZ','RTE']
export const dates=['15 Aralık 2026','16 Aralık 2026']
export const group=q=>({
  'Sanat':'art','Tarih':'history','Bilim ve uzay':'science','Teknoloji':'science',
  'Doğa':'nature','Hayvanlar':'nature','İnsan portresi':'nature'
})[q.category]||'other'
export const original=q=>group(q)==='art'?'Orijinal Eser':'Gerçek Fotoğraf'
