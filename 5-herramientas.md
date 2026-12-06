# Misión 5 · Las herramientas

## Comparación de 3 opciones
Las calificaciones (1 a 5) son una **propuesta para defender**, no una verdad: cada integrante debe poder explicar sus notas.

| Criterio | Peso | A · n8n Cloud + Google Sheets + apps Python | B · Google Apps Script + Forms | C · Python + GitHub Actions |
|---|---|---|---|---|
| Cumple la restricción del caso (desempates, sanciones) | 3 | 4 | 4 | 5 |
| Corre en la nube sin mi computadora encendida | 3 | 5 | 5 | 5 |
| Tiene el disparador que necesito (al guardar, por hora) | 3 | 5 | 5 | 3 |
| Resuelve la entrada de datos por jugador (goles y tarjetas) de forma usable | 3 | 5 | 2 | 2 |
| La sabemos usar o aprender en el tiempo del proyecto | 2 | 4 | 4 | 3 |
| Gratis o con periodo de prueba suficiente | 1 | 3 | 5 | 5 |
| Se puede exportar y guardar en el repositorio | 1 | 5 | 4 | 5 |
| **Total ponderado** | | **73** | **65** | **61** |

Por qué estas notas (para la defensa):
- **A (elegida):** n8n da los disparadores (webhook y reloj) y los nodos de código en JavaScript, los workflows se exportan como `.json` y se envían correos con Gmail. Las apps resuelven la captura por jugador, que es el punto difícil. *Costo:* depende de la disponibilidad y vigencia de n8n Cloud.
- **B:** muy buena integración con Sheets y Gmail, pero capturar goles y tarjetas por jugador en un formulario es lento (22 jugadores por equipo) y propenso a errores.
- **C:** buena para la lógica, pero un disparador “al guardar” exige servidor o webhook propio, y leer Sheets desde Actions necesita credenciales extra.

## Ficha del stack
> Las versiones se **consultan** en el proyecto (archivos `requirements.txt`, `pyproject.toml`) o en la herramienta; las que dicen «CONSULTAR» las llenan ustedes mirando la herramienta.

| Pieza | Tipo | Versión exacta | Qué hace en el proyecto | Qué descartamos y por qué |
|---|---|---|---|---|
| Python | Lenguaje | 3.13 (`python313.dll` del EXE). Confirmar con `python --version` | Lenguaje de las tres apps. | JavaScript/Kotlin: el equipo ya domina Python. |
| Flet | Biblioteca de interfaz | `flet==1.1.4` | Apps móviles de consulta y de registro Android. | HTML/web: el profesor pidió no usar HTML. |
| CustomTkinter | Biblioteca de interfaz | `customtkinter==5.2.2` | App de registro para Windows. | Tkinter simple: aspecto más pobre. |
| Requests | Biblioteca | `requests>=2.32,<3` | Llamadas HTTP y respuestas JSON a los webhooks. | `urllib`: más código para lo mismo. |
| PyInstaller | Herramienta de empaquetado | `pyinstaller>=6,<7` (modo `onedir`) | Genera el `.exe` de Windows. | Pedir instalar Python al usuario. |
| n8n Cloud | Plataforma de automatización | CONSULTAR (menú **Help → About**) | Ejecuta WF-01 a WF-04, webhooks, reloj y correo. | Apps Script y Python + Actions (ver matriz). |
| JavaScript (nodos *Code* de n8n) | Lenguaje | La que provee n8n Cloud | Reglas deportivas: validar, calcular tabla, goleo, sanciones, correos. | Python en n8n: menos soportado. |
| Google Sheets API | Servicio o API | `v4` (`values:batchGet` / `batchUpdate`) | Base de datos de 12 pestañas. | SQLite/SQL Server: más infraestructura para el cliente. |
| Gmail (OAuth2) | Servicio o API | CONSULTAR | Envía los correos a delegados y organizador. | Telegram: los delegados usan correo. |
| Flutter / JDK / Android SDK | Herramientas de compilación | CONSULTAR (`flet doctor`) | Compilan los APK. | — |

## Tres decisiones de diseño
| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Cómo se captura el resultado | Hoja directa, formulario, app | **App con botones por jugador** (Windows y Android) | Captura rápida y validada; hay que mantener el código de las apps. La app no escribe en Sheets: todo pasa por n8n. |
| Dónde viven las reglas y los cálculos | En la app, en la hoja, en n8n | **En n8n (nodos Code)**; las tablas son *proyecciones* recalculadas desde PARTIDOS | Las apps no calculan nada; no se suma sobre valores anteriores, lo que evita duplicar estadísticas. |
| Cómo se evita enviar dos veces un correo | Enviar siempre, marcar en la hoja | **Hoja NOTIFICACIONES con estados** (`PENDIENTE → EN_PROCESO → ENVIADO` / `REVISAR`) | No hay doble envío secuencial; no se garantiza «exactamente una vez» ante peticiones simultáneas. |

## Sobre la interfaz
El caso decía que no se usaran interfaces innecesarias ni páginas web. Platicamos con el profesor: **se permite interfaz, pero no HTML**. Nuestro proyecto sí la requiere porque la entrada (goles y tarjetas por jugador) y la salida (tabla, goleo, sanciones) serían difíciles de usar y de apreciar sin ella. Por eso se eligieron aplicaciones móviles y de escritorio.

## Reglas de construcción (se revisan en la Misión 7)
- Sin HTML.
- Sin claves en el repositorio: `X-Admin-Key` y credenciales de Google/Gmail se configuran en n8n o se escriben al abrir la app. `.venv/`, `build/` y `dist/` en `.gitignore`.
- Cada app trae `requirements.txt` o `pyproject.toml` con versiones fijas.
- Las apps solo muestran lo que devuelve la API: no recalculan tabla ni sanciones.
- Cambios en los workflows: se exportan de nuevo a `/flujo` y se suben con un commit.
