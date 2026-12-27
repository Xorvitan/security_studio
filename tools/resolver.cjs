// Compilar las decisiones una vez. Los expedientes nunca se usan para elegir ni ejecutar código.
const assert=require('node:assert/strict')
const scope={
 gobierno:'U01 U02 U03 U04 U05 U34 U35 U36 U37 U38 U39 U40 D01 D19 D20 G12 G13 X37 X55 X60',
 red:'U06 U07 N T02 T05 T06 T07 T08 T09 T43 T46 T141-T150 T203 T207 T213-T216 T225 T226 T241-T250 X11 X15 X16',
 sql:'B01 B02 B03 B04 B06 T19-T24 T96-T110 T123',
 certificado:'U10 P15',copia:'U21 X45 P11 T228',recuperar:'U22 U23 X24 X46 X47 B05 P12 P16 R15',
 entidad:'M G03 D18',sesion:'U13 U14 A02 A10 A11 D11 G01 T42 T81-T90',acceso:'U11 U12 U16 U17 A16 A17 X07 X27 X30 X33 X50 G02 T04 T204',
 secreto:'U15 X01 T227',version:'U24 U25 U26 U27 P08 T10 T12 T14 T61-T70 T209 T231 X39 X40 X59',
 plataforma:'S T01 T03 T48 T131-T140 T200-T202 T205 T206 T208 T210-T212 T217 T218 T221-T224 T229 T230 T232-T235 T238-T240 X12 X13 X18-X20',
 publicar:'U31 R T25-T29 T35-T38 T45 T151-T160 X02 X05 X44',migrar:'D15 X04 R07 R08',
 aplicacion:'U08 U09 A D T11 T13 T15-T18 T50-T60 T71-T80 T91-T95 X03 X06',
 eventos:'U32 L01 L03 L04 L05 L06 L08 L09 X41 T40 T41 T191-T195 T219 T220',
 incidente:'U33 L02 L07 L10 G11 X42 P17',
 privacidad:'U18-U20 G04 B07 B08 A18 A19 X14 X21-X23 X25 X26 X28 X29 X34-X36 T33 T34 T44 T47 T171-T190',
 cola:'X09 X10 A20 D08 P10 P04 R13 T111-T120',negocio:'D06 D07 A14 A15 X31 X32 T196-T198',
 automatizar:'I G05-G10 X38 X52 X57 T39 T161-T170 T236 T237',aprendizaje:'I10 G14 X53 X54 X56 X58',
 proveedor:'U28 U29 X48 X49 P14 T199 D13',operacion:'P X08 X51',capacidad:'P02 P03 P13',
 configurar:'U30 P09 X43 X17 T30-T32 T49 T121 T122 T124-T130'
}
function within(code,pattern){
 const [a,b]=pattern.split('-')
 return !b?(a===code||a===code[0]):code[0]===a[0]&&+code.slice(1)>=+a.slice(1)&&+code.slice(1)<=+b.slice(1)
}
const core=new Set('entidad red sql incidente copia recuperar negocio certificado secreto migrar cola capacidad'.split(' '))
function role(g){
 const index=/^(M|G0[1-9]|D18|B|I|A1[016789])/.test(g.code)||['07','08','09','10'].includes(g.department)?2:['03','04','05','06'].includes(g.department)?1:0
 return [121,124,127,130].map(n=>String(n+index))
}
module.exports=function(groups,lines){
 function records(file,n,sep='|'){
  return lines(file).filter(x=>x&&!x.startsWith('#')).map(s=>{const fields=s.split(sep);assert.equal(fields.length,n,file+' '+s.slice(0,40));assert(fields.every(x=>x.trim()));return fields})
 }
 const focused=require('./especialidad.json'),baseMeasures=require('./medidas.json'),extra={...baseMeasures,...focused}
 assert.equal(Object.keys(extra).length,Object.keys(focused).length+Object.keys(baseMeasures).length,'Medidas duplicadas')
 const unused=new Set(Object.keys(extra))
 const plans=Object.fromEntries(records('respuesta',13).map(([k,...a])=>[k,a]))
 const rules=records('enfoque',4,'~').map(([expr,...a])=>[new RegExp(expr,'u'),...a])
 const operations=records('operaciones',3,'~').map(([expr,...a])=>[new RegExp(expr,'u'),...a])
 const fixed=new Map(records('decisiones',4).map(([id,...a])=>['SEC-'+id,a]))
 const controls=new Set(groups.flatMap(g=>g.controls.map(c=>c.id)))
 for(const id of Object.keys(extra))assert(controls.has(id)&&!fixed.has(id),'Medida duplicada o ajena al inventario '+id)
 const family=Object.fromEntries(lines('familia-respuesta').filter(s=>!s.startsWith('#')).map(s=>{const [key,...a]=s.split('|');const g=groups.find(g=>g.code==='T'+key);assert.equal(a.length,g.controls.filter(c=>c.origin==='familia').length);return [g.family,a]}))
 const normal=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 const byGroup={}
 for(const [k,keys] of Object.entries(scope))for(const g of groups)if(keys.split(' ').some(p=>within(g.code,p))&&(!byGroup[g.code]||/^(P\d+|R0[78]|R13|R15|A\d+|D\d+|I10|T123)$/.test(g.code)&&keys.split(' ').includes(g.code)))byGroup[g.code]=k
 for(const [k,keys] of Object.entries(scope))for(const code of keys.split(' '))if(/^[A-Z]\d+$/.test(code))byGroup[code]=k
 for(const g of groups){
  if(g.area){g.team=role(g);for(const c of g.controls)assert(plans[c.response.key],c.id);continue}
  const base=byGroup[g.code]
  assert(plans[base],'Perfil sin plan '+g.code)
  g.team=role(g)
  let pos=0
  for(const c of g.controls){
   const text=normal(c.criterion.split(' · ').pop())
   const match=rules.find(([re,category])=>re.test(text)&&!(
    (category==='cola'&&/colateral|duplicados? (?:consolidad|detectad)/.test(text))||
    (category==='acceso'&&/rol(?:es)? (?:de |del )?servidor/.test(text))
   ))
   const exact=fixed.get(c.id)
   const inherited=c.origin==='familia'?family[g.family][pos++]:null
   const directed=match&&(!core.has(base)||match[1]===base||['secreto','certificado'].includes(match[1]))
   const custom=extra[c.id]
   const k=custom?.key||exact?.[0]||(g.code==='T11'?'fpm':null)||(directed&&(!['gobierno','aplicacion','configurar','operacion'].includes(match[1])||base==='gobierno')?match[1]:base)
   const rule=match&&match[1]===k?match:null
   const step=operations.find(([re])=>re.test(text))
   if(custom){assert(!exact,'Decisión duplicada '+c.id);assert.equal(custom.criterion,c.criterion,c.id);unused.delete(c.id)}
   const action=custom?.action||exact?.[1]||inherited||rule?.[2]||step?.[1]||plans[k][5]
   const acceptance=custom?(custom.acceptance||plans[k][10]):exact?.[2]||rule?.[3]||(inherited?plans[k][10]:step?.[2])||plans[k][10]
   c.response={key:k,action,acceptance,source:exact||custom?'criterio':inherited?'familia de producto':rule?'condición':step?'operación':'área'}
   assert(plans[k]&&action&&acceptance,c.id)
   assert.notEqual(c.response.source,'área',c.id)
   fixed.delete(c.id)
  }
 }
 assert.equal(unused.size,0,'Medida con ID huérfano')
 assert.equal(fixed.size,0,'Decisiones con ID huérfano')
 return plans
}

