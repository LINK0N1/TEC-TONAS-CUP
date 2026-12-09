# Misión 6 · Prueba de funcionamiento

## Qué es humano y qué es automático
- **Disparador humano (lo único manual):** el administrador registra el resultado de un partido. Alguien tiene que decir qué pasó en la cancha.
- **Todo lo demás corre solo en n8n Cloud:** validar, calcular tabla, goleo y suspensiones, cerrar la jornada, armar el rol, enviar los correos y guardar el estado de cada envío.
- **Disparador automático de respaldo:** cada **domingo 21:00** (`America/Mexico_City`, cron `0 21 * * 0`) WF-03 recalcula y WF-04 envía lo pendiente, sin que nadie haga nada.

## Diagrama del flujo (registro, cierre de jornada y correos)
```mermaid
flowchart TD
  A([1. El administrador guarda un resultado]) --> B[2. WF-01: webhook admin]
  B --> C{3. Clave valida?}
  C -- No --> C1([Rechazo 401 / 403])
  C -- Si --> D[4. Leer toda la base de Google Sheets en un lote]
  D --> E{5. WF-00 modo registrar: pasa las validaciones?}
  E -- No --> E1([Responder error con su codigo, sin escribir])
  E -- Si --> F{6. Ya estaba registrado igual?}
  F -- Si --> F1([Responder: ya registrado, sin duplicar])
  F -- No --> G[7. WF-00 recalcula posiciones, goleo y sanciones]
  G --> H[8. Guardar todo en un solo lote]
  H --> I{9. Se completo la jornada?}
  I -- No --> I1([Responder registro correcto])
  I -- Si --> J[10. WF-03: WF-00 modo recalcular y guardar]
  S([Domingo 21:00: reloj de n8n]) --> J
  J --> K[11. WF-04: WF-00 modo correos arma resultado, tabla, rol y sanciones]
  K --> L{12. Modo de correo?}
  L -- OFF --> L1([No se envia nada])
  L -- TEST --> M[Redirigir todo al correo de prueba]
  L -- REAL --> N[Destinatarios: delegados y organizador]
  M --> O[13. Reservar el envio como EN_PROCESO]
  N --> O
  O --> P[14. Enviar por Gmail]
  P --> Q{15. Se envio?}
  Q -- Si --> R[ENVIADO o ENVIADO_TEST con id del mensaje]
  Q -- No --> T[REVISAR]
  R --> U([16. Reporte final: historial en NOTIFICACIONES])
  T --> U
```

## Diagrama de la consulta
```mermaid
flowchart LR
  A([C1. La app pide un recurso]) --> B[WF-02: webhook consulta]
  B --> C[Leer base de Google Sheets]
  C --> D[C2. WF-00 modo consultar: datos publicos sin correos]
  D --> E([C3. Responder JSON a la app])
```

## Los cinco workflows (carpeta `/flujo`)
| Workflow | Disparador | Qué hace | Cómo usa el motor |
|---|---|---|---|
| **WF-00 Motor común** | Lo llaman los otros cuatro | Contiene **toda** la lógica deportiva en un solo nodo *Motor deportivo*. Cuatro modos: `registrar`, `consultar`, `recalcular`, `correos`. | Es el motor. |
| **WF-01 Administración** | `POST /webhook/liga360/admin` con Header Auth | Valida acceso, consulta estado, registra el partido y, si cierra la jornada, llama a WF-03. | *Preparar entrada* → WF-00 modo `registrar` |
| **WF-02 Consultas** | `GET /webhook/liga360/consulta` | Devuelve datos públicos sin correos. | *Preparar entrada* → WF-00 modo `consultar` |
| **WF-03 Motor deportivo** | Llamado por WF-01, **Domingo 21h** y prueba manual | Recalcula posiciones, goleadores, tarjetas, sanciones y jornadas, guarda y llama a WF-04. | *Preparar entrada* → WF-00 modo `recalcular` |
| **WF-04 Notificaciones** | Llamado por WF-03 y prueba manual | Arma los correos, reserva cada envío, envía por Gmail y registra el resultado. | *Preparar entrada* → WF-00 modo `correos` |

Los nodos *Preparar entrada* solo empaquetan los datos (`modo`, la respuesta de Google Sheets y, si aplica, el cuerpo o la consulta); no calculan nada.

## Contrato de la API
**WF-01** (cuerpo JSON, encabezado de clave): `validar_acceso`, `consultar_estado` (con `id_partido`) y `registrar_partido`:
```json
{"accion":"registrar_partido","id_partido":"P023","goles_local":0,"goles_visitante":1,
 "incidencias":[{"id_jugador":"J0118","goles":1,"amarillas":1,"roja_directa":0}]}
```
Errores: `PARTIDO_NO_ENCONTRADO` (404), `ACCION_INVALIDA` (400), `MARCADOR_O_INCIDENCIAS_INVALIDAS`, `JUGADOR_INVALIDO_O_DUPLICADO`, `INCIDENCIA_INVALIDA`, `GOLES_NO_COINCIDEN_CON_MARCADOR`, `JUGADOR_SUSPENDIDO` (422), `PARTIDO_YA_REGISTRADO`, `JORNADA_NO_HABILITADA` (409).
**WF-02:** `GET …/consulta?recurso=resumen|equipos|jugadores|partidos|jornadas|posiciones|goleadores|sanciones|captura_partido&id_partido=P023`.

## Datos
Google Sheets con 12 pestañas: `EQUIPOS, JUGADORES, JORNADAS, PARTIDOS, GOLES, TARJETAS, POSICIONES, GOLEADORES, SANCIONES, NOTIFICACIONES, HORARIOS, CONFIGURACION`. La fuente canónica es `PARTIDOS` (con `incidencias_json`); las demás son proyecciones que se recalculan. El código verifica los encabezados y falla si no coinciden. Datos iniciales ficticios en `base-de-datos/Liga360_DB.xlsx`.

## Decisiones del flujo
| Decisión | Qué pasa |
|---|---|
| ¿Clave válida? | Si no, el webhook rechaza antes de leer nada. |
| ¿Pasa las validaciones? | Si no, se responde el código de error y **no se escribe nada**. |
| ¿Ya estaba registrado igual? | Se responde éxito sin duplicar; si el marcador cambia, 409. |
| ¿Se completó la jornada? | Se activa WF-03 y luego WF-04 sin esperar al domingo. |
| ¿Modo de correo? | `OFF` no envía; `TEST` manda todo a una casilla de prueba con asunto `[PRUEBA]`; `REAL` a los delegados. |
| ¿Falló un envío? | Queda en `REVISAR`; se revisa Gmail antes de volver a `PENDIENTE`. |

## Reporte final
Cada delegado recibe un correo con su resultado, la clasificación, su próximo partido (fecha y horario) y sus suspensiones; el organizador recibe un informe con todos los resultados. El historial de cada envío queda en `NOTIFICACIONES` (estado, fecha, `mensaje_id`).

## Demostración de extremo a extremo (cierre de la jornada 5, datos ficticios)
`node pruebas/cierre-jornada.js` corre el motor real (WF-00) y su salida está en [`evidencias/cierre-jornada-5-simulado.txt`](evidencias/cierre-jornada-5-simulado.txt). Muestra, en orden:
1. J0118 (Buhos) pasa de **4 a 5 amarillas** al registrar P023 → su ciclo vuelve a 0 y su historial queda en 5.
2. Se crea la sanción `5 AMARILLAS` para **P027**, el siguiente partido de Buhos.
3. Al registrarse el último partido (P025), la jornada 5 queda finalizada (`closed = true`).
4. Registrar P027 con J0118 da `JUGADOR_SUSPENDIDO: J0118`; sin él, la sanción pasa a `CUMPLIDA`.
5. La clasificación y el rol de la jornada 6 (5 partidos: lunes 2, miércoles 1, viernes 2) salen en los **11 correos** que prepara WF-04.

Es una **simulación local**: no envía correos ni toca Google. La prueba real con n8n y Gmail está en el apartado siguiente.

## Pendiente de acreditar en n8n real (se completa antes de entregar)
| Pendiente | Cómo se acredita | Estado |
|---|---|---|
| Gmail reconectado y 11 correos recibidos | Captura de la bandeja con los correos `[PRUEBA]` y `NOTIFICACIONES` en `ENVIADO_TEST` | ☐ |
| Workflows activos en n8n Cloud (los exports dicen `active: false`) | Captura de la lista de workflows con el interruptor activo | ☐ |
| Disparo autónomo en la nube | Captura de *Executions* con la corrida del domingo 21:00 o del cierre de jornada, con las computadoras apagadas | ☐ |
| Exports sincronizados con lo que corre | Exportar de nuevo los 5 `.json`, subirlos con un commit y anotar la fecha | ☐ |
| Video de 2 minutos enlazado en el README | Enlace en `README.md` | ☐ |

## Cómo reconstruirlo
1. Importar en n8n **WF-00**, luego WF-04, WF-03, WF-02 y WF-01 (`/flujo`).
2. En los nodos *Ejecutar* de WF-01, WF-02, WF-03 y WF-04, elegir WF-00 (reemplazar `REEMPLAZAR_ID_WF00`); en WF-03, elegir WF-04 (`REEMPLAZAR_ID_WF04`); en WF-01, elegir WF-03 (`REEMPLAZAR_ID_WF03`).
3. Conectar las credenciales de Google Sheets, Gmail y Header Auth en n8n (nunca en el repositorio) y activar los workflows.

## Limitaciones conocidas y mejoras
- Si un envío queda en `EN_PROCESO` (la ejecución se interrumpió), no hay recuperación automática: se revisa en `NOTIFICACIONES` y se devuelve a `PENDIENTE`.
- Dos ejecuciones simultáneas de WF-01 y WF-03 podrían leer el mismo estado: se usa **un administrador a la vez**.
- Un delegado con correo inválido no recibe aviso y su fila queda en `PENDIENTE`: se debe corregir en `EQUIPOS`.
- La suspensión se marca cumplida al finalizar el partido; no se acredita la presencia física del jugador.

## Guion del video de 2 minutos
1. (0:00) Mostrar la app de consulta con la tabla actual y n8n con los workflows activos.
2. (0:15) En la app de registro: iniciar sesión, elegir el último partido pendiente de la jornada, capturar goles y tarjetas e intentar un error (marcador que no coincide) para mostrar el rechazo.
3. (0:50) Guardar el registro correcto. **No tocar nada más.**
4. (1:05) En n8n, mostrar la ejecución de WF-01 y, enseguida, las de WF-03 y WF-04 (*Executions*).
5. (1:30) Mostrar en Google Sheets `POSICIONES`, `SANCIONES` y `NOTIFICACIONES` ya actualizadas.
6. (1:45) Mostrar el correo recibido y la app de consulta con los datos nuevos.
