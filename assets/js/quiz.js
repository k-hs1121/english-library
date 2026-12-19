import {norm} from './utils.js'
export function shuffle(a){
 a=[...a]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const clean=s=>norm(s).replace(/[\s~.,!?·/()…-]/g,'')
const parts=s=>s.split(/[,;·/]|\([^)]*\)/).map(clean).filter(Boolean)
export function generator(rows){
 const words=new Map()
 for(const r of rows){
  r.tokens=parts(r.meaning)
  r.base=clean(r.word)
  r.group=r.partOfSpeech.replace(/^구동사/,'동사').slice(0,2)
  if(!words.has(r.base))words.set(r.base,new Set())
  r.tokens.forEach(t=>words.get(r.base).add(t))
 }
 function overlap(a,b){
  return a.base===b.base||[...words.get(a.base)].some(x=>[...words.get(b.base)].some(y=>x===y||Math.min(x.length,y.length)>1&&(x.includes(y)||y.includes(x))))
 }
 return (r,mode)=>{
  const picks=[r], pool=shuffle(rows)
  for(const same of [true,false])for(const b of pool){
   if(same&&r.group!==b.group||picks.some(a=>overlap(a,b)))continue
   picks.push(b)
   if(picks.length===3)return shuffle(picks.map(a=>a[mode]))
  }
  throw Error('서로 다른 선택지 부족')
 }
}
