# Misión 3 · Requisitos

## Requisitos funcionales (8)
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF1 | El administrador autenticado registra el resultado de un partido con los goles y tarjetas de cada jugador; el marcador sale de esos goles. | Con la clave correcta y P023 (0-1; J0118 con 1 gol y 1 amarilla) el partido queda `FINALIZADO` con sus incidencias. Con clave incorrecta, el servidor responde 401/403 y no escribe nada. | Debe |
| RF2 | El sistema valida cada registro, rechaza los inválidos con su motivo y no duplica. | De 9 capturas inválidas (marcador negativo, marcador con texto, goles que no suman el marcador, doble amarilla con roja, jugador ajeno al partido, jugador inexistente, jugador repetido, jornada no habilitada, jugador suspendido) las 9 se rechazan con su código y sin escribir. Repetir una captura idéntica responde «Ya registrado (sin duplicar)»; cambiar el marcador responde `PARTIDO_YA_REGISTRADO`. | Debe |
| RF3 | Calcula la tabla de posiciones: victoria 3, empate 1, derrota 0; orden por puntos, DG, menos tarjetas y alfabético. | Con los partidos de las jornadas 1 a 4 la tabla coincide con la hoja `POSICIONES` calculada a mano, y un caso con puntos iguales se ordena por DG y luego por tarjetas. | Debe |
| RF4 | Calcula el goleo individual y la acumulación de tarjetas por jugador. | El goleo ordena de mayor a menor; J0118 muestra amarillas del historial y del ciclo actual. | Debe |
| RF5 *(restricción del caso)* | Suspende **a un jugador un partido** cuando acumula cinco amarillas (la roja directa también suspende un partido): se restan 5 conservando sobrantes e historial, la sanción es para el siguiente partido de su equipo y se marca cumplida al finalizar ese partido. | J0118 con 4 amarillas recibe la 5.ª → sanción `5 AMARILLAS` pendiente para el siguiente partido de su equipo (ciclo 0, historial 5); registrar ese partido con J0118 da `JUGADOR_SUSPENDIDO`; sin él, la sanción pasa a `CUMPLIDA`. | Debe |
| RF6 | Genera el rol de la siguiente jornada (partidos con fecha y horario) a partir del calendario cargado. | Al cerrar la jornada 5, el correo muestra los 5 partidos de la jornada 6, con cada equipo una sola vez y 5 turnos distintos (lunes 2, miércoles 1, viernes 2). | Debe |
| RF7 | Al registrarse el último partido de una jornada, y sin más intervención, envía por correo a cada delegado su resultado, la clasificación, su próximo partido y sus sanciones, y al organizador un informe general. | Con `modo_correo = TEST` y los 5 partidos registrados llegan 11 correos `[PRUEBA]`, y `NOTIFICACIONES` queda `ENVIADO_TEST` con su `mensaje_id`. Con el modo `OFF` no sale ninguno. | Debe |
| RF8 | Permite consultar resultados, calendario, posiciones, goleo y sanciones. | Sin clave, la consulta devuelve esas secciones y **ningún correo**; sin red, la app muestra la última consulta con su fecha. | Debe |

## Requisitos no funcionales (3)
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF1 | **Autonomía en la nube:** todo lo posterior al registro corre solo en n8n Cloud (al cerrar la jornada y cada domingo 21:00), sin computadoras del equipo encendidas. | Con las computadoras apagadas, *Executions* de n8n muestra la corrida de las 21:00 terminada con éxito. | Debe |
| RNF2 | **Seguridad y datos simulados:** ningún secreto en el repositorio, escritura solo con clave, y solo datos ficticios. | Una búsqueda de la clave en el repositorio da 0 resultados; POST sin clave se rechaza; todos los datos son inventados. | Debe |
| RNF3 | **Integridad y robustez:** repetir un proceso no duplica estadísticas ni correos; un error se informa con un mensaje claro. | Ejecutar dos veces seguidas con los mismos datos deja la misma tabla y 0 correos adicionales; con la red cortada, la app informa el error y no marca el partido como guardado. | Debería |

## Cómo se consolidaron los requisitos anteriores (13 RF y 9 RNF)
| Antes | Ahora |
|---|---|
| RF-01 autenticar, RF-02 consultar, RF-03 capturar, RF-04 guardar | **RF1** |
| RF-05 rechazar y consultar estado, RF-12 reintento, RNF-03 integridad | **RF2** y **RNF3** |
| RF-06 tabla | **RF3** |
| RF-07 goleo y disciplina | **RF4** |
| RF-08 sanciones | **RF5** |
| RF-09 cierre de jornada, RF-10 correo | **RF7** (y el rol, **RF6**) |
| RF-11 consulta pública, RF-13 copia local | **RF8** |
| RNF-09 nube | **RNF1** |
| RNF-02 seguridad | **RNF2** |
| RNF-01 usabilidad, RNF-04 disponibilidad, RNF-05 portabilidad, RNF-06 mantenibilidad, RNF-07 rendimiento, RNF-08 concurrencia | Se integran en RNF3 o se pasan a limitaciones conocidas (`7-calidad.md`) |

## Alcance
**Dentro:** registro de partidos, tabla, goleo, suspensiones, rol de la siguiente jornada y avisos por correo.
**Fuera** (no se automatiza): cobros y pagos, alta de equipos y jugadores (están precargados y son ficticios), corrección de resultados ya finalizados, presencia física de jugadores en la cancha, trofeos y escudos.
Las aplicaciones solo son la forma de capturar y consultar; **el entregable es el proceso automático**.

## Reglas de negocio
| ID | Regla |
|---|---|
| RN-01 | 10 equipos de 22 jugadores; todos contra todos a una vuelta: 9 jornadas, 45 partidos, calendario precargado. |
| RN-02 | Cada equipo juega un partido por jornada, en 5 turnos: lunes 18-20 y 21-23, miércoles 18-20, viernes 18-20 y 21-23. |
| RN-03 | Victoria 3, empate 1, derrota 0; desempate: DG, menos tarjetas (amarillas + rojas), nombre. |
| RN-04 | Cinco amarillas acumuladas = un partido de suspensión; se descuentan 5; sobrantes e historial se conservan. |
| RN-05 | Doble amarilla = expulsión, cuentan ambas; sin suspensión extra salvo por acumulación. Roja directa = expulsión y un partido. No se combinan en la captura. |
| RN-06 | La sanción cae en el siguiente partido de su equipo; si no hay, queda `SIN_PARTIDO`; se marca cumplida al finalizar el partido (no acredita presencia). |
| RN-07 | No se aceptan incidencias de jugadores suspendidos, inexistentes, inactivos o ajenos al partido. |
| RN-08 | Solo se registra la jornada habilitada; un partido finalizado no se sobrescribe. |
| RN-09 | La jornada termina al registrarse todos sus partidos; eso activa el cierre y la notificación. |
| RN-10 | `modo_correo`: `OFF` no envía, `TEST` redirige todo al correo de prueba, `REAL` envía a los delegados. |
