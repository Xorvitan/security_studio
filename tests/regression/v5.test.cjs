const test=require('node:test'),assert=require('node:assert/strict')
const d=require('../../references/biblioteca.json')
const {plan,report}=require('../../scripts/studio.cjs')
const {lookup}=require('../../scripts/cierre.cjs')
const {crisis}=require('../../scripts/incidentes.cjs')
const {audit}=require('../../scripts/calidad.cjs')
const {notices,inventory}=require('../../scripts/avisos.cjs')
const {parse}=require('../../scripts/feeds.cjs')
const trial=require('../../assets/incidente.json')
const cases=require('../../references/casos.json')
const positive=extra=>crisis(d,{...trial,...extra})
const open=x=>{assert.equal(x.decision,'MANTENER ABIERTO');assert(!x.closed&&!x.executionAuthorized&&!x.communicationAuthorized)}
const blocks=(mode,terms,id)=>{
 const p=plan(mode,terms)
 assert(p.gates.includes(id),[mode,id].join(' '))
 const date='2026-03-01'
 const results=p.selected.map(c=>({id:c.id,state:'OK',reason:'Ejemplo',observed:date,ref:'EV-'+c.id,level:'L4'}))
 Object.assign(results.find(x=>x.id===id),{state:'FALLO',owner:'responsable',priority:'P2',action:'Contrastar',verify:'Comprobar el alcance'})
 const r=report({project:'prueba',date,assets:[{id:'uno',mode,terms,results}]})
 assert.match(r.decision,/BLOQUEADO/);assert(r.objections.some(x=>x.id===id))
}
test('V5 · objetivos y trazabilidad',()=>{
 assert.equal(d.areas.length,20);assert.equal(d.incidents.length,24)
 assert.equal(d.groups.length,800);assert.equal(new Set(d.groups.map(g=>g.code)).size,800)
 assert.equal(new Set(d.experts.map(x=>x.name)).size,200)
 assert.equal(new Set(d.frameworks.map(x=>x.name)).size,30)
 assert.equal(d.groups.filter(g=>g.area).length,300)
 assert.equal(new Set(d.groups.filter(g=>g.area).flatMap(g=>g.controls.map(c=>c.response.action))).size,3000)
 for(const c of cases)assert(['OK','FALLO','PARCIAL','NA','NV'].includes(c.esperado))
})
for(const a of d.areas)test('V5 · garantías de '+a.mode+' desde selector, modo y tecnología',()=>{
 const required=d.routes[a.mode].checks
 for(const x of [plan(a.mode,[]),plan('360',[a.mode]),plan('360',[a.name]),...a.tech.map(k=>plan('360',[k]))]){
  for(const k of required)assert(x.gates.includes(k),a.mode+' '+k)
  for(const k of a.profiles)assert(x.profiles.includes(k))
 }
 for(const k of a.profiles.concat(a.tech)){
  const g=d.groups.find(g=>g.code===k)
  for(const c of g.controls){
   const f=lookup(c.id)
   assert(f.parada.includes(a.block));assert.equal(f.estrategia,a.mode)
   if(['ot-security','physical-security'].includes(a.mode))assert.doesNotMatch(JSON.stringify(f),/carga representativa|devolver tráfico|pérdida de escrituras|reiniciar el host/i)
  }
 }
})
for(const p of d.incidents)test('V5 · respuesta y escalado '+p.id,()=>{
 const planIR=plan('incident',['IR-'+p.id])
 assert.deepEqual(planIR.unknown,[]);assert(planIR.gates.length)
 for(const k of p.profiles.split(' '))assert(planIR.profiles.some(code=>k.length===1?code[0]===k:code===k))
 const empty=crisis(d,{type:p.id});open(empty);assert(empty.missing.length)
 for(const k of ['humanSafety','activeHarm','ongoingDisclosure','criticalOutage']){
  const urgent=positive({type:p.id,[k]:true});open(urgent);assert.equal(urgent.priority,'P0')
 }
 const unknownScope=positive({type:p.id,scopeUncertain:true});open(unknownScope);assert.match(unknownScope.first,/DETENER/);assert.match(unknownScope.containmentProposal,/Delimitar titulares/)
 const stopped=positive({type:p.id,stop:true});open(stopped);assert.match(stopped.first,/DETENER/)
 if(p.id==='desconocido')open(positive({type:p.id}))
 else{
  const verified=positive({type:p.id,safetyRef:'PLANTA-1'})
  assert.equal(verified.blocked.length,0);assert(!verified.closed&&!verified.executionAuthorized&&!verified.communicationAuthorized)
  assert.match(verified.first,/revisión de cierre/)
 }
})
test('V5 · se mantiene el bloqueo P2 en rutas de incidente',()=>{
 for(const [type,control] of [['ot','E31'],['cloud','E106'],['correo','E70'],['telemetria','E85']])blocks('incident',['IR-'+type],'SEC-'+control+'-01')
})
test('V5 · sin cierre por formato, reloj, identidades, parada o referencias inconsistentes',()=>{
 for(const [k,v] of Object.entries(trial))if(k!=='personalData')open(positive({[k]:undefined}))
 for(const extra of [{type:'ot'},{stop:true},{personalData:'false'},{reviewedAt:'2039-01-01T00:00:00Z'},{reviewedAt:trial.recoveredAt},{negativeRef:trial.positiveRef},{operatorId:trial.reviewerId.toUpperCase()},{reviewedAt:'2026-02-31T14:00:00Z'},{type:'nuevo'}])open(positive(extra))
 assert.equal(crisis(d,{type:'telemetría'}).scenario,'telemetria')
 assert.equal(crisis(d,{type:'IR-tenant'}).scenario,'tenant')
 const bad=crisis(d,{type:'telemetría',activeHarm:'true'});assert.equal(bad.priority,'P0');open(bad)
 assert.throws(()=>crisis(d,bad),/expediente/)
 const wrong=crisis(d,{type:'ot',activeHarm:'false'})
 open(wrong);assert.match(wrong.first,/precaución/);assert.doesNotMatch(wrong.first,/servicio de emergencia/)
 assert(!wrong.blocked.some(b=>b.startsWith('Daño activo')))
})
test('V5 · trazabilidad documental de avisos y contradicciones',()=>{
 const a=require('../../assets/avisos.json')
 assert(notices(a).result.every(t=>t.state==='NV'&&t.issues.some(e=>e.includes('incompatibles'))))
 const good={...a,openvex:[]}
 assert.match(notices(good).result[0].state,/verificar implantación/)
 for(const patch of [{date:'2039-01-01'},{version:'otra'},{ref:'otro'},{status:'not_affected'},{source:''},{issuer:''},{status:'cerrado'}]){
  assert.equal(notices({...good,notices:[{...a.notices[0],...patch}]}).result[0].state,'NV')
 }
 assert.equal(inventory({spdxVersion:'SPDX-2.3',packages:[{SPDXID:'SPDXRef-01',versionInfo:'0.3'}]}).rows.length,1)
 assert.equal(inventory({bomFormat:'CycloneDX',components:[{name:'sin identificar'}]}).unresolved.length,1)
 const record={cveID:'CVE-2099-0000',dateAdded:'2026-03-01'}
 const x={catalogVersion:'simulado',dateReleased:'2026-03-01',count:1,vulnerabilities:[record]}
 assert.equal(parse('kev',x)[0].records[0].id,record.cveID)
 assert.throws(()=>parse('kev',{...x,count:2}))
 assert.throws(()=>parse('kev',{...x,count:2,vulnerabilities:[record,record]}))
})
test('V5 · calidad, omisiones, antigüedad y errores de clasificación',()=>{
 const a=audit(d,plan,{date:d.edition})
 assert.deepEqual(a.orphan,[]);assert.deepEqual(a.missing,[]);assert.deepEqual(a.unknown,[]);assert.deepEqual(a.expired,[])
 const b=audit(d,plan,require('../../assets/calidad.json'))
 for(const k of ['unknown','missing','conflicts','expired','proposals'])assert.equal(b[k].length,1,k)
 assert.deepEqual(b.counts,{TP:1,TN:1,FP:1,FN:1,NV:1})
 assert(!b.executionAuthorized&&!b.applied)
})
