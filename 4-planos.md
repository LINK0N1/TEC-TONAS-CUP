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
