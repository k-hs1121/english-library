import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {generator} from '../assets/js/quiz.js'
import {decode,encode} from '../assets/js/storage.js'
const read=file=>JSON.parse(readFileSync('data/'+file))
const units=read('units.json')
const rows=units.flatMap(u=>{
 const items=read(u.file)
 console.log(u.unit,items.length)
 for(const r of items){
  assert(r.unit===u.unit&&u.chapters[r.chapter])
  for(const k of ['id','word','meaning','pronunciation','partOfSpeech','example','grammarAnalysis'])assert(r[k]?.trim(),r.id+k)
  assert(!/<(?!\/?span\b)|\son\w+\s*=/i.test(r.grammarAnalysis),r.id)
 }
 return items
})
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
const generate=generator(rows)
for(const r of rows)for(const m of ['word','meaning']){
 const opts=generate(r,m)
 assert(opts.includes(r[m])&&new Set(opts).size===3)
}
const first=rows[0]
const record=decode({[first.unit+':meaning']:{answers:{[first.id.split('-')[1]]:first.meaning}}},rows)
assert.equal(record[first.id].meaning.good,1)
assert.deepEqual(decode(JSON.parse(encode(record)),rows.reverse()),record)
console.log('OK',rows.length)
