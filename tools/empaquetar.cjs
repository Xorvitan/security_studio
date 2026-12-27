const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib'),assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
const files=fs.readFileSync('tools/inventario.txt','utf8').trim().split(/\r?\n/).concat(Array.from({length:200},(_,i)=>'references/specialists/'+String(i+1).padStart(2,'0')+'.md'))
assert.deepEqual(require('../scripts/calidad.cjs').integrity(),[],'Se han modificado archivos después de compilar')
const version=fs.readFileSync('VERSION','utf8').trim()
assert(/^\d+\.\d+\.\d+$/.test(version)&&files.length>=150&&new Set(files).size===files.length)
const crcTable=Array.from({length:256},(_,i)=>{let n=i;for(let j=0;j<8;j++)n=n&1?(n>>>1)^0xedb88320:n>>>1;return n>>>0})
function crc(buf){let c=0xffffffff;for(const b of buf)c=(c>>>8)^crcTable[(c^b)&255];return (c^0xffffffff)>>>0}
function u(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
function w(n){const b=Buffer.alloc(2);b.writeUInt16LE(n);return b}
let offset=0
const entries=[],dir=[],cat=Buffer.concat
for(const f of files){
 assert(/^[a-zA-Z0-9._/-]+$/.test(f)&&!f.includes('..')&&!f.startsWith('/'))
 const name=Buffer.from('security-studio/'+f),raw=fs.readFileSync(f),compressed=z.deflateRawSync(raw)
 assert(raw.length>0&&z.inflateRawSync(compressed).equals(raw))
 const head=cat([w(20),w(2048),w(8),w(0),w(0x5821),u(crc(raw)),u(compressed.length),u(raw.length),w(name.length),w(0)])
 const entry=cat([u(0x04034b50),head,name,compressed])
 dir.push(cat([u(0x02014b50),w(0x0314),head,w(0),w(0),w(0),u((f.endsWith('.command')?0o100755:0o100644)*65536),u(offset),name]))
 entries.push(entry);offset+=entry.length
}
const index=cat(dir),zip=cat([...entries,index,u(0x06054b50),w(0),w(0),w(files.length),w(files.length),u(index.length),u(offset),w(0)])
// Validar los bytes definitivos antes de crear cualquier archivo de salida.
const check=require('node:child_process').spawnSync(process.env.SECURITY_STUDIO_PYTHON||(process.platform==='win32'?'python':'python3'),['-B',path.join(__dirname,'privacidad.py'),'-'],{input:zip,stdio:['pipe','inherit','inherit'],windowsHide:true})
if(check.error)throw check.error
if(check.status!==0)process.exit(1)
fs.mkdirSync('release',{recursive:true})
const dest='release/security-studio-'+version+'.zip',tmp=dest+'.'+process.pid+'.tmp'
fs.writeFileSync(tmp,zip,{flag:'wx'})
assert(fs.readFileSync(tmp).equals(zip))
const digest=require('node:crypto').createHash('sha256').update(zip).digest('hex')
fs.writeFileSync(tmp+'.sha256',digest+'  '+path.basename(dest)+'\n',{flag:'wx'})
fs.renameSync(tmp,dest)
fs.renameSync(tmp+'.sha256',dest+'.sha256')
console.log(dest,files.length,'archivos')
