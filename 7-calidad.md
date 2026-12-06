# Misión 7 · Calidad

> **Regla de oro:** aquí solo van números y resultados **medidos u observados**. Lo que no se ha hecho queda en blanco o dice «pendiente».

## 1. Indicadores (antes y después)
Cronometren con el mismo conjunto de **5 partidos de prueba**: primero a mano (anotar resultados, recalcular tabla, goleo, sanciones, redactar el aviso) y luego con LIGA 360.

| Indicador | Antes (a mano) | Después (LIGA 360) | Cómo se midió |
|---|---|---|---|
| Tiempo para procesar 5 partidos (min) | | | Cronómetro, mismo conjunto de datos, quién lo hizo: |
| Errores en tabla/goleo/sanciones (de 5 partidos) | | | Comparar contra el cálculo de referencia |
| Tiempo desde el último resultado hasta que el delegado ve el aviso (min) | | | Hora del último guardado y hora del correo |

Ahorro = (antes − después) / antes. **Se calcula hasta tener los números.**

## 2. Pruebas
**Simulado (local)** = el código real de n8n corrido en la PC con `node pruebas/wf01.test.js` sobre una copia del Excel inicial (**14/14 pasan**). **Real (n8n)** = lo corren ustedes contra los webhooks reales, anotan qué obtuvieron y la fecha. ⚠️ Las pruebas P-03 en adelante que *modifican* datos se hacen sobre una **copia** de la hoja de Google (o se restaura el Excel inicial después).

| ID | Prueba | Requisito | Datos de entrada | Esperado | Simulado (local) | Real: obtenido | Pasa |
|---|---|---|---|---|---|---|---|
| P-01 | Inicio de sesión | RF-01, RNF-02 | `validar_acceso` con clave correcta e incorrecta | Correcta: «Acceso autorizado». Incorrecta: 401/403 | n/a (la clave la valida n8n) | | |
| P-02 | Consulta pública | RF-02, RF-11 | `GET …/consulta?recurso=resumen` | `success: true`, `jornada_actual: 5`, 10 equipos, 220 jugadores, 45 partidos, 4 jornadas finalizadas | n/a | | |
| P-03 | Registrar un partido válido | RF-04 | P023, 0-1, J0118 1 gol + 1 amarilla | `success`, partido `FINALIZADO` | ✔ pasa | | |
| P-04 | Recalcular tabla y goleo | RF-06, RF-07 | P023 0-0 sin incidencias | San chirris y Buhos suman 1 punto y 1 PJ; el resto no cambia | ✔ pasa | | |
| P-05 | Consultar estado | RF-05 | `consultar_estado` P023 y P001 | `PENDIENTE` y `FINALIZADO` | ✔ pasa | | |
| P-06 | Goles que no suman el marcador | RN-13 | P023, 2-0, sin incidencias | `GOLES_NO_COINCIDEN_CON_MARCADOR` | ✔ pasa | | |
| P-07 | Marcador negativo o con texto | RN-13 | goles_local −1; goles_local `"2"` | `MARCADOR_O_INCIDENCIAS_INVALIDAS` | ✔ pasa | | |
| P-08 | Repetir / cambiar un resultado | RNF-03, RN-14 | Mismo P023 igual; luego con otro marcador | 1.ª: «Ya registrado (sin duplicar)»; 2.ª: `PARTIDO_YA_REGISTRADO` | ✔ pasa | | |
| P-09 | Doble amarilla + roja | RN-13 | J0118 con 2 amarillas y roja | `INCIDENCIA_INVALIDA` | ✔ pasa | | |
| P-10 | Jugador ajeno, inexistente o repetido | RN-12 | J0901 en P023; J9999; J0118 dos veces | `JUGADOR_INVALIDO_O_DUPLICADO` | ✔ pasa | | |
| P-11 | Jornada no habilitada | RN-14 | Un partido de la jornada 6 | `JORNADA_NO_HABILITADA` | ✔ pasa | | |
| P-12 | Jugador suspendido | RN-12 | J0201 (roja en P020) con una amarilla en P025 | `JUGADOR_SUSPENDIDO: J0201` | ✔ pasa | | |
| P-13 | Desempate (puntos, DG, tarjetas, alfabético) | RN-05, RF-06 | Datos con 2 equipos igualados | Orden por DG, luego menos tarjetas, luego alfabético | pendiente de escribir | | |
| P-14 | 5.ª amarilla | RN-07, RF-08 | P023 con J0118 (parte con 4) | Sanción `5 AMARILLAS` pendiente; ciclo 0; historial 5 | ✔ pasa | | |
| P-15 | Cierre de jornada | RN-15, RF-09 | Los 5 partidos de la jornada 5 | Jornada `FINALIZADA`; WF-01 llama a WF-03 | ✔ pasa (parte de cálculo) | | |
| P-16 | Correos | RF-10, RN-16, RN-18 | Cerrar jornada con `modo_correo = TEST` | Cada mensaje `ENVIADO_TEST` con su `mensaje_id` | n/a | **Última evidencia: 11 mensajes preparados, rechazados por Gmail (credencial). Repetir tras reconectar.** | |
| P-17 | Datos públicos sin correos | RNF-02 | `GET …/consulta?recurso=equipos` | No aparece el campo `correo` | n/a | | |
| P-18 | Guardar sin red | RF-12, RNF-04 | Apagar el Wi-Fi y pulsar Guardar | Error comprensible; no marca como guardado; conserva borrador | n/a | | |
| P-19 | Consultar sin red | RF-13 | Modo avión tras una consulta exitosa | Muestra la copia guardada con fecha y aviso | n/a | | |
| P-20 | Proceso solo, computadoras cerradas | RNF-09, RF-09 | Cerrar PCs; esperar domingo 21:00 o la hora programada de prueba | WF-03 ejecutado en n8n (ver *Executions*) | n/a | | |
| P-21 | **Datos del docente** | todos | Resultados que traiga el docente (con y sin errores) | Se procesan los válidos y se rechazan los inválidos con su motivo | n/a | | |

También: `python -I test_model.py` en `apps/app-registro-android` (lógica de captura: tarjetas y cálculo del marcador). Resultado local: **2/2 pasan**.

## 3. Revisión de código
Cada integrante revisa el código del otro y deja un comentario que se pueda explicar. Todo cambio va con un commit con el nombre de quien lo hizo.

| Qué se revisó | Quién | Hallazgo / comentario | Commit |
|---|---|---|---|
| `flujo/Liga360_WF01_Admin.json` (nodo *Validar y calcular*) | | | |
| `flujo/Liga360_WF03_Motor.json` y `WF04` | | | |
| `apps/app-registro-android` y `app-registro-windows` | | | |
| `apps/app-consulta-movil` | | | |
| `base-de-datos/Liga360_DB.xlsx` (encabezados) | | | |

## 4. Reglas de construcción (de la Misión 5): ¿se cumplieron?
| Regla | ¿Se cumple? | Evidencia |
|---|---|---|
| Sin HTML | | Ninguna app usa HTML |
| Sin claves en el repositorio | | Buscar `X-Admin-Key` y tokens con la búsqueda de GitHub antes de entregar |
| Versiones fijas | | `requirements.txt` / `pyproject.toml` |
| Las apps no recalculan nada | | Ver `main.py`: solo muestran lo que devuelve WF-02 |
| Workflows exportados al día | | Fecha de la última exportación |

## 5. Limitaciones conocidas (se dicen en la defensa)
- Google Sheets no bloquea escrituras simultáneas: **un administrador a la vez**.
- No se pueden corregir resultados ya finalizados en esta versión.
- No se comprueba la presencia física de jugadores en la cancha.
- Depende de que n8n Cloud siga activo y de que las credenciales de Google/Gmail estén vigentes.
- Calendario y emparejamientos precargados; no se regeneran según la tabla.
