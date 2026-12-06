# TEC-TONAS-CUP

# Reglas de la liga y supuestos por confirmar (Caso 30 · Liga de fútbol amateur)

Documento de trabajo del equipo. Lo que dice «CONFIRMAR» se aclara con el docente en la Revisión 1.

## Equipos y jugadores (ya registrados)
Buhos, Ardillas, Cruz Atiuh, Tulos, Cerdas Silvanas, San chirris, Sigmas FC, Boneteria 67, Agarron club y Real Dayo. Cada uno con 22 jugadores (nombre inventado, dorsal 1-22 y posición: 3 porteros, 7 defensas, 7 mediocampistas y 5 delanteros). Los datos están en `datos_prueba/` (no se sube al repositorio).

## Quién captura los resultados
El **árbitro** de cada partido, con los formularios de Google (resultado e incidencias). El sistema valida y procesa cada domingo.

## Reglas dadas por el cliente
| Tema | Regla |
|---|---|
| Equipos | Máximo 10. Cada uno con 22 jugadores registrados (nombre y dorsal). Se inscriben antes de empezar. |
| Puntos | Victoria 3, empate 1, derrota 0. |
| Diferencia de goles (DG) | Goles a favor − goles en contra. Ejemplo: gana 4-2 → DG +2. |
| Desempate | 1) Puntos, 2) DG, 3) menos tarjetas (amarillas + rojas): el que tiene más, pierde. |
| Roja directa | Expulsión del partido + 1 partido de suspensión aparte. |
| Doble amarilla en un partido | Expulsión. El conteo del partido se reinicia, pero las amarillas se suman al historial. |
| 5 amarillas acumuladas | Suspensión del partido siguiente. El contador vuelve a 0 y el historial se conserva (queda anotado cuántas suspensiones se aplicaron). Cada 5 amarillas = 1 suspensión. |
| Horarios | Una sola cancha. Cada equipo juega **un partido por semana**: 5 partidos repartidos en 5 turnos: lunes 6-8 pm y 9-11 pm, miércoles 6-8 pm, viernes 6-8 pm y 9-11 pm. Los turnos rotan cada jornada para que no sean siempre los mismos equipos los de las 9 pm. Se editan en `SLOTS_SEMANA` (`Motor.gs`). |
| Jornada | Partido único. Con 10 equipos son 5 partidos por jornada (caben en 9 turnos semanales). |
| Cobros | Inscripción $200 por equipo. Arbitraje $50 por equipo por cada partido que juega. |
| Entrega | Resultados capturados cada domingo → tabla de posiciones, tabla de goleo, sanciones y rol de la siguiente jornada enviados a los equipos. |

## Cómo encaja el calendario del cliente con el del caso
El caso dice que los resultados se capturan cada domingo; la liga juega lunes, miércoles y viernes. Se concilia así: **los partidos de la semana se juegan de lunes a viernes y el domingo se capturan todos juntos; ese mismo domingo el sistema calcula y envía el rol de la jornada siguiente.**

## Supuestos (CONFIRMAR con el docente)
1. **Doble amarilla:** expulsa del partido, **sin** suspensión extra (la suspensión solo viene de la roja directa o de acumular 5). Sus 2 amarillas cuentan para el historial.
2. **Emparejamientos:** la jornada 1 se arma por orden alfabético (1.º contra 10.º, 2.º contra 9.º…). De la jornada 2 en adelante, por la tabla vigente (1.º contra último, etc.). *Nota: tu descripción dice «respeta los juegos por alfabeto»; si significa que el emparejamiento alfabético se mantiene todas las jornadas, cambia el requisito RF6.*
3. **Tarjetas en el desempate:** amarillas y rojas cuentan igual (1 cada una).
4. **Empate total** (puntos, DG y tarjetas): queda por orden alfabético.
5. **Suspendido en el rol:** el jugador suspendido aparece en el aviso de su equipo para el partido siguiente; el sistema no puede impedir físicamente que juegue, solo avisar.
6. **Quién recibe los avisos:** un correo de delegado por equipo (inventado), más el organizador de la liga.

## Fuera del alcance (se quitó a propósito)
Bot de Telegram, n8n, registro de equipos y jugadores por formulario, validación de INE y CURP (con tutor para menores), interfaz web o en Python, buscador de equipos, escudos, historial de trofeos, asistencias y perfil de jugadores. El caso original pide solo: resultados capturados cada domingo → tabla de posiciones y de goleo, sanciones y rol de la siguiente jornada enviado a los equipos. No los pide el caso y las reglas dicen «nada en el repositorio que no sepan explicar». Se pueden anotar como «trabajo futuro» en el README.
