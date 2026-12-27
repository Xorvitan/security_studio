# Ciclo de software y sistemas

Estos modos seleccionan un alcance inicial. El responsable revisa las garantías esenciales que se añaden por plataforma y documenta cualquier exclusión.

[Protocolo de coordinación](v3.md)

## Diseño seguro · secure-design

Antes de diseñar. Establece propietario, frontera, finalidad y garantías verificables por actor.

Perfiles iniciales · D01 D02 U03 U38 G02 G04

- SEC-D01-02 · recursos protegidos descritos
- SEC-D01-09 · criterio de aceptación medible
- SEC-D02-06 · fallo de dependencia previsto

## Desarrollo seguro · secure-development

Implementación. Entrega matriz de aceptación con evidencia por versión, incluidos errores y cancelación.

Perfiles iniciales · D A05 A16 G02 G04 U39

- SEC-D19-05 · rechazos observables
- SEC-D20-03 · prueba por garantía crítica

## Arquitectura de servicios · architecture-review

Diseño de arquitectura. Identifica dependencias críticas, zonas y responsabilidad por capa.

Perfiles iniciales · U03 U37 U38 D02 X07 X08 G04

- SEC-U03-01 · límites de confianza marcados
- SEC-U03-06 · zonas sensibles aisladas

## Acceso y autorización · authorization-review

Cambio de permisos. Documenta decisiones de servidor por identidad, estado, recurso y operación.

Perfiles iniciales · U11 U12 U13 U14 U16 A16 G01 G02

- SEC-G02-03 · recurso con titular
- SEC-G02-05 · estado permitido
- SEC-A16-09 · validación en servidor

## Aislamiento de organizaciones · tenant-isolation

Datos compartidos. Requiere pruebas con dos entidades ficticias, doble pertenencia, cambio de rol y baja.

Perfiles iniciales · M G03 A16 D18

- SEC-G03-01 · lectura separada
- SEC-G03-02 · actualización separada
- SEC-M10-10 · regresión tras despliegue superada

## Candidata de publicación · release-review

Antes de aprobar. Dictamina sobre la candidata exacta. Documenta qué impide publicarla.

Perfiles iniciales · R01 R02 R03 R04 R05 R06 R07 R14 D20 X44 U31

- SEC-R01-02 · versión candidata exacta
- SEC-R02-06 · pruebas del mismo commit
- SEC-R03-08 · procedencia verificable
- SEC-R07-02 · copia recuperable
- SEC-R14-03 · versión anterior disponible
- SEC-R14-07 · datos posteriores preservados

## Plan de despliegue · deployment-plan

Antes de cambiar. Entrega orden, ventana, copia, señales de parada y tratamiento de escrituras posteriores.

Perfiles iniciales · R01 R05 R06 R07 R09 R10 R11 R14 R15 U31

- SEC-R06-10 · recuperación probada
- SEC-R07-06 · escrituras durante cambio
- SEC-R11-07 · procedimiento de parada
- SEC-R14-03 · versión anterior disponible
- SEC-R14-07 · datos posteriores preservados

## Validación posterior · post-deploy

Después de publicar. Compara versión efectiva, permisos, datos, colas, integraciones y degradación.

Perfiles iniciales · R08 R12 R13 R16 P01 P04 X44

- SEC-R12-01 · versión en ejecución
- SEC-R12-04 · garantías de autorización
- SEC-R13-06 · trabajos caducados revisados
- SEC-R16-07 · desviaciones justificadas

## Reversión segura · rollback-plan

Ante degradación. Separa binario, configuración, esquema y datos. Recuperar una copia exige decisión independiente.

Perfiles iniciales · R14 R15 B05 U22

- SEC-R14-03 · versión anterior disponible
- SEC-R14-06 · esquema admite ambos
- SEC-R14-07 · datos posteriores preservados
- SEC-R15-02 · autorización distinta del rollback de binario
- SEC-R15-04 · escrituras posteriores contabilizadas

## Salud de producción · production-health

Operación diaria. Relaciona salud del proceso y flujo real de usuario con ventanas de observación.

Perfiles iniciales · P01 P02 P03 P04 P10 P11 P13 U32

- SEC-P01-03 · intervalo observado
- SEC-P04-04 · progreso funcional
- SEC-P11-02 · último éxito

## Mantenimiento preventivo · preventive-maintenance

Ventana periódica. Ordena tareas por criticidad, dependencia y capacidad de recuperación.

Perfiles iniciales · P U27 U32 X43

- SEC-P05-01 · estado de última copia
- SEC-P06-06 · pendientes de parche
- SEC-P12-08 · RTO medido

## Actualizaciones y parches · patch-management

Aviso o actualización. Compara rama y revisión del distribuidor con el proceso realmente activo.

Perfiles iniciales · P08 U24 U25 U26 U27 X39 X40 G12

- SEC-P08-02 · última consulta
- SEC-P08-09 · versión en ejecución
- SEC-G12-02 · versión efectiva

## Desviación de configuración · configuration-drift

Cambio de referencia. Diferencia un cambio aprobado de una desviación pendiente de aclaración.

Perfiles iniciales · P09 U30 X43 X44

- SEC-P09-01 · configuración aprobada
- SEC-P09-04 · cambio de recurso
- SEC-P09-06 · cambio autorizado

## Seguridad de Windows · windows-security

Sistema Windows. Revisa la función real, directiva efectiva, protección y alcance de cada servicio.

Perfiles iniciales · T03 T202 T203 S01 S03 N04 U06 U07

- SEC-S01-01 · edición con soporte acreditado
- SEC-N04-01 · perfil de red vigente
- SEC-N02-03 · accesibilidad externa acorde a política

## Seguridad de Linux · linux-security

Sistema Linux. Identifica distribución, kernel activo y gestor real del firewall antes de aplicar su ficha.

Perfiles iniciales · T01 S05 S06 N05 U06 U07

- SEC-S05-01 · versión de kernel activa
- SEC-N05-01 · autoridad de filtrado identificada
- SEC-N02-03 · accesibilidad externa acorde a política

## Seguridad de macOS · macos-security

Sistema Apple. Contrasta permisos por app y usuario, perfiles administrados y compartición.

Perfiles iniciales · T135 S07 S08 N06 U06 U07

- SEC-S07-02 · FileVault administrado
- SEC-S08-01 · acceso total al disco justificado
- SEC-N02-03 · accesibilidad externa acorde a política

## Firewall y exposición · firewall-review

Cambio de conectividad. Separa permiso, escucha y disponibilidad externa. No sondees sistemas.

Perfiles iniciales · N01 N02 N03 U06 U07

- SEC-N01-03 · puerto previsto por aplicación
- SEC-N02-03 · accesibilidad externa acorde a política
- SEC-N03-09 · ausencia de contradicción por familia

## Protección de bases de datos · database-security

Persistencia en red. Contrasta los consumidores autorizados y la evidencia del alcance de datos. Para archivos locales acota los controles de red.

Perfiles iniciales · B01 B04 B05 U06 U07 U21 U22

- SEC-B01-03 · acceso público limitado a excepción autorizada
- SEC-B01-07 · réplicas con política equivalente
- SEC-B05-02 · datos posteriores preservados

## Recuperación ante desastres · disaster-recovery

Continuidad. Mide pérdida y tiempo de restablecimiento con un simulacro aislado.

Perfiles iniciales · P11 P12 P16 U21 U22 U23 X45 X46 X47 B05

- SEC-P16-02 · origen fuera del host
- SEC-P12-08 · RTO medido
- SEC-B05-02 · datos posteriores preservados

## Estaciones de trabajo · workstation-security

Equipo de desarrollo. Distingue permisos del sistema, del IDE y de cada agente. Confirma la plataforma real.

Perfiles iniciales · S03 S09 S10 X18 X20 U06 U07

- SEC-S09-02 · claves de publicación separadas
- SEC-S10-01 · directorios expresamente permitidos
- SEC-N02-03 · accesibilidad externa acorde a política

## Ingeniería social y fraude · social-fraud

Contrastar acta de simulación y procedimiento de confirmación.. Documentar alcance, propietario y decisión. Escalar si se observa petición de dinero o acceso sin verificación independiente.

Perfiles iniciales · E01 E02 E03 E04 E05 E06 E07 E08

- SEC-E01-01 · Cambio de IBAN · la confirmación usa el contacto anterior al cambio
- SEC-E02-01 · Supuesta dirección ejecutiva · se conserva la doble aprobación pese a la urgencia

## Seguridad del personal · workforce-security

Contrastar matriz de puestos y actas minimizadas de alta, cambio y salida.. Documentar alcance, propietario y decisión. Escalar si se observa acceso vigente de una persona sin relación autorizada.

Perfiles iniciales · E09 E10 E11 E12 E13 E14 E15

- SEC-E09-01 · Alta de empleado · el responsable de puesto valida cada función solicitada
- SEC-E10-01 · Personal temporal · la vigencia del acceso no supera la autorización

## Amenazas internas · insider-risk

Contrastar expediente autorizado con contexto laboral minimizado.. Documentar alcance, propietario y decisión. Escalar si se observa extracción no justificada con impacto confirmado o investigación sin autorización.

Perfiles iniciales · E16 E17 E18 E19 E20 E21 E22 E23

- SEC-E16-01 · Consulta fuera de función · el caso conserva el permiso vigente y su justificación
- SEC-E17-01 · Exportación atípica · se descartan trabajos programados antes de escalar

## Seguridad física y ambiental · physical-security

Contrastar actas de mantenimiento y acceso físico sin planos sensibles.. Documentar alcance, propietario y decisión. Escalar si se observa peligro para personas o pérdida de suministro sin alternativa confirmada.

Perfiles iniciales · E24 E25 E26 E27 E28 E29 E30

- SEC-E24-01 · Sala de servidores · cada visita figura acompañada o autorizada
- SEC-E25-01 · Suministro eléctrico · las fuentes alternativas cubren la autonomía aprobada

## Seguridad industrial OT · ot-security

Contrastar inventario de ingeniería y actas de seguridad de proceso.. Documentar alcance, propietario y decisión. Escalar si se observa cambio que pueda afectar a la seguridad funcional o continuidad sin aval del operador.

Perfiles iniciales · E31 E32 E33 E34 E35 E36 E37 E38

- SEC-E31-01 · Seguridad funcional · la evaluación de seguridad está firmada por ingeniería competente
- SEC-E32-01 · Zonas y conductos OT · las conexiones entre zonas responden a un proceso autorizado

## Hardware y firmware · firmware-assurance

Contrastar inventario por modelo y acta de recuperación del fabricante.. Documentar alcance, propietario y decisión. Escalar si se observa firmware sin procedencia o recuperación incompatible con el modelo.

Perfiles iniciales · E39 E40 E41 E42 E43 E44 E45

- SEC-E39-01 · Cadena de arranque · la evidencia corresponde al último arranque autorizado
- SEC-E40-01 · Inventario de placas · la versión de firmware corresponde al modelo exacto

## Disponibilidad y DDoS · ddos-readiness

Contrastar serie de capacidad, contrato de protección y ejercicio de mesa.. Documentar alcance, propietario y decisión. Escalar si se observa saturación con impacto activo sin escalado o sin ruta de recuperación.

Perfiles iniciales · E46 E47 E48 E49 E50 E51 E52 E53

- SEC-E46-01 · Cobertura ante DDoS · se identifica qué puntos protege realmente el contrato
- SEC-E47-01 · Capacidad por organización · la saturación de un cliente no consume la reserva ajena

## Custodia de claves y PKI · key-management

Contrastar metadatos de custodia y actas de recuperación sin material secreto.. Documentar alcance, propietario y decisión. Escalar si se observa riesgo de pérdida de acceso a datos o uso de clave fuera de la autorización.

Perfiles iniciales · E54 E55 E56 E57 E58 E59 E60

- SEC-E54-01 · Inventario criptográfico · se conocen consumidor, finalidad y custodio
- SEC-E55-01 · Autoridades de certificación · el titular de emisión y sus límites están aprobados

## Identidad avanzada y Zero Trust · identity-assurance

Contrastar matriz de acceso y pruebas sintéticas de alta, recuperación y revocación.. Documentar alcance, propietario y decisión. Escalar si se observa identidad privilegiada sin procedimiento de recuperación o factor exigido por política.

Perfiles iniciales · E61 E62 E63 E64 E65 E66 E67 E68

- SEC-E61-01 · Passkeys · el alta se vincula a la cuenta verificada y al servicio previsto
- SEC-E62-01 · Zero Trust · cada permiso responde a identidad, contexto y sensibilidad del recurso

## Correo empresarial · enterprise-mail

Contrastar exportación administrativa de flujo, delegaciones y políticas de correo.. Documentar alcance, propietario y decisión. Escalar si se observa reenvío externo no autorizado o delegación persistente tras una baja.

Perfiles iniciales · E69 E70 E71 E72 E73 E74 E75

- SEC-E69-01 · Buzones compartidos · los miembros actuales corresponden a la función del buzón
- SEC-E70-01 · Reenvío automático · cada excepción tiene titular y fecha de expiración

## Seguridad móvil · mobile-platform

Contrastar informe de gestión de dispositivo y prueba aislada de la aplicación.. Documentar alcance, propietario y decisión. Escalar si se observa datos corporativos accesibles tras la retirada de autorización.

Perfiles iniciales · E76 E77 E78 E79 E80 E81 E82 E83

- SEC-E76-01 · Datos móviles sin conexión · el dato deja de estar disponible al vencer el plazo permitido
- SEC-E77-01 · Enlaces de aplicación · la acción comprueba la cuenta activa y el ámbito autorizado

## SOC y detección · soc-operations

Contrastar línea temporal de registros minimizados y pruebas de reglas con etiquetas conocidas.. Documentar alcance, propietario y decisión. Escalar si se observa pérdida de telemetría esencial o automatización sin límites de autorización.

Perfiles iniciales · E84 E85 E86 E87 E88 E89 E90

- SEC-E84-01 · Regla de correlación · se detecta el caso etiquetado y se distingue la actividad legítima
- SEC-E85-01 · Telemetría interrumpida · la ausencia de fuente genera una alerta distinta de ausencia de incidentes

## Inteligencia defensiva · advisory-review

Contrastar aviso fechado del editor y registro de edición efectiva del componente.. Documentar alcance, propietario y decisión. Escalar si se observa aviso crítico confirmado sin responsable o versión desconocida tratada como conforme.

Perfiles iniciales · E91 E92 E93 E94 E95 E96 E97 E98

- SEC-E91-01 · Procedencia del aviso · la fuente remite a la publicación primaria vigente
- SEC-E92-01 · Cobertura por distribución · se han tenido en cuenta correcciones incorporadas por el mantenedor

## Cadena de suministro de software · supply-chain

Contrastar manifiesto versionado del artefacto y declaración de procedencia.. Documentar alcance, propietario y decisión. Escalar si se observa componente crítico sin identidad o una declaración ajena a la versión entregada.

Perfiles iniciales · E99 E100 E101 E102 E103 E104 E105

- SEC-E99-01 · Inventario de entrega · el inventario corresponde al artefacto publicado y a su versión
- SEC-E100-01 · Dependencias indirectas · las omisiones o componentes sin versión quedan pendientes

## Seguridad cloud avanzada · cloud-governance

Contrastar exportación de políticas efectivas y jerarquía de recursos.. Documentar alcance, propietario y decisión. Escalar si se observa permisos administrativos o exposición pública sin propietario y aprobación.

Perfiles iniciales · E106 E107 E108 E109 E110 E111 E112 E113

- SEC-E106-01 · Límites entre cuentas · cada confianza externa tiene expediente y vencimiento
- SEC-E107-01 · Permisos heredados cloud · se incluyen restricciones superiores y excepciones del recurso

## Servicios SaaS · saas-assurance

Contrastar inventario de instancias, permisos, integraciones y evidencias de baja.. Documentar alcance, propietario y decisión. Escalar si se observa intercambio de información entre clientes o integración persistente sin autorización.

Perfiles iniciales · E114 E115 E116 E117 E118 E119 E120

- SEC-E114-01 · Instancia contratada · el servicio tiene propietario interno y administrador alternativo
- SEC-E115-01 · Aplicación conectada · cada alcance se justifica por una función vigente

## Seguridad del ciclo de modelos IA · model-assurance

Contrastar ficha de modelo, procedencia de datos y evaluación con conjuntos ficticios.. Documentar alcance, propietario y decisión. Escalar si se observa datos sin autorización para entrenamiento o pérdida de separación entre organizaciones.

Perfiles iniciales · E121 E122 E123 E124 E125 E126 E127 E128

- SEC-E121-01 · Conjuntos de entrenamiento · la finalidad cubre explícitamente el entrenamiento
- SEC-E122-01 · Ajuste fino · se autentica la procedencia y se excluyen datos ajenos al mandato

## Forense digital · forensic-readiness

Contrastar acta de custodia y línea temporal minimizada de evidencias autorizadas.. Documentar alcance, propietario y decisión. Escalar si se observa pérdida de integridad, mandato insuficiente o riesgo de alterar la evidencia original.

Perfiles iniciales · E129 E130 E131 E132 E133 E134 E135

- SEC-E129-01 · Preservación inicial · el original se conserva protegido sin intervención del agente
- SEC-E130-01 · Conciliación de relojes · la discrepancia entre relojes se refleja en las conclusiones

## Divulgación coordinada y PSIRT · disclosure

Contrastar ticket minimizado, acuse, decisión del propietario y comunicación aprobada.. Documentar alcance, propietario y decisión. Escalar si se observa reporte urgente sin asignación o divulgación externa sin autorización.

Perfiles iniciales · E136 E137 E138 E139 E140 E141 E142 E143

- SEC-E136-01 · Canal de divulgación · permite recibir un aviso sin exposición pública del contenido
- SEC-E137-01 · Política de divulgación · la política explica recepción, plazos orientativos y límites

## Gobierno corporativo y resiliencia · security-governance

Contrastar registro de riesgos, decisiones de dirección y prueba de continuidad.. Documentar alcance, propietario y decisión. Escalar si se observa riesgo residual superior a la tolerancia sin decisión de autoridad competente.

Perfiles iniciales · E144 E145 E146 E147 E148 E149 E150

- SEC-E144-01 · Apetito de riesgo · la dirección documenta riesgo residual y fecha de reconsideración
- SEC-E145-01 · Análisis de impacto BIA · se identifican dependencias y umbrales de pérdida tolerable

## Revisión de exposición declarada · exposure-review

Conciliar evidencia declarada y alcance autorizado.. Separar escucha, regla, publicación y alcance demostrado mediante exportaciones administrativas.

Perfiles iniciales · U07 N01 N02 N03 B01 N10 N12 X51 E46

- SEC-N02-03 · accesibilidad externa acorde a política
- SEC-B01-03 · acceso público limitado a excepción autorizada

## Auditoría del conocimiento · knowledge-review

Conciliar evidencia declarada y alcance autorizado.. Revisar omisiones, contradicciones, vigencia y regresiones. Conservar propuestas pendientes hasta su aprobación.

Perfiles iniciales · X53 X54 X55 X56 X57 X58 X59 X60 G13 G14 I10

- SEC-X56-01 · identificadores estables
- SEC-G14-01 · diseño revisado

## Agenda orientativa

- F01 · 5 minutos · Disponibilidad de servicios críticos y estado de las dependencias (production-health)

- F02 · Cada hora · Errores, saturación, espacio y trabajos sin progreso (production-health)

- F03 · Diaria · Copias, riesgos nuevos y cambios de proveedores (preventive-maintenance)

- F04 · Semanal · Parches, registros, deriva y permisos modificados (patch-management)

- F05 · Mensual · Revisión integral de controles aplicables y mantenimiento (360)

- F06 · Trimestral · Recuperación, proveedores y recertificación de accesos (disaster-recovery)

- F07 · Semestral · Arquitectura, versiones y obsolescencia (architecture-review)

- F08 · Anual · Continuidad, objetivos y simulacro de pérdida del host (disaster-recovery)

- F09 · Por publicación · Validación del servicio tras el cambio autorizado (post-deploy)

- F10 · Por incidente · Preservación, revisión de controles y cierre (incident)
