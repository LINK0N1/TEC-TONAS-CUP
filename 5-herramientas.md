# Misión 5 · Las herramientas

## Comparación de 3 opciones
Las calificaciones (1-5) son una **propuesta para discutir**: cada integrante debe poder defenderlas. Ajusten «La sabemos usar» a la realidad del equipo.

| Criterio | Peso | A · Google Apps Script | B · Python + GitHub Actions | C · Make |
|---|---|---|---|---|
| Cumple la restricción del caso (lógica de sanciones y desempates) | 3 | 4 | 5 | 2 |
| Corre en la nube, sin mi computadora encendida | 3 | 5 | 5 | 5 |
| Tiene el disparador que necesito (formulario, hora) | 3 | 5 | 3 | 4 |
| La sabemos usar o aprender en el tiempo del proyecto | 2 | 4 | 3 | 3 |
| Es gratis o su versión de prueba alcanza | 1 | 5 | 5 | 3 |
| Se puede exportar y guardar en el repositorio | 1 | 4 | 5 | 3 |
| *Propio:* lee/escribe la hoja de datos y manda correos a 10 delegados sin credenciales extra | 2 | 4 | 3 | 3 |
| **Total ponderado** | | **67** | **61** | **51** |

Por qué estas notas (resumen para la defensa):
- **A:** el formulario y la hoja son de Google; el disparador por envío de formulario y por hora ya existe y los correos salen desde la misma cuenta. Límite: 6 min por ejecución y 100 destinatarios/día (alcanza para 10 correos).
- **B:** es lo más cómodo para la lógica (ordenar, desempatar), pero leer la hoja desde GitHub exige credenciales de la API de Google, y el servidor se borra al terminar, así que hay que guardar de vuelta con commits.
- **C:** cada paso gasta crédito y las reglas de sanciones/desempates se vuelven difíciles de expresar en módulos visuales.

## Ficha del stack
> La columna de versión **se consulta en la herramienta o la terminal, no se copia de internet**. Los espacios «CONSULTAR» los llenan ustedes.

| Pieza | Tipo | Versión exacta | Qué hace en mi proyecto | Qué otra opción descarté y por qué |
|---|---|---|---|---|
| Google Forms | Herramienta sin código | CONSULTAR | Recibe los resultados y las incidencias (goles y tarjetas por dorsal) y dispara el proceso. | Capturar directo en la hoja: sin validaciones, más errores. |
| Google Sheets | Servicio o API | CONSULTAR | Guarda equipos, jugadores, partidos, incidencias, pagos y las tablas calculadas. | CSV/SQLite: el cliente tendría que instalar algo para consultarla. |
| Google Apps Script | Servicio o API | CONSULTAR | Ejecuta el flujo: valida, calcula, sanciona, programa y envía. | Python + Actions: ver matriz. |
| JavaScript (motor V8) | Lenguaje de programación | `runtimeVersion` en `appsscript.json` | Escribe la lógica del cálculo. | Python: requeriría credenciales y un segundo lenguaje. |
| Gmail (vía MailApp) | Servicio o API | CONSULTAR | Envía el resumen a los delegados y el reporte al organizador. | Telegram: solo para avisos, y los delegados usan correo. |
| clasp | Herramienta sin código | `clasp --version` | Baja el código de Apps Script al repositorio. `.clasp.json` y `.clasprc.json` van en `.gitignore`. | Copiar el código a mano: se desactualiza. |

## Tres decisiones de diseño
| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Cómo se capturan los resultados | Directo en la hoja, correo, formulario | Formulario con validaciones | Menos capturas con error y no hay que construir una interfaz; el formulario tiene campos fijos, así que cambiar la captura exige editarlo. |
| Dónde guardar los datos | Google Sheets, CSV, SQLite | Google Sheets | El organizador consulta la tabla sin instalar nada; no sirve si crecieran a miles de partidos. |
| Cómo reparar desempates y sanciones | Reglas escritas dentro del código, tabla de reglas en la hoja | Tabla de reglas en la hoja (3 pts, 5 amarillas, 1 partido por roja, $200, $50) | Cambiar una regla no requiere tocar código; hay que validar que nadie la borre por accidente. |

## Reglas de construcción (se revisan en la Misión 7)
Sin HTML ni interfaz propia. Secretos fuera del repositorio (`.clasp.json` y `.clasprc.json` en `.gitignore`). Cada cambio en el flujo se baja con `clasp pull` y se sube con un commit. Una sola función por lógica repetida (por ejemplo, una función `ordenarTabla()` que usan los correos y la hoja).
