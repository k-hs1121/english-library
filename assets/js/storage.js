const key='arthur-library-v2'
export function decode(data,rows){
 const out=Object.create(null)
 if(data.version===2&&data.records&&typeof data.records==='object'&&!Array.isArray(data.records)){
  for(const [id,modes] of Object.entries(data.records)){
   for(const [mode,v] of Object.entries(modes)){
    if(!['word','meaning'].includes(mode)||![v.good,v.bad].every(x=>Number.isSafeInteger(x)&&x>=0)||!(v.answer===null||typeof v.answer==='string')||typeof v.mastered!=='boolean'||!(v.date===null||Number.isFinite(Date.parse(v.date))))throw Error()
   }
   out[id]=modes
  }
 }else{
  let found=false
  for(const r of rows)for(const mode of ['word','meaning']){
   const answer=data[r.unit+':'+mode]?.answers?.[r.id.split('-')[1]]
   if(typeof answer!=='string')continue
   found=true
   const ok=answer===r[mode]
   ;(out[r.id]??={})[mode]={answer,good:+ok,bad:+!ok,date:null,mastered:ok}
  }
  if(!found)throw Error()
 }
 return out
}
export const encode=records=>JSON.stringify({version:2,records})
export function save(records){
 try{localStorage.setItem(key,encode(records))}catch{alert('저장 실패 · 기록을 내보내세요.')}
}
export function restore(rows){
 try{
  const raw=localStorage.getItem(key)||localStorage.getItem('vocab-library-quiz-v1')
  if(raw)return decode(JSON.parse(raw),rows)
 }catch{alert('저장 기록을 읽을 수 없습니다.')}
 return Object.create(null)
}
