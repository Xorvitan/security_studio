const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const {plan,all,proposal,report,diff}=require('../../scripts/studio.cjs'),data=require('../../references/biblioteca.json')
const sample=()=>structuredClone(require('../../assets/demo.json'))
test('Inventario, referencias y unicidad',()=>{
 assert.equal(data.experts.length,200);assert.equal(all.length,8000);assert.equal(new Set(all.map(x=>x.id)).size,8000)
 for(const e of data.experts){
  const md=fs.readFileSync('references/specialists/'+e.id+'.md','utf8')
  assert(data.experts.some(p=>p.id===e.peer));assert(all.some(c=>c.expert===e.id||data.groups.find(g=>g.code===c.group).team.includes(e.id)))
  for(const c of all.filter(c=>c.expert===e.id||data.groups.find(g=>g.code===c.group).team.includes(e.id)))assert(md.includes(c.id+' · '+c.criterion))
 }
 for(const g of data.groups)assert.equal(new Set(g.controls.map(c=>c.criterion)).size,10)
 for(const m of Object.keys(data.modes))assert(plan(m,[]).count>=40)
})
test('Selección de escenarios y dependencia',()=>{
 const p=plan('config',['Nginx','PHP-FPM','logs','multi-tenant','Acme sin ficha'])
 for(const k of ['U07','U10','T06','T10','T11','U26','L02','L07','M03','M10','A16'])assert(p.profiles.includes(k))
 assert.deepEqual(p.unknown,['Acme sin ficha'])
 assert.throws(()=>plan('inventado',[]))
})
test('Sin evidencia no hay conformidad',()=>{
 const x=sample(),a=x.assets[0];a.results=[]
 const r=report(x);assert.equal(r.coverage,0);assert.equal(r.conformity,null);assert.equal(r.pending,r.applicable)
 a.results=[{id:'SEC-T06-01',state:'OK',reason:'sin prueba'}];assert.throws(()=>report(x))
 a.results[0].state='NA';assert.throws(()=>report(x));Object.assign(a.results[0],{reason:'Exclusión simulada',ref:'REF-ALCANCE',observed:x.date});assert.equal(report(x).applicable,r.applicable-1)
 a.results.push(a.results[0]);assert.throws(()=>report(x))
})
test('Prioridad, cambios y alcance',()=>{
 const a=sample(),b=sample(),x=b.assets[0].results[0];x.priority='P1'
 assert.equal(report(a).pending,report(a).applicable-2);assert.equal(report(b).urgent,1)
 assert.equal(diff(report(a),report(b)).length,1)
 x.state='OK';assert.match(diff(report(a),report(b))[0].review,/evidencia/)
 b.assets[0].terms=['PHP'];b.assets[0].results=[];assert(diff(report(a),report(b)).some(y=>y.review.includes('no cerrado')))
 b.project='otra';assert.throws(()=>diff(report(a),report(b)))
})
test('Propuesta no se autoautoriza',()=>{
 const x=require('../../assets/propuesta.json');assert.equal(proposal({...x,applied:true,status:'APROBADO'}).applied,false)
 assert.throws(()=>proposal({...x,after:x.before}))
})
test('Fechas y datos contradictorios',()=>{
 const x=sample();x.assets[0].results[0].observed='2099-01-01';assert.throws(()=>report(x))
 assert.throws(()=>report({...sample(),date:'2026-02-31'}))
})
test('Bloqueo independiente de la prioridad y HTML escapado',()=>{
 const x=sample();x.project='<script>alert(1)</script>'
 const r=report(x);assert.equal(r.nv,1);assert.equal(r.unreviewed,r.rows.length-3);assert.equal(r.urgent,0)
 assert.match(r.decision,/BLOQUEADO/)
 const html=require('../../scripts/studio.cjs').dashboard(r)
 assert(!html.includes('<script>'));assert(html.includes('&#60;script'))
})
test('Artefactos actualizados',()=>{
 const map=fs.readFileSync('FEATURE-MAP.html','utf8')
 assert(map.includes(JSON.stringify(data)))
 assert.equal(fs.readFileSync('assets/demo.html','utf8').trim(),require('../../scripts/studio.cjs').dashboard(report(sample())))
})
