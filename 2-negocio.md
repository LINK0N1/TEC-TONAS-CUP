# Misión 2 · El negocio

**Cliente:** liga de fútbol amateur (ficticia): 10 equipos, 220 jugadores, una cancha, torneo todos contra todos a una vuelta (9 jornadas, 45 partidos), partidos los lunes, miércoles y viernes.
**Proceso a automatizar:** con los resultados que se capturan cada domingo, calcular la tabla de posiciones y de goleo, aplicar las sanciones y enviar a los equipos el rol de la siguiente jornada.

## Lienzo de modelo de negocio
| Bloque | Contenido |
|---|---|
| **Segmentos de clientes** | Equipos aficionados y sus delegados (10 por torneo); jugadores; el organizador de la liga (el cliente de este proyecto). |
| **Propuesta de valor** | Una liga ordenada y confiable: tabla y sanciones correctas sin discusiones, y el rol enviado a tiempo a cada delegado, con el organizador dedicado a la liga y no a las cuentas. |
| **Canales** | Correo a cada delegado con resultado, tabla, suspendidos y rol; el formulario de captura que llena el administrador cada domingo. |
| **Relación con clientes** | Aviso automático al cerrar cada jornada; atención directa del organizador en aclaraciones. |
| **Fuentes de ingreso** | (a) **Inscripción:** $200 por equipo = **$2,000** por torneo. (b) **Arbitraje:** $50 por equipo por partido jugado; 10 equipos × 9 jornadas × $50 = **$4,500** por torneo. Total: **$6,500** por torneo. *(Cifras del cliente ficticio.)* Posible ingreso extra: patrocinios. |
| **Recursos clave** | La cancha, los árbitros, el catálogo de equipos y jugadores, el calendario del torneo, la hoja de Google Sheets y la automatización en Google Apps Script. |
| **Actividades clave** | Capturar resultados, calcular posiciones y goleo, aplicar suspensiones, publicar el rol de la siguiente jornada y avisar a los delegados. |
| **Socios clave** | Dueño de la cancha, árbitros y delegados de cada equipo. |
| **Estructura de costos** | Renta de la cancha y pago a árbitros (los cubre lo que se cobra de arbitraje). Herramientas: Google Workspace con cuenta Gmail gratuita (Forms, Sheets, Apps Script, Gmail): $0. Tiempo del organizador, que es lo que este proyecto reduce. |

> El cobro de inscripciones y arbitrajes **no se automatiza** (no lo pide el caso 30): se describe para entender de qué vive el cliente.

## Ahorro estimado
Fórmula de la guía: **tiempo que tarda hoy una operación × operaciones por semana.**
Son **estimaciones con supuestos** (S1 a S5); la Misión 7 las compara con el cronómetro.

| Operación semanal (una jornada = 5 partidos) | Supuesto de tiempo a mano | Veces por semana | Min. por semana |
|---|---|---|---|
| Revisar y anotar los 5 resultados con goles y tarjetas | S1: 4 min por partido | 5 | **20** |
| Actualizar la tabla de posiciones (puntos, DG, desempates) | S2: 15 min | 1 | **15** |
| Actualizar goleo y conteo de amarillas por jugador | S3: 15 min | 1 | **15** |
| Revisar quién llega a 5 amarillas y a quién le toca suspensión | S4: 10 min | 1 | **10** |
| Armar el rol y avisar a 10 delegados + organizador | S5: 3 min por mensaje | 11 | **33** |
| **Total a mano** | | | **93 min** |

| | Min. por semana |
|---|---|
| A mano | 93 |
| Automatizado: el administrador solo llena el formulario de los 5 partidos (supuesto S6: 1.5 min por partido) | 7.5 |
| **Ahorro estimado por semana** | **≈ 85.5 min (≈ 92 %)** |
| **Ahorro estimado en el torneo (9 jornadas)** | **≈ 770 min ≈ 12.8 horas** |
