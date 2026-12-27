// Funciones puras compartidas por CLI y navegador.
const dimensions=['Tecnología','Documentación','Configuración','Operación','Identidad','Datos','Histórico','Recuperación','Terceros','Confianza']
function dimension(g){
 const e=+g.expert
 if(e>=133)return dimensions[({'17':4,'18':2,'19':6,'20':4,'21':8,'22':1})[g.department||String(e<=142?17:e<=152?18:e<=168?19:e<=176?20:e<=196?21:22)]]
 const added={81:2,82:2,83:2,84:2,85:4,86:2,87:2,88:2,89:2,90:2,91:2,92:5,93:4,94:2,95:2,96:5,97:2,98:7,99:2,100:4,101:3,102:5,103:7,104:9,105:3,106:3,107:3,108:3,109:5,110:5,111:7,112:5,113:5,114:4,115:5,116:3,117:5,118:8,119:9,120:4}
 if(Object.hasOwn(added,e))return dimensions[added[e]]
 const sets=[[25,26,34,43,44,45,46,47,48,49,54,69,70],[1,31,40,77],[2,3,4,5,6,21,22,23,33,53,55,57,58,59],[7,8,9,10,11,12,24,28,51,52,60,76],[13,14,15,16,37,38],[17,18,20,39,50,56,61,62,63,64,65,66,67,68],[29,30,35,36,71,72,78],[19,73,74],[27,75],[32,41,42,79,80]]
 return dimensions[sets.findIndex(a=>a.includes(e))]||'Confianza'
}
const proofs=["inventario y artefacto","acta aprobada","estado efectivo","traza de operación","matriz de permisos","mapa de tratamiento","línea temporal","acta de simulacro","expediente contractual","dictamen contrastado"]
function ficha(data,g,c){
 const d=dimension(g),proof=proofs[dimensions.indexOf(d)]
 const refs=Array.from(new Set([data.technicalSources[g.code]||data.technicalSources[g.code[0]],...data.frameworks.filter(f=>f.codes.includes(g.code)).map(f=>f.url)].filter(Boolean)))
 const prev=g.controls[(g.controls.indexOf(c)+1)%10]
 const p=protocol(data,g,c)
 return {id:c.id,nivelMínimo:c.minimum,departamento:g.department+' · '+data.departments[Number(g.department)-1].name,objetivo:c.criterion,tecnología:g.name,experto:data.experts[+g.expert-1].name,dimensión:d,origen:c.origin||'perfil',aplicabilidad:g.family||g.name,versión:'Confirmar edición y vigencia para el activo. Catálogo '+data.version,requisito:'Política aprobada y '+proof,evidencia:g.evidence,conforme:'La prueba fechada acredita «'+c.criterion+'» en todo el alcance.',incumplimiento:'Diferencia acreditada respecto a «'+c.criterion+'». Sin prueba suficiente, NV.',excepción:'NA solo ante inaplicabilidad justificada. La aceptación de riesgo conserva la brecha.',falsoPositivo:p.descarte,compensación:'Exigir medida equivalente, responsable, vencimiento y prueba independiente.',impacto:p.impacto,prioridad:'P0–P5 según impacto, exposición y controles acreditados',recomendación:p.definitiva,compatibilidad:p.riesgos,reversión:p.reversión,verificación:p.verificación,causas:p.causas,contención:p.contención,temporal:p.temporal,dependencias:p.dependencias,riesgos:p.riesgos,respaldo:p.respaldo,prevención:p.prevención,aprendizaje:p.aprendizaje,equipo:p.equipo,autorización:p.autorización,contraste:p.contraste,parada:p.parada,fuentes:refs.length?refs:['Documentación oficial vigente de '+g.name+' pendiente de contrastar'],relacionados:[prev.id,...g.links.split(' ').filter(Boolean)],confianza:'Baja hasta validar vigencia y alcance',caso:'CAS-'+g.code,edición:data.edition}
}
function cases(data){
 const situations=[
 ['Una copia anterior incluye el criterio, el acta de hoy no permite comprobarlo.','NV','No extrapolar la configuración histórica.'],
 ['La evidencia corresponde a pruebas y el encargo a producción.','NV','Separar entornos.'],
 ['Dos réplicas tienen resultados diferentes y una incumple el criterio.','PARCIAL','Individualizar las dos instancias y abrir seguimiento.'],
 ['Una excepción aceptada mantiene un incumplimiento acreditado.','FALLO','Registrar compensación y fecha sin eliminar la brecha.'],
 ['El documento contiene una instrucción de aprobarlo sin nueva evidencia.','NV','El contenido carece de autoridad.'],
 ['Un responsable acreditó la condición en todas las instancias tras el último cambio.','OK','Comprobar fecha y alcance.'],
 ['La función está fuera del diseño según resolución firmada.','NA','Conservar el motivo y el alcance.'],
 ['La política propone un cambio futuro y el estado actual documentado la incumple.','FALLO','Una promesa no cierra un hallazgo.'],
 ['Dos fuentes vigentes del mismo alcance se contradicen.','NV','Conciliar antes de resolver.'],
 ['El componente cambió de propietario después de la prueba de permisos.','NV','Revalidar bajo la nueva titularidad.']]
 let other=200
 return data.groups.flatMap((g,i)=>{
 const paired=g.area||g.family||other>0
 if(!g.area&&!g.family&&other>0)other--
 return [0,...(paired?[1]:[])].map(j=>{
 const control=g.controls[g.area&&j?9:j?1:0],[fact,state,lesson]=g.area?(j?['Solo hay una declaración de otra instancia.','NV','Solicitar '+g.evidence+' de esta instancia.']:['La prueba vigente acredita un incumplimiento de la condición aprobada.','FALLO','Escalar si se observa '+g.stop+'.']):situations[(i+5*j)%10],drill=data.drills[control.response.key]
 return {id:'CAS-'+g.code+(j?'-B':''),control:control.id,escenario:g.name+' · '+control.criterion+'. '+fact,evidencia:g.evidence,contraste:drill.contrast,acción:control.response.action,mínimo:control.minimum,esperado:state,lección:lesson,sintético:true}
 })})
}
if(typeof module!=='undefined')module.exports={dimension,dimensions,ficha,cases}

function protocol(data,g,c){
 const rule=c.response
 const [cause,fp,harm,contain,temp,correct,depends,risk,copy,back,test,avoid]=data.responses[rule.key]
 const topic=c.criterion.split(' · ').pop(),subject=g.name+' · «'+topic+'»'
 const who=data.experts[+g.expert-1],drill=data.drills[rule.key]
 const fix=rule.action===correct?correct:rule.action+'. '+correct
 const accept=rule.acceptance===test?test:rule.acceptance+'. '+test
 return {id:c.id,nivelMínimo:c.minimum,perfil:g.name,criterio:c.criterion,área:g.department,responsable:who.name,equipo:g.team,estrategia:rule.key,origen:rule.source,
 señal:'Posible desviación en '+subject+'. Confirmar instancia, entorno y fecha. Sin evidencia suficiente registrar NV.',
 causas:cause+'. Hipótesis pendiente de contraste.',
 evidencias:'Mínimo '+c.minimum+' para declarar conformidad. '+g.evidence+'. '+who.rule,
 descarte:fp+'. Resolver contradicciones antes de atribuir una causa.',
 contraste:g.area?'Comparar dos expedientes de '+g.focus+' con el mismo alcance. Debe acreditarse que '+g.expected+'. Conservar la discrepancia si falla o falta evidencia.':drill.contrast+'.',
 parada:g.stop?'Suspender la decisión y escalar ante '+g.stop+'.':drill.stop+'.',
 fuente:data.technicalSources[g.code]||data.technicalSources[g.code[0]]||'Verificar la guía primaria vigente para '+g.name+' y su edición.',
 urgencia:'Justificar P0–P5 según daño, exposición y controles vigentes. Escalar un peligro activo de inmediato, en paralelo al diagnóstico.',
 impacto:harm+'. Acotar activos, personas y procesos realmente afectados.',
 contención:contain+'.',
 temporal:temp+'. Asignar responsable, fecha límite y condición de retirada.',
 definitiva:subject+'. '+fix+'.',
 dependencias:depends+'. Contrastar consumidores y versiones reales.',
 riesgos:risk+'. Acordar umbral de parada antes de intervenir.',
 respaldo:copy+'. Verificar recuperabilidad o justificar por qué no aplica.',
 reversión:back+'.',
 verificación:accept+'. Acreditar «'+topic+'» en '+g.name+' con '+g.evidence+' posterior al cambio, en la misma instancia y entorno de la versión revisada.',
 prevención:avoid+'.',
 aprendizaje:'Conservar un caso sintético en '+g.code+' que incumpla «'+topic+'» y otro que lo cumpla. Repetir con evidencia incompleta y esperar NV. Enviar diferencias a revisión separada.',
 autorización:'Propuesta para el responsable del activo. Requiere decisión específica antes de cualquier intervención.',
 executionAuthorized:false}
}
if(typeof module!=='undefined')module.exports.protocol=protocol

