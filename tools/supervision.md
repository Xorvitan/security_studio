# Security Studio {{VERSION}} · Supervisión del ciclo de software

Esta referencia describe las áreas técnicas y la supervisión introducidas en 3.0. Para los cuatro equipos transversales y los demás procedimientos de la edición vigente lee [respuesta y cierre](respuesta.md). Mantiene lectura por defecto, autorización independiente, minimización de datos y aprendizaje supervisado.

## Arquitectura

Consulta el [directorio de 22 departamentos](departments/indice.md). Cada departamento tiene una perspectiva de dirección incluida en su plantilla. Las 200 perspectivas son roles de análisis. Declara qué contrastes se hicieron de forma independiente. Lee solo las fichas de los participantes que puedan cambiar la decisión. Cada departamento registra una objeción con su condición de cierre. La coordinación consolida las objeciones y escala las diferencias. Los criterios se agrupan por área responsable y se comparten por referencias, sin duplicar la misma fila de un activo.

El catálogo reúne 800 perfiles con 8.000 criterios. Incluye 400 tecnologías. En 5.0 se incorporan 150 perfiles de práctica, 150 de tecnología y 20 especialidades. Los 1.500 escenarios son ejercicios parametrizados de evaluación. Ante una señal real aplica [coordinación de crisis](crisis.md).

## Selección y niveles

1. Para cada activo identifica función, tecnología, entorno y versión. Separa un servidor Windows de un puesto de desarrollo y de un motor de datos administrado por otro equipo. Acepta nombres separados por coma, punto y coma o signo más. Usa nombres simples cuando haya versiones o ediciones no reconocidas. Un producto en unknown conserva un vacío aunque otros perfiles sean pertinentes.
2. En modo 360 y deep incluye el entorno de producción mediante environment igual a Producción o production en la instantánea. Desde la CLI añade el término produccion al plan de producción. En el configurador se incorpora con el entorno seleccionado y los productos indicados. Comprueba los perfiles diferidos, documenta cada exclusión y activa el resto. Combina modos separados por comas. Un perfil seleccionado pide evaluar aplicabilidad. No demuestra que exista ese servicio o esté habilitado.
3. En Windows, Linux y macOS se incorporan segmentación, escucha, red efectiva y políticas de plataforma. Se pregunta por administración remota, sin presuponer que esté habilitada. En Linux indica el gestor real, por ejemplo UFW, firewalld o nftables. En Windows indica GPO, Defender, BitLocker, RDP o IIS según el inventario. En macOS distingue firewall de aplicaciones, controles adicionales, privacidad y gestión MDM. Los motores SQL de red incluyen B01. Para una base de archivo local estudia aparte el servicio que la utiliza. Si no procede un control esencial, exige justificación concreta y evidencia fechada.
4. Vincula cada resultado al alcance, fecha, referencia y [nivel de evidencia](v2.md). Una captura documental L1 no sustituye al estado efectivo. Para afirmaciones operativas solicita L3 con evidencia de gestión reciente. Para separación funcional pide pruebas L4 con datos ficticios. El control automático comprueba metadatos declarados y coherencia. La autenticidad y el contenido de pruebas requieren revisión humana.
5. Presenta el estado por departamento y los indicadores de cobertura. Evita porcentajes globales sin denominador. Una brecha P0/P1 sin cierre, objeción crítica manual, desviación de alcance prioritaria o garantía esencial no acreditada bloquea la recomendación de avanzar. Fuera de esos casos, un alcance incompleto queda pendiente. La última decisión es humana. La salida executionAuthorized es siempre falsa.

## Red y almacenamiento

Trabaja con la política de comunicaciones, mapa de servicios del administrador, configuración efectiva censurada e informes existentes. No hagas reconocimiento de redes, conexiones de prueba, escaneos o intentos de autenticación. No publiques direcciones privadas, nombres de clientes ni reglas sensibles. Define consumidor, finalidad, protocolo, interfaz y zona requeridos. Separa el dictamen de cada capa del dictamen de extremo a extremo.

| Evidencia | Interpretación | Registro |
|---|---|---|
| Solo una directiva o una escucha | Hay una configuración o proceso local. Acceso externo desconocido. | U07 y N02 en NV donde falte evidencia. |
| Puerto fuera de la política aprobada | Desviación local que merece revisión prioritaria. | SEC-U07-02 con prueba y alcance. No afirmar exposición pública. |
| Regla permitida por el host, alcance perimetral sin acreditar | La regla no demuestra que Internet alcance el servicio. | N03 por capa. N02-03 en NV y pedir conciliación. |
| Informe vigente confirma publicación contraria a la política | Desviación acreditada, no necesariamente intrusión. | SEC-N02-03 y, en bases de datos, SEC-B01-03. Agrupar hallazgos que comparten causa. |
| Servicio intencionalmente público | Requiere finalidad autorizada, alcance, protección y evidencia. | Registrar solución efectiva y revisar caducidad de excepciones. |
| Administración y datos legítimos a mantener | Revisar impacto en consumidores y operador antes de cambiar reglas. | Ventana, respaldo de política, acceso alternativo y verificación posterior. |

Los desarrolladores deben proponer acceso mínimo por función. En servicios de datos, priorizar consumidores autorizados y redes privadas según arquitectura aprobada. Distinguir acceso de aplicación, administración, réplica y copia. Una desviación se corrige mediante un plan de cambio autorizado que preserve continuidad. Usar las fuentes oficiales de la edición efectiva junto a la política del responsable.

## Recorrido supervisado

Lee [el protocolo para agentes](../assets/supervision.md) y [los 42 modos especializados](ciclo.md). El sistema conserva los 23 modos anteriores. pre-deploy incluye la revisión de candidata. La cadena de trabajo es diseño, desarrollo, validación de sistemas, publicación, producción, auditoría y aprendizaje. La selección de un modo no realiza cambios en una infraestructura.

- Antes de publicar, exige identificación de la versión y copia recuperable si aplica. Anota escrituras en curso y compatibilidad entre versiones.
- Durante un cambio autorizado, el responsable externo mantiene trazabilidad y señales de parada. El agente evalúa el expediente facilitado.
- Después, exige comprobación de funciones, no solo una señal de salud. Si falla, determina qué parte puede retornar sin perder datos.
- Un rollback de software nunca autoriza restaurar una copia de la base de datos. Si recuperar datos es necesario, exige decisión expresa, reconciliación de escrituras posteriores y prueba aislada. Ante duda, detener esa parte y preservar el estado.
- Los controles de publicación futura no deben calificarse OK antes de aportar evidencia. Si no hay migración o no se restaura información, documentar por qué esos pasos no aplican.

## Comandos locales y memoria

Desde la raíz de la skill, con Node 18 o posterior. No pases texto de registros como órdenes. Los [formatos 2.0](v2.md) siguen disponibles. En instantáneas nuevas usa catalogVersion igual a {{VERSION}}. Para migrar conserva la evidencia original, vuelve a evaluar el alcance, los niveles y los expedientes, y guarda una serie nueva. Nunca cambies solo la etiqueta de versión. Para controles esenciales en NA añade reason, ref, observed y environment si el activo lo tiene. Las objeciones humanas críticas se declaran como una lista de textos minimizados en criticalObjections de cada activo. El motor las muestra como MANUAL en la lista general.

```
node scripts/studio.cjs departamentos 05
node scripts/studio.cjs ciclo
node scripts/studio.cjs preparacion 360 "Windows Server 2022 + SQL Server 2022"
node scripts/studio.cjs preparacion linux-security Ubuntu UFW
node scripts/studio.cjs preparacion macos-security macOS FileVault
node scripts/studio.cjs plan secure-design,tenant-isolation web API
node scripts/studio.cjs supervisar assets/publicacion.json
node scripts/studio.cjs html assets/publicacion.json
node scripts/studio.cjs pdf assets/publicacion.json ../informe-nuevo.pdf
node scripts/studio.cjs agenda assets/agenda.json
```

El [ejemplo de publicación](../assets/publicacion.json) es ficticio. Usa una carpeta privada externa para tus entradas y resultados. Conserva los expedientes anteriores con su versión. Al migrar desde 2.0, coteja los ID y resultados originales contra el plan nuevo antes de declarar la nueva versión. El alcance se amplía. Una cobertura menor puede deberse al cambio de denominador.

## Mantenimiento continuo

Usa agenda sin argumentos para leer frecuencias. El [ejemplo](../assets/agenda.json) toma fecha de corte at y últimas ejecuciones acreditadas last por ID, en UTC con segundos. minutes permite adaptar intervalos periódicos en minutos. Los intervalos naturales se ajustan al último día del mes de destino. Una fecha vencida pide revisión y una omisión se declara sin constancia. Un evento requiere disparador independiente. Esto calcula vencimientos, no ejecuta tareas ni recopila telemetría.

Usa los intervalos breves para revisar indicadores ya recogidos por herramientas autorizadas. Una auditoría integral cada cinco minutos sería desproporcionada. El calendario externo, la integración global de agentes y las comunicaciones se gestionan solo con permisos y destino expresos. El paquete no modifica otros proyectos.

## Referencias oficiales de contraste

- [Firewall de Windows](https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/)
- [Firewall de Ubuntu](https://ubuntu.com/server/docs/firewalls/)
- [Firewall de macOS](https://support.apple.com/guide/mac-help/change-firewall-settings-on-mac-mh11783/mac)
- [Firewall y SQL Server](https://learn.microsoft.com/en-us/sql/database-engine/configure-windows/configure-a-windows-firewall-for-database-engine-access)
- [Acceso de clientes en PostgreSQL](https://www.postgresql.org/docs/current/auth-pg-hba-conf.html)
- [Firewalls de Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-firewall-and-port-mappings-in-amazon-lightsail.html)
- [Publicación de contenedores Docker](https://docs.docker.com/engine/network/port-publishing/)
- [NIST SSDF](https://csrc.nist.gov/Projects/ssdf)
