# Misión 2 · El negocio

**Cliente:** liga de fútbol amateur (ficticia): 10 equipos, 220 jugadores, una cancha, torneo de una vuelta (9 jornadas, 45 partidos), partidos los lunes, miércoles y viernes.
**Proceso a automatizar:** con los goles y tarjetas de cada partido, actualizar tabla y goleo, aplicar suspensiones y avisar a los delegados el rol de la siguiente jornada.

## Lienzo de modelo de negocio
| Bloque | Contenido |
|---|---|
| **Segmentos de clientes** | Equipos aficionados y sus delegados (10 por torneo); jugadores y aficionados que consultan resultados; el organizador de la liga (el cliente que paga el servicio). |
| **Propuesta de valor** | Una liga ordenada y confiable: tabla y sanciones correctas sin discusiones, y el rol enviado a tiempo a cada delegado, con el organizador dedicado a la liga y no a las cuentas. |
| **Canales** | Correo a cada delegado; consulta de resultados desde el celular; registro del administrador al terminar cada partido. |
| **Relación con clientes** | Avisos automáticos tras cada jornada y atención directa del organizador en aclaraciones. |
| **Fuentes de ingreso** | (a) **Inscripción:** $200 por equipo = **$2,000** por torneo. (b) **Cuota de arbitraje:** $50 por equipo por partido jugado; 10 equipos × 9 jornadas × $50 = **$4,500** por torneo. Total: **$6,500** por torneo. *(Cifras acordadas para el cliente ficticio.)* Posibles ingresos extra, fuera de este proyecto: patrocinios. |
| **Recursos clave** | La cancha, los árbitros, el catálogo de equipos y jugadores, el calendario del torneo, la base de datos en Google Sheets y la automatización en n8n Cloud. |
| **Actividades clave** | Registrar goles y tarjetas, calcular posiciones y goleo, aplicar suspensiones, programar la siguiente jornada y avisar a los delegados. |
| **Socios clave** | Dueño de la cancha, árbitros y delegados de cada equipo. |
| **Estructura de costos** | Renta de la cancha y pago a árbitros *(montos por pedir al cliente; no se inventan)*. Herramientas: n8n Cloud y Google Workspace, según el plan o periodo de prueba vigente. Tiempo del organizador (lo que este proyecto reduce). |

> Este proyecto no automatiza el cobro: ingresos y costos se describen para entender el negocio del cliente y justificar el ahorro de tiempo.

## Ahorro estimado
Fórmula: **(tiempo por operación a mano × operaciones por semana) − tiempo del proceso automatizado.**

> ⚠️ Son **estimaciones con supuestos**, no mediciones. Los supuestos van marcados (S1 a S5) y se comparan con el cronómetro en la Misión 7; si la medición difiere, se corrige aquí.

| Operación semanal (5 partidos) | Supuesto de tiempo a mano | Veces por semana | Min. por semana |
|---|---|---|---|
| Revisar y capturar los 5 resultados con goles y tarjetas | S1: 4 min por partido | 1 | **20** |
| Actualizar la tabla de posiciones (puntos, DG, desempates) | S2: 15 min | 1 | **15** |
| Actualizar goleo y conteo de amarillas por jugador | S3: 15 min | 1 | **15** |
| Aplicar suspensiones (5 amarillas, roja) y verificarlas | S4: 10 min | 1 | **10** |
| Armar el rol y avisar a 10 delegados + organizador | S5: 3 min por mensaje × 11 | 1 | **33** |
| **Total a mano** | | | **93 min** |

| | Min. por semana |
|---|---|
| A mano (arriba) | 93 |
| Automatizado: el administrador solo registra los 5 partidos (supuesto: 1.5 min por partido) | 7.5 |
| **Ahorro estimado por semana** | **≈ 85.5 min (≈ 92 %)** |
| **Ahorro estimado en el torneo (9 jornadas)** | **≈ 770 min ≈ 12.8 horas** |

El ahorro real se confirma en `7-calidad.md` con 5 registros cronometrados a mano y automatizados.
