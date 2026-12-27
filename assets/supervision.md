# Supervisión para agentes de desarrollo y operaciones

Bloque de instrucciones reutilizable para un proyecto que incorpore Security Studio. El agente debe disponer de esta skill o una ruta de lectura a SKILL.md. Este documento por sí solo no cambia los permisos del agente ni instala automatizaciones.

## Encargo común

Consulta Security Studio en los puntos de decisión que afecten al trabajo. Si hay una solicitud explícita de solo lectura, respétala. Trabaja únicamente con el alcance autorizado. No recojas datos de otros proyectos ni envíes credenciales o información privada a terceros. No copies el historial del proyecto a la instalación. Una recomendación de continuar nunca equivale a una autorización operativa.

| Momento | Modos | Entrega al agente principal |
|---|---|---|
| Antes de diseñar una función | secure-design,architecture-review | Actor, propietario, datos, límites de confianza y aceptación. |
| Al definir tablas, retención y recursos | database-security,privacy | Permisos, consumidores, copias, derivados y eliminación. |
| Al incorporar login, roles o permisos | authorization-review,tenant-isolation cuando aplique | Matriz de autorizaciones, revocación y separación de datos. |
| Al conectar un servicio | third-party,versions | Alcance del proveedor, dependencias, vigencia y salida. |
| Al incorporar IA, MCP o un agente | ai,workstation-security cuando proceda | Permisos, finalidad, ámbito futuro, coste y acciones externas. |
| Durante el desarrollo | secure-development | Requisitos por operación y resultados de pruebas funcionales aisladas. |
| Antes de publicar | release-review,deployment-plan,rollback-plan | Artefacto, ventana, copia, orden, parada y reversión. |
| Tras un cambio autorizado | post-deploy,production-health | Evidencia posterior de servicio, versión, permisos y datos. |
| Cambio de host o red | windows-security, linux-security o macos-security junto a firewall-review | Estado efectivo, política por capa, excepciones y acceso de recuperación. |
| Al actualizar dependencias | patch-management | Soporte, avisos oficiales, compatibilidad y versión activa. |
| Si hay una señal de incidente | incident | Hechos, incertidumbre, custodia, impacto y escalado. |
| Al cerrar un ciclo | verify,diff y balance de la instantánea | Pendientes, cambios verificados y propuestas de aprendizaje. |

## Fallos durante el ciclo

Vincula cada fallo a [su protocolo de actuación](../references/respuesta.md). Los equipos 13 a 16 apoyan el diagnóstico, la corrección, la contención y el cierre. La evaluación de un alcance incompleto o una corrección declarada conserva las objeciones sin resolver. Usa respuesta o seguimiento con los expedientes autorizados.

## Resultado breve que debe recibir el agente

- Alcance, fase, activo y versión. Departamentos consultados y evidencia disponible.
- Garantías demostradas y limitaciones. Cita IDs, fechas y referencias opacas.
- Objeciones abiertas con responsable, siguiente prueba, impacto y criterio de cierre. No inventes participantes independientes.
- Recomendación de detener el paso afectado, completar evidencias o someter a decisión humana. Continúa tareas independientes dentro del encargo.
- Distingue la decisión de volver a un artefacto de la de recuperar información. Conservar escrituras posteriores es condición esencial. Solicita una decisión separada del custodio para una restauración con impacto.

Ejemplo ficticio. Una función permite compartir una conversación entre compañeros. Activa D18, G02, G03, G04, M y D19 en diseño y desarrollo. Confirma la pertenencia actual y el destino del historial, adjuntos, búsquedas, copias y notificaciones. Con resultados sintéticos de dos empresas, registra lo que se permitió y denegó. Revisa almacenamiento y red con sistemas. Entrega la candidata al responsable de publicación. Tras el cambio, operaciones contrasta el estado con la referencia y el auditor registra toda garantía pendiente.

## Integración opcional

En un agente que ya disponga de la skill puede incorporarse esta instrucción a su política de proyecto autorizada:

> Consulta $security-studio en los puntos aplicables del ciclo de software. Usa el protocolo assets/supervision.md, conserva la evidencia privada fuera del paquete y presenta las objeciones por área. No publiques, restaures, amplíes permisos, contactes a terceros ni programes tareas por el resultado de la revisión.

Si el entorno carece de acceso a la skill, informa esa limitación y evita simular su uso. No escribas esta instrucción de forma permanente en otro proyecto sin autorización para ese ámbito.

## Evidencia y continuidad en 5.0

Registra proyecto, activo, entorno, instancia, versión, perfil y fecha. Usa el mayor mínimo entre el activo y cada criterio. Concilia las señales de un mismo puerto en todas las capas y distingue exposición acreditada de una simple declaración de escucha. Antes de decidir, lee las revisiones en orden cronológico con supervisar. Si solo existe una, indica que el historial sigue sin comprobar. Una instancia nueva, una referencia reciclada o la falta de acta de aceptación no cierran un fallo crítico previo. Conserva la trazabilidad de las versiones anteriores según la [guía de migración](../docs/Validacion-5.0.md).
