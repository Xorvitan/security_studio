const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs')
const d=require('../../references/biblioteca.json'),{report,plan,dashboard}=require('../../scripts/studio.cjs'),{lookup,track,queue}=require('../../scripts/cierre.cjs')
const sample=()=>['publicacion','correccion','recaida'].map(k=>structuredClone(require('../../assets/'+k+'.json')))
const find=(xs,id='SEC-B01-03')=>track(xs.map(report)).findings.find(x=>x.id===id)
const resolve=x=>x.assets[1].results[0]
test('Biblioteca exportada y fichas individuales coinciden para todo el inventario',()=>{
 const rows=fs.readFileSync('references/protocolos.ndjson','utf8').trim().split(/\r?\n/).map(x=>JSON.parse(x))
 assert.equal(rows.length,8000)
 assert.equal(new Set(rows.map(x=>x.id)).size,8000)
 assert.equal(new Set(rows.map(x=>x.definitiva)).size,8000)
 const index=new Map(d.groups.flatMap(g=>g.controls.map(c=>[c.id,c])))
 for(const row of rows){
  assert.deepEqual(row,lookup(row.id))
  for(const name of ['señal','causas','evidencias','descarte','urgencia','impacto','contención','temporal','definitiva','dependencias','riesgos','respaldo','reversión','verificación','prevención','aprendizaje']){
   assert.equal(typeof row[name],'string');assert(row[name].trim().length>12);assert(!row[name].includes('undefined'))
  }
  assert.equal(row.executionAuthorized,false)
  assert.equal(row.criterio,index.get(row.id).criterion)
  assert(row.definitiva.includes(row.criterio.split(' · ').pop()))
  assert(row.verificación.includes(row.criterio.split(' · ').pop()))
  assert.equal(row.equipo.length,4)
  assert.deepEqual(row.equipo.map(k=>d.experts[+k-1].department),['13','14','15','16'])
 }
 assert.throws(()=>lookup('SEC-T999-00'))
})
test('Los equipos transversales no multiplican hallazgos',()=>{
 const [initial]=sample(),r=report(initial),q=queue(r)
 assert.equal(q.findings.length,2)
 assert.equal(q.responseTeams.length,4)
 assert(q.responseTeams.every(t=>t.findings===2))
 assert.equal(r.teams.reduce((n,t)=>n+t.failed,0),2)
 assert.equal(q.findings[0].phase,'ESCALAR Y PRESERVAR')
 assert.deepEqual(q.findings[1].dependents,['portal'])
 assert.equal(q.pending[0].id,'SEC-N02-03')
 assert.equal(q.findings[1].declared.action,resolve(initial).action)
 assert.notEqual(q.findings[1].declared.action,q.findings[1].protocol.definitiva)
 assert(q.findings.every(x=>x.executionAuthorized===false))
 for(const m of Object.keys(d.modes))assert(['13','14','15','16'].every(id=>plan(m,['web']).departments.includes(id)))
})
test('Respuesta por ID de red, versión, aislamiento, incidente y recuperación',()=>{
 for(const [id,k] of Object.entries({'B01-03':'sql','N05-02':'red','T06-01':'red','T10-03':'version','M02-02':'entidad','L02-02':'incidente','P03-09':'capacidad','U10-04':'certificado','R14-07':'recuperar','U21-04':'copia'}))assert.equal(lookup('SEC-'+id).estrategia,k)
 assert.notEqual(lookup('SEC-T10-02').definitiva.split('». ').pop(),lookup('SEC-T10-03').definitiva.split('». ').pop())
})
test('Reapertura preserva la corrección declarada y el bloqueo independiente',()=>{
 const xs=sample(),f=find(xs)
 assert.deepEqual(f.history.map(h=>h.state),['ABIERTO','CIERRE HUMANO DECLARADO','REABIERTO'])
 assert.equal(f.recurrences,1)
 assert.equal(find(xs,'SEC-R14-07').recurrences,0)
 assert.match(track(xs.map(report)).decision,/BLOQUEADO/)
 assert.equal(track(xs.map(report)).executionAuthorized,false)
})
test('El plan de una ficha no da por buena una acción declarada',()=>{
 const [x]=sample();const r=resolve(x)
 r.protocol={definitiva:'modificado'};r.action='<script>never()</script>'
 const reportX=report(x)
 assert.notEqual(queue(reportX).findings[1].protocol.definitiva,'modificado')
 const html=dashboard(reportX)
 assert(!html.includes('<script>'));assert(html.includes('SEC-B01-03'))
 r.until='2026-12-23'
 assert.equal(queue(report(x)).findings[1].phase,'CONFIRMAR EVIDENCIA')
})
for(const [field,value] of Object.entries({operator:'Equipo de verificación',authorized:false,authorizedOn:'2026-12-28',changedOn:'2026-12-27',reviewOn:'2027-01-03',previousRef:'otra',negativeRef:'TEST-CONSUMIDORES',positiveRef:'EV-RED-12',effectChecked:false,stop:true,noRegression:false,containmentResolved:false,followUp:'2026-12-28',cause:'',causeRef:'',decisionRef:'',changeRef:'',risk:'',recovery:'',lesson:'',prevention:''}))test('No cerrar ante discrepancia de '+field,()=>{
 const [a,b]=sample();resolve(b).resolution[field]=value
 assert.equal(find([a,b]).status,'PENDIENTE DE EVIDENCIA')
})
for(const [field,value] of Object.entries({level:'L1',ref:'EV-RED-12',environment:'otro',observed:'2026-12-22',state:'NV',resolution:null,until:'2026-12-26',conflict:true}))test('Rechazar evidencia por '+field,()=>{
 const [a,b]=sample();resolve(b)[field]=value
 assert.equal(find([a,b]).status,'PENDIENTE DE EVIDENCIA')
})
test('No atribuir una aprobación ausente ni confundir una propuesta con una ejecución',()=>{
 const [a,b]=sample();delete resolve(b).resolution.acceptedBy
 assert.equal(find([a,b]).status,'PROPONER CIERRE INDIVIDUAL')
 b.assets[1].criticalObjections=['Falta decisión del titular']
 assert.equal(find([a,b]).status,'PENDIENTE DE EVIDENCIA')
})
test('Mismo proyecto y control con distinto entorno, exclusión o activo retirado',()=>{
 const [a,b]=sample()
 b.assets[1].environment='otro'
 assert.match(find([a,b]).status,/FUERA DE ALCANCE/)
 b.assets[1].environment='ensayo';resolve(b).state='NA'
 assert.match(find([a,b]).status,/EXCLUSIÓN/)
 b.assets.pop();delete b.assets[0].dependsOn
 assert.match(find([a,b]).status,/FUERA DE ALCANCE/)
})
test('El comparador detiene mezcla de proyectos, versiones y fechas no ordenadas',()=>{
 const [a,b]=sample()
 assert.throws(()=>find([a]));assert.throws(()=>find([b,a]));assert.throws(()=>find([a,a]))
 b.project='otro';assert.throws(()=>find([a,b]))
 a.catalogVersion='3.0.0';assert.throws(()=>report(a))
})
test('Una evidencia histórica repetida no confirma recaída nueva',()=>{
 const [a,b,c]=sample();c.assets[1].results=structuredClone(a.assets[1].results)
 assert.equal(find([a,b,c]).recurrences,0)
})


function freshSeries(){
 const xs=sample(),y=structuredClone(xs[1]);y.date='2027-01-11'
 const x=resolve(y)
 Object.assign(x,{observed:'2027-01-07',ref:'EV-RED-15'})
 Object.assign(x.resolution,{previousRef:'EV-RED-14',authorizedOn:'2027-01-04',changedOn:'2027-01-05',reviewOn:'2027-01-08',acceptedOn:'2027-01-10',followUp:'2027-02-11'})
 for(const k of ['decisionRef','causeRef','changeRef','positiveRef','negativeRef','acceptanceRef'])x.resolution[k]+='-NUEVA'
 return [...xs,y]
}
test('Segundo cierre válido tras recaída con evidencias nuevas',()=>{
 const f=find(freshSeries())
 assert.equal(f.recurrences,1);assert.equal(f.status,'CIERRE HUMANO DECLARADO')
})
for(const field of ['ref','decisionRef','causeRef','changeRef','positiveRef','negativeRef','acceptanceRef'])test('Tras recaída no reciclar '+field,()=>{
 const xs=freshSeries(),old=resolve(xs[1]),recent=resolve(xs[3])
 const key=field==='ref'?old.ref:old.resolution[field]
 const dest=field==='ref'?recent:recent.resolution
 dest[field]=' '+key.toLowerCase()+' '
 assert.notEqual(find(xs).status,'CIERRE HUMANO DECLARADO')
})
test('Separación entre referencia de causa, acta y evidencia final',()=>{
 const [a,b]=sample(),x=resolve(b)
 x.resolution.acceptanceRef=x.resolution.causeRef
 assert.equal(find([a,b]).status,'PROPONER CIERRE INDIVIDUAL')
 x.resolution.decisionRef=x.ref
 assert.equal(find([a,b]).status,'PENDIENTE DE EVIDENCIA')
})

