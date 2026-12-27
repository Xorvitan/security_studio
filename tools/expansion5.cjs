const assert=require('node:assert/strict')
const urls=require('./fuentes5.json')
const id=n=>String(n).padStart(2,'0')
const descriptions=[
 ['Seguridad humana y fraude','Verificar la solicitud por un canal conocido antes de tramitarla','Revalidar el mandato, retirar delegaciones caducadas y confirmar al titular por el canal registrado','08 09 15'],
 ['Seguridad física, hardware y OT','Limitar la revisión a inventarios y actas autorizadas por los responsables físicos y de planta','Remitir al personal habilitado la decisión de retorno y pedir evidencia de recuperación aislada antes de normalizar','05 06 15'],
 ['SOC e inteligencia defensiva','Relacionar hechos, prioridad, ventana de observación y responsable de guardia','Reanudar la observación con fuentes verificadas y comprobar que el aviso llega al responsable sin divulgar datos','11 13 15'],
 ['Identidad y gestión criptográfica','Separar custodia, decisión de acceso, uso y retirada por consumidor','Comprobar el acceso legítimo y la denegación tras la revocación en una réplica sin exponer claves','08 09 16'],
 ['Seguridad empresarial y cloud','Acreditar límites del proveedor, identidad del cliente y responsabilidad compartida','Verificar que la reversión conserva la separación entre clientes y no restablece permisos retirados','02 03 10'],
 ['Gobierno y resiliencia corporativa','Relacionar cada decisión con impacto, umbral acordado y autoridad presupuestaria','Reabrir el riesgo al cambiar el impacto, revisar la tolerancia con dirección y contrastar el plan alternativo','01 04 12']
]
const frameworks=[
 ['NIST SP 800-53 Rev. 5',0,'Seguridad física y personal','E09 E24 U11'],
 ['NIST SP 800-82 Rev. 3',1,'Entornos industriales','E31 E32 E33'],
 ['NIST SP 800-193',2,'Resiliencia de firmware','E39 E40 E41'],
 ['NIST SP 800-61 Rev. 3',3,'Respuesta y custodia','E84 E129 L09'],
 ['NIST SP 800-216',4,'Recepción y triaje de reportes','E136 E137 E139'],
 ['NIST SP 800-57 parte 1',5,'Ciclo de vida de claves','E54 E56 E60'],
 ['NIST SP 800-63B-4',6,'Autenticación y recuperación','E61 E63 E66'],
 ['NIST SP 800-207',7,'Zero Trust','E62 E64 U17'],
 ['CISA SCuBA para Microsoft 365',8,'Entorno corporativo de correo','T318 T319 T88'],
 ['CISA SCuBA para Google Workspace',9,'Gestión de cuentas y aplicaciones','T90 T322 X17'],
 ['NIST AI RMF',10,'Gobierno del ciclo de modelos','E121 E124 E125'],
 ['CSA Cloud Controls Matrix',20,'Responsabilidad compartida','U37 E106 E107']
]
module.exports=function(groups,experts,lines,deps,routes,modes){
 const techSources={},areas=[],base=groups.length
 const category=Object.fromEntries(descriptions.map(([name,method,recovery,peers],i)=>{
  const d={id:id(i+17),name,method,recovery,peers:peers.split(' '),members:[]}
  deps.push(d);return [d.id,d]
 }))
 let nt=250,ne=0
 const blocks=f=>lines(f).join('\n').split(/^#/m).slice(1).map(l=>l.trim().split('\n'))
 const tests=new Map(blocks('pruebas5').map(([key,...list])=>[key,list]))
 for(const [header,...entries] of blocks('areas5')){
  const [name,mode,dep,strategy,related,source,evidence,block]=header.split('|')
  const d=category[dep],part=entries.map(x=>x.split('|')),roles=[],profiles=[],tech=[]
  const exercise=tests.get(mode)
  assert(d&&urls[source]&&exercise?.length===8,mode)
  for(const [label,rule] of part.filter(x=>x.length===2)){
   const number=id(experts.length+1)
   const e={id:number,name:label.replace(/^\d /,''),rule:rule+'.',department:dep}
   d.members.push(number);roles.push(e);experts.push(e)
  }
  roles.forEach((e,i)=>e.peer=roles[(i+1)%roles.length].id)
  const baseLinks=related.split(' ').flatMap(k=>k.length===1?groups.slice(0,base).filter(x=>x.code[0]===k).map(x=>x.code):[k])
  for(const [tag,focus,expected] of part.filter(x=>x.length===3)){
   const [,plus,index,title]=tag.match(/^(\+?)(\d) (.+)$/)
   const code=plus?'T'+id(++nt):'E'+id(++ne)
   const who=roles[+index]
   assert(who&&focus&&expected,tag)
   const g={code,name:title,area:mode,discipline:name,focus,expected,stop:block,expert:who.id,department:dep,links:baseLinks.join(' '),family:plus?name:'',evidence:evidence+' · '+title+' · '+focus}
   if(plus){tech.push(code);g.links+=' '+profiles[0]}else profiles.push(code)
   const checks=[['3','resultado exigido','Corregir la desviación respecto al criterio aprobado y acreditar que '+expected],...exercise.map(l=>[l[0],...l.slice(2).split('|')]),['4','contraste de aceptación','Repetir una verificación aislada con el caso esperado y otro que incumpla la condición. Detener la decisión si no se distinguen']]
   g.controls=checks.map(([level,axis,step],i)=>{
    const criterion=title+' · '+(i===0?expected:axis+' — '+focus)
    const action=step+' en el ámbito de «'+title+'» ('+focus+')'
    const acceptance=i===9?'Comparar dos expedientes ficticios del mismo ámbito, uno conforme y otro adverso. El criterio decisivo es que '+expected:
      'Contrastar «'+axis+'» con la prueba de '+focus+' antes y después. Confirmar que '+expected
    return {id:'SEC-'+code+'-'+id(i+1),criterion,origin:'especialidad',minimum:'L'+level,response:{key:strategy,action,acceptance,source:'perfil y criterio'}}
   })
   groups.push(g)
   techSources[code]=urls[source]
  }
  assert.equal(tech.length+profiles.length,15,mode)
  const a={mode,name,dep,profiles,tech,evidence,block,source:urls[source],members:roles.map(r=>r.id)}
  areas.push(a)
  const checks=profiles.slice(0,2).map(k=>'SEC-'+k+'-01')
  modes[mode]=name
  routes[mode]={name,profiles:profiles.join(' '),checks,phase:'Contrastar '+evidence+'.',output:'Documentar alcance, propietario y decisión. Escalar si se observa '+block+'.'}
 }
 for(const dep of Object.values(category)){
  const a=areas.filter(x=>x.dep===dep.id)
  dep.director=dep.members[0]
  dep.profiles=a.flatMap(x=>x.profiles).join(' ')
  dep.evidence=a.map(x=>x.evidence).join('. ')
  dep.block=a.map(x=>x.block).join('. ')
  dep.example='Contrastar dos expedientes de '+a[0].name+', uno con evidencia vigente y otro de una instancia distinta. El segundo queda sin verificar.'
  dep.metric='Criterios verificados sobre aplicables en '+dep.name
 }
 for(const [mode,name,profiles,checks,output] of [
  ['exposure-review','Revisión de exposición declarada','U07 N01 N02 N03 B01 N10 N12 X51 E46','N02-03 B01-03','Separar escucha, regla, publicación y alcance demostrado mediante exportaciones administrativas.'],
  ['knowledge-review','Auditoría del conocimiento','X53 X54 X55 X56 X57 X58 X59 X60 G13 G14 I10','X56-01 G14-01','Revisar omisiones, contradicciones, vigencia y regresiones. Conservar propuestas pendientes hasta su aprobación.']
 ]){modes[mode]=name;routes[mode]={name,profiles,checks:checks.split(' ').map(k=>'SEC-'+k),phase:'Conciliar evidencia declarada y alcance autorizado.',output}}
 Object.assign(techSources,{E62:urls[7],T322:urls[9],T90:urls[9],T349:urls[12],T350:urls[13],T351:urls[21]})
 const additions=frameworks.map(([name,n,scope,codes])=>({name,url:urls[n],scope,codes:codes.split(' '),evidence:groups.find(g=>g.code===codes.split(' ')[0]).evidence}))
 assert.equal(nt,400);assert.equal(ne,150);assert.equal(areas.length,20)
 return {areas,techSources,additions}
}
