const comparison=require('./comparison.cjs')
const {dimensions}=require('./knowledge.cjs')
const check=(x,msg)=>{if(!x)throw Error(msg)}
const iso=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
const esc=s=>String(s??'').replace(/[<>&"']/g,x=>'&#'+x.charCodeAt(0)+';')
function graph(assets){
 const nodes=assets.map(x=>x.id),edges=[]
 check(new Set(nodes).size===nodes.length&&nodes.every(n=>typeof n==='string'&&/^[\w.-]+$/.test(n)),'Identificador inválido o duplicado')
 for(const a of assets){
 check(Array.isArray(a.dependsOn??[]),'dependsOn debe ser una lista')
 for(const target of new Set(a.dependsOn??[])){
 check(nodes.includes(target)&&target!==a.id,'Dependencia ausente o autorreferencia')
 edges.push([a.id,target])
 }}
 return {nodes,edges}
}
function impact(graph,id){
 check(graph.nodes.includes(id),'Activo desconocido')
 const reached=new Set([id])
 for(const n of reached)for(const [a,b] of graph.edges)if(b===n)reached.add(a)
 return {asset:id,affected:[...reached].slice(1),edges:graph.edges.filter(([a,b])=>reached.has(a)&&reached.has(b))}
}
function review(item,a,date,floor='L1'){
 const x={...item},flags=[]
 x.requiredLevel=a.minLevel&&a.minLevel>floor?a.minLevel:floor
 delete x.reviewFlag;delete x.originalState
 if(!['OK','NA','PARCIAL','FALLO'].includes(x.state))return x
 const level=x.level||'L1'
 check(/^L[1-5]$/.test(level),'Nivel esperado L1-L5')
 x.level=level
 if(a.changedAt){check(iso(a.changedAt)&&a.changedAt<=date,'Cambio inválido');if(!x.observed||x.observed<a.changedAt)flags.push('anterior al cambio')}
 if(x.until){check(iso(x.until),'Caducidad inválida');if(x.until<date)flags.push('obsoleta')}
 for(const field of ['instanceId','assetVersion'])if(x[field]!=null&&x[field]!==a[field]?.trim())flags.push('ámbito distinto en '+field)
 if(x.environment&&x.environment!==a.environment)flags.push('otro entorno')
 if(a.environment&&!x.environment&&x.state!=='NA')flags.push('entorno no declarado')
 if(x.conflict)flags.push('contradictoria')
 if(x.supersededBy)flags.push('sustituida')
 if(a.maxAgeDays!==undefined){
 check(Number.isInteger(a.maxAgeDays)&&a.maxAgeDays>=0,'Vigencia inválida')
 if(x.observed&&(Date.parse(date)-Date.parse(x.observed))/86400000>a.maxAgeDays)flags.push('caducada')
 }
 if(x.state==='OK'&&level<x.requiredLevel)flags.push('nivel insuficiente · mínimo '+x.requiredLevel+', declarado '+level)
 if(flags.length){x.originalState=x.state;x.state='NV';x.reviewFlag=flags.join(', ');x.reason=x.reviewFlag+' · '+x.reason}
 return x
}
function metrics(rows){
 const valid=x=>['OK','FALLO','PARCIAL'].includes(x.state)
 const split=dimensions.map(name=>{
 const subset=rows.filter(x=>x.dimension===name&&x.state!=='NA'),checked=subset.filter(valid).length
 return {name,total:subset.length,checked,coverage:subset.length?+(checked*100/subset.length).toFixed(2):null}})
 return {dimensions:split,levels:[1,2,3,4,5].map(i=>({level:'L'+i,checked:rows.filter(x=>valid(x)&&x.level==='L'+i).length})),flags:rows.filter(x=>x.reviewFlag).length}
}
function balance(r){
 const group=f=>[...new Set(r.rows.filter(f).map(x=>x.id.split('-')[1]))]
 return {project:r.project,date:r.date,unknown:r.unknown,unverified:group(x=>x.state==='NV'),pending:group(x=>x.state==='PENDIENTE'),conflicts:r.rows.filter(x=>x.reviewFlag).map(x=>[x.asset,x.id,x.reviewFlag]),deferred:r.scope.map(x=>[x.asset,x.deferred]),suggestions:r.unknown.map(([asset,product])=>({asset,product,template:'X58',action:'Preparar ficha temporal con edición y fuente oficial. No instalar.'})),checks:['Identificar falsos positivos y duplicados','Contrastar decisiones con la revisión anterior','Separar preferencias de lecciones generalizables','Proponer pruebas positivas y negativas'],applied:false}
}
function summary(r){
 return '<h2>Activos y entornos</h2><p>'+r.scope.map(s=>esc(comparison.label(s))).join('<br>')+'</p><h2>Cobertura por dimensión</h2><table><tr><th>Ámbito</th><th>Evaluados / aplicables</th><th>Cobertura</th></tr>'+r.metrics.dimensions.map(m=>'<tr><td>'+esc(m.name)+'</td><td>'+m.checked+' / '+m.total+'</td><td>'+(m.coverage===null?'Sin selección':m.coverage+' %')+'</td></tr>').join('')+'</table><p>'+r.metrics.levels.map(m=>m.level+' · '+m.checked).join(' &nbsp; | &nbsp; ')+'</p><p>Pruebas que requieren conciliación: '+r.metrics.flags+'</p><h2>Dependencias directas</h2><p>'+r.graph.edges.map(([a,b])=>esc(a)+' → '+esc(b)).join(' · ')+'</p><p>Perfiles comunes por decidir: '+r.scope.map(s=>esc(s.asset)+' '+s.deferred.join(' ')).join(' / ')+'</p>'
}
function history(rs){
 check(rs.length>0&&rs.every(r=>r.project===rs[0].project),'Un proyecto por histórico')
 rs.sort((a,b)=>a.date.localeCompare(b.date))
 return '<!doctype html><html lang="es"><meta charset="utf-8"><title>Evolución</title><style>body{font:16px system-ui;margin:5%;color:#163d42}article{padding:16px;border-bottom:1px solid #ccc}meter{width:50%;accent-color:teal}td,th{padding:6px;text-align:left}</style><h1>'+esc(rs[0].project)+' · Evolución</h1><p>Los cambios de alcance alteran la cobertura. Los controles ausentes siguen pendientes de conciliación.</p>'+rs.map((r,i)=>{
 const changes=i?comparison.diff(rs[i-1],r):[]
 const audit=i?require('./cierre.cjs').track(rs.slice(0,i+1)):r
 const worsened=changes.filter(x=>x.type==='control'&&x.before==='OK'&&x.after&&x.after!=='OK')
 const missing=changes.filter(x=>x.type==='control'&&!x.after).map(x=>x.key)
 const extra=changes.filter(x=>x.type!=='control').map(x=>esc(x.type+' · '+x.key+' · '+JSON.stringify(x.before??null)+' → '+JSON.stringify(x.after??null))).join('<br>')
 return '<article><h2>'+esc(r.date)+' · '+esc(audit.decision)+'</h2><p>Bloqueos pendientes del historial · '+(audit.holds||[]).map(h=>esc(h.asset+' / '+h.id)).join(', ')+'</p><meter max="100" value="'+(r.coverage??0)+'"></meter> '+(r.coverage??'—')+' % · '+r.checked+'/'+r.applicable+' · Urgentes '+r.urgent+' · Fallos '+r.failed+' · Pendientes '+r.pending+'<p>Antes conformes, ahora por revisar: '+worsened.length+' · Fuera del alcance actual: '+missing.length+'</p><details><summary>Desglose y cambios</summary><p>'+worsened.map(x=>esc(x.key)).join(', ')+'</p><p>'+missing.map(esc).join(', ')+'</p>'+'<p>'+extra+'</p>'+summary(r)+'</details></article>'}).join('')+'</html>'
}
function portfolio(rs){check(rs.length&&new Set(rs.map(r=>r.project)).size===rs.length,'Usa una revisión por proyecto');return '<!doctype html><html lang="es"><meta charset="utf-8"><title>Cartera interna</title><style>body{font:16px system-ui;margin:6%;color:#15393c}td,th{padding:10px;text-align:left;border-bottom:1px solid #ccc}</style><h1>Proyectos · Resumen interno</h1><table><tr><th>Alias</th><th>Fecha</th><th>Estado</th><th>P0/P1</th><th>Verificados</th></tr>'+rs.map(r=>'<tr><td>'+esc(r.project)+'</td><td>'+esc(r.date)+'</td><td>'+esc(r.decision)+'</td><td>'+r.urgent+'</td><td>'+r.checked+' / '+r.applicable+'</td></tr>').join('')+'</table></html>'}
module.exports={portfolio,graph,impact,review,metrics,summary,history,balance,iso}
