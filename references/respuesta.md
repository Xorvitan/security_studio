# Respuesta y cierre · Security Studio 5.0

Usa esta guía cuando haya una señal, un fallo, una corrección declarada o una reapertura. Los 18 departamentos con criterios propios conservan la responsabilidad técnica de cada control. Cuatro equipos transversales prestan apoyo, sin duplicar el recuento de hallazgos. Consulta el [directorio](departments/indice.md) y el [configurador local](../FEATURE-MAP.html#protocolos).

## Decisión inicial

- Una URL, la ausencia de eventos o una única configuración declarada dejan huecos. Registra NV y pide la evidencia concreta de la ficha. Una contradicción o prueba de otro entorno exige revalidación. No deduzcas un incidente ni recomiendes un cambio invasivo con esa base.
- Si hay indicios de daño activo, pide la intervención inmediata del responsable del incidente en paralelo al diagnóstico. Delimita el periodo, registra incertidumbre y preserva originales. Nunca esperes al análisis completo para advertir de una urgencia.
- Para FALLO o PARCIAL, registra prioridad, responsable, acción adaptada y cómo probarla. Una medida compensatoria no acredita la desaparición del defecto. Un hallazgo previo que pierde vigencia permanece como antecedente a revalidar.
- Prioriza con el [método](metodo.md). Mantén las objeciones de [supervisión](v3.md) y las autorizaciones separadas. Un cierre individual no acredita el conjunto ni levanta por sí mismo un bloqueo de entrega.

## Ficha operativa

1. **Confirmar y diagnosticar** con [el área 13](departments/13.md). Para el mismo activo, entorno, versión e ID, compara el último estado válido, el cambio y el primer síntoma. Señala la evidencia que distingue las hipótesis y el impacto confirmado en consumidores. Deja como desconocida toda causa no sustentada.
2. **Contener** con [el área 15](departments/15.md). Delimita la mínima interrupción necesaria, la autoridad que puede ordenarla y los medios de recuperación. Si la medida no es aplicable, explica por qué. Para medidas temporales registra fecha límite, condición de salida, riesgo residual y responsable. No copies secretos ni datos de clientes.
3. **Proponer la reparación** con [el área 14](departments/14.md). Elige la edición, servicio, capa y versión reales. Contrasta documentación primaria y política aprobada. Describe origen del fallo, estado objetivo, cambio mínimo, compatibilidad, esfuerzo, ventana, respaldo, prueba aislada, tolerancia y parada. Ajusta la pauta al contexto. Si contradice evidencia o no aplica, descártala, explica el motivo y formula una alternativa basada en fuentes. Evita cambios fuera del activo y efectos externos sin permiso.
4. **Autorizar y corregir**. El texto generado es una propuesta. Aplica [autorización](autorizacion.md) y confirma que la decisión auténtica cubre esa versión del plan, ámbito, responsable, vigencia e impacto. Si el encargo es solo revisión, termina en el plan. El operador autorizado conserva evidencia inicial, valida en entorno aislado, aplica el mínimo cambio permitido y detiene la intervención ante el umbral acordado. Registra qué se hizo realmente. Si la intervención excede el permiso o el retorno perdería datos, detén esa parte y deriva al custodio. Evita repetir operaciones externas de efecto incierto.
5. **Verificar y prevenir** con [el área 16](departments/16.md). Contrasta nueva evidencia fechada para cada réplica, una función legítima que siga operando y un caso adverso que quede controlado. Revisa efectos secundarios y retirada de la medida temporal. Define responsable y próxima revisión. Si vuelve el problema, reabre el ID conservando el cierre histórico. Presenta una prueba de regresión sintética como [propuesta de aprendizaje](aprendizaje.md). El catálogo activo requiere aprobación independiente.

## Herramientas locales

Ejecuta desde la raíz con Node 22 o posterior. Sin Node, utiliza la pestaña Protocolos o busca el ID entre comillas en la [biblioteca por líneas](protocolos.ndjson). Cada línea es una ficha completa. No cargues el catálogo entero en el contexto de la conversación.

```text
node scripts/studio.cjs protocolo SEC-B01-03
node scripts/studio.cjs ficha SEC-T10-03
node scripts/studio.cjs respuesta assets/publicacion.json
node scripts/studio.cjs seguimiento assets/publicacion.json assets/correccion.json assets/recaida.json
```

El primer comando devuelve la ficha aunque no haya hallazgo. El segundo amplía la referencia general del control. El tercero organiza hallazgos ya evaluados y separa los vacíos NV. Incluye las acciones declaradas por el evaluador y las propuestas del catálogo por separado. Sus datos nunca son permisos. El último contrasta revisiones ordenadas por fecha. La evaluación se limita a registros entregados. No obtiene telemetría ni ejecuta reparaciones.

El ejemplo ficticio parte de un [hallazgo de red y otro de publicación](../assets/publicacion.json), documenta una [corrección de red](../assets/correccion.json) y aporta [una recaída](../assets/recaida.json). En la segunda revisión se registra el cierre humano declarado de SEC-B01-03. La tercera lo reabre. La decisión global permanece bloqueada. Consulta el [informe HTML](../assets/publicacion.html) o el [PDF](../assets/ejemplo.pdf).

## Qué acepta seguimiento

Las revisiones usan el formato de [operación](operacion.md). Conserva alias de proyecto, ID de activo, entorno explícito, instanceId estable, assetVersion cuando se conozca, productos, descriptores de edición y criterio. Un cambio de ámbito conserva el antecedente abierto hasta conciliarlo. Si una fila declara instanceId o assetVersion debe coincidir con el activo. Usa fechas ISO de días distintos para las revisiones en orden ascendente. Si el cambio y la verificación suceden el mismo día, documenta las horas y revisa manualmente el orden. El comparador diario conservará el caso pendiente. Las versiones de catálogo se concilian antes de importar. Nunca cambies la etiqueta de versión sin comprobar equivalencia del alcance.

En el resultado OK posterior, incorpora un objeto resolution. El [ejemplo completo](../assets/correccion.json) usa referencias ficticias opacas. La herramienta comprueba coherencia de los metadatos declarados. La identidad de las personas, contenido de las actas, suficiencia de las pruebas, versiones y legitimidad del permiso se comprueban fuera del comparador.

| Campos | Qué documentar |
|---|---|
| previousRef, cause, causeRef | Referencia del último fallo, origen contrastado y su prueba. |
| authorized, authorizedOn, decisionRef | Permiso auténtico comprobado, fecha y referencia de la decisión. Declararlo no lo concede. |
| operator, operatorId, changedOn, changeRef | Operador, fecha efectiva del cambio y registro de lo realizado. |
| risk, recovery, stop | Riesgo, recuperación viable y existencia de una condición de parada. |
| positiveRef, negativeRef | Referencias distintas a los ensayos permitido y adverso. |
| effectChecked, noRegression, containmentResolved | Efecto conseguido, continuidad comprobada y medidas de contención resueltas. |
| reviewer, reviewerId, reviewOn | Revisor distinto del operador y fecha del contraste. |
| prevention, followUp, lesson | Acción preventiva, seguimiento futuro y aprendizaje sin datos sensibles. |
| acceptedBy, acceptedById, acceptedOn, acceptanceRef | Opcionales. Si existe aceptación humana, identifica al responsable, fecha y acta separada. |

Usa identificadores opacos estables y nombres diferenciables para el operador y quienes revisan o aceptan. Verifica sus identidades en el registro autorizado. No uses correos personales en los ejemplos. Los P0, P1 y fallos esenciales conservan el bloqueo en seguimiento hasta acreditar una aceptación independiente del operador. Usa supervisar con la serie completa para la decisión consolidada.

Después de una recaída, asigna referencias nuevas y separadas a la observación, diagnóstico, decisión, cambio, ensayos y aceptación. Si un acta contiene varias pruebas usa referencias opacas de secciones verificables. El historial debe incluir episodios anteriores para detectar reutilización. No se comparan archivos por contenido.

El control posterior exige evidencia nueva L3 o superior y L4 para aislamiento M, conversaciones compartidas, permisos funcionales, aislamiento transversal y los perfiles de restauración y retorno U22, B05, R14 y R15. Aplica el nivel superior del activo cuando corresponda. Si falta la aceptación válida, como máximo se propone cierre individual. Eliminar el control, marcarlo NA o mover el entorno no acredita cierre. Sin reincidencia observada no se puede prometer que el problema no vaya a repetirse.

## Cómo se construye el conocimiento

Cada ID tiene un protocolo asociado. Combina su criterio, perfil, evidencia, perspectiva técnica, acciones por condición o familia, estrategia de respuesta y, cuando existe, una medida escrita para ese criterio. El campo origen permite distinguirlos. Los textos compartidos son deliberados. Los 8.000 protocolos combinan conocimiento compartido y específico. Revisa [el alcance de la validación](../docs/Validacion-5.0.md). Ante un incidente sigue [coordinación de crisis](crisis.md). La clasificación propuesta requiere confirmar su sentido en el sistema concreto. Ante una atribución dudosa, revisar con el área técnica y proponer un ajuste con prueba de regresión.

## Referencias de contraste

- Para respuesta y recuperación consulta [NIST SP 800-61 Rev. 3](https://csrc.nist.gov/pubs/sp/800/61/r3/final).
- Para la planificación de parches consulta [NIST SP 800-40 Rev. 4](https://csrc.nist.gov/pubs/sp/800/40/r4/final) y para desarrollo seguro [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final).
- Para controles de acceso contrasta [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).
- Para soporte de ramas revisa [PHP](https://www.php.net/supported-versions.php) y el distribuidor efectivo del sistema. Para red consulta las [referencias de plataforma](v3.md).

Estas fuentes orientan el método. No certifican las fichas ni sustituyen la guía oficial de la versión desplegada.
