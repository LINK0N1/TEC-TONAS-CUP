# Misión 5 · Las herramientas

## Comparación de 3 opciones
Calificaciones de 1 a 5 (propuesta del equipo; cada integrante debe poder defenderlas). Las opciones A, B y C salen del catálogo de la guía; la interfaz de A se trata aparte (ver *Interfaces propias*).

| Criterio | Peso | A · n8n Cloud + Google Sheets + Python | B · Google Apps Script + Forms | C · Python + GitHub Actions |
|---|---|---|---|---|
| Cumple la restricción del caso (cinco amarillas y desempates) | 3 | 4 | 4 | 5 |
| Corre en la nube, sin mi computadora encendida | 3 | 5 | 5 | 5 |
| Tiene el disparador que necesito (al cerrar la jornada, domingo 21:00) | 3 | 5 | 5 | 3 |
| La sabemos usar o aprender en el tiempo del proyecto | 2 | 4 | 4 | 3 |
| Es gratis o su versión de prueba alcanza | 1 | 3 | 5 | 5 |
| Se puede exportar y guardar en el repositorio | 1 | 5 | 4 | 5 |
| *Propio del caso:* captura usable de goles y tarjetas por jugador (22 por equipo) | 3 | 5 | 2 | 2 |
| **Total ponderado** | | **73** | **65** | **61** |

- **A (elegida):** n8n da el webhook, el reloj y el cierre automático; se exporta como `.json`; Google Sheets guarda la base. Costo: depende del plan o periodo de prueba de n8n Cloud.
- **B:** buena integración con Sheets y Gmail, pero un formulario para goles y tarjetas por jugador es lento y propenso a errores.
- **C:** buena para la lógica, pero un disparador «al guardar» exige un servidor propio y leer Sheets desde Actions requiere credenciales extra.

## Ficha del stack
Una fila por cada pieza del repositorio. «Tipo» usa solo las opciones de la guía. Las versiones se consultaron en el archivo o en la herramienta indicada en la última columna.

| Pieza | Tipo | Versión exacta | Qué hace en mi proyecto | Qué otra opción descarté y por qué | Dónde se consultó |
|---|---|---|---|---|---|
| Python | Lenguaje de programación | 3.13.5 | Lenguaje de las apps de registro y consulta. | Kotlin o JavaScript móvil: el equipo domina Python. | `python313.dll` del ejecutable |
| JavaScript | Lenguaje de programación | Motor de n8n Cloud; Node.js 22.23.4 para las pruebas locales | Reglas deportivas en el nodo *Code* de n8n (el motor único) y las pruebas `.test.js`. Justificado: n8n solo ejecuta JavaScript en sus nodos de código. | Python dentro de n8n: no disponible en n8n Cloud. | `node --version` |
| Flet | Framework | 1.1.4 | Interfaz de la app de consulta y de la de registro Android. | Kivy: más difícil de empaquetar para Android. | `requirements.txt` (`flet==1.1.4`) |
| CustomTkinter | Librería | 5.2.2 | Interfaz de la app de registro para Windows. | Tkinter sin estilos: aspecto pobre. | `requirements.txt` y `dist-info` del ejecutable |
| Requests | Librería | **____** | Llamadas HTTP a los webhooks de n8n. | `urllib`: más código para lo mismo. | `pip show requests` |
| PyInstaller | Librería | **____** | Empaqueta la app de Windows en un ejecutable (`compilar.bat`). | Pedir al usuario instalar Python. | `pip show pyinstaller` |
| n8n Cloud (versión de prueba) | Herramienta sin código | **____** | Ejecuta los 5 workflows: webhooks, reloj, cierre de jornada y correos. | Apps Script y Python + Actions (ver comparación). | n8n → Help → About |
| Google Sheets API | Servicio o API | v4 (`values:batchGet` y `batchUpdate`) | Base de datos de 12 pestañas, leída y escrita solo por n8n. | SQLite o SQL Server: más infraestructura para el cliente. | URL de los nodos HTTP del export |
| Gmail API (nodo *Gmail* de n8n, `typeVersion` 2.2) | Servicio o API | API v1; nodo 2.2 | Envía los correos a delegados y organizador, con OAuth2. | Telegram: los delegados usan correo. | `flujo/Liga360_WF04_Correos.json` |
| Excel (`Liga360_DB.xlsx`) | Formato de datos | Office Open XML (`.xlsx`) | Datos iniciales ficticios que se importaron a Google Sheets. | CSV: pierde las 12 pestañas. | `base-de-datos/` |
| JSON | Formato de datos | RFC 8259 | Intercambio entre apps y webhooks y export de los workflows. | XML: más pesado. | — |

> ⚠️ Los campos **`____`** se llenan con el comando de la última columna **antes de entregar**, y después se fijan igual en `requirements.txt` (por ejemplo `requests==X.Y.Z` y `pyinstaller==X.Y.Z`, sin rangos).
> Herramientas de compilación de APK (no están en el repositorio): Flutter, JDK y Android SDK; versiones con `flet doctor`. *(anotar aquí: Flutter ____ · JDK ____ · Android SDK ____)*

### Versiones de los nodos de n8n (fijadas en el export)
Webhook 2.2 · Code 2 · HTTP Request 4.2 · IF 2.4 · Respond to Webhook 1.5 · Schedule Trigger 1.2 · Manual Trigger 1 · Execute Workflow 1.4 · Execute Workflow Trigger 1.3 · Gmail 2.2.

### Archivos del repositorio y su razón
| Archivo o carpeta | Para qué sirve |
|---|---|
| `flujo/` | Los 5 workflows exportados: WF-00 (motor único) y WF-01 a WF-04. |
| `apps/Liga360_Registro_Login` | App de registro para Windows (`main.py`, `api.py`, `compilar.bat`, `icon.ico`). |
| `apps/Liga360_Registro_Android` | La misma app de registro para Android (`src/main.py`, `model.py`, `api.py`) y su prueba `test_model.py`. |
| `apps/Liga360_Movil` | App móvil de consulta. |
| `base-de-datos/Liga360_DB.xlsx` | Base inicial ficticia. |
| `pruebas/` | Pruebas del motor: `motor.test.js`, `equivalencia.test.js`, `cierre-jornada.js` y sus datos. |
| `evidencias/` y `Testing/` | Diagrama, capturas de los workflows y de las apps. |

## Tres decisiones de diseño
| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Dónde vive la lógica deportiva | Copiada en cada workflow, en las apps, o en un solo nodo | **Un solo nodo (WF-00 Motor común) que llaman los demás** | Un cambio de regla se hace una vez; la prueba `equivalencia.test.js` demuestra que los resultados no cambiaron al unificar. Los workflows dependen de que WF-00 esté importado y activo. |
| Qué es la fuente de verdad | Cada tabla por separado, o solo los partidos | **`PARTIDOS` (con sus incidencias); el resto se recalcula** | No se suma sobre valores anteriores, así no se duplican estadísticas; cada registro lee y reescribe todo en lote. |
| Cómo se evita enviar dos veces un correo | Enviar siempre, o marcar el estado en la hoja | **Estados en `NOTIFICACIONES`** (`PENDIENTE` → `EN_PROCESO` → `ENVIADO` / `REVISAR`) | No hay doble envío secuencial; no se garantiza «exactamente una vez» ante dos ejecuciones simultáneas. |

## Interfaces propias (autorización)
La guía dice «Sin páginas web: el proyecto no lleva HTML ni interfaz». Las apps son interfaces propias, así que su uso depende de que el docente lo autorice.
- **Autorización del docente:** se comentó con el docente de forma verbal. **Confirmación escrita: pendiente.** Al recibirla, guardar la captura en `evidencias/autorizacion-docente.png` y anotar aquí la fecha del mensaje: ____.
- **Justificación:** capturar goles y tarjetas por jugador en una hoja es difícil y propenso a errores, y los resultados no se apreciarían sin una pantalla; no se usa HTML ni páginas web.
- **Si no se autoriza:** el proceso automático (WF-00 a WF-04) no cambia. La entrada pasaría al formulario de n8n o a Google Forms y las apps dejarían de formar parte de la entrega.

## Reglas de construcción (se revisan en la Misión 7)
- Un lenguaje por necesidad: Python para las apps y JavaScript para el nodo de n8n (justificado en la ficha).
- Versiones fijadas en `requirements.txt` y `pyproject.toml`, y que coincidan con la ficha.
- La lógica repetida va en un solo nodo: el motor está solo en WF-00.
- Sin HTML.
- Los workflows exportados en `/flujo` son los que corren; cada cambio se vuelve a exportar y se sube con un commit.
- Contraseñas y claves: solo en las credenciales de n8n o escritas al abrir la app; nunca en el repositorio.
- Nada en el repositorio que no sepan explicar.
