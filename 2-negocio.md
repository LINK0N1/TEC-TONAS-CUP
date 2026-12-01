# Misión 2 · El negocio

**Cliente:** Liga de fútbol amateur (ficticia). 10 equipos, una cancha, partidos lunes, miércoles y viernes.
**Proceso a automatizar:** con los resultados que se capturan cada domingo, calcular tabla de posiciones y de goleo, aplicar sanciones y enviar a los equipos el rol de la siguiente jornada.

## Lienzo de modelo de negocio
| Bloque | Contenido |
|---|---|
| **Segmentos de clientes** | Equipos aficionados (máx. 10, de 22 jugadores cada uno) y sus delegados; jugadores. |
| **Propuesta de valor** | Una liga ordenada: tabla correcta, sanciones aplicadas sin discusiones y rol de partidos enviado a tiempo, sin que el organizador pase el domingo haciendo cuentas. |
| **Canales** | Correo electrónico a cada delegado; hoja de cálculo compartida con la tabla; formulario para capturar resultados. |
| **Relación con clientes** | Avisos automáticos semanales y atención directa del organizador para aclaraciones. |
| **Fuentes de ingreso** | Inscripción de $200 por equipo (10 equipos = $2,000) y cuota de arbitraje de $50 por equipo por partido (por jornada: 10 equipos × $50 = $500). |
| **Recursos clave** | La cancha, los árbitros, la lista de equipos y jugadores, el formulario y la hoja de cálculo. |
| **Actividades clave** | Inscribir equipos y jugadores, capturar resultados y tarjetas, calcular posiciones, aplicar sanciones, programar la jornada, cobrar inscripción y arbitraje. |
| **Socios clave** | Dueño de la cancha, árbitros. |
| **Estructura de costos** | Renta de la cancha, pago a árbitros, premios/trofeo. *(Montos: pedir al cliente; no se inventan.)* |

## Ahorro estimado
Fórmula: **tiempo por operación a mano × operaciones por semana.**

| Operación semanal (a mano) | Min. por operación | Veces por semana | Min. por semana |
|---|---|---|---|
| Revisar 5 resultados y detectar errores de captura | *medir* | 1 | |
| Actualizar tabla de posiciones (puntos, DG, desempates) | *medir* | 1 | |
| Actualizar goleo y conteo de tarjetas por jugador | *medir* | 1 | |
| Aplicar sanciones (5 amarillas, rojas) | *medir* | 1 | |
| Armar rol de la jornada y asignar horarios sin empalmes | *medir* | 1 | |
| Enviar la información a 10 equipos | *medir* | 1 | |
| Calcular lo que debe cada equipo | *medir* | 1 | |
| **Total por semana** | | | *suma* |

> Los tiempos de la columna «medir» se llenan con el cronómetro en la Misión 7 (alguien hace el proceso a mano con 5 registros). Aquí no se escribe ningún número inventado: el ahorro final es **total semanal a mano − total semanal automatizado**, multiplicado por las semanas del torneo.
