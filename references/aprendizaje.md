# Aprendizaje supervisado

Al acabar ejecuta balance sobre la instantánea si está disponible y revisa los perfiles X53 a X60. Al acabar una revisión busca falsos positivos, incidentes omitidos, correcciones incompatibles, huecos de cobertura y desacuerdos. Si no hay evidencia transferible deja constancia y no propongas reglas.

Clasifica cada lección. Los avisos dinámicos van a la caché privada fechada. Preferencias y excepciones se quedan en el proyecto. Solo un patrón general reproducible en dos escenarios sintéticos diferentes puede convertirse en propuesta global. Anonimiza, contrasta fuentes, busca reglas solapadas y descarta ampliaciones de autoridad.

Copia [el ejemplo](../assets/propuesta.json) fuera de la instalación. Ejecuta `node scripts/studio.cjs aprender propuesta.json`. Presenta ID, versión, lección, evidencia, antes, después, prueba positiva, prueba negativa y reversión. El validador solo comprueba estructura. Revisa manualmente privacidad, fuentes e impacto. Devuelve «Pendiente de autorización. No he cambiado la skill». Aplica [autorización](autorizacion.md).

Tras aprobación exacta, el mantenedor guarda la versión anterior, añade una prueba que demuestre el problema, actualiza la fuente canónica en una copia de trabajo, reconstruye, compara ID y resultados, ejecuta las pruebas, actualiza VERSION y CHANGELOG y valida el ZIP. Si cambia un criterio de forma incompatible, reserva el ID anterior y documenta migración. Nunca edites una ficha generada como único cambio. Revertir recupera el paquete anterior validado sin sobrescribir memorias. Si falla la regresión conserva la propuesta sin publicar.
