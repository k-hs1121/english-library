import {$,esc,norm} from './utils.js'
import {load} from './vocabulary.js'
import {shuffle,generator} from './quiz.js'
import {decode,encode,save,restore} from './storage.js'

function start({units,rows}){
 const unit=$('unit'), chapter=$('chapter'), article=document.querySelector('article')
 const generate=generator(rows)
 let records=restore(rows), quiz=false, mode='meaning', order=rows, retry=null, choices=new Map()
 const current=()=>units.find(u=>u.unit==unit.value)
 const state=r=>records[r.id]?.[mode]
 const status=r=>state(r)?.answer==null?'new':state(r).answer===r[mode]?'correct':'wrong'
 const options=r=>{
  if(!choices.has(r)){
   const values=generate(r,mode), previous=state(r)?.answer
   if(previous&&!values.includes(previous))values[values.findIndex(v=>v!==r[mode])]=previous
   choices.set(r,values)
  }
  return choices.get(r)
 }
 const scope=()=>order.filter(r=>(!unit.value||r.unit==unit.value)&&(!chapter.value||r.chapter===chapter.value))
 const add=(select,label,value)=>select.add(new Option(label,value))
 units.forEach(u=>add(unit,'Unit '+u.unit,u.unit))
 add(unit,'전체 Unit','')
 add($('pos'),'전체 품사','')
 for(const p of new Set(rows.map(r=>r.partOfSpeech)))add($('pos'),p,p)

 function select(){
  chapter.length=0
  add(chapter,'전체 챕터','')
  for(const [k,v] of Object.entries(current()?.chapters||{}))add(chapter,v,k)
  chapter.hidden=!current()
  document.querySelectorAll('[data-print]').forEach(b=>b.disabled=!current())
  clear()
 }
 function clear(){
  retry=null
  $('filter').value=$('query').value=$('pos').value=''
  order=rows
  render()
 }
 function example(r,print){
  if(!print&&!$('grammar').checked)return esc(r.example)
  let html=r.grammarAnalysis
  if(html.includes('>IO<'))html=html.replace('>O<','>DO<')
  return html
 }
 function table(list,type,print=false){
  const exam=type==='quiz',key=type==='key'
  const head=(label,m)=>exam&&!print?'<button data-mode="'+m+'">'+label+'</button>':label
  return '<table><thead><tr><th>'+head('영어 단어','meaning')+'</th><th>한글 발음</th><th>'+head('뜻','word')+'</th><th>품사</th><th>짧은 문장</th></tr></thead><tbody>'+list.map(r=>{
   const done=!print&&status(r)!=='new', show=!exam||done
   function field(m){
    if(!exam&& !key||mode!==m)return esc(r[m])
    if(key)return '①②③'[options(r).indexOf(r[m])]+' '+esc(r[m])
    return options(r).map((s,i)=>print?'<div>'+'①②③'[i]+' '+esc(s)+'</div>':
     '<button data-i="'+i+'" class="'+(done?s===r[m]?'correct':s===state(r).answer?'wrong':'':'')+'" '+(done?'disabled':'')+'>'+esc(s)+'</button>').join('')
   }
   return '<tr data-id="'+esc(r.id)+'"><td><small>'+esc(r.id)+'</small>'+field('word')+'</td><td>'+(show?esc(r.pronunciation):'')+'</td><td>'+field('meaning')+'</td><td>'+esc(r.partOfSpeech)+'</td><td>'+(show?example(r,print):'')+'</td></tr>'
  }).join('')+'</tbody></table>'
 }
 function render(){
  const list=scope(), term=norm($('query').value)
  const visible=list.filter(r=>(!retry||retry.has(r))&&(!$('pos').value||r.partOfSpeech===$('pos').value)&&norm([r.word,r.meaning,r.example,r.pronunciation].join(' ')).includes(term)&&(!quiz||!$('filter').value||status(r)===$('filter').value))
  $('quiz').hidden=!quiz
  $('legend').hidden=!$('grammar').checked
  for(const [id,on] of Object.entries({book:!quiz,test:quiz,forward:mode==='meaning',reverse:mode==='word'}))$(id).classList.toggle('active',on)
  $('summary').textContent=unit.selectedOptions[0].text+'　 /　 '+list.length+'개　 /　 '+chapter.selectedOptions[0].text
  const done=list.filter(r=>status(r)!=='new').length, right=list.filter(r=>status(r)==='correct').length
  $('stats').textContent='표시 '+visible.length+'개'+(quiz?'　진행 '+done+'/'+list.length+'　정답률 '+Math.round(100*right/(done||1))+'%　오답 '+(done-right)+(retry?'　재시험 중':''):'')
  const all=Object.values(records).flatMap(Object.values)
  $('history').textContent='누적 '+all.reduce((n,v)=>n+v.good+v.bad,0)+'회 · 최근 '+(all.map(v=>v.date).filter(Boolean).sort().pop()?.slice(0,10)||'—')+' · '+['meaning','word'].map(m=> (m==='meaning'?'뜻':'영어')+' 정답 '+rows.reduce((n,r)=>n+(records[r.id]?.[m]?.good||0),0)+'회').join(' / ')
  const nav=document.querySelector('nav')
  nav.replaceChildren()
  for(const u of [...units,{unit:'',chapters:{}}]){
   const group=rows.filter(r=>!u.unit||r.unit===u.unit)
   const b=document.createElement('button')
   b.textContent=(u.unit?'Unit '+u.unit:'전체 Unit')+'　'+group.filter(r=>status(r)!=='new').length+' / '+group.length
   b.onclick=()=>{unit.value=u.unit;select()}
   nav.append(b)
   if(u===current()){
    b.className='active'
    for(const [k,v] of Object.entries(u.chapters)){
     const c=document.createElement('button')
     c.textContent=v
     c.className=chapter.value===k?'active':''
     c.onclick=()=>{chapter.value=k;clear()}
     nav.append(c)
    }
   }
  }
  article.innerHTML=visible.length?table(visible,quiz?'quiz':'book'):'해당 항목이 없습니다.'
 }
 function change(m){mode=m;choices.clear();clear()}
 article.onclick=e=>{
  const {i,mode:m}=e.target.dataset
  if(m)return change(m)
  if(i===undefined)return
  const r=rows.find(x=>x.id===e.target.closest('tr').dataset.id)
  if(status(r)!=='new')return
  const answer=options(r)[i], ok=answer===r[mode], old=state(r)
  ;(records[r.id]??={})[mode]={answer,good:(old?.good||0)+ok,bad:(old?.bad||0)+!ok,date:new Date().toISOString(),mastered:ok}
  save(records)
  const y=e.target.closest('tr').getBoundingClientRect().top
  render()
  const row=article.querySelector('[data-id="'+CSS.escape(r.id)+'"]')
  if(row)scrollBy(0,row.getBoundingClientRect().top-y)
  else alert((ok?'정답':'오답')+' · '+r[mode]+' / '+r.pronunciation+' / '+r.example)
 }
 unit.onchange=select
 chapter.onchange=clear
 $('book').onclick=()=>{quiz=false;clear()}
 $('test').onclick=()=>{quiz=true;clear()}
 $('forward').onclick=()=>change('meaning')
 $('reverse').onclick=()=>change('word')
 $('query').oninput=$('pos').onchange=$('grammar').onchange=render
 $('filter').onchange=()=>{retry=null;render()}
 $('shuffle').onclick=()=>{order=shuffle(order);render()}
 function restart(wrong){
  const list=scope().filter(r=>!wrong||status(r)==='wrong')
  if(!list.length)return alert('대상 문제가 없습니다.')
  retry=wrong?new Set(list):null
  for(const r of list)if(state(r))state(r).answer=null
  $('filter').value=$('query').value=$('pos').value=''
  choices.clear();save(records);render()
 }
 $('retry').onclick=()=>restart(true)
 $('again').onclick=()=>restart(false)
 $('reset').onclick=()=>{if(confirm('모든 단원의 누적 기록을 삭제할까요?')){records=Object.create(null);save(records);clear()}}
 $('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([encode(records)],{type:'application/json'}))
  a.download='arthur-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('upload').onclick=()=>$('file').click()
 $('file').onchange=async e=>{
  try{
   const next=decode(JSON.parse(await e.target.files[0].text()),rows)
   if(confirm('현재 기록을 가져온 기록으로 교체할까요?')){records=next;save(records);clear()}
  }catch{alert('기록 형식을 확인하세요.')}
  e.target.value=''
 }
 for(const b of document.querySelectorAll('[data-print]'))b.onclick=()=>{
  const u=current(),chapters=Object.entries(u.chapters)
  $('paper').innerHTML='<header><h1>Unit '+u.unit+' · '+b.textContent+'</h1>'+chapters.map(([,v])=>'<p>'+esc(v)+'</p>').join('')+'</header>'+chapters.map(([k,v])=>'<h2>'+esc(v)+'</h2>'+table(rows.filter(r=>r.unit===u.unit&&r.chapter===k),b.dataset.print,true)).join('')
  print()
 }
 window.onafterprint=()=>$('paper').replaceChildren()
 select()
}
load().then(start).catch(e=>$('stats').textContent='불러오기 실패 · '+e.message)
if('serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const notify=()=>{if(navigator.serviceWorker.controller){$('update').hidden=false;$('update').onclick=()=>reg.waiting?.postMessage('activate')}}
  if(reg.waiting)notify()
  reg.onupdatefound=()=>{const w=reg.installing;w.onstatechange=()=>{if(w.state==='installed')notify()}}
  document.onvisibilitychange=()=>{if(!document.hidden)reg.update().catch(()=>{})}
 })
 navigator.serviceWorker.oncontrollerchange=()=>location.reload()
}
