# Misión 7 · Calidad

> Aquí solo van resultados **medidos u observados**. Lo que falta medir está marcado con ☐.

## 1. Indicadores (antes y después)
**Cómo se mide:** con los **mismos 5 registros** (los 5 partidos de una jornada, dos con un error plantado: un goleador de otro equipo y goleadores que no suman el marcador). Uno hace el proceso a mano sobre una copia de la hoja (tabla, goleo, sanciones y 11 avisos) y el otro cronometra; después se cronometra el proceso automatizado.

| Indicador | Antes (a mano) | Después (automatizado) | Cómo se midió |
|---|---|---|---|
| Tiempo por jornada: de tener los 5 resultados a tabla, goleo, sanciones y avisos listos (min) | ☐ | ☐ | Cronómetro; mismo conjunto de datos |
| Errores: de 2 errores plantados, cuántos llegan a la tabla | ☐ | ☐ | Comparar la tabla obtenida con la tabla correcta |
| Propio del caso: minutos entre capturar el último partido y que el delegado tenga el rol en su correo | ☐ | ☐ | Hora del envío del formulario y hora del correo recibido |

| Registro | Tiempo a mano (min) | Tiempo automatizado (min) | ¿Error detectado? |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| **Total** | | | |

Ahorro medido = (a mano − automatizado) / a mano.

## 2. Pruebas (una por requisito)
Se ejecutan en la hoja real con Apps Script. **Obtenido** y **Pasa** se llenan con lo que se vio en la corrida (captura en `evidencias/`).

| Prueba | Requisito | Datos de entrada | Esperado | Obtenido | Pasa |
|---|---|---|---|---|---|
| P1 | RF1 | *J1 · Buhos vs Real Dayo*, 2-1, goleadores `9, 11` y `7`, amarilla local `4` | 1 fila en `Partidos` y 4 en `Incidencias` | ☐ | ☐ |
| P2 | RF2 | Las 8 capturas inválidas de RF2 y el mismo partido dos veces | 8 + 1 filas en `Errores`, 0 filas nuevas en `Partidos`, correo «Captura rechazada» por cada una | ☐ | ☐ |
| P3 | RF3 | Jornada 1 con un 3-0, un 1-0, un 1-1 y dos 0-0 | 1.º el del 3-0 (DG +3), 2.º el del 1-0 (DG +1) | ☐ | ☐ |
| P4 | RF4 | Un jugador con 2 goles | 1.º en `Goleo` con 2 | ☐ | ☐ |
| P5 | RF5 | Dorsal 10 de Buhos con amarilla en las jornadas 1 a 5; después capturarlo en la 6 | Historial 5, contador 0, pendientes 1; en la jornada 6 rechazo «está suspendido» | ☐ | ☐ |
| P6 | RF6 | Cierre de la jornada 1 | `Rol` con los 5 partidos de la jornada 2, cada equipo una vez, 5 turnos | ☐ | ☐ |
| P7 | RF7 | Capturar 4 partidos y luego el 5.º | 0 correos con 4; 10 correos a delegados con el 5.º | ☐ | ☐ |
| P8 | RF8 | Cierre de jornada; luego dejar la siguiente a medias y correr `procesarJornada` | Informe al organizador; «Jornada N incompleta» con los partidos faltantes | ☐ | ☐ |
| P9 | RNF1 | Computadoras apagadas el domingo a las 21:00 | `procesarJornada` en *Ejecuciones* con estado Completado | ☐ | ☐ |
| P10 | RNF2 | Prueba «Sin secretos», propiedades del script y acceso de la hoja | 0 correos en el código; hoja restringida | ☐ | ☐ |
| P11 | RNF3 | Correr `procesarJornada` dos veces tras un cierre | 0 correos adicionales | ☐ | ☐ |

**Pruebas automáticas** (corren el código real de `/flujo` con Google simulado):

| Comando | Qué comprueba | Resultado |
|---|---|---|
| `node pruebas/motor.test.js` | 24 casos: calendario, 8 rechazos, no duplicar, captura válida, 5 amarillas con sobrantes, roja directa, tabla y goleo, cierre con 11 correos, domingo sin duplicar, jornada incompleta, reintento de correo, torneo completo, sin lógica repetida y sin secretos | ☐ (anotar «24/24 pasan» al correrlo) |

## 3. Revisión de código (cruzada)
*Revisor: ____ revisó el trabajo de ____ (completar).* Cada hallazgo se corrigió y se anota el commit.

| Revisión | Sí / No | Dónde (archivo y línea) | Hallazgo y corrección | Commit de la corrección |
|---|---|---|---|---|
| Hay lógica repetida en dos o más lugares | **Sí (versión anterior)** | Versión anterior: `Código.gs` (`alEnviarResultado` y `alEnviarIncidencia`), `Motor.gs` (`validarResultado` y `validarIncidencia`) | La lectura de campos y la validación de jornada estaban copiadas. Ahora hay una sola `leerCaptura` y una sola `validarCaptura` en `Motor.gs` | ____ |
| Hay archivos o código que no se usan | **Sí (versión anterior)** | Versión anterior: `Motor.gs` (`calcularSaldos`); hojas `Pagos`, `Saldos`, `Contactos`; carpetas `apps/` y n8n | El cobro no es parte del caso. Se quitaron la función y las carpetas; ☐ borrar las hojas `Pagos`, `Saldos` y `Contactos` | ____ |
| Las versiones del archivo coinciden con la ficha del stack | ☐ | `flujo/versiones.md` y `5-herramientas.md` | Llenar clasp y Node.js en ambos | ____ |
| Hay páginas web, HTML o archivos de interfaz que el proyecto no pide | **No** | — | El disparador es Google Forms; ya no hay apps | n/a |
| Hay contraseñas o datos fijos escritos dentro del código | **No** (antes **Sí**) | Versión anterior: `Ejecutables y Archivos/Link para APK.md` | Tenía una clave de acceso; se borró el archivo. ☐ Dar de baja la credencial Header Auth y desactivar los workflows en n8n. El correo del organizador vive en *Propiedades del script* | ____ |

**Otros hallazgos de la revisión, corregidos en `Motor.gs`:**
| Hallazgo (versión anterior) | Corrección |
|---|---|
| `generarRol` emparejaba por la tabla desde la jornada 2: los equipos podían repetir rival | `generarCalendario`: calendario todos contra todos (método del círculo) |
| `validarIncidencia` no revisaba suspensiones: un suspendido podía jugar | `validarCaptura` rechaza a quien tenga suspensión pendiente |
| `procesarJornada` mandaba el rol aunque faltaran partidos | Solo se cierra la jornada con sus 5 partidos; si falta alguno, se avisa al organizador |

## 4. Limitaciones conocidas
- No se registra la alineación: un suspendido solo se detecta si se le captura un gol o una tarjeta.
- No se capturan autogoles.
- Los resultados ya registrados se corrigen en la hoja, no desde el formulario.
- Gmail gratuito: 100 destinatarios al día.
