const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {plan}=require('../../scripts/studio.cjs')
const data=require('../../references/biblioteca.json')
const read=name=>fs.readFileSync(path.join(__dirname,'../..',name),'utf8')
for (const [id,label,expert,links] of [
 ['T81','SSO propio','14',['A11','U16']],
 ['T171','Cliente de mensajería','64',['X27','X28','X29','X30','T49']],
 ['T236','Agente de programación','100',['U24','U27','S09','S10','G05','G10']]
]){
 test('5.1 · Perfil genérico '+id,()=>{
  const g=data.groups.find(x=>x.code===id)
  assert.equal(g.name,label);assert.equal(g.expert,expert);assert.equal(g.controls.length,10)
  const p=plan('quick',[label])
  assert.deepEqual(p.unknown,[])
  assert(p.profiles.includes(id))
  for (const k of links)assert(g.links.split(' ').includes(k))
  assert(read('FEATURE-MAP.html').includes(label))
 })
}
test('5.1 · Alias de SSO y ejemplos de inventario',()=>{
 for (const term of ['SSO propio OIDC','SSO interno','sso propio']) {
  const p=plan('quick',[term])
  assert(p.profiles.includes('T81'));assert.deepEqual(p.unknown,[])
 }
 const p=plan('360',['cliente de mensajeria','agente de programacion'])
 assert(p.profiles.includes('T171')&&p.profiles.includes('T236'))
 assert.deepEqual(p.unknown,[])
})
test('5.1 · Distribución e identificación editorial',()=>{
 const manifest=require('../../references/integridad.json')
 assert(manifest.LICENSE&&manifest['README.md'])
 assert(read('LICENSE').startsWith('MIT License\n\nCopyright (c) 2026 XORVITAN, SL\n'))
 assert(read('README.md').includes('https://www.xorvitan.com'))
 assert(!read('scripts/studio.cjs').includes('.homedir()'))
 assert(!Object.keys(manifest).some(f=>/^(tools|tests|release)\//.test(f)))
})

