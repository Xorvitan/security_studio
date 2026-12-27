module.exports=(groups,lines)=>{
 let family,links,evidence,shared,n=50
 for(const l of lines('tecnologias')){
 const [tag,a,b,d]=l.split('|')
 if(tag.startsWith('#')){family=tag.slice(1);links=a;evidence=b;shared=d.split(';');continue}
 const expert=tag.slice(0,2),name=tag.slice(3),code='T'+(++n)
 groups.push({code,name,expert,family,links,evidence:evidence+' de '+name,controls:[...a.split(';'),...shared].map((x,i)=>({id:'SEC-'+code+'-'+String(i+1).padStart(2,'0'),criterion:name+' · '+x,origin:i<3?'producto':'familia'}))})
 }
 lines('ampliacion').forEach((l,i)=>{
 const [expert,name,evidence,criteria]=l.split('|'),code='X'+String(i+1).padStart(2,'0')
 groups.push({code,name,evidence,expert,controls:criteria.split(';').map((criterion,j)=>({criterion,id:'SEC-'+code+'-'+String(j+1).padStart(2,'0')}))})
 })
 const byName=Object.fromEntries(groups.map(g=>[g.name,g.code]))
 const extra={'.NET':'X02 NuGet','ASP.NET Core':'X01 .NET A02 A03','Entity Framework Core':'X03 X04 .NET','Npgsql':'T19 X03','SSO propio':'A11 U16',Zitadel:'U16','Cliente de mensajería':'X27 X28 X29 X30 T49',React:'X05 X06',Vite:'X05',systemd:'X12','AWS Lightsail':'X11 T30',EC2:'X11 T30',Ubuntu:'T01 X12',Debian:'T01',Tailscale:'X15',LiteLLM:'X52 I06','Open WebUI':'I05',Stripe:'A14 X31',PayPal:'A14 X31',Redsys:'A14 X31',Intune:'X18 X20',Caddy:'U07 U10 L01',Nginx:'U07 U10 L01',PostgreSQL:'U21 U22',Docker:'U07 U24',Kubernetes:'X07',GitHub:'U31',Nextcloud:'X14',S3:'U21',Correo:'X17',Virtualización:'X13',Redis:'U20',Keycloak:'A10',WordPress:'T10 A01'}
 for(const g of groups){
 let arr=(extra[g.name]||'').replace('Entity Framework Core','X03').split(' ').filter(Boolean).map(t=>byName[t]||t)
 if(g.family==='Conectividad y borde')arr.push('X16')
 if(g.family==='Mensajería asíncrona')arr.push('X09','X10')
 if(g.family==='Documentos y almacenamiento')arr.push('X14')
 if(g.name==='Intune')arr.push('X18','X20')
 if(g.family==='Conversaciones')arr.push('X28')
 if(g.family==='Búsqueda y vectores')g.links=g.links.replace('M06 ','')
 g.links=[...new Set([...(g.links||'').split(' ').filter(Boolean),...arr])].join(' ')
 }
}
