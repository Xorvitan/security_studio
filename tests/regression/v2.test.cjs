const test=require('node:test'),assert=require('node:assert/strict')
const d=require('../../references/biblioteca.json'),{plan,report,dashboard}=require('../../scripts/studio.cjs'),{cases,ficha,dimension}=require('../../scripts/knowledge.cjs'),ops=require('../../scripts/ops.cjs'),feeds=require('../../scripts/feeds.cjs')
const sample=()=>structuredClone(require('../../assets/demo.json'))
for(const g of d.groups)test('Selección, perfil y contrato '+g.code+' '+g.name,()=>{
 const selected=plan('quick',[g.name])
 assert(selected.profiles.includes(g.code),g.name);assert.equal(selected.unknown.length,0)
 const c=g.controls[0],x=ficha(d,g,c)
 assert(x.conforme.includes(c.criterion));assert.equal(x.evidencia,g.evidence);assert.equal(x.dimensión,dimension(g));assert(Object.keys(x).length>=24)
 for(const k of g.links.split(' ').filter(Boolean))assert(selected.profiles.includes(k))
 assert(selected.selected.some(c=>c.id===g.controls[9].id))
})
test('Escenarios y marcos con referencia',()=>{
 const list=cases(d)
 assert.equal(list.length,1500);assert.equal(new Set(list.map(c=>c.id)).size,1500)
 for(const x of list)assert(d.groups.some(g=>g.controls.some(c=>c.id===x.control)))
 assert.equal(d.frameworks.length,30)
 for(const f of d.frameworks)for(const k of f.codes)assert(d.groups.some(g=>g.code===k))
})
test('Alcance sin inventario y sin términos',()=>{
 const p=plan('360',[' ']);assert.equal(p.terms.length,0);assert.match(p.preparation,/INCOMPLETO/)
 const x={project:'Demo',date:'2026-10-01',assets:[{id:'repo',terms:[],results:p.selected.map(c=>({id:c.id,state:'OK',level:'L4',reason:'simulación',ref:'EV',observed:'2026-10-01'}))}]}
 const r=report(x);assert.equal(r.coverage,100);assert.match(r.decision,/INCOMPLETO/)
})
for(const state of ['PARCIAL','FALLO'])test('Urgencia y obsolescencia '+state,()=>{
 const x=sample();x.assets[0].terms=['Nginx'];x.assets[0].results=x.assets[0].results.slice(0,1)
 Object.assign(x.assets[0].results[0],{priority:'P0',state,until:'2026-02-28'})
 const r=report(x);assert.equal(r.urgent,1);assert.match(r.decision,/BLOQUEADO/);assert.equal(r.nv,1)
})
for(const [k,v] of Object.entries({conflict:true,supersededBy:'EV-03',environment:'otro',until:'2025-01-01'}))test('No dar por acreditado '+k,()=>{
 const x=sample();x.assets[0].results[2][k]=v
 const r=report(x);assert.equal(r.passed,0);assert.equal(r.metrics.flags,1)
})
test('Grafo cíclico y errores de alcance',()=>{
 assert.deepEqual(ops.impact(ops.graph([{id:'A',dependsOn:['B']},{id:'B',dependsOn:['A']},{id:'C',dependsOn:['A']}]),'B').affected,['A','C'])
 assert.throws(()=>ops.graph([{id:'A',dependsOn:['B']}]))
})
test('Fuentes limitadas y caducidad',async()=>{
 await assert.rejects(feeds.run('https://example.invalid'))
 assert.throws(()=>feeds.parse('kev',{}))
 assert.equal(feeds.status([{k:'kev',checked:'2025-01-01',state:'CONSULTADA',url:'otra',items:[1]}])[0].state,'SIN EVIDENCIA')
 assert.equal(feeds.status([{k:'node',checked:'2025-01-01',state:'CONSULTADA',url:'https://raw.githubusercontent.com/nodejs/Release/main/schedule.json',items:[1]}],'2025-01-10')[0].state,'REVISAR')
})
test('Privacidad de salidas y separación de proyectos',()=>{
 const x=sample();x.project='<script>no</script>';const r=report(x)
 assert(!dashboard(r).includes('<script>'));assert(!ops.history([r]).includes('<script>'))
 assert.throws(()=>ops.history([r,report(sample())]))
 assert.equal(ops.balance(r).applied,false)
})
test('Selección de plataforma compuesta',()=>{
 const p=plan('360',['.NET 10','ASP.NET Core','Vite','React','SSO propio','Cliente de mensajería','Lightsail','Tailscale','systemd','NuGet'])
 assert.deepEqual(p.unknown,[])
 for(const k of ['X01','X02','X05','X11','X12','X15','X27','X30','T81'])assert(p.profiles.includes(k))
 assert(!p.profiles.includes('T10'));assert(!p.profiles.includes('T06'))
})
