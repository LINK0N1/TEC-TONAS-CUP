# Misión 3 · Requisitos

Caso 30, guía p. 9: con resultados capturados cada domingo se calculan posiciones y goleo, se aplican sanciones y se envía a los equipos el rol de la siguiente jornada. Restricción: cinco tarjetas amarillas acumuladas generan suspensión de un partido.

| ID | Requisito funcional | Se cumple si… | Prioridad |
|---|---|---|---|
| RF01 | Recibir, validar y registrar actas | Un acta válida se registra una vez; un marcador negativo, un jugador ajeno o un acta duplicada se rechazan sin alterar las actas oficiales. | Debe |
| RF02 | Calcular posiciones | PJ, PG, PE, PP, GF, GC, DG y puntos coinciden con la referencia independiente para los mismos resultados. | Debe |
| RF03 | Calcular goleo | Cada total de goles coincide con las incidencias de los jugadores en las actas oficiales. | Debe |
| RF04 | Aplicar suspensión por cinco amarillas | Con cuatro no hay nueva suspensión; la quinta crea una única sanción para el siguiente partido del equipo; al registrarse dicho encuentro sin incidencias del suspendido pasa a cumplida. | Debe |
| RF05 | Detectar cierre de jornada | Con un resultado faltante la jornada sigue abierta; el último resultado válido la cierra sin botón manual. | Debe |
| RF06 | Obtener el rol siguiente | Los cruces, fecha, hora y cancha corresponden exactamente al calendario de la siguiente jornada; no inventa una jornada al final. | Debe |
| RF07 | Distribuir el rol automáticamente | Con diez equipos y el organizador configurados en cuentas controladas, los once mensajes correctos llegan sin ejecutar pasos intermedios manualmente. | Debe |

| ID | Requisito no funcional | Se cumple si… | Prioridad |
|---|---|---|---|
| RNF01 | Autonomía en la nube | El formulario publicado dispara Apps Script y, sin equipo local ni intervención intermedia, termina el cálculo y entrega el rol; el temporizador recupera entradas pendientes. | Debe |
| RNF02 | Integridad y recuperación | Reejecutar la misma entrada no duplica actas, goles, tarjetas o sanciones; los avisos enviados no se vuelven a enviar; una interrupción de resultado incierto queda identificada. | Debe |
| RNF03 | Seguridad | El formulario recoge correo verificado, solo se aceptan remitentes autorizados y el repositorio no incluye secretos ni correos personales. | Debe |

## Reglas de negocio y límites explícitos
- Una vuelta todos contra todos, diez equipos, quince jugadores por equipo y nueve jornadas en el escenario ficticio; el motor lee el calendario y padrón, no nombres ni cantidades incrustadas. Una fecha/hora/cancha por partido y un encuentro por equipo por jornada.
- Victoria 3, empate 1, derrota 0; desempate por puntos, diferencia, goles a favor e ID de equipo. Cada jugador posee ID único. Cinco amarillas, suspensión de un partido y reinicio del ciclo. Se registra una amarilla por jugador por encuentro; doble amonestación, expulsiones, autogoles, reprogramaciones y edición de actas aceptadas están fuera de este alcance propuesto. No se afirma que la guía los exija. Un resultado faltante impide avanzar; no se inventan marcadores. Se detectan incidencias de suspendidos, no presencia física sin alineación.
- La captura normalmente se realiza el domingo; para la demo se acepta la jornada abierta en cualquier día. El cierre depende de los datos completos y no de una hora exacta. El temporizador revisa cada 30 minutos aproximadamente.
- ACTAS es el registro oficial; las tablas calculadas se reconstruyen. Los resultados iniciales de J1–J4 son datos sintéticos de prueba; PRIMER_AVISO=5 evita enviar roles históricos. Para un torneo nuevo se prepara otra base vacía de actas y PRIMER_AVISO=1.
- El correo aceptado por MailApp no equivale a recepción confirmada. Se verifica en bandeja durante la prueba. Los errores de configuración o cuota quedan pendientes de recuperación; los envíos ambiguos no se repiten automáticamente, requieren conciliación excepcional. No se garantiza entrega exactamente una vez.
