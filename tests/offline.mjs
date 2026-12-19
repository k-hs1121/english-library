import vm from 'node:vm'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../assets/js/vocabulary.js'
import {generator} from '../assets/js/quiz.js'
const scope='https://example.org/english-library/'
const files=new Map(),store=new Map()
let offline=false
const url=k=>new URL(k.url||k,scope).href
globalThis.fetch=async k=>{
 if(offline)throw Error()
 const file=url(k).slice(scope.length)||'index.html'
 return new Response(files.get(file)||readFileSync(file))
}
const caches={
 async open(k){
  if(!store.has(k)){
   const map=new Map()
   store.set(k,{
    async addAll(req){for(const r of req)this.put(r,await fetch(r))},
    put(r,res){map.set(url(r),res)},
    match(r){return map.get(url(r))?.clone()}
   })
  }
  return store.get(k)
 },
 keys:()=>[...store.keys()],delete:k=>store.delete(k)
}
async function install(v){
 const self={registration:{scope},clients:{claim(){}},skipWaiting(){self.ready=true}}
 vm.runInNewContext(readFileSync('sw.js','utf8').replace("version='1'","version='"+v+"'"),{
  self,caches,fetch,Response,Request:class{constructor(k){this.url=url(k)}}
 })
 let job
 const waitUntil=p=>job=p
 self.oninstall({waitUntil});await job
 self.onmessage({data:'activate'});assert(self.ready)
 self.onactivate({waitUntil});await job
 offline=true
 async function read(k){
  self.onfetch({request:{method:'GET',url:url(k)},respondWith:waitUntil})
  return (await job).text()
 }
 assert((await read('./')).includes('Vocabulary Library'))
 const meta=JSON.parse(await read('./data/units.json'))
 for(const u of meta)assert(JSON.parse(await read('data/'+u.file)).length)
 offline=false
 return meta.length
}
const {units,rows}=await load()
assert.equal(await install(1),units.length)
files.set('data/units.json',JSON.stringify([...units,{unit:99,file:'temp.json',chapters:{a:'Sample'}}]))
files.set('data/temp.json',JSON.stringify([{...rows[0],unit:99,chapter:'a',id:'u99-a',word:'sample'}]))
const updated=await load()
assert.equal(updated.rows.length,rows.length+1)
assert(generator(updated.rows)(updated.rows.at(-1),'word').includes('sample'))
assert.equal(await install(2),units.length+1)
assert.equal(store.size,1)
console.log('PASS simulated offline, new unit and cache upgrade')
