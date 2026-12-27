# Operación local

Trabaja desde la raíz de la skill con Node 22 o posterior. La CLI base no requiere npm. La generación de PDF usa Python y ReportLab. Sin Node, usa el mapa sin conexión, el índice Markdown y las plantillas. El navegador no guarda datos ni hace peticiones de red.

```
node scripts/studio.cjs expertos
node scripts/studio.cjs buscar SEC-T06
node scripts/studio.cjs plan server,versions Nginx PHP Linux
node scripts/studio.cjs informe assets/demo.json
node scripts/studio.cjs csv assets/demo.json
node scripts/studio.cjs comparar anterior.json actual.json
node scripts/studio.cjs aprender assets/propuesta.json
```

La salida va a la consola. Para guardar elige un archivo nuevo en una carpeta privada externa. En PowerShell usa Set-Content -Encoding utf8 solo sobre una ruta nueva comprobada. No imprimas datos sensibles. Nunca mezcles proyectos. El JSON del configurador es un plan, no un informe. Para registrar resultados parte de [demo](../assets/demo.json). La CLI no recopila inventarios ni logs. La consulta opcional de fuentes está descrita en [la guía 2.0](v2.md).

## Memoria

Organiza fuera del paquete una carpeta protegida por alias de proyecto y entorno. Conserva perfil, inventario fechado, arquitectura, referencia aprobada, avisos consultados, excepciones, decisiones, revisiones y propuestas por separado. Solo referencias a evidencias, nunca secretos. Aplica control de acceso, plazo de eliminación y política de copia del propietario. No registres datos si no hay destino autorizado.

Cada instantánea tiene project (alias), date (AAAA-MM-DD) y assets. Cada activo requiere id estable sin espacios, mode opcional y terms como lista de nombres o códigos del índice. results contiene id, state y reason. OK, FALLO y PARCIAL requieren ref opaca y observed en fecha ISO. FALLO y PARCIAL añaden priority P0–P5, owner, action y verify. Añade target, confidence, impact y rollback al plan de actuación. Identifica el entorno en el alias. Conserva junto a la entrada el informe calculado y versión del catálogo. Compara entradas bajo la misma versión. Si cambió el catálogo, reconcilia antes los criterios históricos y conserva los originales. Las filas omitidas son PENDIENTE. Los términos desconocidos aparecen en unknown. Un control que sale del alcance no se cierra. La comparación contempla estado, prioridad, alcance, referencia, fecha de observación y avisos de vigencia. Revisa por separado pruebas, fechas, inventario y vigencia.

## Seguimiento

En cada despliegue revisa cambios y componentes. A diario, avisos y fallos esenciales. Semanalmente, versiones y deriva. Mensualmente, revisión integral. Trimestralmente, privilegios y recuperación. Anualmente, continuidad. Ajusta a riesgo y autorización. Un programador externo es necesario para recurrencia. En cada ejecución comprueba fecha de última recepción, errores de fuentes, vencimientos y pendientes. Deduplica por proyecto, activo, control y aviso. Comunica solo novedades materiales, recurrencias, solución disponible, plazos vencidos y cambios de prioridad según el canal autorizado. Si el seguimiento falla informa pérdida de cobertura.

## Entregables

Genera el formato pedido a partir de las filas y [plantilla](../assets/informe.md). Para dashboard HTML local escapa todo texto externo, sin recursos remotos. Para matriz cruza filas de roles con columnas de operación y ámbito. Para tickets propone título, responsable, plazo y criterio de cierre sin publicarlos. Para hoja de cálculo usa el CSV y revisa que los campos importados permanezcan como texto.

## Lectura del resultado

`node scripts/studio.cjs html assets/demo.json` entrega un panel HTML autónomo por salida estándar. [Ver ejemplo con datos ficticios](../assets/demo.html). El CSV exporta una fila por control. Las referencias aportadas son declaraciones del evaluador, la herramienta no comprueba su contenido.

pending suma nv (NV) y unreviewed (PENDIENTE). urgent solo cuenta P0/P1 con brecha documentada. decision bloquea la recomendación por urgencias, objeciones críticas, alertas de red o garantías esenciales sin acreditar, incluido el aislamiento M aplicable. El inventario pendiente y la cobertura incompleta requieren completar la revisión. Aplica [las reglas de supervisión](v3.md) y registra las objeciones manuales en criticalObjections por activo. La decisión final corresponde al responsable humano. executionAuthorized siempre es falso.
