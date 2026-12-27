# Evaluación por evidencia

## Unidad de trabajo

Una fila por alias de proyecto, entorno, activo estable y control. Si un servicio tiene administraciones o versiones distintas, separa instancias. Los controles comunes pueden evaluarse en un activo de gobierno compartido. En otros activos referencia el resultado heredado solo si cubre exactamente ese entorno. No agrupes por nombres parecidos. Evalúa diseño, documentación y estado efectivo por separado. Comprueba existencia, soporte, configuración, accesibilidad autorizada, actividad y recuperación.

Para cada fila usa la evidencia sugerida en la ficha como punto de partida. Establece primero el valor esperado desde la política aprobada o el manual oficial aplicable a la versión. Compara con el valor efectivo fechado, explica la diferencia y registra la referencia. Para criterios como «suficiente», «vigente» o «limitado», documenta umbral, dueño y fuente. Sin umbral justificable usa NV. Si hay contradicción conserva ambas fuentes y pide conciliación. La fecha por sí sola no acredita vigencia después de un cambio.

| Estado | Condición |
|---|---|
| OK | Evidencia actual cubre todo el criterio |
| FALLO | Incumplimiento demostrado |
| PARCIAL | Parte demostrada y otra insuficiente, con brecha identificada |
| NA | Inaplicable por arquitectura documentada, justificar |
| NV | No verificable por falta, caducidad o conflicto de pruebas |
| PENDIENTE | Aún no revisado |

No uses NA por falta de acceso. Una aceptación de riesgo no cambia FALLO a OK. Conserva aprobador, alcance, compensación y vencimiento. Al vencer, vuelve a priorizar. En caso de señal urgente sin evidencia concluyente, escala la investigación aunque siga NV.

## Cuatro decisiones frecuentes

- Nginx — contrasta la lista aprobada por interfaz, zona y finalidad con el mapa administrativo de escucha, configuración efectiva, proxy, publicación de contenedores y firewall. Si el puerto no está permitido, informa la desviación. Solo afirma alcance externo si la evidencia lo acredita. Antes de proponer retirada identifica dependencias y acceso alternativo.
- PHP — separa CLI, pool FPM por sitio y versión instalada. Contrasta paquete completo, proveedor y cobertura extendida. Si falta el runtime web marca su estado NV. Exige evidencia posterior a recarga y pruebas de compatibilidad antes del cierre.
- Accesos — conserva cronología y zona horaria, distingue intento, autenticación, sesión y operación. Correlaciona actor seudónimo, autorización vigente, VPN, trabajo automático y ticket. Si solo constan fallos no afirmes entrada. Si hay éxito sin contexto, escala como sospecha. Solo confirma acceso no autorizado con evidencia de operación y ausencia acreditada de permiso. Preserva originales y deriva al responsable sin notificar externamente ni cambiar accesos.
- SaaS — documenta en una matriz sintética entidad, actor, recurso, operación, estado, decisión esperada y resultado observado. Incluye A y B, titular, invitado, baja, cambio de rol, soporte y doble membresía. Exige evidencias funcionales de separación en lectura, modificación, caché, colas, archivos, búsquedas, informes y RAG. No extrapoles un caso correcto a los demás. Si un informe acredita datos cruzados, prioriza confidencialidad, preservación y escalado. No reproduzcas con datos reales.

## Decisión

P0 emergencia en curso, escalar ahora. P1 crítica, valoración inmediata y seguimiento con plazo acordado. Para crisis aplica [el protocolo de incidentes](crisis.md). P2 alta, 7 días. P3 media, 30 días. P4 baja, 90 días. P5 mejora planificada. Son objetivos iniciales ajustables por negocio. Justifica por daño, alcance, datos, exposición acreditada, mitigaciones, urgencia y disponibilidad. Nunca bases la prioridad solo en CVSS, KEV, EPSS o votos.

Cobertura = 100 × (OK + FALLO + PARCIAL) / (seleccionados − NA). Conformidad = 100 × OK / verificados. Denominador cero se muestra sin dato. Informa aparte incertidumbres, tecnologías sin ficha, riesgo residual, cambios y confianza alta (fuentes actuales conciliadas), media (parcial) o baja (vacíos). Una cobertura alta sobre alcance incompleto no certifica el conjunto. Bloquea recomendación favorable ante P0/P1, objeción crítica o garantía esencial sin verificar. Para pre-deploy expresa bloqueado, condicionado o apto para el alcance revisado.

Propón objetivo de configuración, responsable, dependencias, esfuerzo, prueba en entorno aislado, ventana, copia, reversión y evidencia de éxito. Agrupa por causa sin perder ID. Solo cierra tras cambio autorizado y evidencia nueva posterior comparable, comprobando servicio y acceso legítimo. Si reaparece, reabre el mismo ID.
