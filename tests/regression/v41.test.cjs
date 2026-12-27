const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const d=require('../../references/biblioteca.json')
const {report,plan,dashboard,diff}=require('../../scripts/studio.cjs')
const {track,lookup}=require('../../scripts/cierre.cjs')
const {history}=require('../../scripts/ops.cjs')
const samples=()=>['publicacion','correccion','recaida'].map(k=>structuredClone(require('../../assets/'+k+'.json')))
const project='Ficticio',date='2026-12-24',environment='ensayo'
function snapshot(mode='deep',terms=['multi-tenant'],level='L4'){
 return {project,date,catalogVersion:d.version,assets:[{id:'uno',instanceId:'uno-A',environment,mode,terms,
 results:plan(mode,terms).selected.map(c=>({id:c.id,state:'OK',reason:'Ejemplo simulado',ref:'EV-'+c.id,observed:date,environment,level}))}]}
}
const row=(x,id='SEC-M01-01')=>x.assets[0].results.find(c=>c.id===id)
const gap={state:'FALLO',reason:'Incumplimiento ficticio',priority:'P2',owner:'Operación',action:'Revisar el alcance',verify:'Comprobar matriz'}
const blocked=r=>assert.match(r.decision,/^BLOQUEADO/)
const follow=(...xs)=>track(xs.map(report))
test('A1 · Sin level una referencia documental repetida no acredita ensayos ni estado efectivo',()=>{
 const x=snapshot()
 for(const r of x.assets[0].results){delete r.level;r.ref='INVENTARIO'}
 const q=report(x)
 blocked(q);assert(q.coverage<100&&q.nv>0);assert(q.rows.filter(r=>r.id.startsWith('SEC-M')).every(r=>r.state==='NV'&&r.requiredLevel==='L4'))
 x.assets[0].minLevel='L4';assert.equal(report(x).checked,0)
 Object.assign(row(x),gap);assert.equal(report(x).failed,1)
})
test('A1 · Omitir todas las pruebas de aislamiento no basta aunque se acredite la red',()=>{
 const x=snapshot()
 for(const r of x.assets[0].results)if(r.id.startsWith('SEC-M'))r.state='NA'
 blocked(report(x))
})
test('A2 · Un P1 no se cierra con otro OK, una omisión o una rebaja de prioridad',()=>{
 const a=snapshot(),b=structuredClone(a)
 Object.assign(row(a),gap,{priority:'P1'})
 b.date='2026-12-25';Object.assign(row(b),{observed:b.date,ref:'EV-POSTERIOR'})
 const q=follow(a,b)
 assert(!q.snapshotDecision.startsWith('BLOQUEADO'));blocked(q)
 assert.equal(q.holds[0].priority,'P1');assert.equal(q.executionAuthorized,false)
 assert.equal(report(b).historyReviewed,false);assert(history([a,b].map(report)).includes('BLOQUEADO'))
 Object.assign(row(b),gap);assert.equal(follow(a,b).holds[0].priority,'P1')
 b.assets[0].results.splice(b.assets[0].results.indexOf(row(b)),1);blocked(follow(a,b))
})
for(const mode of ['pre-deploy','release-review','deployment-plan','rollback-plan'])test('A3 · '+mode+' exige retorno de la aplicación',()=>{
 const x=snapshot(mode,['web']);Object.assign(row(x,'SEC-R14-03'),gap)
 const q=report(x);blocked(q);assert(q.objections.some(c=>c.id==='SEC-R14-03'))
})
for(const id of ['SEC-T06-01','SEC-U07-02','SEC-N01-03'])test('A4 · Alerta de puerto y contraste en '+id,()=>{
 const x=snapshot('config',['Nginx']);Object.assign(row(x,id),gap)
 const q=report(x);blocked(q);assert(q.alerts.some(a=>a.id===id));assert.equal(q.failed,1)
})
test('M1 · Las diferencias muestran alcance, objeciones y cambio de decisión',()=>{
 const a=snapshot('verify',['web']),b=structuredClone(a)
 b.date='2026-12-25';b.assets[0].criticalObjections=['Falta acreditación del responsable']
 const change=diff(report(a),report(b));assert(change.some(x=>x.type==='objeciones'));assert(change.some(x=>x.type==='decisión'))
 delete b.assets[0].criticalObjections
 b.assets[0].environment='Entorno-alternativo';for(const r of b.assets[0].results)r.environment=b.assets[0].environment
 const dr=diff(report(a),report(b));assert(dr.some(x=>x.type==='alcance'));assert(dr.some(x=>/no cerrado/.test(x.review)))
 assert(history([a,b].map(report)).includes('Entorno-alternativo'))
})
const item=x=>x.assets[1].results[0]
const status=(...xs)=>follow(...xs).findings.find(f=>f.id==='SEC-B01-03').status
test('M2 · Un nuevo motor, instancia o versión no hereda aceptación',()=>{
 const [a,b,c]=samples()
 assert.equal(status(a,b),'CIERRE HUMANO DECLARADO');assert.equal(status(a,b,c),'REABIERTO')
 for(const field of [{terms:['Ubuntu','PostgreSQL']},{instanceId:'otra'},{assetVersion:'otra'}]){
  const other=structuredClone(b);Object.assign(other.assets[1],field);assert.match(status(a,other),/FUERA DE ALCANCE/)
 }
 for(const field of ['instanceId','assetVersion']){
  const other=structuredClone(b);item(other)[field]='otra';assert.notEqual(status(a,other),'CIERRE HUMANO DECLARADO')
 }
 item(a).environment='otro';assert.notEqual(status(a,b),'CIERRE HUMANO DECLARADO')
})
test('M2 · Rechaza identidades solapadas o invisibles y evidencia reciclada',()=>{
 const [a,b]=samples(),h=item(b).resolution
 for(const patch of [{reviewer:'Equipo de   RED'},{reviewerId:h.operatorId},{acceptedById:h.operatorId},{reviewerId:'\u200b'},{acceptanceRef:'\u200b'},{changeRef:h.previousRef+'\u200b'}]){
  const copy=structuredClone(b);Object.assign(item(copy).resolution,patch)
  assert.notEqual(status(a,copy),'CIERRE HUMANO DECLARADO',JSON.stringify(patch))
 }
 const c=structuredClone(b);c.date='2026-12-30';item(c).observed=c.date;item(c).resolution.reviewOn=c.date;item(c).resolution.acceptedOn=c.date
 assert.notEqual(status(a,b,c),'CIERRE HUMANO DECLARADO')
})
test('M3 · Entorno, versión e instancia se conservan en HTML y CSV',()=>{
 const [a]=samples()
 const csv=execFileSync(process.execPath,['scripts/studio.cjs','csv','assets/publicacion.json'],{encoding:'utf8'})
 assert(csv.startsWith('"project","date","catalogVersion","asset","environment","instanceId","assetVersion"'))
 for(const val of [d.version,...a.assets.flatMap(t=>[t.environment,t.instanceId,t.assetVersion]).filter(Boolean)]){
  assert(dashboard(report(a)).includes(val),val);assert(csv.includes(val),val)
 }
})
test('M4 · deep contiene la selección 360 de cada uno de los 800 perfiles',()=>{
 for(const g of d.groups){
  const x=plan('360',[g.name]),y=plan('deep',[g.name])
  assert(!x.unknown.length&&x.profiles.includes(g.code),g.code)
  assert.deepEqual(x.profiles.filter(k=>!y.profiles.includes(k)),[],g.code)
  if(x.profiles.includes('I01'))for(const k of ['G05','G10'])assert(x.profiles.includes(k),g.code)
 }
})
test('M5 · Cada protocolo contiene contraste, parada, responsable y mínimo de evidencia',()=>{
 for(const g of d.groups)for(const c of g.controls){
  const p=lookup(c.id);assert.equal(p.nivelMínimo,c.minimum);assert.match(c.minimum,/^L[1-4]$/)
  assert(p.contraste&&p.parada&&p.fuente&&p.responsable&&p.definitiva&&p.verificación,c.id)
  assert.equal(p.executionAuthorized,false)
 }
 const roles={T135:'88',T11:'44',T34:'113',T48:'55',T140:'22',D13:'75',D15:'102'}
 for(const [code,id] of Object.entries(roles))assert.equal(d.groups.find(g=>g.code===code).expert,id,code)
 for(const [code,strategy] of Object.entries({'T11-01':'fpm','U36-08':'gobierno','U35-08':'gobierno','X60-05':'gobierno','D13-01':'proveedor'}))assert.equal(lookup('SEC-'+code).estrategia,strategy,code)
})
test('M6 · La guía generada usa VERSION y se rechazan catálogos incompatibles',()=>{
 assert.equal(fs.readFileSync('VERSION','utf8').trim(),d.version)
 assert(fs.readFileSync('references/v3.md','utf8').includes('catalogVersion igual a '+d.version+'.'))
 const [a]=samples();a.catalogVersion='3.0.0';assert.throws(()=>report(a))
})
test('M7 · Reconoce versiones y conserva productos sin identificar',()=>{
 const terms={'Nginx/1.26.3':'T06','PHP 8.3-FPM':'T11','PHP8.3-FPM':'T11','SQL Server 2022 Developer':'T98','Servidor Windows con SQL Server':'T98','organizaciones múltiples':'M01','Linux Ubuntu':'T132','macOS Sonoma':'T135'}
 for(const [term,profile] of Object.entries(terms)){const p=plan('360',[term]);assert(!p.unknown.length&&p.profiles.includes(profile),term)}
 const u=plan('360',['Producto-ficticio-XYZ']);assert(u.unknown.length&&u.profiles.includes('X58'))
})
test('M8 · Los diez turnos incluyen sus perfiles en modo directo y combinado',()=>{
 for(const j of d.calendar){
  for(const p of [plan(j.mode,[]),plan('quick',['web'],j.id)])for(const k of j.profiles.split(' '))assert(p.profiles.includes(k),j.id+' '+k)
 }
 const a=snapshot('quick',['web']);a.assets[0].agendaId='F04'
 assert(report(a).scope[0].profiles.includes('P09'));assert.throws(()=>plan('360',[],'F99'))
})
