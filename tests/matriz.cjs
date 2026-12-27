// Ejecutar con la carpeta de la distribución como argumento opcional.
const path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||'.')
const d=require(path.join(root,'references/biblioteca.json'))
const {plan}=require(path.join(root,'scripts/studio.cjs'))
const tech=d.groups.filter(g=>g.code.startsWith('T'))
const reached=new Set()
let total=0
for(const mode of Object.keys(d.modes)){
 for(const g of tech){
  const p=plan(mode,[g.name]),ids=new Set(p.selected.map(c=>c.id)),context=mode+' / '+g.code
  assert(p.profiles.includes(g.code)&&!p.unknown.length,context)
  assert(p.gates.every(id=>ids.has(id)),context)
  assert.equal(ids.size,p.count,context)
  for(const k of p.profiles)reached.add(k)
  total++
 }
}
assert.deepEqual(d.groups.filter(g=>!reached.has(g.code)).map(g=>g.code),[])
console.log('Perfiles alcanzados',reached.size)
console.log(Object.keys(d.modes).length+' modos por '+tech.length+' tecnologías. '+total+' combinaciones correctas.')
