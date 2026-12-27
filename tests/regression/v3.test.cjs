const test=require('node:test'),assert=require('node:assert/strict')
const d=require('../../references/biblioteca.json'),{plan,report,dashboard}=require('../../scripts/studio.cjs'),{due}=require('../../scripts/supervisor.cjs')
const sample=()=>structuredClone(require('../../assets/publicacion.json'))
const make=(mode,terms)=>({project:'ficticio',date:'2026-12-24',assets:[{id:'uno',mode,terms,results:plan(mode,terms).selected.map(c=>({id:c.id,state:'OK',observed:'2026-12-24',ref:'EV-'+c.id,reason:'Simulado',level:'L4'}))}]})
const gap={state:'FALLO',reason:'Ficticio',action:'Conciliar evidencia',verify:'Revisar acta',owner:'Operación',priority:'P2'}
test('Direcciones y perfiles sin duplicados',()=>{
 assert.equal(d.departments.length,22);assert.deepEqual(d.departments.map(x=>x.members.length),[5,20,10,15,15,10,10,8,7,8,7,5,3,3,3,3,10,10,16,8,20,4])
 assert.equal(new Set(d.departments.flatMap(x=>x.members)).size,200)
 assert.equal(d.groups.filter(x=>x.code.startsWith('T')).length,400)
 assert.equal(d.departments.reduce((n,x)=>n+x.controls,0),8000)
 assert.equal(Object.keys(d.modes).length,65)
 for(const x of d.departments){
 assert(x.members.includes(x.director))
 for(const m of x.members)assert.equal(d.experts[+m-1].department,x.id)
 for(const key of x.profiles.split(' '))assert(d.groups.some(g=>g.code===key||g.code[0]===key))
 }
})
for(const [mode,route] of Object.entries(d.routes))test('Decisión de fase '+mode,()=>{
 const p=plan(mode,['web']),x=make(mode,['web'])
 assert(p.gates.length>0)
 for(const id of p.gates)assert(p.selected.some(c=>c.id===id),id)
 assert.equal(report(x).executionAuthorized,false)
 assert.equal(report(x).objections.length,0)
 const decision=x.assets[0].results.find(c=>c.id===route.checks[0])
 Object.assign(decision,gap)
 const r=report(x);assert(r.objections.some(y=>y.id===decision.id))
 assert.match(r.decision,/BLOQUEADO/)
})
for(const term of ['Windows','Windows Server 2022','Windows 11 Pro','Linux','Ubuntu 24.04 LTS','AlmaLinux','macOS','MacBook Pro','macOS Sonoma','PostgreSQL','MySQL','SQL Server','Windows Server + SQL Server','AWS Lightsail','MariaDB','Oracle Database','MongoDB','Redis','Elasticsearch','Docker','Synology','Wi-Fi'])test('Activación de comunicaciones '+term,()=>{
 const p=plan('360',[term])
 assert.deepEqual(p.unknown,[])
 for(const code of ['U06','U07','N01','N02','N03'])assert(p.profiles.includes(code)&&!p.deferred.includes(code))
 if(/SQL|MariaDB|Oracle|MongoDB|Redis|Elasticsearch/.test(term))assert(p.gates.includes('SEC-B01-03'))
 if(term.includes('Windows'))assert(p.profiles.includes('N04')&&p.profiles.includes('T05'))
 if(term.startsWith('Mac')||term.startsWith('mac'))assert(p.profiles.includes('N06'))
})
test('Evita atribuir red a SQLite local',()=>{assert(!plan('360',['SQLite']).profiles.includes('B01'))})
test('Las comas con espacios no alteran el alcance',()=>{assert.deepEqual(plan('verify, 360',['Ubuntu']),plan('verify,360',['Ubuntu']))})
test('La versión anterior recuperable es esencial',()=>{
 const r=make('deployment-plan,rollback-plan',['web'])
 Object.assign(r.assets[0].results.find(x=>x.id==='SEC-R14-03'),gap)
 assert.match(report(r).decision,/BLOQUEADO/)
})
test('Exposición acreditada, incertidumbre y exclusión justificada',()=>{
 const x=make('database-security',['SQL Server']),i=x.assets[0].results.find(y=>y.id==='SEC-B01-03')
 Object.assign(i,gap)
 assert.equal(report(x).alerts.length,1)
 i.state='NV';assert.equal(report(x).alerts.length,0);assert.match(report(x).decision,/BLOQUEADO/)
 i.state='NA';delete i.ref;assert.throws(()=>report(x))
 i.ref='acta';assert.equal(report(x).objections.length,0)
})
test('Incidencia humana, contenido escapado y alertas',()=>{
 const x=sample();x.assets[0].criticalObjections=['<script>accion</script>']
 const r=report(x)
 assert(r.objections.some(z=>z.id==='MANUAL'))
 assert(!dashboard(r).includes('<script>'))
 assert(r.teams.some(t=>t.id==='03'&&t.objections))
 assert(r.teams.some(t=>t.id==='07'&&t.objections))
 assert.equal(r.alerts[0].asset,'datos')
})
test('Calendario UTC con cierre mensual y fecha inválida',()=>{
 const a={at:'2026-02-28T07:00:00Z',last:{F05:'2026-01-31T07:00:00Z',F01:'2026-02-28T06:56:00Z'}}
 const jobs=due(d.calendar,a)
 assert.equal(jobs[4].state,'REVISAR');assert.equal(jobs[0].state,'EN PLAZO');assert.equal(jobs[7].state,'SIN CONSTANCIA');assert.equal(jobs[9].state,'POR EVENTO')
 assert.equal(due(d.calendar,{...a,minutes:{F01:3}})[0].state,'REVISAR')
 assert.throws(()=>due(d.calendar,{...a,minutes:{F01:0}}));assert.throws(()=>due(d.calendar,{...a,at:'2026-02-29T07:00:00Z'}))
})
test('Producción conserva controles y declaración del responsable',()=>{
 const x=make('360',['React']);x.assets[0].environment='producción'
 const r=report(x)
 assert(r.scope[0].profiles.includes('P05'))
 assert.equal(r.checked,0)
})

test('Cada departamento incluye recuperación, cierre y contraste',()=>{
 assert.equal(new Set(d.departments.map(x=>x.recovery)).size,22)
 for(const x of d.departments){
  for(const key of ['method','block','evidence','recovery','metric','example'])assert(x[key]?.trim())
  assert(x.peers.length>0&&x.peers.every(id=>id!==x.id&&d.departments.some(p=>p.id===id)))
 }
})
test('Una exclusión superada por cambios, caducada o contradictoria no desbloquea',()=>{
 for(const bad of [{until:'2026-12-23'},{conflict:true},{observed:'2026-12-20'}]){
 const x=make('database-security',['SQL Server']),a=x.assets[0]
 a.changedAt='2026-12-23'
 const row=a.results.find(r=>r.id==='SEC-B01-03')
 Object.assign(row,{state:'NA'},bad)
 const r=report(x)
 assert(r.objections.some(y=>y.id===row.id))
 assert.match(r.decision,/BLOQUEADO/)
 }
})

