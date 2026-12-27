# Contribuir a Security Studio

Gracias por ayudar a mantener la herramienta. Aceptamos criterios, mejoras de los procedimientos, documentación, pruebas y correcciones del configurador. Para un posible fallo de seguridad de la propia herramienta sigue [SECURITY.md](SECURITY.md). Consulta también el [código de conducta](CODE_OF_CONDUCT.md).

## Antes de proponer un cambio

1. Revisa las incidencias abiertas. Para un cambio amplio, describe primero el problema y el alcance en una propuesta.
2. Trabaja sobre una copia de las fuentes del repositorio. El ZIP de uso contiene el catálogo compilado. Los archivos de autor y las pruebas se encuentran en el repositorio.
3. Crea una rama para una mejora concreta. Evita mezclar una revisión de contenido con una actualización de dependencias.
4. Utiliza datos inventados. Quita identificadores de clientes, usuarios, rutas, direcciones internas, claves y metadatos personales de documentos, capturas y mensajes. Revisa también el autor y el correo que Git guarda en cada commit.

## Qué necesita un control nuevo

| Campo | Qué documentar |
| --- | --- |
| Objetivo | Riesgo que se reduce, tecnología, versiones y excepciones |
| Fundamento | Fuente primaria pública, apartado y fecha de contraste |
| Evidencia | Mínimo necesario para determinar el estado sin recopilar datos sensibles |
| Decisión | Caso conforme, caso que falla y caso sin datos suficientes |
| Respuesta | Responsable, contención, corrección, verificación y condición de parada |
| Compatibilidad | Identificadores relacionados, dependencias y efecto sobre expedientes anteriores |

Por ejemplo, una propuesta sobre acceso a bases de datos puede comparar dos inventarios ficticios. En uno, el acceso queda restringido a la aplicación. En el otro, la política documentada abarca destinos no previstos. Si falta la política efectiva, el resultado debe quedar pendiente. Describe la corrección propuesta y cómo verificarla mediante evidencia autorizada.

## Preparar el cambio

Consulta DESARROLLO.md en la raíz del repositorio. Edita las fuentes del catálogo y conserva los identificadores existentes. Añade al menos una prueba que permita distinguir el comportamiento anterior del nuevo. Regenera los archivos derivados, revisa las diferencias y ejecuta la verificación completa. La edición de uso funciona sin instalar las herramientas de desarrollo.

## Revisión

Abre una solicitud de cambios con el objetivo, el alcance, las evidencias sintéticas y los resultados de las pruebas. Declara los cambios en permisos, conexiones, licencias y dependencias. Los mantenedores revisan especialmente las instrucciones para agentes y los procedimientos que puedan afectar a disponibilidad o privacidad. Un cambio en una acción automática requiere revisión humana antes de incorporarse.

Al contribuir confirmas que tienes derecho a compartir tu aportación bajo la [licencia MIT del proyecto](LICENSE). Enlaza las fuentes externas y redacta el contenido con tus palabras. Evita incorporar documentos o materiales de terceros sin permiso.
