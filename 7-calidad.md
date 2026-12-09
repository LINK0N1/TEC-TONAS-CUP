# Misión 7 · Calidad

> Aquí solo van resultados **medidos u observados**. Lo que todavía no se mide queda marcado como pendiente; no se rellena con estimaciones (las estimaciones están en `2-negocio.md`).

## 1. Indicadores (antes y después)
**Cómo se mide:** con los **mismos 5 registros** (5 partidos de la jornada 5, dos de ellos con un error plantado: un jugador de otro equipo y un marcador que no coincide). Una persona hace el proceso a mano y otra lo cronometra; después se cronometra el proceso automatizado.

| Indicador | Antes (a mano) | Después (automatizado) | Cómo se midió |
|---|---|---|---|
| Tiempo por operación: de registrar los 5 partidos a tener tabla, goleo y sanciones actualizados (min) | **pendiente** | **pendiente** | Cronómetro de la persona que mide; mismo conjunto de datos |
| Errores: capturas incorrectas o cálculos mal hechos que llegan a la tabla (de 5 registros, 2 con error plantado) | **pendiente** | **pendiente** | Comparar contra la tabla de referencia de `pruebas/cierre-jornada.js` |
| Propio del caso: minutos entre registrar el último partido y que el delegado vea su aviso con rol y sanciones | **pendiente** | **pendiente** | Hora del último guardado y hora del correo recibido |

**Hoja de medición** (llenar al cronometrar):
| Registro | Tiempo a mano (min) | Tiempo con LIGA 360 (min) | ¿Error detectado? |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| **Total** | | | |

Ahorro = (a mano − automatizado) / a mano, calculado **solo** con estos números.

## 2. Pruebas (una por requisito definitivo)
**Cómo leer «Obtenido»:** *simulado* = salida real del motor (WF-00) ejecutado en local con `node` sobre los datos ficticios; *pendiente (n8n real)* = falta correrlo contra n8n Cloud y Gmail. `Pasa` indica si el resultado obtenido coincide con lo esperado.

| Prueba | Requisito | Datos de entrada | Esperado | Obtenido | Pasa |
|---|---|---|---|---|---|
| P1 | RF1 | `registrar_partido` P023, 0-1, J0118 con 1 gol y 1 amarilla | Partido `FINALIZADO` con sus incidencias | *Simulado:* «Resultado registrado y estadísticas actualizadas». *Clave incorrecta (401/403): pendiente (n8n real)* | Sí (simulado); clave: pendiente |
| P2 | RF2 | 9 capturas inválidas (negativo, texto, goles que no suman, doble amarilla con roja, jugador ajeno, inexistente, repetido, jornada no habilitada, suspendido); luego repetir P023 igual y con otro marcador | 9 rechazos con su código; repetido sin duplicar; cambio = 409 | *Simulado:* `MARCADOR_O_INCIDENCIAS_INVALIDAS` (×2), `GOLES_NO_COINCIDEN_CON_MARCADOR`, `INCIDENCIA_INVALIDA`, `JUGADOR_INVALIDO_O_DUPLICADO` (×3), `JORNADA_NO_HABILITADA`, `JUGADOR_SUSPENDIDO: J0201`; repetido: «Ya registrado (sin duplicar)»; cambio: `PARTIDO_YA_REGISTRADO` | Sí (simulado) |
| P3 | RF3 | Partidos de las jornadas 1 a 4 | Tabla igual a la hoja `POSICIONES`; empate de puntos resuelto por DG | *Simulado:* idéntica a la hoja. En 3 puntos, Cruz Atiuh (DG −5) queda antes que Tulos (DG −8) | Sí (simulado) |
| P4 | RF4 | Mismos partidos | Goleo ordenado y tarjetas por jugador; J0118 con 4 amarillas en el ciclo | *Simulado:* goleo idéntico a la hoja (1.º Andrés Mendoza Torres, 3 goles); J0118: 4 amarillas en total y en el ciclo | Sí (simulado) |
| P5 | RF5 | P023 con la 5.ª amarilla de J0118; después P027 con y sin J0118 | Sanción para el siguiente partido de su equipo; ciclo 0, historial 5; bloqueo; `CUMPLIDA` | *Simulado:* sanción `P023-J0118-0` «5 AMARILLAS» para P027; J0118 pasa de 4/4 a 5/0; con J0118 en P027 → `JUGADOR_SUSPENDIDO: J0118`; sin él → `CUMPLIDA` | Sí (simulado) |
| P6 | RF6 | Cierre de la jornada 5 | 5 partidos de la jornada 6, cada equipo una vez, 5 turnos distintos | *Simulado:* P026 a P030 con 2 partidos el lunes, 1 el miércoles y 2 el viernes; los 10 equipos aparecen una vez | Sí (simulado) |
| P7 | RF7 | Jornada 5 completa con `modo_correo = TEST`; luego `OFF` | 11 correos `[PRUEBA]` y `ENVIADO_TEST`; con `OFF`, ninguno | *Simulado:* 11 mensajes preparados (10 delegados + organizador) y 0 con `OFF`. *Envío real y estado en `NOTIFICACIONES`: pendiente (n8n real; Gmail rechazó el envío anterior)* | Pendiente |
| P8 | RF8 | `GET …/consulta?recurso=resumen` sin clave | Secciones públicas sin correos | *Simulado:* `equipos` (10), `jugadores` (220), `partidos` (45), `jornadas`, `posiciones`, `goleadores`, `sanciones`; el texto de la respuesta no contiene «correo». *App sin red: pendiente* | Sí (simulado); app: pendiente |
| P9 | RNF1 | Con las computadoras apagadas, esperar el domingo 21:00 o el cierre de jornada | Ejecución terminada con éxito en *Executions* | **Pendiente (n8n real)**; los exports dicen `active: false` | Pendiente |
| P10 | RNF2 | POST sin clave; búsqueda de la clave en el repositorio; revisión de datos | Rechazo; 0 resultados; datos ficticios | *Búsqueda de claves en el árbol actual: 0 coincidencias.* POST sin clave: pendiente (n8n real) | Parcial |
| P11 | RNF3 | Repetir P023 igual; dos ejecuciones seguidas de WF-04 | Misma tabla, 0 correos adicionales | *Simulado:* repetir P023 → «Ya registrado (sin duplicar)», sin escribir. *Doble ejecución de WF-04: pendiente (n8n real)* | Parcial |

**Pruebas automáticas incluidas en `/pruebas`:**
| Comando | Qué comprueba | Resultado |
|---|---|---|
| `node pruebas/motor.test.js` | 14 reglas: acceso, estado, rechazos (RN-07 a RN-09), cinco amarillas, no duplicar, cierre de jornada | **14/14 pasan** |
| `node pruebas/equivalencia.test.js` | Que el motor único da **exactamente** lo mismo que los 4 workflows anteriores en 41 escenarios y que el motor existe una sola vez | **44/44 pasan** |
| `node pruebas/cierre-jornada.js` | Cierre de la jornada 5 de punta a punta (ver `6-flujo.md`) | Salida en `evidencias/cierre-jornada-5-simulado.txt` |
| `python -I test_model.py` (en `apps/Liga360_Registro_Android`) | Lógica de captura de la app: tarjetas y marcador | **2/2 pasan** |

## 3. Revisión de código (cruzada)
Cada integrante revisa lo que hizo el otro; lo que se encuentra se corrige y se anota el commit. *Revisor: ____ revisó el trabajo de ____ (completar).*

| Revisión | Sí / No | Dónde (archivo y línea) | Hallazgo y corrección | Commit de la corrección |
|---|---|---|---|---|
| Hay lógica repetida en dos o más lugares | **Sí** | `flujo/Liga360_WF01_Admin.json`, `WF02`, `WF03`, `WF04`, código de su nodo *Code*, líneas 1 a 36 | `decode()`, `calculate()` y auxiliares estaban copiados 4 veces. Se movieron a un solo nodo en `flujo/Liga360_WF00_Motor_comun.json`; la prueba `equivalencia.test.js` confirma que los resultados son iguales | ____ |
| Hay archivos o código que no se usan | **Sí** | `apps/Liga360_Registro_Login/diagnostico.bat`; `GUIA_revision1.md` (arquitectura anterior); `Ejecutables y Archivos/Liga360Registro.rar` | Se quitaron del repositorio; los ejecutables se entregan aparte | ____ |
| Las versiones del archivo coinciden con la ficha del stack | **No (pendiente)** | `apps/Liga360_Registro_Login/requirements.txt` (`requests>=2.32,<3`, `pyinstaller>=6,<7`) y los `requirements.txt` de las apps Flet | Fijar `requests==` y `pyinstaller==` con la versión consultada y copiarla a la ficha de `5-herramientas.md` | ____ |
| Hay páginas web, HTML o archivos de interfaz que el proyecto no pide | **No hay HTML**; hay 3 interfaces propias | `apps/` | Dependen de la autorización escrita del docente (ver `5-herramientas.md`) | n/a |
| Hay contraseñas o datos fijos escritos dentro del código | **Sí** | `Ejecutables y Archivos/Link para APK.md` (línea ____) | Contenía una clave de acceso del árbitro. Se eliminó el archivo y **se debe rotar la clave en n8n** y comprobar que la anterior ya no funciona. Las apps no traen claves: la piden al abrir | ____ |

## 4. Limitaciones conocidas
- Google Sheets no bloquea escrituras simultáneas: un administrador a la vez.
- No se pueden corregir resultados ya finalizados.
- No se comprueba la presencia física del jugador al marcar cumplida una suspensión.
- Un correo de delegado inválido no genera aviso; su fila queda en `PENDIENTE`.
- Depende de que n8n Cloud siga activo y de que las credenciales de Google y Gmail estén vigentes.
