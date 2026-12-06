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

# Misión 4 · Los planos

## Diagrama de casos de uso
Actores: personas (Árbitro, Organizador, Contacto del equipo) y sistemas externos (Google Forms, Gmail, Reloj de Apps Script).

```mermaid
flowchart LR
  ARB([Árbitro])
  ORG([Organizador])
  CON([Líder, patrocinador o dueño])
  FRM([Google Forms])
  RELOJ([Reloj de Apps Script])
  MAIL([Gmail])

  subgraph SIS[Sistema de la liga: Apps Script + Google Sheets]
    UC1((UC1 Capturar resultado))
    UC2((UC2 Capturar incidencia))
    UC3((UC3 Validar captura))
    UC4((UC4 Reportar capturas con error))
    UC5((UC5 Calcular tabla y goleo))
    UC6((UC6 Aplicar sanciones))
    UC7((UC7 Generar rol de la jornada))
    UC8((UC8 Calcular saldos))
    UC9((UC9 Enviar resumen a los equipos))
    UC10((UC10 Procesar la jornada cada domingo))
    UC11((UC11 Mantener equipos, jugadores y pagos))
  end

  ARB --> UC1
  ARB --> UC2
  FRM -.entrega la captura.-> UC3
  UC1 -.incluye.-> UC3
  UC2 -.incluye.-> UC3
  UC3 -.si hay error.-> UC4
  UC4 --> ORG
  RELOJ --> UC10
  UC10 -.incluye.-> UC5
  UC10 -.incluye.-> UC6
  UC10 -.incluye.-> UC7
  UC10 -.incluye.-> UC8
  UC10 -.incluye.-> UC9
  UC9 --> MAIL
  MAIL --> CON
  ORG --> UC11
```

| Caso de uso | Qué hace el sistema por el actor |
|---|---|
| UC1 Capturar resultado | El árbitro envía jornada, equipos y goles; el sistema lo registra en *Partidos*. |
| UC2 Capturar incidencia | El árbitro envía gol, amarilla o roja por dorsal; se registra en *Incidencias*. |
| UC3 Validar captura | Revisa equipos, goles, jornada, duplicados, dorsal y marcador antes de guardar. |
| UC4 Reportar capturas con error | Guarda el error con su motivo en *Errores* y avisa por correo al organizador. |
| UC5 Calcular tabla y goleo | Puntos (3/1/0), DG, desempate por tarjetas y goles por jugador. |
| UC6 Aplicar sanciones | 5 amarillas = 1 partido; roja = 1 partido; doble amarilla = expulsión. |
| UC7 Generar rol de la jornada | Empareja y asigna día y turno, 5 partidos sin empalmes. |
| UC8 Calcular saldos | Inscripción $200 + $50 por partido jugado, menos lo pagado. |
| UC9 Enviar resumen a los equipos | Correo a cada contacto con tabla, goleo, suspendidos, rol y saldo. |
| UC10 Procesar la jornada cada domingo | El reloj dispara el proceso completo sin intervención. |
| UC11 Mantener equipos, jugadores y pagos | El organizador carga y actualiza esas hojas. |

## Diagrama de clases
Las clases corresponden a los datos del sistema (hojas) y a los módulos de código (`Code.gs`, `Motor.gs`, `Orquestador.gs`).

```mermaid
classDiagram
  class Equipo {
    +String nombre
    +String inscrito
  }
  class Jugador {
    +String equipo
    +int dorsal
    +String nombre
    +String posicion
  }
  class Partido {
    +int jornada
    +String local
    +String visitante
    +int golesLocal
    +int golesVisitante
  }
  class Incidencia {
    +int jornada
    +String equipo
    +int dorsal
    +String tipo
  }
  class Regla {
    +String clave
    +double valor
  }
  class Pago {
    +String equipo
    +double monto
  }
  class Contacto {
    +String equipo
    +String rol
    +String correo
  }
  class Aviso {
    +int jornada
    +String equipo
    +String correo
    +String mensaje
    +Date enviado
  }
  class ErrorCaptura {
    +Date fecha
    +String origen
    +String motivo
  }
  class FilaPosicion {
    +int pos
    +String equipo
    +int pj
    +int pts
    +int dg
    +int tarjetas
  }
  class EstadoJugador {
    +int amarillas
    +int rojas
    +int contadorActual
    +int suspensionesGanadas
    +int pendientes
  }
  class PartidoRol {
    +int jornada
    +String local
    +String visitante
    +String dia
    +String turno
  }
  class Saldo {
    +String equipo
    +double debe
    +double pagado
    +String estado
  }
  class Validador {
    +validarResultado(captura, equipos, partidos) String
    +validarIncidencia(captura, jugadores, partidos, incidencias) String
  }
  class MotorLiga {
    +calcularTabla() FilaPosicion[]
    +calcularGoleo() Goleo[]
    +calcularSanciones() EstadoJugador[]
    +generarRol() PartidoRol[]
    +calcularSaldos() Saldo[]
    +mensajeEquipo() String
  }
  class Orquestador {
    +alEnviarFormulario(evento)
    +procesarJornada()
    +crearDisparadorDomingo()
  }

  Equipo "1" --> "22" Jugador : tiene
  Equipo "1" --> "*" Contacto : tiene
  Partido "*" --> "2" Equipo : enfrenta
  Incidencia "*" --> "1" Jugador : se registra a
  Orquestador ..> Validador : usa
  Orquestador ..> MotorLiga : usa
  Orquestador ..> Aviso : genera
  Orquestador ..> ErrorCaptura : registra
  MotorLiga ..> Regla : lee
  MotorLiga ..> FilaPosicion : produce
  MotorLiga ..> EstadoJugador : produce
  MotorLiga ..> PartidoRol : produce
  MotorLiga ..> Saldo : produce
  Saldo ..> Pago : suma
```

## Tabla de trazabilidad
Ningún requisito queda sin caso de uso y ninguna clase queda sin requisito.

| Requisito | Caso de uso | Clase | Paso del flujo (ver `6-flujo.md`) |
|---|---|---|---|
| RF1 Registrar resultados | UC1 Capturar resultado | Partido, Orquestador | 2. Recibir el envío y guardarlo |
| RF2 Validar y reportar errores | UC3 Validar, UC4 Reportar error | Validador, ErrorCaptura, Incidencia, Jugador | 3. Validar la captura · 4. Reportar error |
| RF3 Tabla de posiciones | UC5 Calcular tabla y goleo | MotorLiga, FilaPosicion, Equipo, Regla | 7. Calcular tabla |
| RF4 Tabla de goleo | UC5 Calcular tabla y goleo, UC2 Capturar incidencia | MotorLiga, Incidencia, Jugador | 7. Calcular goleo |
| RF5 Sanciones (restricción del caso) | UC6 Aplicar sanciones | MotorLiga, EstadoJugador, Regla | 8. Aplicar sanciones |
| RF6 Rol de la siguiente jornada | UC7 Generar rol | MotorLiga, PartidoRol | 9. Generar rol |
| RF7 Saldos | UC8 Calcular saldos, UC11 Mantener datos | MotorLiga, Saldo, Pago, Regla | 10. Calcular saldos |
| RF8 Enviar resumen por correo | UC9 Enviar resumen | Orquestador, Aviso, Contacto | 12. Enviar correos |
| RNF1 Corre solo en la nube | UC10 Procesar cada domingo | Orquestador | 5. Disparar el domingo |
| RNF2 No duplica nada | UC9, UC1 | Aviso, Partido, Orquestador | 3 y 12 (control de duplicados) |
| RNF3 Termina dentro del límite | UC10 Procesar cada domingo | Orquestador, MotorLiga | 6 a 13 |

# Misión 5 · Las herramientas

## Comparación de 3 opciones
Las calificaciones (1-5) son una **propuesta para discutir**: cada integrante debe poder defenderlas. Ajusten «La sabemos usar» a la realidad del equipo.

| Criterio | Peso | A · Google Apps Script | B · Python + GitHub Actions | C · Make |
|---|---|---|---|---|
| Cumple la restricción del caso (lógica de sanciones y desempates) | 3 | 4 | 5 | 2 |
| Corre en la nube, sin mi computadora encendida | 3 | 5 | 5 | 5 |
| Tiene el disparador que necesito (formulario, hora) | 3 | 5 | 3 | 4 |
| La sabemos usar o aprender en el tiempo del proyecto | 2 | 4 | 3 | 3 |
| Es gratis o su versión de prueba alcanza | 1 | 5 | 5 | 3 |
| Se puede exportar y guardar en el repositorio | 1 | 4 | 5 | 3 |
| *Propio:* lee/escribe la hoja de datos y manda correos a 10 delegados sin credenciales extra | 2 | 4 | 3 | 3 |
| **Total ponderado** | | **67** | **61** | **51** |

Por qué estas notas (resumen para la defensa):
- **A:** el formulario y la hoja son de Google; el disparador por envío de formulario y por hora ya existe y los correos salen desde la misma cuenta. Límite: 6 min por ejecución y 100 destinatarios/día (alcanza para 10 correos).
- **B:** es lo más cómodo para la lógica (ordenar, desempatar), pero leer la hoja desde GitHub exige credenciales de la API de Google, y el servidor se borra al terminar, así que hay que guardar de vuelta con commits.
- **C:** cada paso gasta crédito y las reglas de sanciones/desempates se vuelven difíciles de expresar en módulos visuales.

## Ficha del stack
> La columna de versión **se consulta en la herramienta o la terminal, no se copia de internet**. Los espacios «CONSULTAR» los llenan ustedes.

| Pieza | Tipo | Versión exacta | Qué hace en mi proyecto | Qué otra opción descarté y por qué |
|---|---|---|---|---|
| Google Forms | Herramienta sin código | CONSULTAR | Recibe los resultados y las incidencias (goles y tarjetas por dorsal) y dispara el proceso. | Capturar directo en la hoja: sin validaciones, más errores. |
| Google Sheets | Servicio o API | CONSULTAR | Guarda equipos, jugadores, partidos, incidencias, pagos y las tablas calculadas. | CSV/SQLite: el cliente tendría que instalar algo para consultarla. |
| Google Apps Script | Servicio o API | CONSULTAR | Ejecuta el flujo: valida, calcula, sanciona, programa y envía. | Python + Actions: ver matriz. |
| JavaScript (motor V8) | Lenguaje de programación | `runtimeVersion` en `appsscript.json` | Escribe la lógica del cálculo. | Python: requeriría credenciales y un segundo lenguaje. |
| Gmail (vía MailApp) | Servicio o API | CONSULTAR | Envía el resumen a los delegados y el reporte al organizador. | Telegram: solo para avisos, y los delegados usan correo. |
| clasp | Herramienta sin código | `clasp --version` | Baja el código de Apps Script al repositorio. `.clasp.json` y `.clasprc.json` van en `.gitignore`. | Copiar el código a mano: se desactualiza. |

## Tres decisiones de diseño
| Decisión | Opciones | Elegimos | Consecuencia |
|---|---|---|---|
| Cómo se capturan los resultados | Directo en la hoja, correo, formulario | Formulario con validaciones | Menos capturas con error y no hay que construir una interfaz; el formulario tiene campos fijos, así que cambiar la captura exige editarlo. |
| Dónde guardar los datos | Google Sheets, CSV, SQLite | Google Sheets | El organizador consulta la tabla sin instalar nada; no sirve si crecieran a miles de partidos. |
| Cómo reparar desempates y sanciones | Reglas escritas dentro del código, tabla de reglas en la hoja | Tabla de reglas en la hoja (3 pts, 5 amarillas, 1 partido por roja, $200, $50) | Cambiar una regla no requiere tocar código; hay que validar que nadie la borre por accidente. |

## Reglas de construcción (se revisan en la Misión 7)
Sin HTML ni interfaz propia. Secretos fuera del repositorio (`.clasp.json` y `.clasprc.json` en `.gitignore`). Cada cambio en el flujo se baja con `clasp pull` y se sube con un commit. Una sola función por lógica repetida (por ejemplo, una función `ordenarTabla()` que usan los correos y la hoja).

# Misión 6 · Prueba de funcionamiento

## Disparadores
1. **Envío de formulario** (resultado o incidencia): Google Forms activa `alEnviarFormulario` en cuanto el árbitro envía.
2. **Hora**: cada domingo a las 8 pm, el reloj de Apps Script activa `procesarJornada`.

Nadie vuelve a tocar nada después del disparo.

## Diagrama del flujo
```mermaid
flowchart TD
  A([1. El árbitro envía el formulario]) --> B[2. alEnviarFormulario decide si es resultado o incidencia]
  B --> C{3. ¿Pasa la validación?}
  C -- No --> D[4. Guardar en Errores y avisar al organizador por correo]
  C -- Sí --> E[Guardar en Partidos o Incidencias]
  F([5. Domingo 8 pm: reloj de Apps Script]) --> G[6. Leer hojas: equipos, jugadores, partidos, incidencias, pagos, contactos]
  E -.queda guardado.-> G
  G --> H[7. Calcular tabla y goleo]
  H --> I[8. Aplicar sanciones: 5 amarillas, roja, doble amarilla]
  I --> J[9. Generar rol de la siguiente jornada]
  J --> K[10. Calcular saldos]
  K --> L[11. Escribir Posiciones, Goleo, Sanciones, Rol y Saldos]
  L --> M{12. ¿Ya se envió este correo?}
  M -- Sí --> N([Omitir: no duplicar])
  M -- No --> O[12. Enviar resumen al líder, patrocinador y dueño]
  O --> P{¿Se pudo enviar?}
  P -- No --> Q[Registrar en Errores; se reintenta en la siguiente ejecución]
  P -- Sí --> R[Marcar Enviado en Avisos]
  L --> S{13. ¿Faltan resultados o hay alertas?}
  S -- Sí --> T[Avisar al organizador]
  S -- No --> U([Reporte final: correos entregados])
  R --> U
```

## Decisiones del flujo
| Decisión | Qué pasa |
|---|---|
| ¿La captura es válida? | Si no, se rechaza con su motivo y el resto sigue (RNF2: un error no detiene todo). |
| ¿Ya se envió ese correo? | Si ya se envió esa jornada a ese contacto, se omite. |
| ¿Falló un envío? | Queda sin fecha y se reintenta en la siguiente ejecución. |
| ¿Faltan resultados o hay suspendidos con tarjetas? | El organizador recibe una alerta. |

## Reporte final
Cada contacto recibe un correo con la tabla, el goleo, los suspendidos de su equipo, su próximo partido (día y turno) y su saldo. El organizador recibe además el reporte de errores y alertas.

## Dónde está el flujo exportado
Carpeta `/flujo` del repositorio:
- `Code.gs` (recibir y validar resultados), `Motor.gs` (cálculo) y `Orquestador.gs` (coordina y envía): el código que corre en Apps Script.
- `appsscript.json`: el archivo de versiones (motor V8 y zona horaria). Coincide con la ficha del stack.

Cada cambio se baja con `clasp pull` y se sube con un commit, así el repositorio siempre tiene la versión que está corriendo.

## Pruebas con datos que traen errores
| Prueba | Qué demuestra |
|---|---|
| `node pruebas/validacion.test.js` (10 casos) | Rechaza equipos inexistentes, goles negativos o con texto, partidos repetidos. |
| `node pruebas/motor.test.js` (30 casos) | Tabla, desempates, sanciones, rol, saldos y mensajes. |
| `node pruebas/orquestador.test.js` (13 casos) | Flujo completo con hojas simuladas: capturas, errores, correos, reintentos y no duplicar. |
| Ensayo en Google con `datos_prueba/*_ejemplo.csv` | El flujo en la nube de verdad (lo hace el equipo). |

## Guion del video de 2 minutos
1. (0:00) Mostrar la hoja con la jornada anterior ya cargada y la bandeja de correo vacía.
2. (0:15) Enviar el formulario de un resultado y de una incidencia (una buena y una con error).
3. (0:45) No tocar nada: mostrar que el reloj del domingo (o la ejecución manual de `procesarJornada`) corre sola.
4. (1:15) Mostrar las pestañas *Posiciones*, *Sanciones* y *Rol* actualizadas.
5. (1:40) Mostrar el correo recibido y el error en *Errores*.

# Guía para la Revisión 1 (no va al repositorio)

## A. Armar el disparador en Google (≈ 30-40 min)
1. **Hoja de cálculo:** crea «Liga Caso 30» en Google Sheets con 3 pestañas y estos encabezados en la fila 1:
   - `Equipos`: A **Equipo** · B **Correo delegado** · C **Inscrito**
   - `Jugadores`: A **Equipo** · B **Dorsal** · C **Nombre** · D **Posición**
   - `Partidos`: A **Fecha captura** · B **Jornada** · C **Local** · D **Visitante** · E **Goles local** · F **Goles visitante** · G **Estado**
   - `Errores`: A **Fecha** · B **Origen** · C **Motivo** · D **Datos**
2. **Datos de prueba:** en `datos_prueba/` están `Equipos.csv`, `Jugadores.csv` (220 jugadores con dorsal y posición), `Contactos.csv` (líder, patrocinador y dueño por equipo, con variantes de tu correo) y `Reglas.csv`. Impórtalos a las pestañas del mismo nombre (*Archivo ▸ Importar ▸ Subir ▸ Reemplazar hoja actual*). **No subas esa carpeta al repositorio**: tiene un correo real (ya está en `.gitignore`).
3. **Formulario:** en esa hoja, *Herramientas ▸ Crear un formulario nuevo* (o Google Forms y vincular a la hoja). Nómbralo «Resultado de partido». Los títulos de las preguntas deben ser **exactamente**:
   - `Jornada` (respuesta corta)
   - `Equipo local` (respuesta corta o desplegable)
   - `Equipo visitante` (respuesta corta o desplegable)
   - `Goles local` (respuesta corta)
   - `Goles visitante` (respuesta corta)

   Los nombres deben coincidir porque el script los lee por título.
4. **Script:** en la hoja, *Extensiones ▸ Apps Script*. Pega el contenido de `flujo/Code.gs`. En *Configuración del proyecto* activa «Mostrar el archivo de manifiesto» y pega `flujo/appsscript.json`.
5. **Correo del organizador (secreto):** *Configuración del proyecto ▸ Propiedades del script ▸ Agregar propiedad*: nombre `ORGANIZADOR_EMAIL`, valor un correo suyo. No se escribe en el código.
6. **Disparador:** pestaña *Activadores* (reloj) ▸ *Añadir activador*: función `alEnviarResultado`, evento **De la hoja de cálculo ▸ Al enviar el formulario**. Autoriza los permisos.
7. **Probar:** envía el formulario con una captura buena (aparece en `Partidos`) y una mala (aparece en `Errores` y llega el correo).

> Aquí no se pudo probar contra Google (sin acceso desde este entorno). La lógica de validación sí se probó (`node pruebas/validacion.test.js`: 10/10). Si el activador falla, revisa *Ejecuciones* en Apps Script: ahí sale el error exacto.

## B. Subirlo al repositorio (cada uno con sus commits)
- `2-negocio.md`, `3-requisitos.md`, `5-herramientas.md` y `00-reglas-y-supuestos.md` en la raíz.
- `flujo/Code.gs` y `flujo/appsscript.json`; `pruebas/validacion.test.js`.
- Con clasp: `clasp login`, `clasp clone <ID del script>` y `git commit`. **`.clasp.json` y `.clasprc.json` en `.gitignore`** (guardan credenciales).
- Mueve en el tablero las tareas de Misión 2, 3 y 5 a *Hecho* y la del disparador a *En proceso*.

## C. Antes de entrar a la revisión (5 min)
- [ ] Llenaron en la ficha las versiones reales (clasp: `clasp --version`; el resto se ve en la herramienta).
- [ ] Reemplazaron las calificaciones de la matriz por las que ustedes defienden.
- [ ] Cada uno puede explicar: por qué Apps Script y no Python o Make; qué es el activador «al enviar formulario»; qué hace `validarResultado` y por qué es una función aparte; por qué el correo va en Propiedades del script.
- [ ] Horario de 5 minutos pactado por Telegram con el docente y anotado en el tablero.

## D. Guion de 5 minutos (se muestra, no se lee)
1. **Repositorio y tablero** (30 s): hitos, issues por misión, commits de cada quien.
2. **Negocio** (45 s): lienzo y fórmula del ahorro.
3. **Requisitos** (60 s): muestra RF5, la restricción de las 5 amarillas, con su «se cumple si…».
4. **Herramientas** (90 s): matriz, ficha del stack y una decisión de diseño.
5. **Disparador funcionando** (90 s): envías el formulario con un resultado y se ve en `Partidos`; envías uno con error y se ve en `Errores`.

## E. Qué decir si preguntan lo que aún no está
«El cálculo de la tabla, las sanciones, el rol y los correos son los siguientes pasos del mismo script; hoy mostramos el disparador y la validación, como pide la Revisión 1.»

---
# Anexo (sábado 5 dic): motor de cálculo, avisos y hojas nuevas

## Archivos nuevos de `flujo/`
- `Motor.gs` — funciones puras: tabla, goleo, sanciones, rol, saldos, validación de incidencias, mensaje por equipo.
- `Orquestador.gs` — lee las hojas, llama al motor, escribe las tablas y deja los avisos en la hoja `Avisos`.
- En Apps Script se crean **3 archivos** (`Code.gs`, `Motor.gs`, `Orquestador.gs`); comparten las mismas funciones.

## Hojas que hay que crear (fila 1 = encabezados; `Jugadores` ya viene en el paso A.1)
| Hoja | Columnas |
|---|---|
| `Reglas` | Clave · Valor — `PTS_V` 3, `PTS_E` 1, `PTS_D` 0, `AMARILLAS_SUSP` 5, `PARTIDOS_SUSP_ROJA` 1, `PARTIDOS_SUSP_ACUM` 1, `INSCRIPCION` 200, `ARBITRAJE` 50 |
| `Incidencias` | Fecha captura · Jornada · Equipo · Dorsal · Tipo |
| `Pagos` | Fecha · Equipo · Monto |
| `Contactos` | Equipo · Rol (Líder/Patrocinador/Dueño) · Nombre · Correo |
| `Avisos` | Jornada · Equipo · Rol · Correo · Mensaje · Enviado (se crea sola) |

`Posiciones`, `Goleo`, `Sanciones`, `Rol` y `Saldos` las crea y reescribe el script.

## Segundo formulario: «Incidencia de partido»
Preguntas con estos títulos exactos: `Jornada`, `Equipo`, `Dorsal`, `Tipo` (opciones: **Gol**, **Amarilla**, **Roja**). Activador: función `alEnviarIncidencia`, «Al enviar el formulario» (de ese formulario).

## Disparador del domingo
Ejecuta una vez `crearDisparadorDomingo` desde el editor: deja `procesarJornada` programada cada domingo a las 8 pm.

## Correos a los equipos
`procesarJornada` envía el resumen (tabla, goleo, suspendidos, rol de la siguiente jornada y saldo) por correo a cada contacto de la hoja `Contactos` (Equipo · Rol · Nombre · **Correo**). La hoja `Avisos` guarda lo enviado, así no se duplica y se reintenta lo que falló. Los correos de prueba deben ser inventados (por ejemplo, `lider1@ejemplo.com`) o los suyos. Límite de Gmail con cuenta gratuita: 100 destinatarios al día.

## Pruebas locales (las tres sin Google)
```
node pruebas/validacion.test.js     # 10 casos: captura de resultados
node pruebas/motor.test.js          # 29 casos: tabla, desempates, sanciones, rol, saldos, mensaje
node pruebas/orquestador.test.js    # flujo completo con hojas simuladas
```


