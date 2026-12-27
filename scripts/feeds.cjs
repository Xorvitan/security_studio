// Solo metadatos de soporte publicados. No transmite inventarios ni consulta URL del usuario.
const {iso}=require('./ops.cjs')
const sources={
 dotnet:'https://dotnetcli.blob.core.windows.net/dotnet/release-metadata/releases-index.json',
 node:'https://raw.githubusercontent.com/nodejs/Release/main/schedule.json',
 kev:'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'
}
function parse(k,x){
 let items
 if(k==='dotnet')items=x['releases-index'].map(y=>({branch:y['channel-version'],latest:y['latest-release'],until:y['eol-date']}))
 if(k==='node')items=Object.entries(x).map(([branch,y])=>({branch,until:y.end,start:y.start}))
 if(k==='kev'&&Array.isArray(x.vulnerabilities)&&x.vulnerabilities.length===x.count&&x.count>0&&x.catalogVersion){
 const records=x.vulnerabilities.map(v=>({id:v.cveID,added:v.dateAdded}))
 if(records.some(v=>!/^CVE-\d{4}-\d{4,}$/.test(v.id)||!iso(v.added))||new Set(records.map(r=>r.id)).size!==records.length)throw Error('Referencias KEV no válidas')
 items=[{catalog:x.catalogVersion,published:x.dateReleased,count:x.count,records}]
 }
 if(!items?.length||items.some(y=>k==='kev'?!y.published:!y.branch))throw Error('Esquema no reconocido')
 return items
}
async function run(name){
 const keys=name==='all'?Object.keys(sources):[name]
 if(!keys.every(k=>Object.hasOwn(sources,k)))throw Error('Indica dotnet, node, kev o all')
 return Promise.all(keys.map(async k=>{
 const url=sources[k],checked=new Date().toISOString().slice(0,10)
 try{
 const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(12000)})
 if(!res.ok)throw Error('HTTP '+res.status)
 const blocks=[];let size=0
 for await(const b of res.body){size+=b.length;if(size>12000000)throw Error('Tamaño inesperado');blocks.push(b)}
 return {k,url,checked,items:parse(k,JSON.parse(Buffer.concat(blocks).toString().replace(/^\uFEFF/,''))),state:'CONSULTADA'}
 }catch{process.exitCode=2;return {k,url,checked,state:'NO DISPONIBLE',items:[]}}
 }))
}
function status(rows,date=new Date().toISOString().slice(0,10)){
 if(!iso(date)||!Array.isArray(rows))throw Error('Fecha o caché inválida')
 return rows.map(x=>{const days=(Date.parse(date)-Date.parse(x.checked))/86400000
 const valid=iso(x.checked)&&Object.hasOwn(sources,x.k)&&sources[x.k]===x.url&&x.state==='CONSULTADA'&&Array.isArray(x.items)&&x.items.length&&days>=0
 return {source:x.k,date:x.checked,state:!valid?'SIN EVIDENCIA':days>(x.k==='kev'?1:7)?'REVISAR':'EN PLAZO',days}})
}
module.exports={run,status,parse}
