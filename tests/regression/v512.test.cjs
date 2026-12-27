const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const data=require('../../references/biblioteca.json')
const controls=new Map(data.groups.flatMap(g=>g.controls.map(c=>[c.id,c])))
const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
const requirement=c=>normal(c.criterion.split(' · ').pop())
const rules=(name,n)=>fs.readFileSync(path.join(__dirname,'../../tools',name+'.txt'),'utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#')).map(l=>{
 const fields=l.split('~');assert.equal(fields.length,n,l.slice(0,50));return new RegExp(fields[0],'u')
})
// Cada caso recibía una medida de otro tema en 5.1.1
for(const [id,expected] of Object.entries({
 'SEC-T25-01':/publicadores|digest/,
 'SEC-T25-05':/kernel/,
 'SEC-T25-09':/red por aplicación/,
 'SEC-T28-03':/verbos|cluster-admin/,
 'SEC-T16-06':/temas inactivos/,
 'SEC-T16-07':/editor de archivos/,
 'SEC-T16-09':/PHP/,
 'SEC-T54-03':/Symfony/,
 'SEC-T07-05':/listado automático/,
 'SEC-U13-04':/factor/,
 'SEC-U03-01':/confianza/,
 'SEC-U09-03':/subzona/,
 'SEC-A05-02':/parametrizadas/,
 'SEC-A10-03':/dirección de retorno/,
 'SEC-A11-02':/algoritmo/,
 'SEC-T63-01':/Cargo\.lock/,
 'SEC-X20-06':/accesorios|cargadores/i,
 'SEC-X54-03':/mismo control/,
 'SEC-I03-01':/como dato y no como instrucción/,
 'SEC-T46-05':/fecha de fin de cada excepción/
}))test('5.1.2 · Medida acorde a su criterio en '+id,()=>{
 const c=controls.get(id);assert.match(c.response.action,expected);assert(c.response.acceptance)
})
test('5.1.2 · Las reglas no aciertan dentro de otra palabra',()=>{
 const sources={'condición':rules('enfoque',4),'operación':rules('operaciones',3)}
 // Prefijos que conservan el sentido, como desvinculación o reconocida
 const allowed=new Set(['re','des','super'])
 const wrong=[]
 for(const c of controls.values()){
  const list=sources[c.response.source];if(!list)continue
  const text=requirement(c),found=list.map(re=>re.exec(text)).find(Boolean)
  assert(found,c.id)
  const before=text.slice(0,found.index).match(/[a-z0-9]*$/)[0]
  if(before&&!allowed.has(before))wrong.push(c.id+' '+found[0]+' en '+text)
 }
 assert.deepEqual(wrong,[])
})
test('5.1.2 · Se conservan criterios e identificadores',()=>{
 assert.equal(controls.size,8000)
 const measures=require('../../tools/medidas.json')
 for(const [id,m] of Object.entries(measures)){assert.equal(controls.get(id)?.criterion,m.criterion,id);assert.equal(controls.get(id).response.action,m.action,id)}
})
