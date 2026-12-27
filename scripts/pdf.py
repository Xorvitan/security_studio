"""Genera un informe local sin recursos externos. Recibe JSON de studio.cjs por stdin."""
import sys,json,io,reportlab
from pathlib import Path
from html import escape
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.platypus import CondPageBreak,KeepTogether,SimpleDocTemplate,Paragraph,Table,TableStyle,Spacer,LongTable
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
r=json.loads(sys.stdin.buffer.read())
target=Path(sys.argv[1]).resolve()
if target.suffix.lower()!='.pdf' or Path(__file__).resolve().parents[1] in target.parents:
    sys.exit('Elige un PDF nuevo fuera del paquete')
# La misma tipografía y paginación en las tres plataformas.
font,bold='NormalSS','BoldSS'
for name,file in [(font,'Vera.ttf'),(bold,'VeraBd.ttf')]:
    source=Path(reportlab.__file__).resolve().parent/'fonts'/file
    if not source.is_file():
        sys.exit('Se necesita una instalación de ReportLab con las fuentes Vera')
    pdfmetrics.registerFont(TTFont(name,str(source)))
buf=io.BytesIO()
doc=SimpleDocTemplate(buf,author='Security Studio',creator='Security Studio',pagesize=A4,leftMargin=40,rightMargin=40,topMargin=60,bottomMargin=50,title='Security Studio | Informe de revisión')
story=[]
navy='#163B42'
def p(x,size=9,heavy=False,color=navy):
    return Paragraph(escape(str(x)),ParagraphStyle('ss',fontName=bold if heavy else font,fontSize=size,leading=size*1.35,textColor=colors.HexColor(color),splitLongWords=True))
def heading(s):
    story.extend([Spacer(1,11),p(s,13,True),Spacer(1,5)])
def grid(head,widths,rows):
    data=[[p(x,8.5,True,'#FFFFFF') for x in head]]+[[p(x,8.5) for x in row] for row in rows]
    if len(data)==1:story.append(p('Sin entradas documentadas.'));return
    t=LongTable(data,colWidths=widths,repeatRows=1,splitInRow=1)
    t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor(navy)),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.HexColor('#EEF6F4'),colors.white]),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),4),('BOTTOMPADDING',(0,0),(-1,-1),4)]))
    story.append(t)
def frame(c,d):
    c.setFillColor(colors.HexColor('#007362'));c.rect(40,804,515,2,fill=1,stroke=0)
    c.setFont(bold,9);c.drawString(40,814,'SECURITY STUDIO   /   '+r['version']);c.drawRightString(555,814,r['date'])
    c.setFont(font,8);c.drawString(40,28,'Uso interno   /   Evidencias declaradas por el evaluador');c.drawRightString(555,28,str(d.page))
story.extend([p(r['project'],22,True),p(r['decision'],12,True,'#935019'),Spacer(1,9)])
pct='Sin dato' if r['coverage'] is None else str(r['coverage'])+' %'
story.append(p(f"Cobertura de la selección {pct} · {r['checked']} de {r['applicable']} controles aplicables. No mide la seguridad del sistema. Instantánea sin historial. Contrastar las revisiones anteriores antes de decidir un cierre.",10))
heading('Resultado de la revisión')
grid(['Conformes','Parciales','Fallos','Sin verificar','Pendientes','Excluidos','P0/P1'],[80,72,60,90,80,68,65],[[r[x] for x in ('passed','partial','failed','nv','unreviewed','excluded','urgent')]])
heading('Cobertura por dimensión')
grid(['Dimensión','Evaluados','Aplicables','Cobertura'],[218,93,97,107],[[m['name'],m['checked'],m['total'],str(m['coverage'])+' %' if m['coverage'] is not None else 'Sin selección'] for m in r['metrics']['dimensions']])
story.extend([Spacer(1,6),p('   /   '.join(m['level']+' · '+str(m['checked']) for m in r['metrics']['levels'])),p('L1 documentación · L2 configuración · L3 operación · L4 prueba aislada · L5 seguimiento')])
heading('Alcance y dependencias')
grid(['Activo','Entorno','Instancia / versión','Perfiles','Comunes por decidir','Preparación'],[70,76,80,48,137,104],[[x['asset'],x.get('environment') or 'Sin declarar',' / '.join(v for v in [x.get('instanceId'),x.get('assetVersion')] if v) or 'Sin declarar',len(x['profiles']),', '.join(x['deferred']) or 'Sin diferidos',x['preparation']] for x in r['scope']])
story.append(p('Tecnologías sin ficha: '+(', '.join(a+' / '+b for a,b in r['unknown']) or 'ninguna declarada')))
story.append(p('Dependencias: '+(', '.join(a+' depende de '+b for a,b in r['graph']['edges']) or 'sin relaciones declaradas')))
story.append(CondPageBreak(168))
heading('Supervisión por departamento')
grid(['Departamento','Evaluados','Brechas','Objeciones'],[265,88,76,86],[[t['id']+' · '+t['name'],str(t['checked'])+' / '+str(t['total']),t['failed'],t['objections']] for t in r['teams']])
story.extend([Spacer(1,6),p('El dictamen no autoriza acciones. Las garantías esenciales sin acreditar bloquean la recomendación de continuar.')])
if r.get('responseTeams'):
    heading('Coordinación de la respuesta')
    for team in r['responseTeams']:story.append(p(team['id']+' · '+team['name']+' · '+str(team['findings'])+' hallazgos compartidos'))
if r['alerts']:
    heading('Alertas de política de red')
    for alert in r['alerts']:story.append(p(alert['asset']+' · '+alert['id']+' · '+alert['message']))
if r['objections']:
    story.append(CondPageBreak(90))
    heading('Objeciones esenciales')
    grid(['Activo','Criterio','Estado','Motivo'],[85,93,76,261],[[o['asset'],o['id'],o['state'],o['reason']] for o in r['objections']])
story.append(CondPageBreak(160))
heading('Decisiones, pruebas y acciones')
rows=sorted([x for x in r['rows'] if x.get('reason')],key=lambda x:x.get('priority','Z'))
for x in rows:
    index=len(story)
    story.extend([Spacer(1,7),p(x['asset']+' / '+x['id']+' / '+x['state']+' '+x.get('priority',''),10,True,'#00695F'),p(x['criterion']),p(x['reason'])])
    for key,label in [('scopeEnvironment','Entorno del activo'),('environment','Entorno de evidencia'),('evidenceInstanceId','Instancia declarada en la evidencia'),('evidenceAssetVersion','Versión de evidencia'),('requiredLevel','Mínimo'),('level','Nivel'),('ref','Referencia'),('observed','Fecha'),('owner','Responsable'),('action','Acción'),('target','Plazo'),('rollback','Reversión'),('verify','Verificación')]:
        if x.get(key):story.append(p(label+' · '+str(x[key])))
    if x.get('protocol'):
        story.append(Spacer(1,5))
        story.append(p('Protocolo propuesto · '+x['id']+' · requiere revisión y autorización',10,True,'#00695F'))
        if x.get('reviewFlag'):story.append(p('Revalidar el antecedente antes de atribuir un fallo actual.'))
        for key in ['causas','descarte','impacto','contención','temporal','definitiva','dependencias','riesgos','parada','respaldo','reversión','contraste','verificación','prevención','aprendizaje']:
            story.append(p(key.capitalize()+' · '+x['protocol'][key]))
    story[index:]=[KeepTogether(story[index:])]
if not rows:story.append(p('No se han registrado decisiones.'))
story.append(CondPageBreak(215))
heading('Índice de pendientes por activo y perfil')
for x in r['scope']:
    pending=[y['id'][4:] for y in r['rows'] if y['asset']==x['asset'] and y['state']=='PENDIENTE']
    story.append(p(x['asset']+' · '+str(len(pending))+' pendientes',10,True))
    story.append(p('  /  '.join(g+' ('+str(sum(z.startswith(g+'-') for z in pending))+')' for g in x['profiles'] if any(z.startswith(g+'-') for z in pending)) or 'Sin pendientes'))
doc.build(story,onFirstPage=frame,onLaterPages=frame)
with target.open('xb') as f:f.write(buf.getvalue())
print(target)
