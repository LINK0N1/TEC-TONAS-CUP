# Misión 6 · Prueba de funcionamiento

## Disparadores
1. **Guardar un resultado** (app de registro → `POST /webhook/liga360/admin`): activa WF-01. Si con ese partido se completa la jornada, WF-01 llama a WF-03 sin esperar al domingo.
2. **Hora:** cada **domingo 21:00** (`America/Mexico_City`, cron `0 21 * * 0`) WF-03 se ejecuta solo como recuperación.
3. **Consulta** (app móvil → `GET /webhook/liga360/consulta?recurso=…`): activa WF-02, que no modifica nada.

Después del disparo, **nadie vuelve a tocar nada**: la captura humana es necesaria porque alguien debe decir qué pasó en la cancha; lo demás (validar, calcular, sancionar, armar y enviar correos) corre solo.

## Diagrama del flujo
```mermaid
flowchart TD
  A([1. El administrador guarda el resultado en la app]) --> B[2. WF-01: webhook con clave X-Admin-Key]
  B --> C{3. Clave valida?}
  C -- No --> C1([Rechazo 401 / 403])
  C -- Si --> D[4. Leer toda la base en un lote desde Google Sheets]
  D --> E{5. Pasa las validaciones?}
  E -- No --> E1([Responder error: marcador, jugador, suspendido, jornada, repetido])
  E -- Si --> F{6. Ya estaba registrado igual?}
  F -- Si --> F1([Responder: ya registrado, sin duplicar])
  F -- No --> G[7. Recalcular posiciones, goleo, tarjetas y sanciones desde PARTIDOS]
  G --> H[8. Guardar todo en un solo lote en Sheets]
  H --> I{9. Se completo la jornada?}
  I -- No --> I1([Responder registro correcto])
  I -- Si --> J[10. WF-03 Motor: recalcular el torneo como respaldo]
  S([Domingo 21:00: reloj de n8n]) --> J
  J --> K[11. WF-04: preparar correos de jornadas cerradas con notificaciones PENDIENTE]
  K --> L{12. Modo de correo?}
  L -- OFF --> L1([No se envia nada])
  L -- TEST --> M[Redirigir todo al correo de prueba]
  L -- REAL --> N[Destinatarios: delegados y organizador]
  M --> O[13. Reservar envio EN_PROCESO]
  N --> O
  O --> P[14. Enviar por Gmail]
  P --> Q{15. Se envio?}
  Q -- Si --> R[Marcar ENVIADO o ENVIADO_TEST con id del mensaje]
  Q -- No --> T[Marcar REVISAR: se revisa antes de reintentar]
  R --> U([16. Reporte final: historial en NOTIFICACIONES])
  T --> U
```

## Los cuatro workflows
| Workflow | Disparador | Qué hace | Nodos (reales, de los JSON) |
|---|---|---|---|
| **WF-01 Administración** | `POST /webhook/liga360/admin` (Header Auth) | Valida acceso, consulta estado, registra el partido y, si cierra la jornada, llama a WF-03. | Webhook admin → Leer base completa → Validar y calcular → Guardar cambios (if) → Guardar lote → Confirmar registro → Responder registro → Jornada completa (if) → Ejecutar WF-03; ruta de error: Responder consulta o error. |
| **WF-02 Consultas** | `GET /webhook/liga360/consulta` | Devuelve datos públicos sin correos. | Webhook consulta → Leer base completa → Preparar datos públicos → Responder consulta. |
| **WF-03 Motor deportivo** | Entrada interna, **Domingo 21h** y prueba manual | Recalcula posiciones, goleadores, tarjetas, sanciones y jornadas y llama a WF-04. | Entrada interna / Domingo 21h / Prueba manual → Leer base completa → Recalcular torneo → Actualizar proyecciones → Ejecutar WF-04. |
| **WF-04 Notificaciones** | Entrada interna y prueba manual | Arma los correos, reserva cada envío, envía y guarda el historial. | Leer base completa → Preparar correos → Reservar envíos → Separar mensajes → Enviar Gmail → Registrar entregas → Guardar historial. |

## Contrato de la API
**WF-01** (cuerpo JSON, encabezado `X-Admin-Key`): acciones `validar_acceso`, `consultar_estado` (con `id_partido`) y `registrar_partido`:
```json
{"accion":"registrar_partido","id_partido":"P023","goles_local":0,"goles_visitante":1,
 "incidencias":[{"id_jugador":"J0118","goles":1,"amarillas":1,"roja_directa":0}]}
```
Errores devueltos: `PARTIDO_NO_ENCONTRADO` (404), `ACCION_INVALIDA` (400), `MARCADOR_O_INCIDENCIAS_INVALIDAS`, `JUGADOR_INVALIDO_O_DUPLICADO`, `INCIDENCIA_INVALIDA`, `GOLES_NO_COINCIDEN_CON_MARCADOR`, `JUGADOR_SUSPENDIDO` (422), `PARTIDO_YA_REGISTRADO`, `JORNADA_NO_HABILITADA` (409).
**WF-02:** `GET …/consulta?recurso=resumen|equipos|jugadores|partidos|jornadas|posiciones|goleadores|sanciones|captura_partido&id_partido=P023`. Respuesta: `{"success":true, …}`.

## Estructura de datos (Google Sheets, 12 pestañas)
`EQUIPOS, JUGADORES, JORNADAS, PARTIDOS, GOLES, TARJETAS, POSICIONES, GOLEADORES, SANCIONES, NOTIFICACIONES, HORARIOS, CONFIGURACION`. La **fuente canónica es PARTIDOS** (incluye `incidencias_json`); GOLES, TARJETAS, POSICIONES, GOLEADORES, SANCIONES y JORNADAS son proyecciones que se recalculan. Los nombres de pestañas y encabezados no se cambian: el código verifica los encabezados y falla si no coinciden.

## Decisiones del flujo
| Decisión | Qué pasa |
|---|---|
| ¿Clave válida? | Si no, el webhook rechaza antes de leer nada. |
| ¿Pasa las validaciones? | Si no, se responde el código de error y **no se escribe nada**. |
| ¿Ya estaba registrado igual? | Se responde éxito sin duplicar; si el marcador cambia, 409. |
| ¿Se completó la jornada? | Se activa WF-03 → WF-04 sin esperar al domingo. |
| ¿Modo de correo? | `OFF` no envía, `TEST` manda todo a un correo de prueba (asuntos marcados *[PRUEBA]*), `REAL` a delegados. |
| ¿Falló un envío? | Queda en `REVISAR`; se revisa Gmail antes de volver a `PENDIENTE`. |

## Reporte final
El historial de cada envío queda en **NOTIFICACIONES** (estado, fecha y `mensaje_id`). Cada delegado recibe un correo con su resultado, la clasificación, su próximo rival, día y horario y sus sanciones; el organizador, un informe general.

## Dónde está el flujo exportado
Carpeta [`/flujo`](flujo/): `Liga360_WF01_Admin.json`, `Liga360_WF02_Consulta.json`, `Liga360_WF03_Motor.json` y `Liga360_WF04_Correos.json`. Son los archivos configurados para importar; contienen el ID de la hoja y referencias a credenciales, **no** sus valores. Para reconstruir: importar WF-04, WF-03, WF-02 y WF-01 en ese orden, reconectar credenciales (Google Sheets OAuth2, Header Auth, Gmail) y elegir los subworkflows (WF-03→WF-04 y WF-01→WF-03).
> Si después de esos archivos se cambió algo en n8n, **exportar de nuevo los cuatro** y subirlos con un commit.

## Pruebas con datos que traen errores
Ver [`7-calidad.md`](7-calidad.md): hay 21 pruebas, de las cuales 14 ya tienen una versión simulada que corre con `node pruebas/wf01.test.js` (usa el código real del nodo *Validar y calcular* y una copia del Excel; no toca la base real).

## Estado de verificación (honesto)
- Se reportó que los cuatro workflows funcionaron en pruebas iniciales, que la consulta de jugadores es real y que la app de Windows con inicio de sesión funciona.
- WF-04 preparó **11 mensajes para la jornada 5** (con próximo rival, horario y sanciones), pero **Gmail los rechazó** por credencial por reconectar. **No hay evidencia posterior de recepción.** Se documenta como *implementado, envío real pendiente de evidencia*.
- El APK de registro para Android existe, pero **falta probarlo** con un partido real.

## Guion del video de 2 minutos
1. (0:00) Mostrar la app de consulta con la tabla actual y la hoja de Sheets sin cambios.
2. (0:15) En la app de registro: iniciar sesión, elegir un partido pendiente y capturar goles y tarjetas (el marcador se calcula solo). Intentar un error (ej. 3 goles con marcador de 2) y mostrar el rechazo.
3. (0:50) Guardar una captura válida. No tocar nada más.
4. (1:05) Mostrar en n8n la ejecución de WF-01 y, si se cerró la jornada, la de WF-03 y WF-04.
5. (1:25) Mostrar en Sheets las pestañas POSICIONES, GOLEADORES y SANCIONES ya actualizadas y NOTIFICACIONES con los envíos.
6. (1:45) Mostrar el correo recibido y refrescar la app de consulta.
