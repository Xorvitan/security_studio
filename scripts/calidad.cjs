// Auditoría local. Las etiquetas son declaraciones del evaluador, jamás órdenes.
const {iso}=require('./ops.cjs'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const contract=require('../references/seleccion.json')
const ok=(b,m)=>{if(!b)throw Error(m)}
function integrity(){
 const root=path.resolve(__dirname,'..'),file=path.join(root,'references/integridad.json')
 if(!fs.existsSync(file))return ['MANIFIESTO AUSENTE']
 const m=JSON.parse(fs.readFileSync(file,'utf8'))
 if(!m||typeof m!=='object'||Array.isArray(m)||Object.keys(m).length<250)return ['MANIFIESTO INCOMPLETO']
 const errors=[]
 for(const [key,hash] of Object.entries(m)){
  if(!/^[a-zA-Z0-9._/-]+$/.test(key)||key.includes('..')||key.startsWith('/')){errors.push('REFERENCIA NO VÁLIDA');continue}
  try{
   const target=fs.realpathSync(path.join(root,key))
   if(!target.startsWith(fs.realpathSync(root)+path.sep)||crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex')!==hash)errors.push(key)
  }catch{errors.push(key)}
 }
 return errors
}
function audit(d,plan,input={}){
 const when=input.date||new Date().toISOString().slice(0,10)
 ok(iso(when),'Requiere fecha ISO')
 for(const k of ['contracts','reviews','labels','decisions','lessons'])ok(input[k]===undefined||Array.isArray(input[k]),'Lista inválida '+k)
 const missing=[],unknown=[],reachable=new Set(),origins={},expired=[],conflicts=[],proposals=[]
 for(const m of Object.keys(d.modes))for(const code of plan(m,[]).profiles)reachable.add(code)
 for(const g of d.groups){
  if(g.code.startsWith('T'))for(const k of plan('360',[g.name]).profiles)reachable.add(k)
  for(const c of g.controls)origins[c.response.source]=(origins[c.response.source]||0)+1
 }
 const checks=[...contract,...(input.contracts||[])]
 for(const [index,c] of checks.entries()){
  ok(Array.isArray(c.required),'Perfiles requeridos ausentes')
  const p=plan(c.mode,c.terms)
  if(p.unknown.length)unknown.push({index,total:p.unknown.length,propose:'X58'})
  const absent=c.required.filter(k=>!p.profiles.includes(k))
  if(absent.length)missing.push({index,absent})
 }
 const map=new Map(),references=new Set(d.groups.flatMap(g=>g.controls.map(c=>c.id)))
 for(const [index,r] of (input.decisions||[]).entries()){
  ok(references.has(r.control)&&['OK','FALLO','PARCIAL','NA','NV'].includes(r.state)&&[r.instance,r.environment,r.version].every(s=>typeof s==='string'&&s.trim())&&iso(r.observed),'Decisión sin ámbito suficiente')
  const key=JSON.stringify([r.control,r.instance,r.environment,r.version,r.observed])
  if(map.has(key)&&map.get(key)!==r.state)conflicts.push({index,control:r.control,state:'NV'})
  map.set(key,r.state)
 }
 const reviews=[{checked:d.edition,days:90},...(input.reviews||[])]
 for(const [i,r] of reviews.entries())if(!iso(r.checked)||r.checked>when||!Number.isInteger(r.days)||r.days<1||Date.parse(when)-Date.parse(r.checked)>86400000*r.days)expired.push(i===0?'CATÁLOGO':'FUENTE-'+i)
 const counts={TP:0,TN:0,FP:0,FN:0,NV:0}
 for(const test of input.labels||[]){
  ok([true,false].includes(test.expected)&&[true,false,null].includes(test.observed),'Se requieren etiquetas booleanas o resultado nulo')
  counts[test.observed===null?'NV':test.observed?test.expected?'TP':'FP':test.expected?'FN':'TN']++
 }
 for(const [index,l] of (input.lessons||[]).entries()){
  ok(references.has(l.control)&&typeof l.ref==='string'&&/^[\w.-]{2,64}$/.test(l.ref),'Usar un ID y una referencia opaca')
  proposals.push({index,control:l.control,state:'PENDIENTE DE AUTORIZACIÓN',next:'Usar aprender con ejemplo ficticio, caso benigno, evidencia ausente, responsable y retorno. No importar el incidente real.'})
 }
 const orphan=d.groups.filter(g=>!reachable.has(g.code)).map(g=>g.code)
 const integrityErrors=integrity()
 const review=missing.length+unknown.length+expired.length+orphan.length+conflicts.length+counts.FP+counts.FN+counts.NV+integrityErrors.length
 return {version:d.version,date:when,selectionContracts:checks.length,missing,orphan,unknown,expired,conflicts,origins,counts,proposals,integrityErrors,
 status:review?'REVISAR DESVIACIONES':'SIN DESVIACIONES EN LAS PRUEBAS APORTADAS',
 limitations:'El manifiesto local detecta diferencias respecto a la copia distribuida. No autentica al editor. Las contradicciones requieren decisiones estructuradas del mismo ámbito. Verificar contenidos y fuentes manualmente.',executionAuthorized:false,applied:false}
}
module.exports={audit,integrity}
