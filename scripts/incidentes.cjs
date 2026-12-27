// Función compartida con la interfaz. Solo interpreta metadatos declarados.
function crisis(data,input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Se requiere un expediente')
 if(input.kind==='guide'||Object.hasOwn(input,'scenario'))throw Error('Una guía no es un expediente. Usar el registro original con type y señales declaradas.')
 const flags=['activeHarm','humanSafety','ongoingDisclosure','criticalOutage','scopeUncertain','stop','confirmed','highImpact','recoveryTested','containmentResolved','monitoringStable','privacyReviewed','residualRiskReviewed','personalData']
 const invalid=flags.filter(k=>Object.hasOwn(input,k)&&typeof input[k]!=='boolean')
 const flag=k=>input[k]===true
 const tri=k=>input[k]===false?'no':flag(k)?'sí':'desconocido'
 const validTime=t=>typeof t==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(t)&&Number.isFinite(Date.parse(t))&&new Date(t).toISOString()===t.slice(0,-1)+'.000Z'
 const code=typeof input.type==='string'?input.type.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim().replace(/^ir-/,''):''
 const play=data.incidents.find(p=>p.id===code)||data.incidents.find(p=>p.id==='desconocido')
 const blocked=[],missing=[],outOfOrder=[],uncertain=play.id==='desconocido'
 const opaque=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.-]{1,63}$/.test(x)
 if(invalid.length)blocked.push('Se requieren valores booleanos en '+invalid.join(', '))
 const ambiguous=invalid.some(k=>['activeHarm','humanSafety','ongoingDisclosure','criticalOutage'].includes(k))
 const urgent=flag('activeHarm')||flag('humanSafety')||flag('ongoingDisclosure')||flag('criticalOutage')
 const priority=urgent||ambiguous?'P0':flag('scopeUncertain')||flag('confirmed')||flag('highImpact')||uncertain||['tenant','sql','ransomware','ot','salida','secreto','rag','cadena','acceso','ia'].includes(play.id)?'P1':'TRIAJE'
 const times=['detectedAt','assessedAt','containedAt','recoveredAt','reviewedAt']
 let latest=0
 for(const k of times){
  if(!validTime(input[k])){missing.push(k);continue}
  const when=Date.parse(input[k]);if(when>Date.now()||when<=latest)outOfOrder.push(k);latest=Math.max(latest,when)
 }
 for(const k of ['caseId','environment','instanceId','ownerId','operatorId','reviewerId'])if(!opaque(input[k]))missing.push(k)
 const proofs=['sourceRef','scopeRef','authorizationRef','containmentRef','rootCauseRef','recoveryRef','positiveRef','negativeRef','monitoringRef','handoffRef']
 const unique=new Set()
 for(const k of proofs){
  const v=input[k];if(!opaque(v)){missing.push(k);continue}
  if(unique.has(v.toLowerCase()))blocked.push('Referencia reutilizada en '+k)
  unique.add(v.toLowerCase())
 }
 if(urgent)blocked.push('Daño activo, exposición en curso, interrupción crítica o peligro personal')
 if(uncertain)blocked.push('Clasificar el incidente con el responsable')
 if(outOfOrder.length)blocked.push('Cronología incompatible en '+outOfOrder.join(', '))
 for(const k of ['activeHarm','ongoingDisclosure','criticalOutage','humanSafety','scopeUncertain','stop'])if(input[k]!==false)blocked.push('Descartar o resolver '+k)
 for(const k of ['confirmed','recoveryTested','containmentResolved','monitoringStable','privacyReviewed','residualRiskReviewed'])if(!flag(k))blocked.push('Falta acreditar '+k)
 if(missing.length)blocked.push('Expediente incompleto')
 if(opaque(input.reviewerId)&&opaque(input.operatorId)&&input.reviewerId.toLowerCase()===input.operatorId.toLowerCase())blocked.push('Revisor y operador coinciden')
 const privacy=input.personalData!==false||flag('ongoingDisclosure')||['tenant','salida','rag','correo','dispositivo'].includes(play.id)
 if(privacy&&!opaque(input.privacyDecisionRef)){missing.push('privacyDecisionRef');blocked.push('Falta decisión documentada de privacidad')}
 if(privacy&&opaque(input.privacyDecisionRef)&&unique.has(input.privacyDecisionRef.toLowerCase()))blocked.push('Decisión de privacidad reutilizada')
 if(play.id==='ot'&&!opaque(input.safetyRef)){missing.push('safetyRef');blocked.push('Falta validación de ingeniería de planta')}
 if(play.id==='ot'&&opaque(input.safetyRef)&&[...unique,String(input.privacyDecisionRef).toLowerCase()].includes(input.safetyRef.toLowerCase()))blocked.push('Aprobación de planta reutilizada')
 const stopped=flag('stop')||invalid.length>0||flag('humanSafety')||flag('scopeUncertain')||uncertain
 const candidate=blocked.length===0
 return {kind:'guide',catalogVersion:data.version,scenario:play.id,name:play.name,priority,confidence:flag('confirmed')?'CONFIRMACIÓN DECLARADA · contrastar':'SEÑAL SIN CONFIRMAR',
  first:flag('humanSafety')||play.id==='ot'&&urgent?'Priorizar seguridad de personas. Escalar al responsable presencial y al servicio de emergencia que corresponda. No operar equipos.':ambiguous?'DETENER la intervención. P0 por precaución ante un formato inválido. Confirmar inmediatamente el peligro con el responsable por un canal seguro. No hay daño acreditado por ese campo.':stopped?'DETENER la intervención. Escalar de inmediato al responsable y confirmar información y seguridad antes de continuar.':candidate?'Presentar el expediente a revisión de cierre. No reactivar contención por defecto.':play.id==='ot'?'Escalar a ingeniería de planta para valoración. No operar equipos.':priority==='P0'?'Escalar ahora al responsable de incidente por un canal conocido. Preservar evidencia en paralelo sin retrasar la protección.':priority==='P1'?'Escalar de inmediato para valoración humana y preservar referencias. No esperar al ciclo de parches.':'Asignar triaje y confirmar impacto, alcance y periodo. Escalar inmediatamente si hay riesgo activo.',
  owner:play.owner,signal:play.signal,preserve:play.preserve,alternative:play.alternative,containmentProposal:stopped?'Detener cualquier propuesta que dependa del alcance dudoso. Delimitar titulares, instancias y flujos con el responsable. Preservar y escalar en paralelo.':candidate?'Revisar retirada y efectos residuales de la contención registrada.':play.contain,stopCondition:play.stop,recoveryTest:play.test,
  privacy:privacy?'Pedir al responsable de privacidad valoración de riesgo, jurisdicción, hora de conocimiento y plazos aplicables. Preparar decisión documentada sin enviar avisos.':'Mantener la justificación de ausencia de datos personales y reconsiderar si cambia el alcance.',
  followUp:'Acordar hora UTC del próximo parte, suplente, público autorizado y criterio de escalado. Revisar causa, efectos secundarios y recurrencia. Incorporar el caso minimizado a regresión previa aprobación.',
  timeline:times.map(k=>[k,validTime(input[k])?input[k]:null]),personalData:tri('personalData'),missing,blocked,decision:blocked.length?'MANTENER ABIERTO':'PROPONER REVISIÓN HUMANA DE CIERRE',
  controls:play.profiles.split(' '),executionAuthorized:false,communicationAuthorized:false,closed:false}
}
if(typeof module!=='undefined')module.exports={crisis}
