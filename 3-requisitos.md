# Misión 3 · Requisitos

Las reglas adicionales a la consigna del caso (desempates, doble amarilla, calendario precargado, etc.) son **acuerdos del equipo**, no citas del profesor.

## Reglas de negocio
| ID | Regla |
|---|---|
| RN-01 | 10 equipos y 22 jugadores por equipo (3 porteros, 7 defensas, 7 mediocampistas, 5 delanteros) en los datos iniciales. |
| RN-02 | Todos contra todos a una vuelta: 9 jornadas, 45 partidos; cada pareja se enfrenta una sola vez. Calendario precargado (no se empareja según la tabla). |
| RN-03 | Cada equipo juega un partido por jornada, en 5 turnos semanales rotativos: lunes 18-20 y 21-23, miércoles 18-20, viernes 18-20 y 21-23. |
| RN-04 | Victoria 3 puntos, empate 1, derrota 0. |
| RN-05 | DG = GF − GC. Desempate: puntos, DG, menor suma de amarillas y rojas, nombre alfabético. |
| RN-06 | Goleo individual por goles descendente; desempate por nombre e ID. |
| RN-07 | Cada 5 amarillas acumuladas = 1 partido de suspensión; se descuentan 5 y se conservan sobrantes e historial. |
| RN-08 | Doble amarilla en un partido = expulsión; cuentan ambas amarillas; sin suspensión extra salvo por acumulación. |
| RN-09 | Roja directa = expulsión + 1 partido de suspensión. No se combina con doble amarilla en la captura. |
| RN-10 | Las sanciones son acumulables y se asignan a siguientes partidos distintos del equipo; si no queda partido, `SIN_PARTIDO`. |
| RN-11 | La sanción se marca cumplida cuando el partido asignado se finaliza (no comprueba presencia en cancha). |
| RN-12 | No se aceptan incidencias de jugadores suspendidos, inexistentes, inactivos o ajenos al partido. |
| RN-13 | Marcador no negativo; los goles por jugador deben sumar el marcador; tarjetas dentro de rango. |
| RN-14 | Solo se registra la jornada habilitada; un partido finalizado no se sobrescribe; repetir la misma captura no duplica. |
| RN-15 | La jornada termina cuando se registran todos sus partidos; eso activa el cierre y la notificación. |
| RN-16 | Cada delegado recibe su resultado, la clasificación, su próximo rival con fecha y horario y sus sanciones; el organizador recibe un informe general. |
| RN-17 | Al terminar la última jornada se informa el fin del torneo. |
| RN-18 | Modo de correo: `OFF` no envía, `TEST` redirige todo al correo de prueba, `REAL` envía a los delegados. |

## Requerimientos funcionales
| ID | Requisito | Se cumple si… | Prioridad |
|---|---|---|---|
| RF-01 | Autenticar al administrador con una clave que valida WF-01. | Con clave correcta la app entra; con clave incorrecta, el servidor responde 401/403 y la app lo informa. | Debe |
| RF-02 | Consultar jornadas, equipos, partidos y plantillas. | La app lista los partidos de la jornada y los jugadores de cada equipo. | Debe |
| RF-03 | Capturar goles y tarjetas por jugador y calcular el marcador en la interfaz. | El marcador mostrado es la suma de goles de cada equipo, sin escribirlo a mano. | Debe |
| RF-04 | Validar el resultado y guardarlo con sus incidencias en Sheets. | Una captura válida aparece en PARTIDOS como `FINALIZADO` con su `incidencias_json`. | Debe |
| RF-05 | Rechazar datos inválidos o conflictivos y consultar el estado de un partido. | Marcador incoherente, jugador ajeno, suspendido, jornada no habilitada o partido repetido con otro marcador son rechazados con un código de error. | Debe |
| RF-06 | Calcular PJ, PG, PE, PP, GF, GC, DG, TA, TR y PTS y ordenar la clasificación. | La tabla coincide con la calculada a mano, incluido un caso de desempate. | Debe |
| RF-07 | Calcular goleadores y acumulación disciplinaria. | GOLEADORES ordena por goles y muestra amarillas del historial y del ciclo. | Debe |
| RF-08 | Generar sanciones y marcar su cumplimiento. | La 5.ª amarilla de un jugador crea una sanción pendiente y reinicia su ciclo en 0; al finalizar el partido asignado pasa a `CUMPLIDA`. | Debe |
| RF-09 | Detectar el cierre de la jornada y activar el procesamiento. | Al registrar el último partido de la jornada, WF-01 llama a WF-03 sin intervención. | Debe |
| RF-10 | Preparar y enviar el rol de la siguiente jornada por Gmail y registrar el estado de cada envío. | Cada contacto recibe su correo y NOTIFICACIONES queda en `ENVIADO` (o `ENVIADO_TEST`); un fallo queda en `REVISAR`. | Debe |
| RF-11 | Consultar resultados, calendario, posiciones, goleadores y sanciones en la app móvil pública. | La app muestra esas cinco secciones sin pedir clave. | Debe |
| RF-12 | Conservar una captura pendiente ante un fallo y verificar el estado antes de reintentar. | Sin red, la app no confirma el guardado; al volver, consulta el estado del partido antes de reenviar. | Debería |
| RF-13 | Mostrar la última consulta disponible si falla la red. | En modo avión, la app muestra la copia guardada con su fecha y un aviso. | Debería |

## Requerimientos no funcionales
Los criterios son **verificables propuestos**, no mediciones realizadas.
| ID | Requisito | Se cumple si… |
|---|---|---|
| RNF-01 | Usabilidad: registrar un partido sin escribir nombres ni calcular el marcador. | Se registra un partido solo con botones +/− y búsqueda por nombre o dorsal. |
| RNF-02 | Seguridad: POST sin clave válida se rechaza; GET no expone correos ni secretos. | POST sin `X-Admin-Key` falla; la respuesta pública de WF-02 no trae correos. |
| RNF-03 | Integridad: repetir un resultado idéntico no incrementa estadísticas; un cambio conflictivo se rechaza. | Ver prueba en `7-calidad.md`. |
| RNF-04 | Disponibilidad: ante fallo de conexión, mostrar un error comprensible y no simular éxito. | Con red cortada, la app informa el error y no marca el partido como guardado. |
| RNF-05 | Portabilidad: apps móviles como APK; escritorio como EXE con dependencias empaquetadas. | Instaladores abren en una PC y un teléfono distintos a los de desarrollo. |
| RNF-06 | Mantenibilidad: separar interfaz y API; documentar contrato JSON, hojas y workflows. | Existe `6-flujo.md` con el contrato de cada webhook y la estructura de datos. |
| RNF-07 | Rendimiento: lecturas y escrituras por lotes. | Una captura usa una lectura `batchGet` y una escritura `batchUpdate`. |
| RNF-08 | Concurrencia: un administrador a la vez. | Limitación documentada; no se garantiza consistencia con escrituras simultáneas. |
| RNF-09 | Corre sola en la nube, sin computadoras encendidas. | Con las computadoras del equipo apagadas, WF-03 se ejecuta el domingo 21:00 y WF-01/WF-02 responden. |
