# Mantenimiento y publicación de Security Studio

El repositorio contiene la edición de autor. Los materiales para usar la skill se distribuyen en un ZIP independiente. Los datos de auditorías, las listas privadas, las credenciales y los informes ajenos a los ejemplos deben permanecer fuera del repositorio y de su historial.

## Preparar el entorno

Trabaja desde la raíz de una copia limpia con Git, Node.js 24 y Python 3.12. La automatización utiliza Node.js 24.16.0. Crea y activa un entorno de Python. En Windows puedes usar estas órdenes desde PowerShell.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

En macOS o Linux usa las equivalentes para tu terminal.

```sh
python3 -m venv .venv
. .venv/bin/activate
```

Instala las dependencias de mantenimiento y ejecuta la prueba completa. La instalación requiere conexión. Si utilizas un entorno ya preparado, la prueba local funciona sin consultar las fuentes de seguridad externas.

```text
python -m pip install --only-binary=:all: --require-hashes -r requirements.txt
npm ci --ignore-scripts --no-audit --no-fund
node node_modules/playwright/cli.js install --only-shell chromium
python -B tools/verificar.py
```

En una máquina Linux limpia el navegador puede necesitar bibliotecas del sistema. El flujo de GitHub utiliza la opción `--with-deps` durante su instalación en Linux. Si usas PowerShell y la ejecución de scripts está limitada, puedes usar npm.cmd y el ejecutable de Python dentro del entorno. El verificador pasa ese mismo intérprete al exportador de PDF.

## Flujo de trabajo

1. Edita solo las fuentes que correspondan a tu cambio. Mantén estables los identificadores y el orden de las tablas que asignan números por posición.
2. Actualiza las pruebas y ejecuta `node tools/build.cjs`. Revisa las diferencias, incluidos los archivos generados. Una compilación repetida debe dejar los mismos bytes.
3. Ejecuta `python -B tools/verificar.py`. Si detecta derivados pendientes, revisa los cambios y repite la verificación. Ante cualquier fallo descarta la salida para publicación, aunque ya exista un ZIP de otra ejecución.
4. Si todo pasa, encontrarás el ZIP de uso y su huella SHA-256 en la carpeta release. Git los excluye. Ejecuta `git status --short` y revisa el contenido que vas a compartir antes de confirmar los cambios.

En Windows, generar-skill.bat permite ejecutar la compilación y la verificación desde un entorno ya preparado. El parámetro --sin-pausa facilita su uso automatizado.

## Dónde hacer cada cambio

| Área | Fuentes principales |
| --- | --- |
| Perfiles y especialistas | tools/catalogo.txt, tools/expertos.txt, tools/tecnologias.txt y tools/ampliacion.txt |
| Fichas y familias | tools/expand.cjs, tools/plataformas.txt y tools/protocolos.txt |
| Departamentos y ciclo | tools/departamentos.json, tools/departamentos.cjs, tools/ciclo.txt y tools/supervision.md |
| Evidencia, acciones y contrastes | tools/evidencia.cjs, tools/medidas.json, tools/especialidad.json, tools/decisiones.txt y tools/contrastes.txt |
| Nuevas disciplinas y crisis | tools/areas5.txt, tools/pruebas5.txt, tools/respuesta5.txt, tools/expansion5.cjs y tools/incidentes5.txt |
| Selección, respuesta y seguimiento | scripts/studio.cjs, scripts/incidentes.cjs, scripts/comparison.cjs y scripts/cierre.cjs |
| Interfaz | tools/mapa.html y tools/panel.js |
| Referencias y fechas | tools/marcos-base.json, tools/fuentes41.json, tools/fuentes5.json y tools/enlaces-publicos.txt |
| Compilación y distribución | tools/build.cjs, tools/inventario.txt, tools/empaquetar.cjs y tools/privacidad.py |

El generador reconstruye la biblioteca, los protocolos, el mapa, el índice, los ejemplos HTML, las fichas y el manifiesto de integridad. Evita editar esas salidas a mano. Las reglas de tools/enfoque.txt y tools/operaciones.txt asignan una medida a los criterios que no tienen una propia en tools/medidas.json. Gana la primera coincidencia y una prueba rechaza las que aciertan a mitad de palabra. Si cambia un recuento contractual, revisa sus validaciones y la documentación antes de aprobarlo. El validador de estructura comprueba las rutas, las versiones, el inventario y los permisos previstos para la automatización.

## Privacidad y publicación

El verificador revisa el contenido de autor y todos los archivos del ZIP. Rechaza rutas no previstas, datos con patrones sensibles, referencias externas sin revisar, metadatos de documentos no permitidos y modificaciones de los PDF aprobados. Una prueba independiente introduce un correo ficticio en una copia temporal y exige que el empaquetador lo rechace antes de escribir la salida.

Para detectar además nombres reservados de tu organización, puedes indicar un archivo de texto externo con la variable de entorno `SECURITY_STUDIO_DENYLIST`. Utiliza un identificador por línea y un mínimo de tres letras o cifras. Si indicas una ruta que no existe, la verificación se interrumpe. Esta ampliación es opcional. No guardes el archivo en el proyecto ni lo inyectes en trabajos de terceros. Úsalo solo en un entorno de confianza con código revisado. Comprueba visualmente los cambios antes de difundirlos. Ningún filtro automático identifica todos los datos sensibles.

Para actualizar el PDF de muestra ejecuta `python tools/ejemplo.py ../candidato.pdf`. Revisa el texto, el aspecto de cada página y sus metadatos. Tras aprobar el contenido, sustituye assets/ejemplo.pdf, registra su huella en tools/pdf-revisados.json y recompila. Si cambia la paginación, actualiza el contrato de verificación del PDF y su prueba. La revisión de 4.0 es histórica y conserva su propia huella.

## Primera publicación en GitHub

- Crea un repositorio vacío con rama principal main. Sube el contenido completo de esta carpeta, incluidos los archivos que empiezan por punto. Evita importar el historial de trabajo privado. Revisa la identidad y el correo de los commits antes de enviarlos.
- Activa GitHub Actions y comprueba la primera ejecución en las tres plataformas. Configura la protección de main con una revisión humana, los controles de verificación obligatorios y restricciones al borrado o reescritura. Designa a los responsables de revisar cambios en permisos, dependencias e instrucciones de IA.
- Restringe a los mantenedores de publicación la creación y modificación de etiquetas que empiecen por v. Activa los informes privados de vulnerabilidades y las alertas de dependencias. Estas opciones se configuran en el repositorio remoto.
- Antes de publicar revisa que VERSION, README, CHANGELOG, package.json, package-lock.json y los expedientes de muestra coincidan con la versión. Revisa la migración de catálogos y los archivos generados. Evita cambiar el número de versión dentro de una contribución normal.
- Al enviar una etiqueta de versión, por ejemplo v5.1.2, se comprobará que coincide con VERSION y que el commit pertenece al historial de la rama predeterminada. El flujo ejecutará la verificación en Linux, Windows y macOS. Solo después, un trabajo separado publicará en GitHub Releases el ZIP creado en Linux y su huella. Las solicitudes de cambio y las ejecuciones manuales se limitan a validar.
- Verifica la descarga publicada y comunica su huella por un canal de confianza. Si se detecta un fallo, corrígelo en una nueva versión con una etiqueta distinta.

## Mantenimiento de dependencias

Revisa los cambios de GitHub Actions y npm propuestos por Dependabot. Conserva las acciones fijadas por identificador de commit y revisa el origen de cada actualización. Para Python, tras cambiar requirements.in vuelve a generar el archivo de versiones y huellas con `uv pip compile --python-version 3.12 --universal --generate-hashes --no-header --no-annotate requirements.in -o requirements.txt`. Repite la instalación en un entorno nuevo y las pruebas completas.

## Alcance de las verificaciones

Las pruebas de regresión, privacidad, navegación y aceptación reproducen casos ficticios. El verificador extrae el ZIP, ejercita la línea de comandos, coteja el PDF y ejecuta la matriz de selección y el configurador con dos anchos de pantalla. No administra sistemas reales. La comprobación de actualidad de las fuentes públicas es independiente y se solicita expresamente con `python tests/aceptacion.py --fuentes`.
