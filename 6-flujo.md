# Misión 6 · Flujo y funcionamiento

## Diseño del proceso
```mermaid
flowchart TD
 P1[P1 Formulario enviado o reloj] --> P2[P2 Bloqueo y lectura de respuestas originales y base]
 P2 --> A{¿Respuesta nueva?}
 A -- Sí --> P3{P3 ¿Autorizada y válida?}
 P3 -- No --> R[Registrar rechazo] --> A
 P3 -- Sí --> P4[P4 Guardar acta única] --> A
 A -- No --> P5[P5 Reconstruir posiciones, goleo y sanciones]
 P5 --> P6[P6 Detectar jornadas cerradas]
 P6 --> P7[P7 Crear avisos faltantes y actualizar opciones del formulario]
 P7 --> P8{P8 ¿Aviso pendiente y cuota disponible?}
 P8 -- No --> F[Fin y revisión periódica]
 P8 -- Sí --> E[Marcar EN_PROCESO y enviar]
 E --> P9[P9 Registrar ENVIADO o INCIERTO]
 P9 --> P8
```

| Paso | Implementación |
|---|---|
| P1 | Instalacion.js `instalarSistema`, `activarSistema`; Main.js `alEnviarFormulario`, `revisionProgramada` |
| P2 | `ejecutarCiclo`, `conBloqueo`, `datos`, `leer` |
| P3 | `validarActa`, correo autorizado; RECHAZOS si es error de negocio |
| P4 | `guardarActa` (una fila con marcador y listas de incidencias) |
| P5 | `calcular` y `proyecciones` |
| P6 | `jornadaAbierta`, `jornadasCerradas` |
| P7 | `prepararAvisos`, `rol`, `actualizarOpciones` |
| P8 | `procesarAvisos`, `MailApp.getRemainingDailyQuota()` |
| P9 | `procesarAvisos`, estado persistido en NOTIFICACIONES |

## Datos y operación
- CONFIG: modo de envío, correos de prueba/organizador, confirmación del correo verificado y primer cierre notificable.
- EQUIPOS, JUGADORES, ARBITROS, PARTIDOS: catálogos; PARTIDOS es calendario inmutable durante el piloto.
- ACTAS: fuente única oficial; cada fila incluye ID de respuesta, partido, marcador y listas de IDs de goleadores y amonestados. Las respuestas originales permanecen en Forms. No existe una segunda tabla oficial de incidencias que pueda quedar incompleta por un fallo de escritura.
- POSICIONES, GOLEO, DISCIPLINA, SANCIONES, JORNADAS: vistas materializadas por Apps Script. No editar manualmente. Se reconstruyen en cada ciclo, no se usan fórmulas duplicadas.
- RECHAZOS: respuesta y motivo. NOTIFICACIONES: identificador estable de jornada/equipo, correo, contenido, estado e intentos.
- El formulario presenta los partidos pendientes de la primera jornada abierta; se actualiza sin intervención. No se permite una segunda captura oficial de un partido. Solo el propietario instala activadores; un único bloqueo de script protege las ejecuciones de ese proyecto. Evitar editar datos oficiales directamente.
- Los avisos se generan por jornada cerrada y destinatario; se conserva el contenido de cada aviso. Se revisan todas las notificaciones pendientes, también de jornadas anteriores. Ante falta de cuota quedan pendientes. Si la llamada de envío falla de forma ambigua, o una ejecución queda EN_PROCESO, se marca INCIERTO y no se reenvía automáticamente; requiere conciliación de excepción. MailApp no certifica recepción ni rebotes posteriores. La recepción se contrasta con Gmail.

## Exportación y evidencia
Código completo en `/flujo`, manifiesto V8, versión de herramientas fijada en `package.json` (lockfile generado mediante npm y publicado en el repositorio). Los datos iniciales están en `/datos/Liga360_DB.xlsx` y `/datos/escenario.json`. No se publica el libro operativo con correos reales.

## Resultados de integración (10–11 de diciembre de 2026)

| Comprobación | Resultado | Evidencia |
|---|---|---|
| Activadores | 11 ejecuciones temporales cada 30 minutos y 3 por formulario; las 14 visibles completadas | [Apps Script](evidencias/ejecuciones-apps-script.png) |
| Cierre | J5 cerrada, J6 abierta | [Jornadas](evidencias/jornadas.png) |
| Clasificación | Tigres: 6 PJ, 5 PG, 1 PE, 16 puntos después de P026 | [Posiciones](evidencias/posiciones.png) |
| Goleo | J047: 8 goles | [Goleo](evidencias/goleo.png) |
| Disciplina | J001, origen P021, sanción cumplida en P026 | [Sanciones](evidencias/sanciones.png) |
| Validaciones | Rechazo de árbitro no autorizado, jugador ajeno o inexistente e incidencia de suspendido | [Rechazos](evidencias/validaciones.png) |
| Notificaciones | 11 recibidas en una cuenta controlada según el equipo; nueve equipos visibles en Gmail; registro ENVIADO visible para E010 y ORG | [Gmail](evidencias/correos-recibidos.png), [registro](evidencias/notificaciones.png) |
| Personalización | Tigres recibe J001 (P026), rol completo y referencia J5-E001 | [Correo Tigres](evidencias/correo-tigres.png) |

La recepción se comprobó en modo PRUEBA; no equivale a entrega en diez cuentas independientes. Las ejecuciones por formulario visibles duraron 10.676, 5.889 y 6.103 segundos; corresponden a duración del servidor, no al cronometraje integral. El historial acredita disparos automáticos, sin acreditar por separado el estado físico del equipo local. La integración observada es consistente con el flujo documentado.
