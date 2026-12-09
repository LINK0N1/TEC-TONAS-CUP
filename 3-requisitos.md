# Misión 3 · Requisitos

## Requisitos funcionales (8)
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | El administrador registra el resultado de un partido en el formulario: marcador, goleadores, amarillas y rojas directas por dorsal. | Al enviar *J1 · Buhos vs Real Dayo*, 2-1, goleadores local `9, 11`, visitante `7`, amarilla local `4`, aparece 1 fila en `Partidos` (`FINALIZADO`) y 4 filas en `Incidencias` (3 `Gol`, 1 `Amarilla`). | Debe |
| RF2 | El sistema valida cada captura; si es inválida no escribe nada, la anota en `Errores` con su motivo y avisa al organizador. | De 8 capturas inválidas (partido fuera del calendario, jornada que aún no toca, goles con texto, goleadores que no suman el marcador, dorsal inexistente, dorsal con letras, amarilla y roja al mismo jugador, 3 amarillas al mismo jugador) las 8 quedan en `Errores`, 0 filas nuevas en `Partidos` y llega 1 correo «Captura rechazada» por cada una. Capturar dos veces el mismo partido se rechaza con «ya tiene resultado». | Debe |
| RF3 | Calcula la tabla de posiciones: victoria 3, empate 1, derrota 0; desempate por diferencia de goles, menos tarjetas y nombre. | Con la jornada 1 (un 3-0, un 1-0, un 1-1 y dos 0-0) la hoja `Posiciones` pone 1.º al que ganó 3-0 (3 pts, DG +3) y 2.º al que ganó 1-0 (3 pts, DG +1). | Debe |
| RF4 | Calcula la tabla de goleo y el acumulado de amarillas de cada jugador. | Con un jugador que anota 2 goles, `Goleo` lo muestra 1.º con 2; `Sanciones` muestra las amarillas de su historial y su contador actual. | Debe |
| RF5 *(restricción del caso)* | **Un jugador que acumula 5 amarillas se suspende un partido** (la roja directa también suspende uno): se restan 5 del contador conservando sobrantes e historial; la suspensión es para el siguiente partido de su equipo y se marca cumplida cuando su equipo juega ese partido. | El dorsal 10 de Buhos recibe una amarilla en cada jornada 1 a 5 → `Sanciones`: historial 5, contador 0, pendientes 1. Capturarlo en la jornada 6 se rechaza con «está suspendido en la jornada 6»; sin él se acepta y la suspensión pasa a cumplida (pendientes 0); en la jornada 7 ya puede jugar. | Debe |
| RF6 | Genera el rol de la siguiente jornada con día, fecha y turno, a partir de un calendario todos contra todos. | Las 9 jornadas suman 45 partidos distintos, cada equipo juega una vez por jornada y en 5 turnos distintos; al cerrar la jornada 1, la hoja `Rol` muestra los 5 partidos de la jornada 2 con la fecha del lunes 2026-12-14 en adelante. | Debe |
| RF7 | Al registrarse el último partido de una jornada, y sin más intervención, envía a cada delegado su resultado, la tabla, el goleo, sus suspendidos y su próximo partido. | Con 4 de 5 partidos capturados no sale ningún correo; al capturar el 5.º llegan 10 correos «Jornada N cerrada · *equipo*» y `Avisos` marca la fecha de envío de cada uno. | Debe |
| RF8 | Envía al organizador un informe del cierre (todos los resultados, tabla, suspendidos y rol completo) y le avisa si el domingo la jornada sigue incompleta. | Al cerrar la jornada llega 1 correo «Informe» al organizador. Si el domingo a las 21:00 faltan 2 partidos, llega «Jornada N incompleta» con esos 2 partidos y ningún delegado recibe el rol. | Debe |

## Requisitos no funcionales (3)
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF1 | **Autonomía en la nube:** después de enviar el formulario todo corre en Google Apps Script, sin computadoras del equipo encendidas; además corre solo cada domingo a las 21:00. | Con las computadoras apagadas, *Ejecuciones* de Apps Script muestra `procesarJornada` (activador semanal) y `alEnviarFormulario` (activador del formulario) terminadas con éxito. | Debe |
| RNF2 | **Seguridad y datos simulados:** ningún correo, contraseña ni clave escrita en el código; la hoja con acceso restringido; solo datos inventados. | La prueba automática «Sin secretos» pasa (0 correos en `flujo/*.gs`); el correo del organizador está en *Propiedades del script*; la hoja muestra «Acceso restringido»; nombres y correos son ficticios. | Debe |
| RNF3 | **Integridad:** repetir un proceso no duplica partidos ni correos, y un correo que falla se reintenta solo. | Correr `procesarJornada` después de un cierre envía 0 correos adicionales; si un correo rebota queda en `Errores` y en la siguiente ejecución se envía solo ese. | Debe |

## Cómo se consolidaron los requisitos anteriores (13 RF y 9 RNF, versión con apps y n8n)
| Antes | Ahora |
|---|---|
| RF-01 autenticar, RF-02 consultar, RF-03 capturar, RF-04 guardar | **RF1** (formulario; ya no hay apps ni clave de acceso) |
| RF-05 rechazar, RF-12 reintento, RNF-03 integridad | **RF2** y **RNF3** |
| RF-06 tabla · RF-07 goleo y disciplina · RF-08 sanciones | **RF3** · **RF4** · **RF5** |
| RF-09 cierre de jornada, RF-10 correo | **RF6** y **RF7** |
| RF-11 consulta pública, RF-13 copia local | Se quitan (eran de las apps, que la guía no permite) |
| RNF-09 nube · RNF-02 seguridad | **RNF1** · **RNF2** |
| RNF-01, 04, 05, 06, 07, 08 | Pasan a limitaciones conocidas (`7-calidad.md`) |

## Alcance
**Dentro:** captura de resultados, tabla, goleo, suspensiones, rol de la siguiente jornada y avisos por correo.
**Fuera:** cobro de inscripciones y arbitrajes, alta de equipos y jugadores (precargados y ficticios), corrección de resultados ya registrados, registro de alineaciones, autogoles.

## Reglas de negocio
| ID | Regla |
|---|---|
| RN-01 | 10 equipos de 22 jugadores (dorsales 1 a 22); todos contra todos a una vuelta: 9 jornadas, 45 partidos. |
| RN-02 | Cada equipo juega un partido por jornada en uno de 5 turnos: lunes 6-8 pm y 9-11 pm, miércoles 6-8 pm, viernes 6-8 pm y 9-11 pm. |
| RN-03 | Victoria 3, empate 1, derrota 0; desempate: diferencia de goles, menos tarjetas (amarillas + rojas), nombre. |
| RN-04 | 5 amarillas acumuladas = 1 partido de suspensión; se restan 5; sobrantes e historial se conservan. |
| RN-05 | Doble amarilla en un partido = expulsión (cuentan las dos, sin suspensión extra). Roja directa = 1 partido. Amarilla y roja al mismo jugador no se combinan en la captura. |
| RN-06 | La suspensión se cumple en el siguiente partido de su equipo. |
| RN-07 | No se aceptan incidencias de jugadores suspendidos o que no pertenecen al equipo. |
| RN-08 | Solo se captura la jornada habilitada (la primera con partidos pendientes); un partido registrado no se sobrescribe. |
| RN-09 | La jornada se cierra cuando están sus 5 partidos; eso dispara el cálculo y los correos. |
