// Expedientes de solo lectura. Ninguna decisión de este módulo ejecuta ni autoriza acciones.
const {iso,impact}=require('./ops.cjs')
const data=require('../references/biblioteca.json')
const {protocol}=require('./knowledge.cjs')
const map=new Map(data.groups.flatMap(g=>g.controls.map(c=>[c.id,[g,c]])))
const filled=s=>typeof s==='string'&&s.replace(/\p{Cf}/gu,'').trim().length>0
const check=(x,s)=>{if(!x)throw Error(s)}
const gap=r=>r&&['FALLO','PARCIAL'].includes(r.originalState||r.state)
function lookup(id){
 check(map.has(id),'Criterio desconocido')
 return protocol(data,...map.get(id))
}
function attach(rows){
 for(const r of rows){
  delete r.protocol
  if(gap(r))r.protocol=lookup(r.id)
 }
}
// Orienta al coordinador. Una brecha de control no confirma un incidente.
function guidance(id){
 const group=id.split('-')[1]
 const guide=[
 [/^M|^(G03|D18)$/,'tenant'],[/^(I04|G08)$/,'rag'],[/^I|^G0[5-9]$|^G10$/,'ia'],
 [/^(U07|N01|N02|N03|N10|N12)$/,'puerto'],[/^(B01|B02|B03)$/,'sql'],
 [/^(U24|U25|U26|U27|P08|X39|X40|G12)$/,'parche'],[/^(U15|U17|E5[46-8]|E60)$/,'secreto'],
 [/^(L02|L03|G01|G11|U13|U14|U16)$/,'acceso'],[/^(L01|L06|L08|U32|E8[4-9]|E90)$/,'telemetria'],
 [/^(U21|U22|P11|P12|X45|X46|B05)$/,'copias'],[/^(A18|L04|X21|X22)$/,'salida'],
 [/^(P15|U10|E55|E59)$/,'certificado'],[/^R|^D15$/,'despliegue'],[/^(U28|U29|X48|X49|X50)$/,'proveedor']
 ].find(([re])=>re.test(group))?.[1]
 const category=map.get(id)[0].area
 const scenario=guide||({'enterprise-mail':'correo','ot-security':'ot','physical-security':'ot','cloud-governance':'cloud','supply-chain':'cadena','social-fraud':'correo','mobile-platform':'dispositivo','insider-risk':'salida','ddos-readiness':'ddos','advisory-review':'parche','soc-operations':'telemetria','disclosure':'reporte','model-assurance':'ia','saas-assurance':'proveedor','identity-assurance':'acceso','key-management':'secreto'})[category]||(['SEC-T06-01','SEC-T25-08','SEC-R09-06'].includes(id)?'puerto':'desconocido')
 const play=data.incidents.find(p=>p.id===scenario)
 return {scenario,name:play.name,preserve:play.preserve,alternative:play.alternative,stop:play.stop,notice:'Guía sugerida para triaje. Verificar la señal antes de atribuir un incidente.'}
}
function queue(r){
 const findings=r.rows.filter(gap).sort((a,b)=>a.priority.localeCompare(b.priority)).map(x=>{
  const stale=x.state==='NV',urgent=['P0','P1'].includes(x.priority)
  return {asset:x.asset,id:x.id,guide:guidance(x.id),priority:x.priority,owner:x.owner,ref:x.ref,observed:x.observed,reason:x.reason,
   state:stale?'REVALIDAR · antecedente abierto':x.state,phase:urgent?'ESCALAR Y PRESERVAR':stale?'CONFIRMAR EVIDENCIA':'DIAGNOSTICAR',
   escalation:urgent?'Elevar de inmediato para valoración humana y preservar evidencias. No demorar por el diagnóstico.':'Determinar urgencia real con el responsable del activo.',
   environment:r.scope.find(z=>z.asset===x.asset).environment,dependents:impact(r.graph,x.asset).affected,
   declared:{action:x.action,verify:x.verify,target:x.target||null},protocol:lookup(x.id),executionAuthorized:false}
 })
 return {project:r.project,date:r.date,decision:r.decision,responseTeams:r.responseTeams,findings,
  unknown:r.unknown,objections:r.objections,unreviewed:r.unreviewed,nv:r.nv,
  pending:r.rows.filter(x=>x.state==='NV'&&!gap(x)).map(x=>({asset:x.asset,id:x.id,required:map.get(x.id)[0].evidence,reason:x.reason})),executionAuthorized:false}
}
const comparison=require('./comparison.cjs')
const canonical=v=>filled(v)?comparison.canonical(v):''
const principal=v=>canonical(v).replace(/[\s\p{Cf}]/gu,'')
const independent=(h,name,id)=>[h[name],h[id],h.operator,h.operatorId].every(v=>principal(v).length>0)&&principal(h[name])!==principal(h.operator)&&principal(h[id])!==principal(h.operatorId)
function evidence(x){
 const h=x.resolution||{}
 return [x.ref,h.causeRef,h.decisionRef,h.changeRef,h.positiveRef,h.negativeRef].map(canonical)
}
function verify(r,x,previous,unused){
 const h=x.resolution||{},warnings=[]
 const need=(ok,problem)=>{if(!ok)warnings.push(problem)}
 const minimum=map.get(x.id)[1].minimum
 need(previous.scopeConfirmed,'Acreditar el ámbito correcto del fallo inicial antes de trasladar el cierre')
 need(!previous.stale||x.observed>previous.date,'Antecedente pendiente de evidencia actualizada')
 const level=[minimum,x.requiredLevel||'L1','L3'].sort().at(-1)
 need(filled(x.instanceId),'Identificador de instancia pendiente de acreditar')
 need(x.state==='OK'&&!x.reviewFlag,'No hay conformidad vigente')
 need(x.level>=level,'Se requiere evidencia '+level+' o superior')
 need(filled(x.environment)&&x.environment===previous.environment,'Falta coincidencia de entorno')
 need(filled(x.ref)&&!unused.has(canonical(x.ref)),'Referencia ausente o ya utilizada')
 need(filled(h.previousRef)&&h.previousRef===previous.ref,'Vincular al hallazgo más reciente')
 need(iso(h.authorizedOn)&&iso(h.changedOn)&&previous.observed<=h.authorizedOn&&h.changedOn>=previous.date&&h.authorizedOn<=h.changedOn&&h.changedOn<x.observed&&x.observed<=r.date,'Acreditar autorización previa y evidencia de fecha posterior al cambio')
 for(const k of ['cause','causeRef','decisionRef','changeRef','operator','reviewer','positiveRef','negativeRef','risk','prevention','recovery','lesson'])need(filled(h[k]),'Falta '+k)
 const refs=evidence(x)
 need(new Set(refs).size===refs.length&&!refs.some(v=>!v||unused.has(v)),'Separar evidencia, causa, decisión, cambio y pruebas de las utilizadas en episodios anteriores')
 need(independent(h,'reviewer','reviewerId')&&filled(h.operator),'Revisor separado del operador')
 need(iso(h.reviewOn)&&h.reviewOn>=x.observed&&h.reviewOn<=r.date,'Revisión posterior pendiente')
 need(iso(h.followUp)&&h.followUp>r.date,'Revisión preventiva pendiente o vencida')
 need(h.authorized===true&&h.effectChecked===true&&h.noRegression===true&&h.containmentResolved===true,'Falta confirmar autorización, medida temporal, efecto o ausencia de regresión')
 need(h.stop===false,'Condición de parada activa o desconocida')
 need(!r.objections.some(o=>o.asset===x.asset&&o.id==='MANUAL'),'Objeción crítica del activo abierta')
 return warnings
}
function track(reports){
 check(reports.length>=2,'Se necesitan al menos dos revisiones')
 const first=reports[0],cases=new Map()
 for(const [i,r] of reports.entries()){
  check(r.project===first.project&&r.version===first.version&&(!i||r.date>reports[i-1].date),'Proyecto, catálogo o orden de fechas incompatible')
  const scopes=comparison.scopeMap(r)
  const key=x=>JSON.stringify([comparison.binding(scopes.get(x.asset)),x.id])
  const indexed=new Map(r.rows.map(x=>[key(x),x]))
  for(const x of r.rows)if(gap(x)&&!cases.has(key(x)))cases.set(key(x),{asset:x.asset,id:x.id,environment:scopes.get(x.asset).environment,instanceId:x.instanceId,assetVersion:x.assetVersion,terms:scopes.get(x.asset).terms,blocking:false,priority:x.priority,history:[],refs:new Set(),current:new Set(),recurrences:0})
  for(const [k,t] of cases){
   const x=indexed.get(k)
   let state='PENDIENTE DE EVIDENCIA',warnings=[]
   if(!x)state='FUERA DE ALCANCE · CONSERVAR HISTORIAL'
   else if(gap(x)){
    if(!t.blocking||x.priority<t.priority)t.priority=x.priority
    t.blocking ||= ['P0','P1'].includes(x.priority)||scopes.get(x.asset).gates.includes(x.id)
    const id=canonical(x.ref)
    const fresh=x.state!=='NV'&&!t.refs.has(id)&&!t.current.has(id)&&(!t.lastGood||x.observed>t.lastGood)
    if(!t.previous||x.observed>t.previous.observed||x.observed===t.previous.observed&&id!==canonical(t.previous.ref)){
     for(const v of t.current)t.refs.add(v)
     t.current.clear()
     t.previous={observed:x.observed,ref:x.ref,environment:t.environment,scopeConfirmed:x.environment===t.environment&&(x.evidenceInstanceId===null||x.evidenceInstanceId===x.instanceId)&&(x.evidenceAssetVersion===null||x.evidenceAssetVersion===x.assetVersion),date:r.date,stale:x.state==='NV'}
    }
    if(t.lastGood&&fresh){state='REABIERTO';t.recurrences++;delete t.lastGood}
    else state=x.state==='NV'||t.lastGood?'REVALIDAR ANTECEDENTE':'ABIERTO'
    t.refs.add(id)
   }else if(x.state==='OK'){
    warnings=verify(r,x,t.previous,t.refs)
    const acceptance=canonical(x.resolution?.acceptanceRef)
    if(t.lastEvidence===canonical(x.ref)&&t.lastGood&&x.observed!==t.lastGood)warnings.push('La referencia de verificación cambió de fecha. Aportar evidencia nueva.')
    if(acceptance&&t.lastAcceptance===acceptance&&t.acceptedOn!==x.resolution.acceptedOn)warnings.push('La fecha de aceptación no coincide con el acta anterior.')
    for(const ref of evidence(x))if(ref)t.current.add(ref)
    if(acceptance)t.current.add(acceptance)
    if(!warnings.length){
     state='PROPONER CIERRE INDIVIDUAL'
     t.lastGood=x.observed;t.lastEvidence=canonical(x.ref)
     if(filled(x.resolution.acceptedBy)&&acceptance&&!t.refs.has(acceptance)&&!evidence(x).includes(acceptance)&&iso(x.resolution.acceptedOn)&&x.resolution.reviewOn<=x.resolution.acceptedOn&&x.resolution.acceptedOn<=r.date&&independent(x.resolution,'acceptedBy','acceptedById')){
      state='CIERRE HUMANO DECLARADO'
      t.blocking=false;t.lastAcceptance=acceptance;t.acceptedOn=x.resolution.acceptedOn
     }else if(acceptance)warnings.push('Acta de aceptación no admisible. Confirmar referencia, fecha e identidad independiente.')
    }
   }else if(x.state==='NA')state='REVISAR EXCLUSIÓN · SIN CIERRE'
   t.history.push({date:r.date,state,warnings,ref:x?.ref||null})
   t.status=state
  }
 }
 const findings=[...cases.values()].map(({refs,current,previous,lastGood,lastEvidence,lastAcceptance,acceptedOn,...rest})=>({...rest,learning:lookup(rest.id).aprendizaje}))
 const snapshotDecision=reports.at(-1).decision
 const holds=findings.filter(f=>f.blocking).map(({asset,environment,instanceId,id,priority,status})=>({asset,environment,instanceId,id,priority,status}))
 const decision=holds.length?'BLOQUEADO · hay fallos críticos o garantías sin cierre documentado en el historial':snapshotDecision
 return {project:first.project,findings,holds,decision,snapshotDecision,executionAuthorized:false,notice:'El estado individual refleja metadatos declarados. La autenticidad y las decisiones de publicación requieren revisión humana.'}
}
module.exports={lookup,queue,attach,track}

