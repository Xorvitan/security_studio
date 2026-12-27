// Conciliación documental de declaraciones ya recibidas. Nunca deduce afectación por nombre.
const {iso}=require('./ops.cjs')
const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
const label=s=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<300&&!/[\p{C}]/u.test(s)
const list=v=>Array.isArray(v)?v:[]
function inventory(x){
 const rows=[],unresolved=[]
 let format='normalizado'
 function take(ref,version,index){
  if(!label(ref)||!label(version)||['NOASSERTION','NONE','UNKNOWN'].includes(version.toUpperCase()))unresolved.push(index)
  else rows.push({ref,version})
 }
 if(x.bomFormat==='CycloneDX'){
  format='CycloneDX'
  const queue=[...list(x.components)]
  if(x.metadata?.component)queue.push(x.metadata.component)
  for(const [i,c] of queue.entries()){take(c.purl||c['bom-ref'],c.version,i);queue.push(...list(c.components))}
 }else if(x.spdxVersion?.startsWith('SPDX-2.')){
  format='SPDX 2'
  for(const [i,p] of list(x.packages).entries())take(list(p.externalRefs).find(r=>r.referenceType==='purl')?.referenceLocator||p.SPDXID,p.versionInfo,i)
 }else for(const [i,p] of list(x.components).entries())take(p.ref,p.version,i)
 assert(rows.length+unresolved.length,'Inventario ausente o formato no cubierto')
 return {format,rows,unresolved}
}
function notices(bundle){
 const {date,inventoryRef,notices:input}=bundle
 assert(iso(date)&&label(inventoryRef)&&Array.isArray(input),'Se requieren fecha, referencia de inventario y declaraciones')
 const {format,rows,unresolved}=inventory(bundle.inventory||{})
 const claims=[...input],result=[]
 for(const doc of list(bundle.openvex)){
  assert(Array.isArray(doc.statements),'Declaraciones OpenVEX ausentes')
  for(const item of doc.statements){
   const parts=list(item.products)
   for(const product of parts.length?parts:[{}]){
    const ref=product['@id'],known=rows.filter(c=>c.ref===ref)
    const v=known.length===1&&ref?.startsWith('pkg:')&&ref.split(/[?#]/)[0].endsWith('@'+known[0].version)?known[0].version:undefined
    claims.push({ref,version:v,id:item.vulnerability?.name||item.vulnerability?.['@id'],issuer:doc.author,source:doc['@id'],date:(item.timestamp||doc.timestamp||'').slice(0,10),status:item.status,justification:item.justification||item.impact_statement})
   }
  }
 }
 const knownKEV=new Set(list(bundle.kev).filter(r=>r&&iso(r.added)&&r.added<=date).map(r=>r.id))
 const supported=['affected','not_affected','fixed','under_investigation']
 const byScope=new Map()
 for(const [index,n] of claims.entries()){
  const issues=[]
  if(![n.issuer,n.source,n.id,n.ref,n.version].every(label)||!iso(n.date)||n.date>date||!supported.includes(n.status))issues.push('Faltan emisor, referencia, identificación, fecha válida o estado reconocido')
  if(!label(n.ref)||rows.filter(c=>c.ref===n.ref&&c.version===n.version).length!==1)issues.push('Componente y versión sin coincidencia única')
  if(n.status==='not_affected'&&!label(n.justification))issues.push('Declaración sin justificación')
  if(n.until!==undefined&&(!iso(n.until)||n.until<date))issues.push('Declaración vencida o fecha inválida')
  const k=JSON.stringify([n.ref,n.version,n.id])
  if(!byScope.has(k))byScope.set(k,new Set())
  byScope.get(k).add(n.status)
  result.push({index,k,issues,kev:knownKEV.has(n.id)?'COINCIDE ID PUBLICADO · comprobar contexto':'SIN CONSTANCIA EN DATOS APORTADOS'})
 }
 for(const row of result){
  if(byScope.get(row.k).size>1)row.issues.push('Declaraciones incompatibles. Contrastar emisor y revisión vigente')
  const n=claims[row.index];delete row.k
  row.state=row.issues.length?'NV':({affected:'AFECTACIÓN DECLARADA · priorizar revisión',fixed:'CORRECCIÓN DECLARADA · verificar implantación',not_affected:'NO AFECTACIÓN DECLARADA · revisar justificación',under_investigation:'EN ESTUDIO · mantener pendiente'})[n.status]
 }
 const unassessed=rows.filter(c=>!claims.some(n=>n.ref===c.ref&&n.version===c.version)).length
 return {format,components:rows.length,unresolved,unassessed,result,conclusion:'Revisión documental. Verificar origen, edición, vigencia y estado real con el fabricante y el responsable. Sin declaración no se acredita seguridad.',executionAuthorized:false,closed:false}
}
module.exports={notices,inventory}
