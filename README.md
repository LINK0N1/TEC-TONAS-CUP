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

# Misión 3 · Requisitos

## Funcionales
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | El sistema registra cada resultado capturado en el formulario del domingo (jornada, local, visitante, goles). | Con 5 resultados de prueba capturados, los 5 aparecen en la hoja *Partidos* con su jornada. | Debe |
| RF2 | El sistema valida cada captura y reporta al organizador las que traen error, sin detener el resto. | Con 8 capturas con error (equipo inexistente, equipo contra sí mismo, goles negativos o con texto, partido repetido, dorsal que no es de ese equipo, jornada inexistente) más 5 correctas: las 8 se rechazan con su motivo en el reporte y las 5 se procesan. | Debe |
| RF3 | Calcula la tabla de posiciones: victoria 3, empate 1, derrota 0; ordena por puntos, luego DG, luego menos tarjetas. | Con los resultados de prueba, la tabla coincide con la calculada a mano, incluido un caso con puntos y DG iguales que se resuelve por tarjetas. | Debe |
| RF4 | Calcula la tabla de goleo con los goles por jugador. | Con goles de prueba por dorsal, el goleo ordena de mayor a menor y coincide con el conteo a mano. | Debe |
| RF5 *(restricción del caso)* | Aplica sanciones: roja = expulsión + 1 partido de suspensión; doble amarilla = expulsión; al acumular 5 amarillas el jugador se suspende 1 partido, su contador vuelve a 0 y su historial se conserva. | Un jugador con 4 amarillas recibe la 5.ª → aparece suspendido en el aviso de la siguiente jornada, su contador queda en 0 y su historial muestra 5 amarillas y 1 suspensión. Con 10 acumuladas muestra 2 suspensiones. Una roja suspende exactamente 1 partido. | Debe |
| RF6 | Genera el rol de la siguiente jornada: jornada 1 por alfabeto (1.º vs 10.º…), después por la tabla vigente. Cada equipo juega una vez por jornada, en 5 turnos distintos entre lunes, miércoles y viernes. | Con los 10 equipos de la liga genera 5 partidos, cada equipo juega una sola vez, ningún turno se repite, hay partidos los tres días (lunes 2, miércoles 1, viernes 2) y los turnos rotan de una jornada a la siguiente. | Debe |
| RF7 | Calcula lo que debe cada equipo: $200 de inscripción + $50 por partido jugado, menos lo pagado. | Un equipo con 3 partidos y $250 pagados aparece debiendo $100; uno al corriente, en $0. | Debería |
| RF8 | Envía por correo a cada equipo su resumen (tabla, goleo, jugadores suspendidos, rol y saldo) y al organizador el reporte de errores. | Con 10 delegados de prueba llegan 10 correos con el contenido correcto y 1 al organizador. | Debe |

## No funcionales
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF1 | El proceso corre solo en la nube, sin computadoras encendidas. | El domingo programado se ejecuta con todas las computadoras del equipo apagadas y el resultado llega. | Debe |
| RNF2 | Ejecutar el proceso dos veces con los mismos datos no duplica nada. | Dos ejecuciones seguidas dejan la misma tabla, sin partidos repetidos ni correos duplicados. | Debe |
| RNF3 | Una ejecución completa termina dentro del límite de la plataforma. | Con 10 equipos y 220 jugadores de prueba, tarda menos del límite de la herramienta elegida (Apps Script: 6 min). | Debería |
