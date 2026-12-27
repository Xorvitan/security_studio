// Solo clasifica expedientes entregados por el evaluador. No actúa sobre recursos.
const {iso}=require('./ops.cjs')
const qualified=new Set(['OK','FALLO','PARCIAL'])
function assess(scope,rows,departments,ports=[]){ 
 const objections=[],alerts=[],teams=[]
 const indexed=new Map(rows.map(r=>[r.asset+'/'+r.id,r]))
 for(const s of scope){
  if(s.gates.length&&s.gates.every(id=>indexed.get(s.asset+'/'+id)?.state==='NA'))objections.push({asset:s.asset,id:'EXCLUSIONES',state:'NV',reason:'Todas las garantías esenciales están excluidas. Revalidar la aplicabilidad del alcance.'})
  const isolation=s.gates.filter(k=>k.startsWith('SEC-M'))
  if(isolation.length&&isolation.length<s.gates.length&&isolation.every(id=>indexed.get(s.asset+'/'+id)?.state==='NA'))objections.push({asset:s.asset,id:'AISLAMIENTO',state:'NV',reason:'Todas las garantías de aislamiento están excluidas. Confirmar la separación entre organizaciones.'})
  for(const id of s.gates){
   const row=indexed.get(s.asset+'/'+id)
   if(row?.state==='OK'||(row?.state==='NA'&&row.reason?.trim()&&row.ref?.trim()&&iso(row.observed)))continue
   objections.push({asset:s.asset,id,state:row?.state||'PENDIENTE',reason:row?.state==='NA'?'Exclusión esencial sin referencia fechada':row?.reviewFlag||row?.criterion||'Decisión necesaria'})
  }
 }
 for(const r of rows){
  if((['SEC-N02-03','SEC-B01-03'].includes(r.id)||ports.includes(r.id))&&['FALLO','PARCIAL'].includes(r.originalState||r.state)){
   const peers=ports.includes(r.id)?ports.filter(k=>k!==r.id&&indexed.get(r.asset+'/'+k)?.state==='OK'):[]
   const message=r.reviewFlag?'Revalidar desviación previa. No consta cierre.':ports.includes(r.id)?'Desviación de puerto. Alcance externo por verificar.':'Revisión prioritaria del alcance autorizado. No implica incidente confirmado.'
   const conflict=peers.length?' Conciliar con '+peers.join(', ')+' en el mismo flujo o justificar la diferencia de alcance.':''
   alerts.push({asset:r.asset,id:r.id,ref:r.ref,priority:r.priority,conciliate:peers,message:message+conflict})
   const issue=objections.find(o=>o.asset===r.asset&&o.id===r.id)
   if(issue&&conflict)issue.reason+=conflict
  }
 }
 for(const d of departments){
  const scoped=rows.filter(x=>x.department===d.id)
  if(!scoped.length)continue
  const total=scoped.filter(x=>x.state!=='NA').length,checked=scoped.filter(x=>qualified.has(x.state)).length
  teams.push({id:d.id,name:d.name,director:d.director,total,checked,failed:scoped.filter(x=>['FALLO','PARCIAL'].includes(x.state)).length,unverified:total-checked,objections:objections.filter(o=>indexed.get(o.asset+'/'+o.id)?.department===d.id).length})
 }
 return {objections,alerts,teams,executionAuthorized:false}
}
function html(r,esc){
 return '<h2>Dictamen por departamento</h2><p>El informe no autoriza acciones. Las garantías esenciales sin acreditar bloquean la recomendación de continuar.</p><article><table><tr><th>Departamento</th><th>Verificados / aplicables</th><th>Brechas</th><th>Sin verificar</th><th>Objeciones</th></tr>'+r.teams.map(t=>'<tr><td>'+esc(t.id+' · '+t.name)+'</td><td>'+t.checked+' / '+t.total+'</td><td>'+t.failed+'</td><td>'+t.unverified+'</td><td>'+t.objections+'</td></tr>').join('')+'</table></article><h2>Alertas de política de red</h2><p>'+(r.alerts.map(x=>esc(x.asset+' · '+x.id+' · '+x.message)).join('<br>')||'Sin desviaciones consignadas. Comprobar la cobertura.')+'</p><details><summary>Objeciones esenciales · '+r.objections.length+'</summary>'+r.objections.map(x=>esc(x.asset+' · '+x.id+' · '+x.state+' · '+x.reason)).join('<br>')+'</details>'
}
module.exports={assess,html}

function due(agenda,input){
 const asTime=t=>{
  if(typeof t!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t)||!Number.isFinite(Date.parse(t))||new Date(t).toISOString().replace('.000','')!==t)throw Error('Fecha UTC requerida en formato AAAA-MM-DDThh:mm:ssZ')
  return Date.parse(t)
 }
 const now=asTime(input.at),last=input.last||{},intervals=input.minutes||{}
 for(const k of [...Object.keys(last),...Object.keys(intervals)])if(!agenda.some(h=>h.id===k&&h.interval))throw Error('Frecuencia desconocida o por evento')
 return agenda.map(job=>{
  const k=job.id,iv=Object.hasOwn(intervals,k)?intervals[k]:job.interval
  if(!job.interval)return {...job,state:'POR EVENTO'}
  if(Object.hasOwn(intervals,k)&&(!Number.isSafeInteger(iv)||iv<1||iv>5256000))throw Error('Intervalo de minutos inválido')
  if(!Object.hasOwn(last,k))return {...job,interval:iv,state:'SIN CONSTANCIA'}
  const time=asTime(last[k]);if(time>now)throw Error('Ejecución posterior al corte')
  const d=new Date(time)
  if(typeof iv==='number')d.setUTCMinutes(d.getUTCMinutes()+iv)
  else{
   const day=d.getUTCDate();d.setUTCDate(1)
   d.setUTCMonth(d.getUTCMonth()+({month:1,quarter:3,half:6,year:12})[iv])
   d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
  }
  return {...job,interval:iv,last:last[k],next:d.toISOString(),state:d.getTime()<=now?'REVISAR':'EN PLAZO'}
 })
}
module.exports.due=due
