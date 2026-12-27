# Security Studio 5.1.1

**XORVITAN, SL** · [www.xorvitan.com](https://www.xorvitan.com) · info@xorvitan.com

Guía de revisión defensiva para equipos de software y operaciones. Permite organizar una revisión de seguridad, marcar lo que falta por comprobar y preparar la respuesta a un incidente con evidencias autorizadas. Incluye 8.000 criterios, 800 perfiles, 200 roles agrupados en 22 departamentos y 24 guías de incidente. Los roles representan perspectivas de análisis. El catálogo no acredita por sí solo el estado de un sistema.

## Elegir una descarga

Para usar la herramienta, descarga el ZIP de Security Studio de la sección Releases y comprueba su huella SHA-256. El archivo «Source code» contiene además las fuentes y las herramientas de mantenimiento. Si recibes una copia sin conexión, pide la huella por un canal de confianza.

Para mejorar el proyecto, consulta [cómo contribuir](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Para comunicar un posible problema con discreción, sigue la [política de seguridad](SECURITY.md).

## Empezar en dos minutos

1. Si recibes el ZIP, extráelo en una carpeta nueva. Conserva juntos todos los archivos de `security-studio`.
2. Abre [el configurador](FEATURE-MAP.html#configurador) en un navegador de escritorio. Funciona de forma local sin instalar un servidor. Elige un modo y las tecnologías aplicables. Lee el alcance antes de copiar el encargo.
3. En un asistente que admita skills locales, coloca la carpeta completa en su directorio de skills y recarga el asistente. Si admite archivos de instrucciones, indica la ruta a [SKILL.md](SKILL.md) con acceso a las referencias de esta carpeta.
4. Prueba con este encargo antes de aportar datos reales.

> Usa Security Studio para preparar una revisión 360 de un servicio ficticio con Nginx, PHP, SSO propio y un cliente de mensajería. Trabaja sin red y en modo de lectura. Enumera las evidencias necesarias y deja pendiente cualquier punto sin comprobar.

El mapa y las guías se pueden consultar en Windows, macOS y Linux. Para consultar el material sin un asistente, empieza por [los ejemplos](USAGE-EXAMPLES.md) y el [índice de perfiles](references/controls/indice.md).

## Comprobación local opcional

Para la línea de comandos se necesita Node.js 22 o posterior. Usa una versión con soporte. Abre una terminal en la carpeta que contiene `SKILL.md` y ejecuta estos comandos por separado.

```text
node scripts/studio.cjs calidad
node scripts/studio.cjs preparacion 360 "SSO propio" "Cliente de mensajería"
node scripts/studio.cjs informe assets/publicacion.json
```

La primera orden debe devolver `integrityErrors` vacío. El control de integridad compara los archivos con el manifiesto incluido. Para contrastar la procedencia de una descarga, verifica también la huella del ZIP por un canal de confianza.

Solo la exportación a PDF requiere Python 3 con ReportLab y sus fuentes Vera. Instala ReportLab en el entorno de Python que vayas a utilizar. El programa busca `python` en Windows y `python3` en macOS y Linux. Puedes indicar otro intérprete mediante `SECURITY_STUDIO_PYTHON`. Elige siempre un destino nuevo situado fuera de esta carpeta.

```text
node scripts/studio.cjs pdf assets/publicacion.json ../informe-de-prueba.pdf
```

## Privacidad y límites

- Los ejemplos son ficticios. Guarda los informes y la evidencia real fuera de la carpeta de distribución. Elimina identificadores, credenciales y datos de clientes antes de transferir material a otro servicio. El asistente que elijas puede procesar tus entradas fuera de tu equipo.
- El configurador prepara instrucciones. Los permisos de acceso, los cambios y las comunicaciones se deciden por separado. La mejora del catálogo requiere revisión humana.
- Las referencias externas se abren al seguir sus enlaces. La orden opcional `fuentes` consulta datos publicados por Microsoft, Node.js y CISA. Puedes omitirla. Las comprobaciones que requieran información actualizada quedarán pendientes hasta poder contrastarla.
- Si hay un incidente activo, consulta [coordinación de crisis](references/crisis.md) y [el parte de relevo](assets/parte-incidente.md). Distingue las señales observadas de las hipótesis.

## Versión y distribución

Esta edición conserva los identificadores del catálogo y utiliza nombres genéricos para los perfiles T81, T171 y T236. Revisa las equivalencias de tus inventarios antes de migrar evidencias. La [revisión de la versión 4.0](docs/Revision-Security-Studio-4.0.pdf) es un documento histórico anonimizado. Sus resultados y la huella que figura en él corresponden a esa versión.

Consulta [los cambios](CHANGELOG.md), [los formatos y procedimientos](references/operacion.md) y la [licencia MIT](LICENSE). Puedes usar, modificar, redistribuir y vender el software. Incluye el aviso de derechos de XORVITAN, SL y la licencia en todas las copias o porciones sustanciales. Antes de compartir una copia comprueba que no contenga tus propios expedientes, informes ni datos de configuración.
