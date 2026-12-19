async function read(file){
 const r=await fetch('./data/'+file,{cache:'no-store'})
 if(!r.ok)throw Error(file)
 return r.json()
}
export async function load(){
 const units=await read('units.json')
 const rows=(await Promise.all(units.map(u=>read(u.file)))).flat()
 if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('중복 ID')
 return {units,rows}
}
