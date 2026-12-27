const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const lines=f=>fs.readFileSync('tools/'+f+'.txt','utf8').trim().split(/\r?\n/),write=(p,x)=>fs.writeFileSync(p,x),id=n=>String(n).padStart(2,'0')
const experts=lines('expertos').map((l,i)=>{let [name,rule,peer]=l.split('|');return {id:id(i+1),name,rule,peer}})
let seen={},groups=lines('catalogo').map(l=>{
 const [tag,name,evidence,checks]=l.split('|'),family=tag[0],expert=tag.slice(1)
 const code=family+id(seen[family]=(seen[family]||0)+1)
 return {code,name,expert,evidence,controls:checks.split(';').map((criterion,i)=>({id:'SEC-'+code+'-'+id(i+1),criterion}))}
})
require('./expand.cjs')(groups,lines)
const families={E:'Especialidades empresariales',D:'Desarrollo',R:'Publicación',P:'Producción',S:'Sistemas',N:'Red y firewall',B:'Datos y almacenamiento',G:'Garantías transversales',X:'Especialización',U:'Comunes',T:'Tecnologías',A:'Aplicación',M:'Organizaciones',L:'Eventos',I:'IA'}
const modes={'360':'Revisión integral',quick:'Controles esenciales',deep:'Revisión exhaustiva',server:'Servidores',web:'Web',api:'Interfaces',cloud:'Nube',docker:'Contenedores','third-party':'Terceros',versions:'Versiones',config:'Configuración',privacy:'Privacidad',backup:'Recuperación',ai:'Agentes IA','pre-deploy':'Antes de publicar',monitor:'Seguimiento',diff:'Comparación',incident:'Incidente',remediation:'Correcciones',verify:'Verificación',compliance:'Cumplimiento',learn:'Aprendizaje',report:'Informe'}
const org=require('./departamentos.cjs')(groups,experts,lines,write,modes)
const drills=Object.fromEntries(lines('contrastes').filter(l=>!l.startsWith('#')).map(s=>{const [key,contrast,stop]=s.split('|');return [key,{contrast,stop}]}))
for(const line of lines('respuesta5')){
 const [mode,cause,alt,harm,hold,back]=line.split('|')
 const a=org.areas.find(x=>x.mode===mode)
 if(!a||!back||org.responses[mode])throw Error('Estrategia de especialidad inválida '+mode)
 const owner=org.departments.find(d=>d.id===a.dep).name
 const cap=s=>s[0].toUpperCase()+s.slice(1)
 org.responses[mode]=[cap(cause),cap(alt),cap(harm),cap(hold),'Mantener una decisión temporal acotada y acordada por '+owner,'Volver a contrastar el requisito con el especialista de '+a.name,owner+' y responsable del ámbito afectado',cap(a.block),'Preservar referencias al estado previo, decisiones y '+a.evidence,cap(back),'Contrastar estado esperado, discrepancia y efecto sobre terceros en un ejercicio documental o aislado autorizado','Revisar el criterio con '+owner+' tras cambios de alcance o una nueva incidencia']
 drills[mode]={contrast:'Contrastar dos expedientes ficticios de '+a.name+' con igual ámbito y resultados distintos',stop:'Escalar si hay '+a.block}
 for(const code of [...a.profiles,...a.tech]){
  const g=groups.find(g=>g.code===code)
  if(g.code.startsWith('T'))g.links=Array.from(new Set([...g.links.split(' '),...a.profiles])).join(' ')
  for(const c of g.controls)c.response.key=mode
 }
}
for(const key of Object.keys(org.responses))if(!drills[key]?.contrast||!drills[key].stop)throw Error('Estrategia incompleta '+key)
const {additions,techSources,...baseOrg}=org
const frameworks=[...require('./marcos-base.json'),...additions]
write('references/marcos.json',JSON.stringify(frameworks,null,2))
const incidents=lines('incidentes5').map(l=>{
 const row=l.split('|')
 if(row.length!==10||row.some(v=>!v))throw Error('Guía de incidente incompleta '+row[0])
 const [id,name,owner,profiles,signal,preserve,alternative,contain,stop,test]=row
 for(const code of profiles.split(' '))if(!groups.some(g=>g.code===code||g.code[0]===code))throw Error('Guía sin perfil '+code)
 return {id,name,owner,profiles,signal,preserve,alternative,contain,stop,test}
})
if(new Set(incidents.map(p=>p.id)).size!==24)throw Error('Guías de incidentes')
write('references/incidentes.md',['# Respuesta a incidentes por escenario','[Protocolo de coordinación](crisis.md) · [Asistente local](../FEATURE-MAP.html#incidentes)',...incidents.map(p=>'## '+p.name+' · '+p.id+'\n\n- Coordinación — '+p.owner+'.\n- Señal — '+p.signal+'.\n- Preservar — '+p.preserve+'.\n- Explicación alternativa — '+p.alternative+'.\n- Contención propuesta — '+p.contain+'.\n- Detener si '+p.stop+'.\n- Verificación — '+p.test+'.\n- Perfiles — '+p.profiles+'.')].join('\n\n')+'\n')
const data={incidents,...baseOrg,drills,technicalSources:{...require('./fuentes41.json'),...techSources},calendar:require("./agenda.json"),edition:'2026-12-26',frameworks,version:fs.readFileSync('VERSION','utf8').trim(),families,modes,experts,groups}
write('components.json',JSON.stringify({method:data.version,interface:data.version,evidence:data.version,validators:data.version,interchange:1},null,2)+'\n')
write('references/v3.md',fs.readFileSync('tools/supervision.md','utf8').replaceAll('{{VERSION}}',data.version))
const minimum=require('./evidencia.cjs')
for(const group of groups)for(const control of group.controls)control.minimum??=minimum(group,control)
if(experts.length!==200||groups.length!==800||groups.filter(g=>g.code.startsWith('T')).length!==400||groups.some(g=>g.controls.length!==10||!experts.some(e=>e.id===g.expert))||new Set(groups.flatMap(g=>g.controls.map(c=>c.id))).size!==8000)throw Error('Inventario inválido')
for(const e of experts){
 const blocks=groups.filter(g=>g.expert===e.id||g.team.includes(e.id)).map(g=>'## '+g.code+' · '+g.name+'\n\nEvidencia de referencia — '+g.evidence+'.\n\n'+g.controls.map(c=>'- '+c.id+' · '+c.criterion+' · '+c.minimum).join('\n')).join('\n\n')
 write('references/specialists/'+e.id+'.md','# '+e.id+' · '+e.name+'\n\n[Departamento '+e.department+'](../departments/'+e.department+'.md)\n\n'+e.rule+'\n\n'+blocks+'\n\n## Contraste\n\nSolicita la perspectiva de ['+experts[Number(e.peer)-1].name+']('+e.peer+'.md) si modifica la conclusión. No encadenes delegaciones. Aplica el [protocolo](../metodo.md) por activo. Entrega ID, estado, prueba fechada, discrepancia, medida y verificación.\n')
}
const kb=require('../scripts/knowledge.cjs')
write('references/protocolos.ndjson',groups.flatMap(g=>g.controls.map(c=>JSON.stringify(kb.protocol(data,g,c)))).join('\n')+'\n')
write('references/casos.json',JSON.stringify(require('../scripts/knowledge.cjs').cases(data),null,2))
write('references/biblioteca.json',JSON.stringify(data,null,2))
write('references/controls/indice.md','# Catálogo por perfil\n\n'+groups.map(g=>'- '+g.code+' ['+g.name+'](../specialists/'+g.expert+'.md) · '+g.evidence).join('\n'))
const cli=fs.readFileSync('scripts/studio.cjs','utf8')
write('FEATURE-MAP.html',fs.readFileSync('tools/mapa.html','utf8').replace('/*PANEL*/',()=>fs.readFileSync('tools/panel.js','utf8')).replace('/*PLANNER*/',()=>fs.readFileSync('scripts/incidentes.cjs','utf8')+'\n'+fs.readFileSync('scripts/knowledge.cjs','utf8')+'\n'+cli.slice(cli.indexOf('const {groups'),cli.indexOf('const knowledge='))).replace('/*CATALOGO*/',()=>JSON.stringify(data).replaceAll('<','\\u003c')))
const studio=require('../scripts/studio.cjs')
write('assets/publicacion.html',studio.dashboard(studio.report(require('../assets/publicacion.json'))))
write('assets/demo.html',studio.dashboard(studio.report(require('../assets/demo.json'))))
const earlier=require('../assets/demo.json'),later=structuredClone(earlier)
later.date='2026-03-08'
later.assets[0].results[0]={id:'SEC-T06-01',state:'OK',reason:'En el acta ficticia posterior coincide la política de escucha.',ref:'EV-10',observed:later.date,level:'L3'}
write('assets/seguimiento.json',JSON.stringify(later,null,2))
write('assets/historico.html',require('../scripts/ops.cjs').history([studio.report(earlier),studio.report(later)]))
write('references/ciclo.md',['# Ciclo de software y sistemas','Estos modos seleccionan un alcance inicial. El responsable revisa las garantías esenciales que se añaden por plataforma y documenta cualquier exclusión.','[Protocolo de coordinación](v3.md)',...Object.entries(data.routes).map(([m,r])=>'## '+r.name+' · '+m+'\n\n'+r.phase+'. '+r.output+'\n\nPerfiles iniciales · '+r.profiles+'\n\n'+r.checks.map(k=>'- '+k+' · '+studio.all.find(c=>c.id===k).criterion).join('\n')),'## Agenda orientativa',...data.calendar.map(j=>'- '+j.id+' · '+j.label+' · '+j.objective+' ('+j.mode+')')].join('\n\n')+'\n')

const crypto=require('node:crypto')
const files=lines('inventario').concat(experts.map(e=>'references/specialists/'+e.id+'.md'))
const fingerprint=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const manifest=Object.fromEntries(files.filter(p=>p!=='references/integridad.json').sort().map(p=>[p,fingerprint(p)]))
write('references/integridad.json',JSON.stringify(manifest,null,2)+'\n')
