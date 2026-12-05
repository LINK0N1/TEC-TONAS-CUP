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
