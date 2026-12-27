# Respuesta a incidentes por escenario

[Protocolo de coordinación](crisis.md) · [Asistente local](../FEATURE-MAP.html#incidentes)

## Acceso no reconocido · acceso

- Coordinación — Identidad y SOC.
- Señal — actividad atribuida a una sesión desconocida.
- Preservar — sesiones, factores, cambios de rol y acciones posteriores con hora y zona.
- Explicación alternativa — VPN corporativa, cuenta de servicio o asistencia autorizada.
- Contención propuesta — pedir a Identidad valoración de suspensión de la sesión afectada con vía de recuperación.
- Detener si la única cuenta de emergencia quedaría inutilizable.
- Verificación — probar acceso legítimo, revocación en aplicaciones dependientes y alertas posteriores.
- Perfiles — L02 G11 G01 U14 E84 E129.

## Datos de otra organización · tenant

- Coordinación — Aplicación, Datos y Privacidad.
- Señal — respuesta, archivo o índice atribuido a otro cliente.
- Preservar — referencias opacas del titular, autorización, caché, índice, cola y entrega.
- Explicación alternativa — doble pertenencia o delegación temporal válida en la fecha.
- Contención propuesta — proponer pausar el flujo afectado y asegurar las entregas pendientes de cada organización.
- Detener si no es posible delimitar propietarios o el cambio afecta a otras organizaciones.
- Verificación — verificar dos organizaciones sintéticas en lectura, búsqueda, adjuntos, exportación y tareas tras revocar el permiso.
- Perfiles — M G03 D18 A18 X22 G08.

## Puerto no aprobado · puerto

- Coordinación — Redes y Operaciones.
- Señal — diferencia entre la política y el inventario de escucha.
- Preservar — configuración efectiva, proceso, interfaz, reglas locales, publicación y control perimetral.
- Explicación alternativa — servicio solo interno o declaración inactiva sin ruta publicada.
- Contención propuesta — solicitar revisión del flujo y restricción mínima al propietario de red.
- Detener si se perdería gestión, monitorización o tráfico autorizado.
- Verificación — contrastar registros administrativos de todas las capas y acta de continuidad de consumidores.
- Perfiles — U07 N01 N02 N03 N10 N12.

## Base de datos potencialmente pública · sql

- Coordinación — Bases de datos y Redes.
- Señal — alcance de base de datos no justificado en la política vigente.
- Preservar — reglas del motor y proveedor, consumidores, accesos, cambios y actividad de datos.
- Explicación alternativa — regla sin ruta efectiva o acceso privado gestionado.
- Contención propuesta — elevar a responsables de datos y red la restricción del origen autorizado preservando copias.
- Detener si faltan dependencias de réplica, administración o recuperación.
- Verificación — validar alcance privado documentado y continuidad de aplicaciones, administración, copias y réplica.
- Perfiles — B01 B02 B04 B05 N02 L04.

## Aviso del proveedor o versión fuera de soporte · parche

- Coordinación — Mantenimiento y Desarrollo.
- Señal — soporte o corrección inciertos de un componente utilizado.
- Preservar — identidad del paquete, versión realmente cargada y decisión vigente del distribuidor.
- Explicación alternativa — parche incorporado por el distribuidor o versión distinta en consola y servicio.
- Contención propuesta — solicitar medida oficial temporal y preparar mantenimiento con retorno probado.
- Detener si no hay retorno compatible o el aviso no corresponde a la edición.
- Verificación — comprobar versión en todas las réplicas tras el cambio y continuidad funcional.
- Perfiles — U24 U25 U26 U27 P08 X39 X40 R14 E91.

## Cifrado o indisponibilidad masiva · ransomware

- Coordinación — Dirección de incidente, Sistemas y Custodia.
- Señal — modificaciones simultáneas o datos inesperadamente ilegibles.
- Preservar — cronología, eventos de endpoint y almacenamiento, estado e independencia de copias.
- Explicación alternativa — migración, error de permisos o mantenimiento planificado.
- Contención propuesta — elevar inmediatamente la separación controlada del alcance afectado y protección de copias al equipo de crisis.
- Detener si podría sobrescribirse la última copia fiable o perderse evidencia.
- Verificación — validar recuperación limpia aislada, integridad, permisos, dependencias y observación posterior.
- Perfiles — X45 X46 X47 B05 L09 S03 E129.

## Credencial o secreto divulgado · secreto

- Coordinación — Identidad y Custodia.
- Señal — referencia de credencial publicada fuera del ámbito aprobado.
- Preservar — identificador opaco, fechas de emisión y uso, destinos, permisos y consumidores.
- Explicación alternativa — ejemplo ficticio o referencia sin valor utilizable.
- Contención propuesta — pedir revocación y sustitución coordinada a custodios sin reenviar valores.
- Detener si un consumidor quedaría sin sustituto o se perdería acceso a históricos.
- Verificación — acreditar retirada de la referencia anterior y funcionamiento de cada consumidor autorizado.
- Perfiles — U15 U17 E54 E56 E60 G01.

## Fraude de correo o cambio de beneficiario · correo

- Coordinación — Finanzas, Correo y SOC.
- Señal — cambio inusual de datos de pago o reenvío.
- Preservar — metadatos de entrega, reglas, autorizaciones de pago y secuencia de aprobaciones.
- Explicación alternativa — cambio contractual validado por contacto anterior registrado.
- Contención propuesta — pedir retención del trámite y verificación independiente al responsable financiero.
- Detener si la confirmación depende del mismo mensaje o canal cuestionado.
- Verificación — acreditar identidad por canal conocido, destino aprobado y revisión de reglas y delegaciones.
- Perfiles — E01 E03 E04 E69 E70 T47 X32.

## Extracción inusual de datos · salida

- Coordinación — Privacidad y responsable de datos.
- Señal — volumen o destinatario fuera del uso previsto.
- Preservar — registros minimizados de consulta, exportación, descarga, titular y destinatario.
- Explicación alternativa — copia, proceso de facturación o tarea autorizada de volumen equivalente.
- Contención propuesta — proponer limitar la transferencia concreta y valorar alcance con privacidad.
- Detener si faltan mandato o medidas de protección del expediente.
- Verificación — verificar casos legítimos y no admitidos en datos ficticios y revisar transferencias diferidas.
- Perfiles — X21 X22 E16 E17 L04 A18.

## Pérdida de registros o alertas · telemetria

- Coordinación — SOC y Observabilidad.
- Señal — fuente silenciosa, hora incoherente o aviso sin entrega.
- Preservar — último evento fiable, desfase, retención, cola y estado de ingestión.
- Explicación alternativa — cambio de horario, filtro de vista o mantenimiento anunciado.
- Contención propuesta — pedir activación del canal alternativo de vigilancia y registro del intervalo no cubierto.
- Detener si se eliminarían colas pendientes o el único historial disponible.
- Verificación — confirmar entrega y acuse de evento sintético, restaurar latidos y declarar intervalos irrecuperables.
- Perfiles — L01 L06 L08 L09 E84 E85 E87.

## Saturación y pérdida de disponibilidad · ddos

- Coordinación — Operaciones y proveedor de borde.
- Señal — errores y saturación de capacidad de origen o borde.
- Preservar — métricas existentes de demanda, latencia, capacidad, coste y dependencia externa.
- Explicación alternativa — campaña legítima, degradación del proveedor o publicación reciente.
- Contención propuesta — proponer escalado al operador y priorización de servicios críticos según el plan aprobado.
- Detener si la respuesta bloquearía usuarios legítimos o agotaría presupuesto.
- Verificación — confirmar recuperación de servicio y normalización de coste por cliente sin generar tráfico.
- Perfiles — E46 E47 E48 E49 X51 P01.

## Incidente comunicado por un tercero · proveedor

- Coordinación — Proveedores y Continuidad.
- Señal — aviso de afectación o indisponibilidad del proveedor.
- Preservar — aviso original, contrato, datos y permisos cedidos, servicios y periodos afectados.
- Explicación alternativa — aviso ajeno a la región, producto o instancia contratada.
- Contención propuesta — proponer limitar la integración afectada y activar alternativa aprobada.
- Detener si la desconexión provocaría pérdida de trabajos o datos.
- Verificación — conciliar operaciones pendientes, estado del proveedor y permisos antes de reanudar.
- Perfiles — U28 U29 X48 X49 X50 E146.

## Discrepancia en entrega de software · cadena

- Coordinación — Desarrollo y Publicaciones.
- Señal — artefacto entregado distinto del aprobado.
- Preservar — manifiesto SBOM, procedencia, identidad de entrega, aprobación y registros de promoción.
- Explicación alternativa — recompilación aprobada o artefactos de entornos diferentes.
- Contención propuesta — pedir pausa de promoción y revisión de dependencias con el responsable de publicación.
- Detener si la reversión es incompatible con el estado de datos.
- Verificación — conciliar material aprobado, versión desplegada y prueba defensiva del consumidor.
- Perfiles — E99 E100 E101 E102 X44 R03 R14.

## Regresión tras despliegue · despliegue

- Coordinación — Publicaciones, Aplicación y Datos.
- Señal — errores, permisos incorrectos o datos incoherentes tras un cambio.
- Preservar — versión por instancia, corte temporal, migración, escritura y salud de dependencias.
- Explicación alternativa — carga habitual o mantenimiento externo concurrente.
- Contención propuesta — proponer detener la promoción y separar el plan de retorno binario del de recuperación de datos.
- Detener si la operación descartaría escrituras nuevas.
- Verificación — probar compatibilidad, integridad de operaciones posteriores y ausencia de efectos duplicados.
- Perfiles — R07 R08 R12 R13 R14 R15 D15.

## Agente con acción o datos no autorizados · ia

- Coordinación — Gobierno de IA y dueño de la herramienta.
- Señal — acción externa inesperada, permiso excesivo o divulgación en una respuesta.
- Preservar — identidad de agente, versión, decisión de autorización, referencia de entrada y efecto real.
- Explicación alternativa — propuesta no ejecutada o trabajo autorizado independiente.
- Contención propuesta — pedir pausa de la delegación concreta y conciliación de acciones ya enviadas.
- Detener si reintentar podría duplicar una operación externa o difundir contenido sensible.
- Verificación — validar rechazo de una instrucción externa ficticia y consentimiento específico para acciones permitidas.
- Perfiles — I01 I02 I03 I05 I09 G05 G06 G07 G09 G10.

## Recuperación documental indebida · rag

- Coordinación — IA, Datos y Privacidad.
- Señal — respuesta con un documento ajeno o retirado.
- Preservar — referencias de fragmentos, identidad de consulta, titular, permisos y versión del índice.
- Explicación alternativa — documento previamente público o delegación vigente.
- Contención propuesta — solicitar retirada temporal de la fuente afectada y revisión de derivados.
- Detener si se destruirían referencias de custodia o datos de terceros.
- Verificación — acreditar revocación en índice, fragmentos, caché y citas con dos organizaciones sintéticas.
- Perfiles — I04 G08 M05 M06 M10 X26.

## Pérdida de móvil o portátil · dispositivo

- Coordinación — Sistemas y responsable de movilidad.
- Señal — dispositivo extraviado o reasignado con acceso vigente.
- Preservar — inventario, última sincronización, estado de protección, perfiles y sesiones.
- Explicación alternativa — sustitución ya registrada o retraso de sincronización.
- Contención propuesta — pedir valoración de revocación de sesiones y retirada selectiva corporativa.
- Detener si se borrarían datos personales o evidencias sin autorización.
- Verificación — confirmar revocación en aplicaciones, acceso de sustitución y protección de datos personales.
- Perfiles — E76 E78 X18 X19 X20 U14.

## Alerta de protección del equipo · endpoint

- Coordinación — Sistemas, SOC y Custodia.
- Señal — alerta prioritaria del agente de protección.
- Preservar — informe de protección, última conexión, identidad, cambios aprobados y cronología.
- Explicación alternativa — actualización gestionada o detección descartada por analista autorizado.
- Contención propuesta — solicitar al responsable evaluación de aislamiento controlado con canal alternativo.
- Detener si se perdería una función crítica o se alteraría la única evidencia.
- Verificación — pedir acta de recuperación limpia, estado de protección y monitorización de recurrencia.
- Perfiles — S03 L05 L09 E84 E129.

## Cambio inesperado en recursos cloud · cloud

- Coordinación — Cloud e Identidad.
- Señal — cambio de permisos, confianza o visibilidad no conciliado.
- Preservar — estado anterior y posterior, identidad de cambio, ticket, herencia y actividad de datos.
- Explicación alternativa — herencia legítima o tarea de infraestructura aprobada.
- Contención propuesta — plantear limitación del permiso concreto preservando gestión y registro independiente.
- Detener si se interrumpiría el servicio autorizado o se perdería trazabilidad.
- Verificación — confirmar alcance por cuenta y recurso con permisos positivos y negativos de ensayo.
- Perfiles — U37 E106 E107 E108 B07.

## Fallo de copia o recuperación · copias

- Coordinación — Continuidad y custodio de copias.
- Señal — copia ausente, corrupta o restauración no acreditada.
- Preservar — estado de trabajos, retención, independencia, última restauración y objetivos de recuperación.
- Explicación alternativa — cambio de ventana o copia válida en ubicación alternativa.
- Contención propuesta — pedir protección de la última copia fiable y valoración de riesgo de continuidad.
- Detener si el ensayo tocaría producción o sobrescribiría la única copia disponible.
- Verificación — exigir restauración aislada con integridad, tiempo real y pérdida de datos comparados con objetivos.
- Perfiles — U21 U22 B05 X45 X46 P11 P12.

## Evento industrial o peligro físico · ot

- Coordinación — Responsable de planta y seguridad física.
- Señal — alteración de operación industrial o alarma de seguridad humana.
- Preservar — actas existentes del operador, alcance autorizado y cronología de planta.
- Explicación alternativa — parada programada y documentada por ingeniería.
- Contención propuesta — escalar al responsable presencial y seguir el plan de seguridad de personas sin operar equipos.
- Detener si cualquier acción técnica puede afectar a personas o proceso industrial.
- Verificación — exigir validación de ingeniería competente y autorización del responsable de planta antes del retorno.
- Perfiles — E24 E26 E31 E32 E36.

## Certificado caducado o no adoptado · certificado

- Coordinación — Infraestructura y PKI.
- Señal — servicio con certificado no vigente o identidad no acreditada.
- Preservar — referencia de certificado, fechas, consumidores y adopción por réplica.
- Explicación alternativa — inventario desactualizado o terminación en otro componente.
- Contención propuesta — pedir revisión del procedimiento de sustitución y continuidad a los custodios.
- Detener si falta compatibilidad de clientes o retorno acreditado.
- Verificación — conciliar vigencia, identidad y adopción observada de todas las instancias.
- Perfiles — U10 P15 E55 E59.

## Aviso externo sobre un producto propio · reporte

- Coordinación — PSIRT y propietario del producto.
- Señal — comunicación de un tercero pendiente de clasificación.
- Preservar — número de expediente, fecha, fuente y descripción minimizada.
- Explicación alternativa — duplicado de un expediente previo o producto fuera de alcance.
- Contención propuesta — proponer acuse privado y derivación al propietario sin ejecutar adjuntos.
- Detener si sería necesario divulgar datos del informante o reproducir el incidente.
- Verificación — exigir decisión del mantenedor, evidencia de corrección y revisión de comunicación autorizada.
- Perfiles — E136 E137 E138 E139 E140.

## Incidente sin clasificar · desconocido

- Coordinación — Coordinación de incidente y SOC.
- Señal — señales contradictorias o alcance incompleto.
- Preservar — momento de conocimiento, fuentes, últimos cambios, servicios y responsables.
- Explicación alternativa — error de contexto, prueba interna o confusión de entornos.
- Contención propuesta — escalar la incertidumbre sin retrasar la preservación de referencias.
- Detener si la propuesta afecta a servicios sin responsable o alcance confirmado.
- Verificación — reclasificar con el responsable y confirmar hechos, límites y condición de recuperación.
- Perfiles — U33 G11 X41 X42 E129.
