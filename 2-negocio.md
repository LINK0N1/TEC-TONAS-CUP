# Misión 2 · El negocio

**Cliente:** liga de fútbol amateur (ficticia). 10 equipos, 22 jugadores por equipo (220 en total), una cancha, partidos lunes, miércoles y viernes. Torneo de una vuelta todos contra todos: 9 jornadas, 45 partidos.
**Proceso a automatizar:** a partir de los goles y tarjetas capturados después de cada partido, actualizar la tabla de posiciones y la de goleo, aplicar las sanciones y comunicar a los delegados el rol de la siguiente jornada.

## Lienzo de modelo de negocio
| Bloque | Contenido |
|---|---|
| **Segmentos de clientes** | Equipos aficionados y sus delegados; jugadores y aficionados que consultan resultados; el organizador de la liga. |
| **Propuesta de valor** | Una liga ordenada: tabla y goleo siempre correctos, sanciones aplicadas sin discusión y rol de la jornada enviado sin que el organizador haga cuentas ni escriba correos. |
| **Canales** | App móvil de consulta; app de registro (Windows y Android); correo electrónico a cada delegado. |
| **Relación con clientes** | Avisos automáticos por correo y consulta directa en la app; el organizador atiende aclaraciones. |
| **Fuentes de ingreso** | *Fuera del alcance de esta entrega:* no se automatizan cuotas ni pagos. |
| **Recursos clave** | Catálogo de equipos y jugadores, calendario precargado, la cancha, la base en Google Sheets, los workflows de n8n y las apps. |
| **Actividades clave** | Capturar goles y tarjetas, validar, calcular posiciones y goleo, aplicar sanciones, cerrar la jornada y notificar el rol. |
| **Socios clave** | Dueño de la cancha, árbitros, delegados de equipo. |
| **Estructura de costos** | Renta de la cancha y árbitros *(montos: pedir al cliente; no se inventan)*. Herramientas: n8n Cloud, Google Workspace y Gmail dependen del plan o periodo de prueba vigente. |

## Cómo se hace hoy (a mano) y cómo queda
| | Antes (a mano) | Después (LIGA 360) |
|---|---|---|
| Captura | Papel o mensaje del árbitro, copiado después a una hoja. | El administrador elige el partido en la app y pulsa +/− por gol y tarjeta; el marcador se calcula solo. |
| Validación | Se revisa con el ojo. | El servidor rechaza marcadores incoherentes, jugadores ajenos o suspendidos y partidos repetidos. |
| Tabla, goleo y sanciones | Se recalculan a mano. | n8n las recalcula desde los partidos finalizados. |
| Aviso a los equipos | Un mensaje por equipo, escrito a mano. | Un correo por delegado, preparado y enviado por el workflow. |

> Este AS-IS es **conceptual**: describe el proceso típico, no una observación de campo medida.

## Ahorro estimado
Fórmula: **tiempo por operación a mano × operaciones por semana − tiempo del proceso automatizado.**

| Operación semanal | Min. a mano (*medir*) | Veces por semana | Min. por semana |
|---|---|---|---|
| Capturar y revisar los 5 partidos | | 1 | |
| Actualizar tabla de posiciones (puntos, DG, desempates) | | 1 | |
| Actualizar goleo y conteo de tarjetas | | 1 | |
| Aplicar sanciones (5 amarillas, rojas) | | 1 | |
| Avisar el rol y las sanciones a 10 delegados | | 1 | |
| **Total** | | | |

> Los tiempos se llenan con cronómetro en la Misión 7. **No se escribe ningún porcentaje de ahorro hasta tener la medición**: los beneficios descritos arriba son esperados, no medidos.
