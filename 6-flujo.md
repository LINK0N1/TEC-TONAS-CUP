# Misión 6 · Prueba de funcionamiento

## Qué es humano y qué es automático
- **Disparador humano (lo único manual):** cada domingo el administrador llena el formulario «LIGA 360 · Resultado de partido», uno por partido. Alguien tiene que decir qué pasó en la cancha.
- **Todo lo demás corre solo en Google Apps Script:** validar, guardar, cerrar la jornada al llegar el 5.º partido, calcular tabla, goleo y suspensiones, armar el rol y enviar los correos.
- **Disparador automático de respaldo:** cada **domingo a las 21:00** (`America/Mexico_City`) corre `procesarJornada`: reintenta correos fallidos y avisa si la jornada está incompleta.

## Diagrama del flujo
```mermaid
flowchart TD
  A([1. El administrador envía el formulario de un partido]) --> B[2. Activador «al enviar»: alEnviarFormulario]
  B --> C[3. Leer hojas: Equipos, Jugadores, Partidos, Incidencias, Reglas]
  C --> D{4. ¿Captura válida? validarCaptura}
  D -- No --> D1([4a. Motivo en Errores + correo «Captura rechazada» al organizador])
  D -- Sí --> E[5. Guardar en Partidos e Incidencias]
  E --> F{6. ¿Están los 5 partidos de la jornada?}
  F -- No --> L([12. La lista del formulario muestra solo los partidos pendientes])
  F -- Sí --> G[7. Calcular tabla, goleo y sanciones: calcularCierre]
  G --> H[8. Escribir Posiciones, Goleo, Sanciones y Rol de la siguiente jornada]
  H --> I[9. Armar un correo por delegado y el informe del organizador]
  I --> J{10. ¿Ya se envió? hoja Avisos}
  J -- Sí --> L
  J -- No --> K{11. ¿Gmail lo envió?}
  K -- Sí --> K1[Fecha de envío en Avisos]
  K -- No --> K2[Error en Errores; se reintenta el domingo]
  K1 --> L
  K2 --> L
  S([D1. Domingo 21:00: procesarJornada]) --> T{D2. ¿Jornada a medias?}
  T -- Sí --> T1([Correo «Jornada N incompleta» al organizador con los partidos que faltan])
  T -- No --> F
```

## Decisiones del flujo
| Decisión | Qué pasa |
|---|---|
| 4. ¿Captura válida? | Se revisa: partido del calendario y de la jornada habilitada, que no esté registrado, goles numéricos, que los goleadores sumen el marcador, dorsales del equipo, máximo 2 amarillas, sin amarilla y roja juntas, y **que ningún jugador esté suspendido**. Si algo falla no se escribe nada. |
| 6. ¿Jornada completa? | Solo con los 5 partidos se calcula y se envía; antes no sale ningún correo. |
| 10. ¿Ya se envió? | La clave jornada + equipo + correo en `Avisos` evita duplicados. |
| 11. ¿Gmail lo envió? | Si falla, queda en `Errores` y sin fecha en `Avisos`; el domingo se reintenta solo ese. |
| D2. ¿Jornada a medias? | Se avisa al organizador qué partidos faltan y no se envía el rol. |

## Reporte final
- **Cada delegado** recibe «LIGA 360 · Jornada N cerrada · *equipo*»: su resultado, su lugar, la tabla, el top 5 de goleo, sus jugadores suspendidos y su próximo partido (rival, día, fecha y turno).
- **El organizador** recibe el informe con todos los resultados, la tabla, todos los suspendidos y el rol completo.
- En la hoja quedan `Posiciones`, `Goleo`, `Sanciones`, `Rol`, y el historial en `Avisos` y `Errores`.

## Carpeta `/flujo`
| Archivo | Qué contiene |
|---|---|
| `Código.gs` | Activadores (`alEnviarFormulario`, `procesarJornada`) e instalación (`instalar`). |
| `Orquestador.gs` | Lectura y escritura de hojas, envío de correos y actualización del formulario. |
| `Motor.gs` | Toda la lógica, en funciones puras (no tocan Google). |
| `appsscript.json` | Manifiesto: runtime V8 y zona horaria. |
| `versiones.md` | Versiones de cada pieza y cómo se sincroniza con `clasp`. |

## Cómo se instala
1. En la hoja de Google: *Extensiones ▸ Apps Script*, con los tres `.gs` de `/flujo`.
2. *Configuración del proyecto ▸ Propiedades del script:* `ORGANIZADOR_EMAIL` (correo del organizador) e `INICIO_TORNEO` (lunes de la jornada 1, `2026-12-07`).
3. Ejecutar `instalar()` una vez: crea el formulario ligado a la hoja y deja dos activadores (al enviar y domingo 21:00).

## Prueba con datos (se llena tras la corrida real)
| Qué se demuestra | Evidencia | Estado |
|---|---|---|
| Captura rechazada (goleadores que no suman el marcador) | `evidencias/` captura de `Errores` y del correo «Captura rechazada» | ☐ |
| Jugador pasa de 4 a 5 amarillas y queda suspendido el siguiente partido | `evidencias/` captura de `Sanciones` | ☐ |
| Capturar al suspendido se rechaza | `evidencias/` captura de `Errores` | ☐ |
| Al 5.º partido llegan 11 correos sin tocar nada | `evidencias/` captura de la bandeja y de `Avisos` | ☐ |
| Corre en la nube | `evidencias/` captura de *Activadores* y de *Ejecuciones* | ☐ |
| Video de 2 minutos | Liga en `README.md` | ☐ |

## Guion del video de 2 minutos
1. (0:00) Mostrar la hoja: `Sanciones` con un jugador en 4 amarillas y los 4 partidos ya capturados de la jornada.
2. (0:15) Enviar un formulario con un error (goleadores que no suman) y mostrar el rechazo en `Errores`.
3. (0:40) Enviar el último partido de la jornada con la 5.ª amarilla de ese jugador. **No tocar nada más.**
4. (0:55) Mostrar en Apps Script *Ejecuciones* la corrida de `alEnviarFormulario`.
5. (1:10) Mostrar `Posiciones`, `Sanciones` (pendientes 1) y `Rol` de la siguiente jornada ya actualizados.
6. (1:30) Abrir el correo del delegado con su suspendido y su próximo partido, y el informe del organizador.

## Limitaciones conocidas
- No se registra la alineación: un suspendido solo se detecta si se le captura un gol o una tarjeta.
- No se capturan autogoles: los goleadores deben sumar el marcador.
- Un partido registrado no se corrige desde el formulario; se corrige en la hoja y se vuelve a correr `procesarJornada`.
- Gmail gratuito permite 100 destinatarios al día (cada cierre usa 11).
