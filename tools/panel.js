const scenarios=cases(data)
function renderCases(){
 const subset=scenarios.filter(x=>fold(Object.values(x).join(' ')).includes(fold(val('scenarioQ'))))
 $('caseCount').textContent=subset.length+' escenarios'
 $('scenarioList').innerHTML=subset.map(x=>'<details><summary><code>'+x.id+'</code>'+x.control+'</summary><p>'+x.escenario+'</p><b>'+x.esperado+'</b> · '+x.lección+'<p>Evidencia ('+x.mínimo+') — '+x.evidencia+'</p><p>Contraste — '+x.contraste+'</p><p>Medida propuesta — '+x.acción+'</p></details>').join('')
}
$('scenarioQ').oninput=renderCases;renderCases()
$('frameworkList').innerHTML=data.frameworks.map(f=>'<details><summary>'+f.name+'</summary><p>'+f.scope+'</p><b>'+f.evidence+'</b><p>'+f.codes.join(' · ')+'</p><a href="'+f.url+'" target="_blank" rel="noopener noreferrer">Abrir fuente oficial</a></details>').join('')
$('results').onclick=ev=>{
 const id=ev.target.dataset.control
 if(!id)return
 const g=groups.find(g=>g.controls.some(c=>c.id===id)),x=ficha(data,g,g.controls.find(c=>c.id===id))
 $('card').replaceChildren()
 for(const [k,v] of Object.entries(x)){
 const b=document.createElement('b');b.textContent=k.toUpperCase();$('card').append(b)
 for(const line of Array.isArray(v)?v:[v]){
 const a=document.createElement(String(line).startsWith('https://')?'a':'div')
 if(a.tagName==='A'){a.href=line;a.target='_blank';a.rel='noopener noreferrer'}
 a.textContent=line;$('card').append(a)
 }}
 const b=document.createElement('button');b.textContent='Abrir protocolo de respuesta';b.onclick=()=>{$('detail').close();openProtocol(id)};$('card').prepend(b)
 $('detail').showModal();$('detail').scrollTop=0
}
$('close').onclick=()=>$('detail').close()
for(const d of departments){
 const t=document.createElement('details')
 t.innerHTML='<summary><code>'+d.id+'</code>'+d.name+'</summary><p class="sub">'+d.members.length+' perspectivas · '+d.supported+(d.transversal?' criterios compartidos':' criterios')+' · Coordina el rol de '+experts[Number(d.director)-1].name+'</p><p>'+d.method+'</p><b>Evidencias</b><p>'+d.evidence+'</p><b>Motivo de bloqueo</b><p>'+d.block+'</p><b>Recuperación y nueva verificación</b><p>'+d.recovery+'</p><b>Ejercicio de contraste</b><p>'+d.example+'</p><b>Indicador</b><p>'+d.metric+'</p><p>'+d.members.map(k=>'<a href="references/specialists/'+k+'.md">'+experts[+k-1].name+'</a>').join(' · ')+'</p><a href="references/departments/'+d.id+'.md">Abrir protocolo</a><button type="button" data-team="'+d.id+'">Ver criterios del departamento</button>'
 $('teams').append(t)
 opt('department',d.id,d.name)
}
$('teams').onclick=e=>{const id=e.target.dataset.team;if(id){filter();$('department').value=id;render()}}
for(const job of data.calendar)$('jobs').innerHTML+='<article><b>'+job.label+'</b><p>'+job.objective+'</p><code>'+job.mode+'</code> '+job.profiles+'</article>'
for(const [id,r] of Object.entries(routes)){
 $('cycles').innerHTML+='<details><summary>'+r.name+'</summary><b>'+r.phase+'</b><p>'+r.output+'</p><p>Garantías esenciales iniciales</p>'+r.checks.map(k=>'<article><code>'+k+'</code>'+all.find(x=>x.id===k).criterion+'</article>').join('')+'<button type="button" data-mode="'+id+'">Preparar revisión</button></details>'
}
$('cycles').onclick=e=>{if(e.target.dataset.mode){$('mode').value=e.target.dataset.mode;update();location.hash='configurador'}}

const protocolList=groups.flatMap(g=>g.controls.map(c=>({id:c.id,g,c,search:fold([c.id,g.name,c.criterion,c.response.action,c.response.key].join(' '))})))
const displayFields=[
 ['01 · Confirmar y diagnosticar',[['señal','Señal'],['nivelMínimo','Nivel mínimo para conformidad'],['evidencias','Evidencias'],['contraste','Caso de contraste'],['causas','Posibles causas'],['descarte','Posible falso positivo'],['impacto','Impacto'],['urgencia','Prioridad']]],
 ['02 · Contener',[['contención','Intervención a valorar'],['temporal','Medida temporal']]],
 ['03 · Preparar la corrección',[['definitiva','Propuesta'],['dependencias','Dependencias'],['riesgos','Riesgo del cambio'],['parada','Cuándo detenerse'],['respaldo','Respaldo'],['reversión','Reversión']]],
 ['04 · Verificar y prevenir',[['verificación','Prueba de cierre'],['prevención','Prevención'],['aprendizaje','Aprendizaje'],['fuente','Fuente técnica']]]
]
let activeProtocol,limit=24
function addText(parent,tag,value,cls){
 const a=document.createElement(tag);a.textContent=value;if(cls)a.className=cls;parent.append(a);return a
}
function showProtocol(row){
 const p=activeProtocol=protocol(data,row.g,row.c)
 const root=$('actSheetBody');root.replaceChildren()
 addText(root,'code',p.id+' · '+data.version)
 addText(root,'h2',p.perfil+' · '+p.criterio.split(' · ').pop())
 addText(root,'p',p.autorización,'boundary')
 addText(root,'p','Especialidad responsable · '+p.responsable+' · Departamento '+p.área,'sub')
 for(const [title,fields] of displayFields){
  const card=addText(root,'article','')
  addText(card,'h3',title)
  for(const [key,label] of fields){addText(card,'b',label);if(key==='fuente'&&p[key].startsWith('https://')){const a=addText(card,'a',p[key]);a.href=p[key];a.target='_blank';a.rel='noopener noreferrer'}else addText(card,'p',p[key])}
 }
 addText(root,'p','Equipo de apoyo · '+p.equipo.map(k=>experts[+k-1].name).join(' · '),'sub')
 for(const b of $('hitList').children)b.setAttribute('aria-pressed',String(b.dataset.pick===p.id))
}
function searchProtocols(reset=true){
 if(reset)limit=24
 const tokens=val('findProtocol').split(/\s+/).map(fold).filter(Boolean)
 const subset=protocolList.filter(r=>tokens.every(t=>r.search.includes(t)))
 $('hitCount').textContent=subset.length+' coincidencias'
 $('more').hidden=subset.length<=limit
 $('actSheet').hidden=!subset.length
 const list=$('hitList')
 const scroll=reset?0:list.scrollTop
 list.replaceChildren()
 for(const r of subset.slice(0,limit)){
  const b=addText(list,'button','')
  b.dataset.pick=r.id
  addText(b,'b',r.id+' · '+r.g.name)
  addText(b,'span',r.c.criterion.split(' · ').pop())
  b.onclick=()=>{showProtocol(r);if(innerWidth<=820)$('actSheet').scrollIntoView()}
 }
 list.scrollTop=scroll
 if(subset.length)showProtocol((!reset&&subset.find(r=>r.id===activeProtocol?.id))||subset[0])
 else activeProtocol=null
}
function openProtocol(id){$('findProtocol').value=id;searchProtocols();location.hash='protocolos'}
for(const [label,id] of [['SQL','SEC-B01-03'],['Nginx','SEC-T06-01'],['PHP','SEC-T10-03'],['Accesos','SEC-L02-02'],['Organizaciones','SEC-M02-02'],['Copias','SEC-U21-04'],['Disco','SEC-P03-09']]){
 const b=addText($('shortcuts'),'button',label)
 b.onclick=()=>openProtocol(id)
}
$('findProtocol').oninput=()=>searchProtocols()
$('more').onclick=()=>{limit+=24;searchProtocols(false)}
$('printProtocol').onclick=()=>{if(activeProtocol)window.print()}
$('exportProtocol').onclick=()=>{
 if(!activeProtocol)return
 const a=document.createElement('a')
 a.download=activeProtocol.id+'.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify({version:data.version,...activeProtocol},null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('findProtocol').value='SEC-B01-03'
searchProtocols()


for(const item of data.incidents)opt('irType',item.id,item.name)
$('irType').value='desconocido'
function currentCrisis(){
 const level=val('irLevel')
 return crisis(data,{type:val('irType'),activeHarm:level==='active',humanSafety:level==='safety',confirmed:level==='confirmed',scopeUncertain:level==='scope'})
}
function renderIncident(){
 const r=currentCrisis(),root=$('irGuide')
 $('irPriority').textContent=r.priority+' · '+r.first
 root.replaceChildren()
 for(const [k,v] of [['Coordina',r.owner],['Señal que hay que contrastar',r.signal],['Qué preservar',r.preserve],['Explicación alternativa',r.alternative],['Contención para valorar',r.containmentProposal],['Detenerse si',r.stopCondition],['Verificación independiente',r.recoveryTest],['Privacidad',r.privacy],['Próximo parte',r.followUp]]){
  const title=document.createElement('b'),p=document.createElement('p')
  title.textContent=k;p.textContent=v;root.append(title,p)
 }
}
$('irLevel').onchange=$('irType').onchange=()=>{renderIncident();if(val('extra').split(',').some(t=>fold(t)===fold('ir-'+val('irType'))))update()}
$('irApply').onclick=()=>{
 $('mode').value='incident'
 const terms=val('extra').split(',').map(t=>t.trim()).filter(t=>t&&!/^IR-/i.test(t))
 $('extra').value=[...terms,'IR-'+val('irType')].join(', ')
 update();location.hash='configurador'
}
$('irSave').onclick=()=>{
 const r=currentCrisis(),a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}))
 a.download='guia-'+r.scenario+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
renderIncident()

