// Las referencias de entorno son parte del alcance, nunca del texto libre de un hallazgo.
const canonical=s=>String(s??'').normalize('NFKC').replace(/\p{Cf}/gu,'').trim().replace(/\s+/gu,' ').toLowerCase()
const sorted=xs=>Array.from(new Set(xs)).sort()
function identity(a,p){
 for(const k of ['environment','instanceId','assetVersion'])if(a[k]!=null&&(typeof a[k]!=='string'||!canonical(a[k])))throw Error('Identificador de ámbito inválido '+k)
 const environment=a.environment?.trim()||null,instanceId=a.instanceId?.trim()||null,assetVersion=a.assetVersion?.trim()||null
 const terms=sorted(a.terms.flatMap(t=>t.split(/[,;+]/)).map(canonical).filter(Boolean))
 const technologies=sorted(p.profiles.filter(k=>k[0]==='T'))
 // También conservar descriptores de edición, motor y versión que un alias normalizado ocultaría.
 const fingerprint=JSON.stringify([instanceId,assetVersion,technologies,terms])
 return {environment,instanceId,assetVersion,terms,technologies,fingerprint}
}
const binding=s=>JSON.stringify([s.asset,s.environment,s.fingerprint])
const label=s=>[s.asset,s.environment||'entorno sin declarar',s.instanceId,s.assetVersion].filter(Boolean).join(' · ')
const scopeMap=r=>new Map(r.scope.map(s=>[s.asset,s]))
function rowIndex(r){
 const scopes=scopeMap(r)
 return new Map(r.rows.map(x=>[JSON.stringify([binding(scopes.get(x.asset)),x.id]),x]))
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function diff(a,b){
 if(a.project!==b.project||a.date>b.date||a.version!==b.version)throw Error('Proyecto, catálogo o fechas incompatibles')
 const result=[],old=rowIndex(a),now=rowIndex(b),before=scopeMap(a),after=scopeMap(b)
 for(const key of new Set([...old.keys(),...now.keys()])){
  const x=old.get(key),y=now.get(key)
  if(x&&y&&same(x,y))continue
  const row=x||y,src=(x?before:after).get(row.asset)
  const review=!y?'Fuera del alcance actual, no cerrado':!x?'Nuevo':x.criterion!==y.criterion?'Cambió criterio':y.state==='OK'?'Revisar evidencia posterior antes de cerrar':'Reevaluar'
  result.push({type:'control',key:label(src)+' / '+row.id,asset:row.asset,environment:src.environment,id:row.id,before:x?.state,after:y?.state,from:x?.priority,to:y?.priority,review})
 }
 function changed(type,key,x,y,review){
  if(!same(x,y))result.push({type,key,before:x,after:y,review})
 }
 for(const key of new Set([...before.keys(),...after.keys()])){
  const summary=s=>s&&({environment:s.environment,instanceId:s.instanceId,assetVersion:s.assetVersion,terms:s.terms,profiles:sorted(s.profiles),gates:sorted(s.gates),deferred:sorted(s.deferred),exclusions:s.exclusions,minLevel:s.minLevel,mode:s.mode,agendaId:s.agendaId})
  changed('alcance',key,summary(before.get(key)),summary(after.get(key)),'Conciliar alcance y exclusiones antes de trasladar evidencias')
 }
 changed('dependencias','grafo',a.graph.edges,b.graph.edges,'Valorar consumidores y dependencias')
 changed('objeciones','dictamen',a.objections,b.objections,'Revisar objeciones añadidas, modificadas o retiradas')
 changed('decisión','dictamen',a.decision,b.decision,'Revisar el motivo del cambio de decisión')
 return result
}
module.exports={diff,binding,label,identity,canonical,rowIndex,scopeMap}

