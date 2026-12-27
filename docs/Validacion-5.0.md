# Security Studio 5.0.0 · Alcance y validación

El [panel de incidentes](../FEATURE-MAP.html#incidentes) y la [guía de coordinación](../references/crisis.md) son el punto de entrada para una crisis. Consulta el [parte de relevo](../assets/parte-incidente.md) y el [catálogo de guías](../references/incidentes.md). El objetivo es preservar evidencias, reducir el daño y facilitar decisiones humanas. La herramienta no administra sistemas ni envía alertas.

## Ampliación

Se conservan los 5.000 ID y textos anteriores. El catálogo incluye 22 departamentos, 200 roles, 800 perfiles de los que 400 son tecnologías, 65 modos, 30 marcos y referencias, 1.500 escenarios sintéticos y 8.000 criterios. Los departamentos 13 a 16 acompañan a los 18 equipos que poseen criterios. Son perspectivas de análisis. El número de perfiles no mide por sí solo la calidad de una revisión.

| Departamento nuevo | Áreas | Modos |
|---|---|---|
| [17 · Seguridad humana y fraude](../references/departments/17.md) | Ingeniería social, seguridad del personal y amenazas internas | social-fraud, workforce-security, insider-risk |
| [18 · Seguridad física, hardware y OT](../references/departments/18.md) | Instalaciones, tecnología industrial y firmware | physical-security, ot-security, firmware-assurance |
| [19 · SOC e inteligencia defensiva](../references/departments/19.md) | DDoS, SOC, inteligencia, forense y divulgación coordinada | ddos-readiness, soc-operations, advisory-review, forensic-readiness, disclosure |
| [20 · Identidad y gestión criptográfica](../references/departments/20.md) | Custodia de claves y PKI, identidad avanzada | key-management, identity-assurance |
| [21 · Seguridad empresarial y cloud](../references/departments/21.md) | Correo, móviles, suministro, cloud, SaaS y modelos de IA | enterprise-mail, mobile-platform, supply-chain, cloud-governance, saas-assurance, model-assurance |
| [22 · Gobierno y resiliencia](../references/departments/22.md) | Gobierno corporativo y continuidad | security-governance |

Los dos modos adicionales son exposure-review y knowledge-review. Cada nueva área tiene 15 perfiles entre práctica y tecnología, sus responsables, evidencias, procedimiento, escenarios, medidas, escalado y condición de parada. Las 3.000 nuevas medidas se generan por ID combinando la condición del perfil y las pautas de su especialidad. Se suman a las 801 medidas redactadas individualmente. Los otros 4.199 criterios aplican reglas compartidas de familia, condición u operación. Las fichas de productos son un punto de partida. Verifica edición, prestaciones y política del fabricante antes de emitir una recomendación.

## Qué se comprobó

| Prueba | Criterio de aceptación |
|---|---|
| Inventario y catálogo | Unicidad, fidelidad de protocolos, perspectivas, fuentes, equipos de apoyo y niveles mínimos. 1.500 escenarios parametrizados con acción y contraste. |
| Selección | 65 modos por 400 tecnologías. 26.000 planes con producto presente, sin ID duplicados ni garantías fuera de la selección. Los 800 perfiles se alcanzan por nombre y la revisión profunda incluye la integral. |
| Dependencias | Los [50 casos de selección](../references/seleccion.json) incluyen logs y G11, IA y G06/G07, RAG y G08, hipervisores y S12, FHIR y X33/X34, pagos y X32, correo y X17. Se comprueba también cobertura agregada de perfiles alcanzables. |
| Garantías | Las especialidades conservan garantías al elegirlas por modo, selector o tecnología. Los fallos simulados P2 en OT, telemetría, correo y cloud bloquean la ruta de incidente correspondiente. |
| Crisis | 24 guías. Cuatro señales urgentes por guía. Las 96 combinaciones deben dar P0, permanecer abiertas y carecer de autorización de actuación o comunicación. Ensayos de parada, identidad, fechas, ausencia de datos y referencias repetidas. |
| Contraste independiente | El segundo pase incorporó correcciones de contexto para OT e instalaciones, compatibilidad de acentos en la CLI, diferenciación entre guía y expediente y pruebas de prioridad y cierre. |
| Calidad y avisos | Caso adverso de tecnología sin ficha, selección incompleta, revisión vencida, decisiones contradictorias, omisiones y falsas alertas. Lectura parcial de formatos documentados en [calidad](../references/calidad.md). |
| Entrega | Regresión de autor, matriz, reproducción de exportaciones, extracción limpia del ZIP, integridad de archivos, enlaces Markdown y validación de la skill. Configurador en Edge para Windows con 1.366 y 390 píxeles. |

La batería de 5.0 contiene 1.009 pruebas de regresión. El contraste adicional de crisis verificó también las 24 guías con alcance incierto. Se detiene la propuesta que dependa de ese alcance hasta delimitarlo. Una señal de peligro que no sea booleana dispara triaje preventivo por formato inválido sin afirmar daño confirmado. Se probaron las 31 órdenes desde un ZIP extraído, incluidos los tres adaptadores públicos.

Estos resultados proceden de pruebas de software y expedientes ficticios. No se validaron 400 instalaciones, ni se inspeccionaron sistemas de clientes, ni se efectuaron simulacros reales. No equivalen a certificación, cobertura de todas las amenazas o funcionamiento en tiempo real. Los enlaces públicos pueden cambiar. El validador de enlaces locales no evalúa el contenido externo.

## Migración y operación

Conserva el expediente 4.1 original y su catálogo. No sustituyas automáticamente la versión. En la nueva serie declara catalogVersion 5.0.0, entorno, instancia, versión, alias y productos. Reevalúa alcance, exclusiones, garantías y evidencia. Traslada los pendientes con referencias opacas y justifica las correspondencias. Cambiar la identidad o versión de un activo no acredita por sí mismo la corrección. Si falta continuidad, mantén el riesgo abierto y revisa ambos expedientes con el responsable.

Usa el historial completo antes de decidir un cierre. El comando incidente evalúa coherencia del parte. El comando seguimiento conserva bloqueos de hallazgos por activo. Las decisiones son complementarias. Confirma la prioridad con el responsable, adapta el directorio de guardia y aplica plazos, canales y procedimientos propios de la organización.

```text
node scripts/studio.cjs incidente acceso
node scripts/studio.cjs incidente tenant "multi-tenant" PostgreSQL
node scripts/studio.cjs plan 360 Nginx PHP-FPM PostgreSQL logs "multi-tenant"
node scripts/studio.cjs respuesta assets/publicacion.json
node scripts/studio.cjs seguimiento assets/publicacion.json assets/correccion.json assets/recaida.json
node scripts/studio.cjs calidad
node scripts/studio.cjs calidad assets/calidad.json
node scripts/studio.cjs avisos assets/avisos.json
```

[Informe anterior de validación](Validacion-4.1.md) · [Historial de versiones](../CHANGELOG.md) · [Guía de respuesta y cierre](../references/respuesta.md)
