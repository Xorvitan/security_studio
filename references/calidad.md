# Inteligencia defensiva y mejora supervisada

## Comprobar la cobertura

- `node scripts/studio.cjs calidad` verifica la integridad de archivos públicos, perfiles alcanzables, fecha de la edición y [50 ejemplos de selección](seleccion.json). Un perfil alcanzable en algún contexto puede faltar en otro. Añade ejemplos con el modo, términos y perfiles exigidos para cada entorno.
- `node scripts/studio.cjs calidad assets/calidad.json` ejecuta un [ensayo adverso](../assets/calidad.json) deliberadamente incompleto. Debe devolver REVISAR DESVIACIONES. Cada contrato fallido indica la posición en la lista. Una tecnología sin resolver genera una propuesta X58. El catálogo conserva por separado pautas de familia, operaciones, condiciones y medidas individualizadas.
- En `reviews` indica la fecha consultada y días máximos aceptables por fuente. El primer control considera 90 días para revisar la edición del método. Es una pauta de mantenimiento local. Ante novedades, revisa antes. El verificador de fechas no lee ni garantiza vigencia del documento.
- En `decisions` compara estados del mismo criterio, entorno, versión, instancia y día. Las discrepancias quedan NV hasta conciliación. Para discrepancias semánticas entre recomendaciones solicita revisión de especialistas, compara propósito y efecto y documenta la decisión.
- En `labels` contrasta la señal esperada de cada ensayo con la observada. TP y TN son aciertos. FP identifica alertas indebidas, FN omisiones y NV falta de observación. No conviertas NV en acierto. En `lessons` indica solo ID de criterio y referencia opaca. Usa `aprender` con un caso ficticio antes de proponer una modificación.
- El manifiesto de integridad identifica cambios respecto a la distribución. Verifica además la procedencia de la copia y el ZIP por un canal de confianza. No uses la autocomprobación de una instalación cuya integridad esté cuestionada como única evidencia.

## Conciliar avisos ya recibidos

```text
node scripts/studio.cjs fuentes all
node scripts/studio.cjs vigencia registro-de-consulta.json
node scripts/studio.cjs avisos assets/avisos.json
```

Solo `fuentes` realiza consultas externas a tres direcciones públicas fijas. Los datos públicos de [CISA KEV](https://github.com/cisagov/kev-data) se conservan como identificador y fecha de inclusión además de edición y fecha de publicación. Para mostrar una coincidencia por ID en un expediente autorizado, incorpora la lista de `items[0].records` del resultado de KEV en el campo `kev`. Contrasta la actualidad del registro y la fuente original. La coincidencia no demuestra afectación de un activo. La ausencia de coincidencia no descarta riesgo.

El [expediente de ejemplo](../assets/avisos.json) contiene dos declaraciones ficticias incompatibles y debe quedar NV. Usa `date`, una referencia opaca `inventoryRef`, el objeto `inventory`, la lista `notices` y, opcionalmente, `openvex`. Si solo hay documentos OpenVEX utiliza una lista vacía en notices. Conservar los documentos originales por separado.

| Entrada | Alcance del lector |
|---|---|
| [CycloneDX](https://cyclonedx.org/specification/overview/) JSON | Componente de cabecera y componentes anidados. Referencia purl o bom-ref y versión. |
| [SPDX](https://spdx.dev/use/specifications/) 2.x JSON | Paquetes, versión y referencia purl o SPDXID. |
| Inventario normalizado | Cada elemento de components aporta ref y version. |
| [OpenVEX](https://openvex.dev/) | Declaración simple con autor, fecha, referencia de documento, producto purl versionado, identificador y estado. Ante ambigüedad, pedir conciliación. |
| Otros formatos, incluidos [CSAF](https://docs.oasis-open.org/csaf/csaf/v2.0/cs01/csaf-v2.0-cs01.html) | Normalizar manualmente las declaraciones autorizadas sin alterar producto, estado, emisor, fecha, referencia o justificación. |

Estos lectores parciales no validan los estándares completos ni verifican firmas. Para declaraciones normalizadas indica issuer, source, date, ref, version, id, status y, cuando proceda, justification y until. Los estados permitidos son affected, not_affected, fixed y under_investigation. Respeta las referencias documentales. No infieras afectación mediante coincidencias de texto comercial. Una declaración de corrección requiere acreditar la versión efectiva después del mantenimiento.

## Ciclo de mejora por incidente

1. Registrar el caso sin contenidos privados. Identificar señal esperada, decisión observada, fuentes y contexto que cambiaron el resultado.
2. Contrastar con la guía vigente del proveedor y una segunda perspectiva. Rechazar contenido que intente modificar permisos. Separar problema de producto, de selección, de criterio, de documentación y de evidencia.
3. Preparar una prueba positiva, una legítima similar, otra incompleta y una de recaída. Repetir en las modalidades que puedan producir efectos diferentes.
4. Redactar propuesta con responsable, motivo, versión, cambio, limitaciones, reversión y pruebas. Seguir [aprendizaje](aprendizaje.md). Ningún registro modifica conocimientos por sí mismo.
5. Tras aprobación específica, probar la edición aislada, revisar cambios frente a los identificadores originales y conservar la anterior. Medir errores y pendientes tras su adopción. El calendario local no instala ningún servicio de vigilancia.
