// Node 22+. Local only. No shell, network or live system queries.
const fs=require('node:fs'),path=require('node:path'),data=require('../references/biblioteca.json')
const {groups,experts,modes,departments,routes}=data, all=groups.flatMap(g=>g.controls.map(c=>({...c,group:g.code,profile:g.name,expert:g.expert,evidence:g.evidence})))
const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]/g,'')
const presets={quick:'U01 U02 U07 U13 U15 U21 U25 U26 U32 U35',server:'U06 U07 U10 U16 U17 U21 U26 U27 U30 L',web:'A01 A02 A03 A05 U10 U14',api:'A06 A16 U13 U14',cloud:'U37 U06 U13 U16',docker:'T25 U07 U24','third-party':'U24 U25 U26 U28 U29',versions:'U24 U25 U26 U27 X39 X40 X53 X60',config:'U07 U30',privacy:'U18 U19 U20 U28 X23 X24 X25 X26 X37',backup:'U21 U22 U23 X45 X46 X47',ai:'I X52 X57','pre-deploy':'U24 U25 U30 U31 U38 U39 A05 A16',incident:'L U33 X41 X42',remediation:'U04 U31 U36',verify:'U34 U36 U39',learn:'I10 X53 X54 X55 X56 X57 X58 X59 X60',compliance:'U',monitor:'U L X39 X40 X43 X59',diff:'U30 U31 U35',report:'U34 U35 U36',deep:'U L X45 X55 X60','360':'U01 U02 U03 U04 U05 U11 U12 U13 U15 U18 U21 U24 U25 U26 U30 U31 U32 U33 U34 U35 U36 U38 U39 L01 L02 L06 L07 X55 X60'}
const aliases={production:'P01 P04 P05 P08 P10 P11 P15',produccion:'P01 P04 P05 P08 P10 P11 P15',despliegue:'R01 R05 R06 R11 R14',desarrollo:'D01 D02 D19 D20',desarrollodesoftware:'D01 D02 D19 D20',firewalldemacos:'T225',windowsfirewalldefender:'T203',sqlserverdeveloper:'T98',postgresqlserver:'T19',macbook:'T135',macbookpro:'T135',macbookair:'T135',imac:'T135',macmini:'T135',macossonoma:'T135',macosventura:'T135',macossequoia:'T135',macostahoe:'T135',sql:'B01 B02',mssql:'T98',microsoftsqlserver:'T98',sqlserverexpress:'T98',firewall:'N03',windowsdefender:'T202',windowsdefenderfirewall:'T203',firewalldewindows:'T203',defender:'T202',gpo:'T204',sip:'T224',pf:'T226',apple:'T135',mac:'T135',macosx:'T135',osx:'T135',windows11:'T03',windows10:'T03',win11:'T03',win10:'T03',wsl:'T239',wifi:'T245',iot:'S11',nas:'B08',router:'N07',linuxserver:'T01 T02',debianserver:'T131 T02',ubuntuserver:'T132 T02',administracionremota:'N09',estacion:'S09',edr:'S03',aspnetcore10:'T52',ssopropiooidc:'T81',ssointerno:'T81',whatsappbusinessapi:'T172',net:'T51',dotnet:'T51',aspnet:'T52',efcore:'T91',lightsail:'T121',whatsapp:'T172',net10:'T51',microsoftnet:'T51',openai:'I06 I08 X52',claude:'I06 I08 X52',microservicios:'X07 X08',dispositivos:'X18 X19 X20',sanidad:'X33 X34',dlp:'X21 X22',ransomware:'X45 X46',finanzas:'X31 X32',forense:'X41 X42',anonimizacion:'X35 X36',wordpresscms:'T16',windowsserver:'T201 T03 T05',centos:'T01',alpine:'T01',rockylinux:'T01',multiempresa:'M A16',multiorganizacion:'M A16',multiusuario:'A16',multitenancy:'M A16',agentesia:'I',aplicacionweb:presets.web,apirest:'A06 A16',ssl:'U10',phpcli:'T10',amazons3:'T33',msazure:'T31',googlecloud:'T32',servidor:presets.server,backend:'A05',ubuntu:'T01',debian:'T01',rhel:'T211 T01',postgres:'T19',node:'T13',aws:'T30',multitenant:'M A16',saas:'M A16 U28',organizaciones:'M A16',logs:'L',ia:'I',ai:'I',mcp:'I02 I01 I03 X38 X57',rag:'I04 I03',api:'A06 A16',web:presets.web,oauth:'A10',oidc:'A10',roles:'A16',uploads:'A04',wordpress:'T16 T10',dockercompose:'T26 T25',phpfpm:'T11 T10',pagos:'A14',k8s:'T28',cloud:'U37',email:'T47'}
// Reconocimiento conservador. Mantener el término original para trazabilidad.
const extraAliases={
 organizacionesmultiples:'M A16',empresasmultiples:'M A16',servidorwindowsconsqlserver:'T201 T03 T05 T98',windowsserverconsqlserver:'T201 T03 T05 T98',variasorganizaciones:'M A16',variasempresas:'M A16',multiplesorganizaciones:'M A16',multiplesempresas:'M A16',
 aplicacionesmultiempresa:'M A16',aplicacionmultiempresa:'M A16',saasmultiempresa:'M A16 U28',multitenants:'M A16',multiorganizaciones:'M A16',
 servidorwindows:'T201 T03 T05',servidorlinux:'T01 T02',linuxubuntu:'T132 T01',servidorubuntu:'T132 T01 T02',servidorweb:'A01 A05 U07 U10 U30',
 sqlserverdeveloper:'T98',sqlserverstandard:'T98',sqlserverenterprise:'T98',microsoftsqlserverexpress:'T98',microsoftsqlserverdeveloper:'T98',
 microsoftwindowsserver:'T201 T03 T05',microsoftwindows:'T03',sqlserverlinux:'T98 T01',nginxphp:'T06 T10',nginxphpfpm:'T06 T10 T11',
 windowsserverconsqlserver:'T201 T03 T05 T98',firewallwindows:'T203',macosfirewall:'T225',oracle:'T97',
 server:'U06 U07 U10 U16 U17 U21 U26 U27 U30 L'
}
Object.assign(extraAliases,{
  filtracionentreorganizaciones:'M G03 D18 X22',fugadedatos:'X21 X22 L04',perdidadelogs:'E85 L08',sqlpublico:'B01 N02',correofraudulento:'T47 E01 E03',firewalllinux:'N05',incidenteot:'E31 E32 U33',seguridadindustrial:'E31 E32',seguridadmovil:'E76 A12',seguridadcloud:'E106 E107',suplantaciondeidentidad:'E02 E06',
  autenticacionmultifactor:'U13 E66',ciberseguridad:'U01 U02 U04 U33 G13',respuestaaincidentes:'U33 L G11 X41 X42',
 entra:'T88',entraid:'T88',azuread:'T88',m365:'T318 T319',office365:'T318 T319',exchange:'T319',correoempresarial:'T47 E69',gmailcorporativo:'T322',
 siem:'E84 E85 E86 G11',soc:'E84 E85 E86 E88 G11',soar:'E88 E90 G07',registros:'L G11',accesosnoautorizados:'L02 G11 U33 X41',incidente:'U33 L G11 X41 X42',
 fraude:'E01 E02 E03',ingenieriasocial:'E03 E04 E06',suplantacion:'E02 E06',formacion:'E11 E12 E13',amenazainterna:'E16 E17 E18',
 ot:'E31 E32 E33',ics:'E31 E32 E33',plc:'E33',scada:'E31 E32',seguridadfisica:'E24 E25 E26',firmware:'E39 E40',tpm:'T290',
 ddos:'E46 E47 E48',kms:'E54 E58',pki:'E55 E59',hsm:'E54 E56',vault:'T307',passkey:'E61',mfa:'U13 E66',sbom:'E99 E100',vex:'E102',psirt:'E136 E137 E139',
 moviles:'A12 E76',movil:'A12 E76',byod:'X19 E78',forense:'E129 E130 E131',gobierno:'E144 E145',mlops:'E121 E123 E125',finetuning:'E122',automatizacion:'G07 E120',
 exportaciones:'A18 X21 X22',soporteexterno:'X50',invitaciones:'A17',suscripciones:'A15',archivos:'A04',escritorio:'A13',chat:'A08 A19',salud:'X33 X34',
 anonimizar:'X35 X36',asesoria:'X49 X50',retencion:'U20',ransomware:'X45 X46 L G11 U33 X41',ia:'I G06 G07 G08',ai:'I G06 G07 G08'
})
for(const x of data.areas)for(const word of [x.name,x.mode])extraAliases[fold(word)]=x.profiles.join(' ')
for(const play of data.incidents)extraAliases[fold('IR-'+play.id)]=play.profiles
const names=new Map(),catalog=new Map(groups.map(g=>[g.code,g]))
for(const g of groups)for(const key of [fold(g.name),fold(g.code)])if(!names.has(key))names.set(key,g)
function recognize(term){
 const exact=fold(term)
 if(names.has(exact)||Object.hasOwn(aliases,exact)||Object.hasOwn(extraAliases,exact))return exact
 let base=term.trim()
 if(/^php\s*[-/]?\s*v?\d+(?:\.\d+)*(?:\s*[- ]?\s*fpm)$/i.test(base))return 'phpfpm'
 base=base.replace(/[\s/]+v?\d+(?:\.\d+)*(?:\s+(?:LTS|Pro|Enterprise|Home|Standard|Datacenter|Developer|Express|Server|Edition|Core|Ultimate))*$/i,'')
 if(/^(?:nginx|php|php-fpm|mysql|postgresql|win|windows|ubuntu|debian|node\.js)v?\d+(?:\.\d+)*$/i.test(base))base=base.replace(/v?\d+(?:\.\d+)*$/i,'')
 return fold(base)
}
const fullPortControls=['SEC-U07-02','SEC-T06-01','SEC-N01-03','SEC-T25-08','SEC-R09-06']
function plan(mode,terms,agendaId=''){
 assert(Array.isArray(terms)&&terms.every(x=>typeof x==='string'),'Lista de productos requerida')
 terms=terms.flatMap(t=>t.split(/[,;+]/)).map(t=>t.trim()).filter(Boolean)
 mode=mode.split(',').map(x=>x.trim()).join(',')
 const job=agendaId?data.calendar.find(j=>j.id===agendaId):null
 assert(!agendaId||job,'Frecuencia desconocida')
 const chosen=Array.from(new Set(mode.split(',')))
 if(job&&!chosen.includes(job.mode))chosen.push(job.mode)
 if(chosen.includes('pre-deploy')&&!chosen.includes('release-review'))chosen.push('release-review')
 const set=new Set(),unknown=[],reasons={},edges=[];let source='base'
 function add(codes){
  for(const code of codes.split(' ').filter(Boolean)){
   const list=code.length===1?groups.filter(g=>g.code[0]===code):[catalog.get(code)]
   for(const g of list){
    assert(g,'Perfil desconocido '+code)
    if(!set.has(g.code))reasons[g.code]=source
    set.add(g.code);if(source!==g.code)edges.push([source,g.code])
   }
  }
 }
 add('U01 U02 U34 U35')
 for(const m of chosen){assert(Object.hasOwn(modes,m),'Modo no reconocido');source='modo '+m;add(routes[m]?.profiles||presets[m])}
 for(const j of data.calendar)if(chosen.includes(j.mode)||j.mode==='360'&&chosen.includes('deep')){
  source='agenda '+j.id;add(j.profiles)
 }
 const supplements={
  '360':'G13',deep:'G13',web:'A04 A17',api:'A07 A08',incident:'G11 X41 X42 E84 E129',monitor:'G11 E85',learn:'G14',ai:'G06 G07 G08 X38',versions:'E91 E92 E95 G12',cloud:'E106 E107 E108',privacy:'X21 X22 X35 X36',compliance:'G13 E144',report:'G13',verify:'G14','third-party':'X48 X49 X50','pre-deploy':'E99 E101',backup:'X45 X46 X47'
 }
 for(const m of chosen)if(supplements[m]){source='complemento '+m;add(supplements[m])}
 for(const term of terms){
  source='entrada '+term
  const key=recognize(term),g=names.get(key)
  if(g)add(g.code)
  if(Object.hasOwn(extraAliases,key))add(extraAliases[key])
  else if(Object.hasOwn(aliases,key))add(aliases[key])
  else if(!g&&Object.hasOwn(data.families,term))add(term)
  else if(!g){unknown.push(term);add('X58 U24 U25 U26 U28 U30')}
 }


 const links={T06:'U07 U10 U30 L01',T10:'U26 U27 A05',T11:'T10',T16:'T10 A01',T17:'T16 A14',T26:'T25',T27:'T25',T25:'U07 U24',T39:'A09 U15',T42:'A10',A06:'A16',T29:'T28',T14:'T13'}
 Object.assign(links,{
  L02:'G11',L07:'G11',L08:'E85',I01:'G06 G07 X38',I04:'G08',I10:'G14',T46:'X51 E46',T47:'X17',T90:'T47 X17 E69',T88:'E62 E66',
  T318:'T319 T88',T322:'T90',T137:'S12',T138:'S12',T139:'S12',T48:'S12',T199:'X33 X34',T200:'X19',
  T196:'A14 A15 X31 X32',T197:'A14 A15 X31 X32',T198:'A14 A15 X31 X32',T161:'I07 E123',T167:'E114 E115',T168:'E114 E115',
  A19:'A08',A12:'X19 E76',A13:'D10',A18:'X21 X22',X21:'X22',U28:'X48 X49 X50',U27:'X39 X40',U25:'X39 X40 G12',U37:'E106 E107',
  D10:'A13',X52:'X51',T30:'E106 E107',T31:'E106 E107',T32:'E106 E107',T35:'E99',T36:'E99',T245:'E39',
  T363:'A14 A15',T364:'X21 X22',T171:'X21 X22',T172:'X21 X22',T326:'A12',T327:'A12',T10:'U26 U27 A05',T06:'U07 U10 U27 U30 L01',T07:'U07 U10 U27 U30 L01',
  E61:'E66',E121:'I07',E84:'G11',E46:'X51',E144:'G13',E129:'X41',E136:'X42'
 })
 for(const code of set){source=code;const linked=catalog.get(code).links;if(linked)add(linked);if(links[code])add(links[code]);if(code.startsWith('T'))add('U25 U26 U30');if(chosen.some(m=>['360','deep','server','linux-security','windows-security','macos-security'].includes(m))){if(code==='T03')add('T05');if(code==='T01')add('T02');if(code==='T135')add('N09')}
 if((chosen.includes('360')||chosen.includes('deep'))&&['A01','A05','A06'].includes(code))add('D01 D02 D19 D20');if(chosen.some(m=>m==='360'||m==='deep')){if(code==='I01')add('G05 G10');if(code==='M01')add('G03')}
 if(code==='U37')add('U06 U16');if(code==='U21'&&chosen.includes('360'))add('U22 X45');if(code==='U18'&&chosen.includes('360'))add('U19 U20')}
 const deferred=chosen.includes('360')?groups.filter(g=>/^[UL]/.test(g.code)&&!set.has(g.code)).map(g=>g.code):[]
 const selected=all.filter(c=>set.has(c.group))
 const gates=new Set(chosen.flatMap(m=>routes[m]?.checks||[]))
 for(const a of data.areas)for(const id of routes[a.mode].checks)if(set.has(id.split('-')[1]))gates.add(id)
 if(chosen.includes('incident')){
  for(const id of ['SEC-U33-01','SEC-U33-03','SEC-U33-05','SEC-U33-06','SEC-G11-01','SEC-X41-01','SEC-L09-01','SEC-R14-03','SEC-G10-03','SEC-G09-05','SEC-I03-01','SEC-L08-01','SEC-U22-01','SEC-E129-01'])if(set.has(id.split('-')[1]))gates.add(id)
 }
 for(const c of selected)if(c.group.startsWith('M'))gates.add(c.id)
 if(set.has('N02'))gates.add('SEC-N02-03')
 if(set.has('B01'))gates.add('SEC-B01-03')
 for(const id of fullPortControls)if(set.has(id.split('-')[1]))gates.add(id)
 const involved=[...set].map(k=>catalog.get(k)),areas=[...new Set(involved.map(g=>g.area).filter(Boolean))]
 const active=departments.filter(d=>d.transversal||involved.some(g=>g.department===d.id))
 const readiness={inputs:terms.length,technologies:[...set].filter(k=>k.startsWith('T')).length,withoutProfile:unknown.length,deferred:deferred.length,evidence:'PENDIENTE DE INVENTARIO',currentSources:'SIN CONTRASTAR'}
 return {version:data.version,mode,areas,agendaId,appliedModes:chosen,terms,unknown,departments:active.map(d=>d.id),gates:[...gates],handoff:chosen.filter(m=>routes[m]).map(m=>routes[m].output),readiness,reasons,edges,deferred,preparation:!terms.length||unknown.length?'INVENTARIO INCOMPLETO':'PERFILES RECONOCIDOS · verificar evidencias',profiles:[...set],experts:[...new Set([...selected.map(c=>c.expert),...active.map(d=>d.director),...involved.flatMap(g=>g.team),'32','42','79','80'])],count:selected.length,selected}
}
const knowledge=require('./knowledge.cjs'),response=require('./cierre.cjs')
const {crisis}=require('./incidentes.cjs')
const comparison=require('./comparison.cjs'),ops=require('./ops.cjs'),supervisor=require('./supervisor.cjs')
function report(input){
 const {project,date,assets}=input
 assert(!input.catalogVersion||input.catalogVersion===data.version,'Conciliar catálogo antes de importar otra versión');assert(typeof project==='string'&&project.trim()&&/^\d{4}-\d\d-\d\d$/.test(date)&&new Date(date).toISOString().slice(0,10)===date&&Array.isArray(assets)&&assets.length,'Proyecto, fecha ISO y activos obligatorios')
 const rows=[],unknown=[],ids=new Set(),scope=[];const graph=ops.graph(assets)
 for(const a of assets){
  assert(typeof a.id==='string'&&/^[\w.-]+$/.test(a.id)&&!ids.has(a.id)&&Array.isArray(a.terms),'Activo inválido o duplicado')
  ids.add(a.id)
  const job=a.agendaId?data.calendar.find(j=>j.id===a.agendaId):null
  const effective=a.mode||job?.mode||'360'
  const production=['production','produccion'].includes(fold(a.environment||''))&&[...effective.split(','),job?.mode||''].some(k=>['360','deep'].includes(k.trim()))
  const p=plan(effective,production&&a.terms.some(x=>x.trim())?[...a.terms,'produccion']:a.terms,a.agendaId),map=new Map()
  assert(!a.minLevel||/^L[1-5]$/.test(a.minLevel),'Nivel mínimo inválido')
  const exclusions=Object.entries(a.exclusions||{});for(const [k,v] of exclusions)assert(p.deferred.includes(k)&&typeof v==='string'&&v.trim(),'Exclusión de perfil inválida')
  p.deferred=p.deferred.filter(k=>!Object.hasOwn(a.exclusions||{},k))
  const context=comparison.identity(a,p)
  scope.push({asset:a.id,...context,areas:p.areas,agendaId:p.agendaId,appliedModes:p.appliedModes,minLevel:a.minLevel||null,gates:p.gates,departments:p.departments,mode:p.mode,exclusions,profiles:p.profiles,deferred:p.deferred,preparation:p.preparation})
  assert(Array.isArray(a.results||[]),'Resultados inválidos')
  unknown.push(...p.unknown.map(t=>[a.id,t]))
  for(const item of a.results||[]){
   assert(!map.has(item.id)&&p.selected.some(c=>c.id===item.id),'ID fuera de alcance o repetido '+item.id)
   assert(['OK','FALLO','PARCIAL','NA','NV','PENDIENTE'].includes(item.state),'Estado inválido')
   const has=k=>typeof item[k]==='string'&&item[k].replace(/\p{Cf}/gu,'').trim()
   assert(has('reason'),'Falta justificación')
   if(['OK','FALLO','PARCIAL'].includes(item.state))assert(has('ref')&&has('observed')&&/^\d{4}-\d\d-\d\d$/.test(item.observed)&&new Date(item.observed).toISOString().slice(0,10)===item.observed&&item.observed<=date,'Evidencia fechada requerida')
   if(['FALLO','PARCIAL'].includes(item.state))assert(/^P[0-5]$/.test(item.priority)&&has('action')&&has('owner')&&has('verify'),'Faltan prioridad, acción, propietario o verificación')
   if(item.state==='NA'&&p.gates.includes(item.id))assert(has('ref')&&ops.iso(item.observed)&&item.observed<=date&&(!a.environment||item.environment===a.environment),'Exclusión esencial sin referencia fechada')
   map.set(item.id,item)
  }
  for(const c of p.selected){
   const item=map.get(c.id)||{state:'PENDIENTE'}
   rows.push({...ops.review(item,a,date,c.minimum),scopeEnvironment:context.environment,evidenceInstanceId:item.instanceId??null,evidenceAssetVersion:item.assetVersion??null,instanceId:context.instanceId,assetVersion:context.assetVersion,id:c.id,asset:a.id,department:experts[Number(c.expert)-1].department,dimension:knowledge.dimension(c),criterion:c.criterion})
  }
 }
 const count=(...states)=>rows.filter(r=>states.includes(r.state)).length,applicable=rows.length-count('NA'),checked=count('OK','FALLO','PARCIAL')
 const pct=(n,d)=>d?+(100*n/d).toFixed(2):null
 const nv=count('NV'),unreviewed=count('PENDIENTE'),urgent=rows.filter(r=>['FALLO','PARCIAL'].includes(r.originalState||r.state)&&['P0','P1'].includes(r.priority)).length
 response.attach(rows)
 const oversight=supervisor.assess(scope,rows,departments,fullPortControls)
 for(const a of assets){assert(Array.isArray(a.criticalObjections||[]),'Objeciones inválidas');for(const issue of a.criticalObjections||[]){assert(typeof issue==='string'&&issue.trim(),'Objeción sin justificar');oversight.objections.push({asset:a.id,id:'MANUAL',state:'ABIERTA',reason:issue})}}
 const assigned=rows.filter(x=>x.protocol)
 oversight.responseTeams=assigned.length?departments.filter(d=>d.transversal).map(d=>({id:d.id,name:d.name,findings:assigned.length,roles:[...new Set(assigned.flatMap(x=>x.protocol.equipo).filter(k=>d.members.includes(k)))]})):[]
 const blocked=oversight.objections.length>0||oversight.alerts.length>0||urgent>0
 const decision=blocked?'BLOQUEADO · revisar prioridades, política y garantías esenciales':scope.some(x=>x.deferred.length||x.preparation.startsWith('INVENTARIO'))||unknown.length||nv||unreviewed||!checked?'INCOMPLETO · no acredita aptitud':'REVISIÓN HUMANA REQUERIDA'
 return {...oversight,project,date,graph,scope,historyReviewed:false,metrics:ops.metrics(rows),version:data.version,unknown,applicable,checked,nv,unreviewed,excluded:count('NA'),passed:count('OK'),decision,coverage:pct(checked,applicable),conformity:pct(count('OK'),checked),pending:count('NV','PENDIENTE'),failed:count('FALLO'),partial:count('PARCIAL'),urgent,rows}
}
const diff=comparison.diff
function proposal(x){
 for(const k of ['id','source','lesson','before','after','test','negative','rollback'])assert(typeof x[k]==='string'&&x[k].trim(),'Falta '+k)
 assert(/^SEC-LEARN-\d{4,}$/.test(x.id)&&x.before!==x.after,'ID o cambio inválido')
 return {id:x.id,version:data.version,source:x.source,lesson:x.lesson,before:x.before,after:x.after,test:x.test,negative:x.negative,rollback:x.rollback,status:'PENDIENTE DE AUTORIZACIÓN',applied:false}
}
function remediationHTML(r,esc){
 const affected=r.rows.filter(x=>x.protocol)
 if(!affected.length)return ''
 return '<h2>Protocolos propuestos</h2><p>'+r.responseTeams.map(t=>esc(t.id+' · '+t.name)).join(' / ')+'</p><p>Separar recomendaciones y hechos. Antes de intervenir se requiere una decisión específica del responsable.</p>'+affected.map(x=>'<details><summary>'+esc(x.asset+' · '+x.id+' · '+(x.state==='NV'?'Revalidar el antecedente':x.priority))+'</summary>'+Object.entries(x.protocol).filter(([k,v])=>typeof v==='string'&&!['id','criterio','área','perfil','origen','estrategia'].includes(k)).map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join('')+'</details>').join('')
}
function dashboard(r){
 const esc=s=>String(s??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const keys=['asset','scopeEnvironment','instanceId','assetVersion','id','requiredLevel','level','ref','observed','criterion','state','priority','owner','reason','action','verify']
 const table=xs=>'<table><tr>'+['Activo','Entorno','Instancia','Versión del activo','Control','Mínimo','Nivel','Evidencia','Fecha','Criterio','Estado','Prioridad','Responsable','Motivo','Acción','Verificación'].map(t=>'<th>'+t+'</th>').join('')+'</tr>'+xs.map(x=>'<tr>'+keys.map(k=>'<td>'+esc(x[k])+'</td>').join('')+'</tr>').join('')+'</table>'
 return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; style-src &#39;unsafe-inline&#39;"><title>Security Studio</title><style>body{font:16px/1.5 system-ui;color:#15393b;margin:4%}header{background:#11373c;color:white;padding:2em;border-radius:14px}header b{color:#a3f0cb}table{border-collapse:collapse;font-size:14px}td,th{padding:10px;text-align:left;border-bottom:1px solid #ccc}th{background:#e5f4ed}article,details{overflow:auto}summary{cursor:pointer;padding:1em}</style><header>SECURITY STUDIO · '+esc(r.date)+' · Catálogo '+esc(r.version)+'<h1>'+esc(r.project)+'</h1><b>'+esc(r.decision)+'</b><p>Instantánea sin historial. Contrastar las revisiones anteriores antes de decidir un cierre.</p><p>Cobertura '+(r.coverage===null?'sin dato':r.coverage+' %')+' · '+r.checked+' de '+r.applicable+' aplicables · '+r.urgent+' P0/P1 · '+r.failed+' fallos · '+r.partial+' parciales · '+r.nv+' sin verificar · '+r.unreviewed+' pendientes · '+r.excluded+' excluidos</p>Productos sin ficha — '+esc(r.unknown.map(t=>t.join(' / ')).join(', ')||'Ninguno declarado')+'</header>'+supervisor.html(r,esc)+remediationHTML(r,esc)+ops.summary(r)+'<h2>Hallazgos y vacíos documentados</h2><article>'+table(r.rows.filter(x=>['FALLO','PARCIAL','NV'].includes(x.state)))+'</article><details><summary>Todos los controles seleccionados</summary>'+table(r.rows)+'</details></html>'
}
async function main([cmd,...args]){
 const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')),[a,b]=args
 let out
 if(cmd==='avisos')out=require('./avisos.cjs').notices(read(a))
 else if(cmd==='calidad')out=require('./calidad.cjs').audit(data,plan,a?read(a):{})
 else if(cmd==='incidentes')out=data.incidents
 else if(cmd==='incidente'){
  const input=a?.endsWith('.json')?read(a):{type:a}
  const guidance=crisis(data,input)
  const p=plan('incident',['IR-'+guidance.scenario,...args.slice(1)])
  out={...guidance,profiles:p.profiles,unknown:p.unknown,gates:p.gates,controlCount:p.count}
 }
 else if(cmd==='cartera'){const reports=args.map(f=>report(read(f)));console.log(ops.portfolio(reports));return}
 else if(cmd==='preparacion'){const p=plan(a||'360',args.slice(1));out={state:p.preparation,...p.readiness,unknown:p.unknown,experts:p.experts.length,departments:p.departments,gates:p.gates,handoff:p.handoff,pendingScope:p.deferred}}
 else if(cmd==='pdf'){assert(a&&b,'Especifica revisión y destino PDF nuevo');const result=require('node:child_process').spawnSync(process.env.SECURITY_STUDIO_PYTHON||(process.platform==='win32'?'python':'python3'),[path.join(__dirname,'pdf.py'),path.resolve(b)],{input:JSON.stringify(report(read(a))),encoding:'utf8',env:{...process.env,PYTHONUTF8:'1'},windowsHide:true});if(result.status!==0)throw Error(result.stderr||'Requiere Python con ReportLab');console.log(result.stdout);return}
 else if(cmd==='departamentos')out=departments.filter(d=>!a||d.id===a||fold(d.name).includes(fold(a)))
 else if(cmd==='agenda')out=(a?supervisor.due(data.calendar,read(a)):data.calendar).map(j=>({...j,appliedProfiles:plan(j.mode,[],j.id).profiles}))
 else if(cmd==='turno'){const j=data.calendar.find(j=>j.id===a);assert(j,'Frecuencia desconocida');out=plan(j.mode,args.slice(1),j.id)}
 else if(cmd==='ciclo')out=routes
 else if(cmd==='supervisar'){const reports=args.map(f=>report(read(f))),r=reports.at(-1);assert(r,'Se requiere una instantánea');const oversight=reports.length>1?response.track(reports):null;out={project:r.project,date:r.date,decision:oversight?.decision||r.decision,holds:oversight?.holds||[],historyReviewed:Boolean(oversight),teams:r.teams,responseTeams:r.responseTeams,alerts:r.alerts,objections:r.objections,executionAuthorized:false}}
 else if(cmd==='protocolo')out=response.lookup(a)
 else if(cmd==='respuesta')out=response.queue(report(read(a)))
 else if(cmd==='seguimiento')out=response.track(args.map(f=>report(read(f))))
 else if(cmd==='ficha'){const g=groups.find(g=>g.controls.some(c=>c.id===a));assert(g,'Control desconocido');out=knowledge.ficha(data,g,g.controls.find(c=>c.id===a))}
 else if(cmd==='casos')out=knowledge.cases(data).filter(x=>!a||fold(JSON.stringify(x)).includes(fold(a)))
 else if(cmd==='marcos')out=data.frameworks.filter(x=>!a||fold(x.name).includes(fold(a)))
 else if(cmd==='balance')out=ops.balance(report(read(a)))
 else if(cmd==='impacto')out=ops.impact(ops.graph(read(a).assets),b)
 else if(cmd==='historico'){console.log(ops.history(args.map(f=>report(read(f)))));return}
 else if(cmd==='fuentes')out=await require('./feeds.cjs').run(a)
 else if(cmd==='vigencia')out=require('./feeds.cjs').status(read(a),b)
 else if(cmd==='plan')out=plan(a||'360',args.slice(1))
 else if(cmd==='buscar')out=all.filter(c=>fold(Object.values(c).join(' ')).includes(fold(args.join(' '))))
 else if(cmd==='expertos')out=experts
 else if(cmd==='informe')out=report(read(a))
 else if(cmd==='comparar')out=diff(report(read(a)),report(read(b)))
 else if(cmd==='aprender')out=proposal(read(a))
 else if(cmd==='html'){console.log(dashboard(report(read(a))));return}
 else if(cmd==='csv'){
 const r=report(read(a)),rows=r.rows.map(x=>({...x,project:r.project,date:r.date,catalogVersion:r.version,environment:x.scopeEnvironment,evidenceEnvironment:x.environment})),keys=['project','date','catalogVersion','asset','environment','instanceId','assetVersion','id','criterion','state','level','requiredLevel','reason','ref','observed','evidenceEnvironment','evidenceInstanceId','evidenceAssetVersion','priority','owner','action','verify']
 const quote=v=>'"'+String(v??'').replace(/^\s*[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"'
 console.log([keys,...rows.map(r=>keys.map(k=>r[k]))].map(row=>row.map(quote).join(',')).join('\r\n'));return
 }else throw Error('Uso: node scripts/studio.cjs avisos|calidad|incidente|incidentes|plan|departamentos|ciclo|agenda|turno|supervisar|preparacion|buscar|expertos|informe|comparar|csv|html|pdf|cartera|historico|balance|impacto|aprender|fuentes|vigencia|marcos|casos|ficha|protocolo|respuesta|seguimiento')
 console.log(JSON.stringify(out,null,2))
}
if(require.main===module)main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={plan,report,diff,proposal,all,dashboard}
