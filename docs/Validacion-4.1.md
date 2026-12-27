# Security Studio 4.1.0 · Validación y migración

Esta guía relaciona la [revisión funcional de 4.0](Revision-Security-Studio-4.0.pdf) con las medidas y pruebas incorporadas a la edición 4.1.0. Los doce identificadores son observaciones sobre la propia herramienta. El informe histórico se distribuye con ejemplos anonimizados.

## Resultado de la revisión

| ID | Cambio | Cómo se comprueba |
|---|---|---|
| A1 | El máximo entre el mínimo de la ficha y el del activo determina si se admite OK. | Un inventario L1 repetido no acredita aislamiento. Las filas insuficientes quedan NV. Descartar en bloque las garantías entre organizaciones produce una objeción. |
| A2 | El seguimiento mantiene el bloqueo de un P0, P1 o fallo esencial hasta acreditar su cierre. | Una referencia posterior, una prioridad rebajada y una omisión conservan el bloqueo. Se prueba también una aceptación válida y una recaída. |
| A3 | SEC-R14-03 protege la recuperación de la versión anterior en las cuatro fases. | Con las demás filas conformes, un fallo P2 bloquea pre-deploy, release-review, deployment-plan y rollback-plan. |
| A4 | Se contrastan las declaraciones de puertos del producto, sistema, contenedor, despliegue y red. | Un fallo en T06-01, U07-02 o N01-03 produce alerta. Una escucha por sí sola no acredita acceso desde Internet. |
| M1 | La comparación incluye contexto, alcance, dependencias, objeciones y decisión. | Cambiar solo el entorno o añadir una objeción crítica deja diferencias visibles. |
| M2 | Se vinculan ámbito, instancia y expediente. Se contrastan identidades y referencias normalizadas. | Se ensayan sustituciones de motor, instancia y versión, entorno incompatible, referencias reutilizadas, espacios, caracteres invisibles e identidades coincidentes. |
| M3 | Las exportaciones identifican el entorno y conservan la relación con el activo. | Se busca una etiqueta de prueba en JSON, HTML, CSV y texto extraído del PDF. Se compara el PDF de ejemplo con una exportación regenerada. |
| M4 | La selección profunda contiene la integral para un mismo inventario. | Se comparan los perfiles de ambos modos con cada uno de los 500 nombres del catálogo. La selección de I01 por dependencia conserva G05 y G10. |
| M5 | Se revisan responsables, interpretación de conceptos, medidas, contraste y condiciones de parada. | Hay controles específicos para FileVault, Windows Server, PHP-FPM, contratos, migración, Podman, virtualización, almacenamiento y consolidación de resultados. Las 5.000 fichas se comprueban estructuralmente. |
| M6 | La versión de la guía de supervisión se genera desde VERSION. | Se comprueba la coincidencia entre guía, datos y versión. El motor rechaza una versión incompatible declarada. |
| M7 | Se reconocen nombres con versiones, ediciones y expresiones habituales. | Se ensayan Nginx/1.26.3, PHP 8.3-FPM y SQL Server 2022 Developer. Una tecnología desconocida añade X58 y conserva el inventario incompleto. |
| M8 | Los turnos reúnen los perfiles de la agenda con los del modo escogido. | Los diez turnos se prueban sin términos y en combinación. El plan semanal descargado contiene P06, P08 y P09 y mantiene la selección del usuario. |

## Cómo actualizar las revisiones

1. Conserva los expedientes originales y su catálogo. No sustituyas automáticamente su versión. Reevalúa los criterios aplicables, las exclusiones y la vigencia de cada prueba. Registra en la nueva serie los antecedentes abiertos con su referencia original. A falta de una correspondencia comprobada, mantén el riesgo abierto y explícitalo en el informe.
2. En cada instantánea nueva indica `catalogVersion` igual a `4.1.0`, proyecto, fecha, entorno, alias, `instanceId`, productos con su edición y `assetVersion` si se conoce. No agrupes réplicas con estados diferentes. Si cambian esos datos, revisa la continuidad del activo y conserva la historia previa.
3. En cada resultado registra fecha de observación, referencia opaca, entorno y nivel. Si se declara instancia o versión en la fila debe coincidir con el activo. Consulta [niveles y vigencia](../references/v2.md). Una prueba funcional no sustituye al inventario operativo. Confirma la calidad de ambas fuentes.
4. Si hay incidentes, usa [respuesta y cierre](../references/respuesta.md). Documenta operador, revisor y, cuando proceda, responsable de aceptación con sus identificadores estables. El motor compara declaraciones. La autoridad, autenticidad e independencia real se verifican fuera del fichero.
5. Usa `supervisar` o `seguimiento` con **toda la serie**, en días distintos y orden creciente. En una instantánea aislada el valor `historyReviewed` es falso. Ninguna decisión de la herramienta autoriza cambios o publicaciones. Los informes individuales se leen junto al resultado histórico.

## Cobertura comprobada y límites

- 16 departamentos, 132 perspectivas, 500 perfiles y 5.000 criterios. Son roles de análisis y criterios de revisión. El agente debe obtener o pedir las pruebas pertinentes.
- 28 estrategias y 1.000 acciones base distintas. Hay 801 medidas asociadas a un criterio concreto, 1.300 por familia de producto, 660 por condición y 2.239 por tipo de operación. Los 700 escenarios son ejemplos sintéticos. No representan 700 incidentes reales ni 5.000 validaciones manuales.
- Las referencias de ficha orientan la consulta. Confirma la edición, fecha de soporte, parches del distribuidor y estado real del servicio. Si falta fuente específica, la ficha pide comprobar la guía primaria. Los adaptadores de .NET, Node.js y CISA KEV leen metadatos públicos. No certifican la vigencia ni la seguridad de los productos del usuario.
- La validación funcional usa expedientes ficticios, una matriz de 43 modos por 250 tecnologías y el configurador en Edge para Windows con anchos de 1.366 y 390 píxeles. No incluye instalaciones reales de los productos, pruebas en dispositivos macOS o Linux, inspecciones de servidores ni intervención en producción.
- La agenda prepara revisiones. El aprendizaje genera una propuesta pendiente de autorización, con contraste negativo, regresión y retorno. No activa tareas programadas ni modifica el catálogo.

## Recorrido reproducible

Desde la carpeta de la skill, con Node.js 18 o posterior, ejecuta las órdenes con los expedientes ficticios incluidos.

```text
node scripts/studio.cjs turno F04 Nginx "PHP 8.3-FPM"
node scripts/studio.cjs protocolo SEC-T11-04
node scripts/studio.cjs respuesta assets/publicacion.json
node scripts/studio.cjs supervisar assets/publicacion.json assets/correccion.json assets/recaida.json
node scripts/studio.cjs seguimiento assets/publicacion.json assets/correccion.json assets/recaida.json
node scripts/studio.cjs aprender assets/propuesta.json
```

[Configurador](../FEATURE-MAP.html#configurador) · [Ejemplo en PDF](../assets/ejemplo.pdf) · [Guía de supervisión](../references/v3.md) · [Aprendizaje supervisado](../references/aprendizaje.md)
