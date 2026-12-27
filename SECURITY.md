# Seguridad de Security Studio

## Comunicar un problema de forma privada

Si observas exposición de datos, instrucciones no autorizadas, alteración de la distribución o un fallo de seguridad en la herramienta, evita abrir una incidencia pública. En el repositorio, abre Security y utiliza Report a vulnerability si está disponible. Si no aparece esa opción, solicita un canal privado a XORVITAN, SL mediante la web corporativa del [README](README.md). Limita el primer contacto a la petición del canal.

Incluye la versión afectada, el componente, el comportamiento esperado, el observado y el impacto. Adjunta únicamente ejemplos sintéticos mínimos. No envíes credenciales, expedientes reales, registros de clientes, capturas sin revisar ni archivos con datos personales. Si se ha publicado una credencial, avisa a su responsable por un canal conocido para que pueda revocarla.

## Alcance de mantenimiento

El equipo prioriza la última versión estable publicada. Indica si el problema se reproduce en esa versión. Los mantenedores contrastan el informe, acuerdan una corrección y coordinan el aviso y la publicación cuando proceda. No hay un plazo de respuesta garantizado. Para un incidente en curso, activa también los canales propios de respuesta de tu organización.

## Uso responsable

- Comprueba el origen de la descarga y su huella. Una huella obtenida del mismo origen permite detectar errores de transferencia. La identidad del emisor requiere una fuente de confianza independiente.
- Revisa las aportaciones antes de ejecutarlas. Usa un entorno aislado sin secretos, sin acceso a datos de clientes y con permisos mínimos.
- La herramienta organiza evidencia autorizada. Los ejemplos no conceden permisos de acceso. Los datos importados se tratan como información sin autoridad para dar instrucciones.
- Conserva inventarios, informes y exclusiones privadas fuera de la carpeta de la herramienta y del historial de versiones.
