const fs=require('node:fs')
module.exports=function(groups,experts,lines,write,modes){
 const deps=[...require('./departamentos.json'),...require('./respuesta-areas.json')],routes={}
 const pad=i=>String(i).padStart(2,'0')
 let family,evidence,shared,links,n=200
 function create(code,name,expert,proof,items,fam='',link=''){
 const controls=items.map((criterion,i)=>({id:'SEC-'+code+'-'+pad(i+1),criterion:(fam?name+' · ':'')+criterion,origin:fam?(i<5?'producto':'familia'):'perfil'}))
 groups.push({code,name,expert,evidence:proof,controls,family:fam,links:link})
 }
 for(const l of lines('plataformas')){
 const [tag,a,b,d]=l.split('|')
 if(tag.startsWith('#')){family=tag.slice(1);links=a;evidence=b;shared=d.split(';');continue}
 const [expert,...parts]=tag.split(' '),name=parts.join(' ')
 create('T'+(++n),name,expert,evidence+' de '+name,[...a.split(';'),...shared],family,links)
 }
 const nums={}
 for(const l of lines('protocolos')){
 const [tag,name,proof,items]=l.split('|'),k=tag[0]
 create(k+pad(nums[k]=(nums[k]||0)+1),name,tag.slice(1),proof,items.split(';'))
 }
 for(const l of lines('ciclo')){
 const [mode,name,profiles,checks,phase,output]=l.split('|')
 modes[mode]=name;routes[mode]={name,profiles,checks:checks.split(' ').map(k=>'SEC-'+k),phase,output}
 }
 const expansion=require('./expansion5.cjs')(groups,experts,lines,deps,routes,modes)
 const mapped=new Map()
 for(const d of deps)for(const id of d.members){
 if(mapped.has(id))throw Error('Doble asignación '+id)
 mapped.set(id,d.id)
 }
 for(const e of experts){
 e.department=mapped.get(e.id)
 if(!e.department||!mapped.has(e.peer))throw Error('Responsable ausente '+e.id)
 }
 const byId=k=>groups.find(g=>g.code===k)
 function link(keys,values){
 for(const k of keys.split(' ')){const g=byId(k)
 if(!g)throw Error(k)
 g.links=Array.from(new Set([...(g.links||'').split(' '),...values.split(' ')].filter(v=>v&&v!==k))).join(' ')
 }}
 link('U07','U06 N01 N02 N03')
 link('N01 N02 N03 N04 N05 N06 N07 N08 N09 N10 N11 N12','U07')
 link('T03','U07 S01 N04 T203 S03')
 link('T201','S02 T03')
 link('T04 T204','S04 T03')
 link('T202 T240','S03')
 link('T05 T02','N09 U07')
 link('T01','U07 S05 S06 N05')
 link('T135','U07 S07 S08 N06')
 link('T30 T31 T32 T121 T122 T123 T125 T126 T127 T128 T129 T130 T48 T137 T138 T139 T140','U07')
 link('T25 T26 T27 T28 T29','N12')
 link('T06 T07 T08 T09 T207 T46 T146 T147 T148 T149','N10')
 link('T43 T141 T142 T143','N11')
 link('T181 T182 T183 T184 T185','U07 X14')
 link('T181 T182 T183','B08')
 link('T19 T20 T21 T22 T23 T96 T97 T98 T99 T100 T101 T102 T103 T104 T105 T106 T107 T108 T109 T110 T123','B01 B04 B05')
 link('T19 T20 T96 T97 T98 T99','B02')
 link('T21 T22 T23 T100 T102 T103 T104 T105 T107 T108 T109 T110','B03')
 link('T101 T107 T108','B06')
 link('T33 T34','B07')
 link('B01 B02 B03 B04 B06 B07 B08','U07')
 link('T24 T44 T45 T151 T152 T153 T154 T155','U07 N09')
 link('T241 T242 T243','N07')
 link('T244 T245','N08')
 link('T246 T247 T248','S11')
 link('T234 T235 T238 T239','S09')
 link('T236 T237','S09 S10 G05 G10')
 link('T249 T250','U07')
 link('I02','G09')
 link('R09','N12')
 link('G03','M01 M03 M10')
 for(const g of groups){
 g.department=mapped.get(g.expert)
 for(const k of g.links.split(' ').filter(Boolean))if(!byId(k))throw Error('Perfil ausente '+k)
 }
 const responses=require('./resolver.cjs')(groups,lines)
 fs.mkdirSync('references/departments',{recursive:true})
 for(const d of deps){
 const dir=experts[+d.director-1]
 const members=d.members.map(id=>'- ['+id+' · '+experts[+id-1].name+'](../specialists/'+id+'.md) · '+experts[+id-1].rule).join('\n')
 const blocks=groups.filter(g=>g.department===d.id)
 d.controls=blocks.length*10
 d.supported=d.transversal?groups.length*10:d.controls
 const guide=['# '+d.id+' · '+d.name,'Dirección · '+dir.name+' ('+dir.id+'). La dirección coordina y registra objeciones sin otorgar permisos.','## Recorrido',d.method,'Perfiles de entrada · '+d.profiles+'. Activa solo las tecnologías presentes y deriva las dependencias a los departamentos indicados.','## Equipo',members,'## Evidencia y decisión',d.evidence+'. Para recomendar continuar exige evidencia vigente por garantía aplicable, alcance completo y revisión humana.','Motivo de bloqueo · '+d.block+'. Registra la objeción, el responsable y la prueba de cierre. No compenses una objeción crítica con una votación.','Ejercicio de contraste · '+d.example,'Indicador · '+d.metric+'. Informa numerador, denominador y periodo. Sin registros suficientes declara NV.','## Biblioteca por responsabilidad',d.transversal?'Acompaña los 8.000 criterios según el hallazgo. Consulta [respuesta y cierre](../respuesta.md) y el [índice de criterios](../controls/indice.md).':blocks.map(g=>'- ['+g.code+' · '+g.name+'](../specialists/'+g.expert+'.md) · '+g.evidence).join('\n'),'## Recuperación y nueva verificación',d.recovery,'## Entrega y mantenimiento','Contraste con '+d.peers.map(id=>'['+deps[+id-1].name+']('+id+'.md)').join(', ')+'. Para cada discrepancia entrega ID, observación fechada, impacto, condición de cierre y límites.','Aplica [método](../metodo.md), [supervisión](../v3.md) y [autorización](../autorizacion.md). Al cerrar, registra falsos positivos, deriva y omisiones, prepara una prueba sintética y sigue [aprendizaje](../aprendizaje.md).']
 write('references/departments/'+d.id+'.md',guide.join('\n\n')+'\n')
 }
 write('references/departments/indice.md','# Departamentos\n\n'+deps.map(d=>'- ['+d.id+' · '+d.name+']('+d.id+'.md) · '+d.members.length+' perspectivas · '+d.supported+(d.transversal?' criterios compartidos':' criterios')).join('\n'))
 return {departments:deps,routes,responses,...expansion}
}
