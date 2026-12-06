# Misión 4 · Los planos

## Diagrama de casos de uso
Actores: **Administrador** (encargado de registrar resultados), **Aficionado / jugador**, **Delegado de equipo** (recibe correos), **Organizador** (recibe el informe), y sistemas externos: **Reloj de n8n** (domingo 21:00), **Google Sheets** y **Gmail**.

```mermaid
flowchart LR
  ADM([Administrador])
  AFI([Aficionado o jugador])
  DEL([Delegado de equipo])
  ORG([Organizador])
  RELOJ([Reloj de n8n])
  MAIL([Gmail])

  subgraph SIS[LIGA 360: apps + n8n + Google Sheets]
    UC1((UC1 Iniciar sesion))
    UC2((UC2 Elegir partido y capturar goles y tarjetas))
    UC3((UC3 Validar y guardar resultado))
    UC4((UC4 Consultar estado de un partido))
    UC5((UC5 Recalcular posiciones, goleo y sanciones))
    UC6((UC6 Cerrar jornada))
    UC7((UC7 Preparar y enviar rol por correo))
    UC8((UC8 Consultar partidos, tabla, goleo y sanciones))
    UC9((UC9 Recuperacion semanal del domingo))
  end

  ADM --> UC1
  ADM --> UC2
  UC2 -.incluye.-> UC3
  UC2 -.puede usar.-> UC4
  UC3 -.incluye.-> UC5
  UC5 -.si completa la jornada.-> UC6
  UC6 -.incluye.-> UC7
  RELOJ --> UC9
  UC9 -.incluye.-> UC5
  UC9 -.incluye.-> UC7
  UC7 --> MAIL
  MAIL --> DEL
  MAIL --> ORG
  AFI --> UC8
```

| Caso de uso | Qué hace el sistema por el actor |
|---|---|
| UC1 Iniciar sesión | La app envía la clave a WF-01 (`validar_acceso`); si es válida, entra. La clave se guarda solo en memoria. |
| UC2 Capturar goles y tarjetas | El administrador elige un partido pendiente, busca jugadores por nombre o dorsal y pulsa +/− por goles, 1ª/2ª amarilla y roja. El marcador se calcula solo. |
| UC3 Validar y guardar resultado | WF-01 revisa las reglas RN-12 a RN-14 y guarda marcador e incidencias en PARTIDOS. |
| UC4 Consultar estado de un partido | Antes de reintentar tras un fallo, la app pregunta si el partido ya está `FINALIZADO`. |
| UC5 Recalcular | Se recalculan posiciones, goleadores, tarjetas y sanciones desde los partidos finalizados (no se suma sobre valores anteriores). |
| UC6 Cerrar jornada | Si ya están los 5 partidos, WF-01 activa WF-03 sin esperar al domingo. |
| UC7 Preparar y enviar rol | WF-04 arma un correo por delegado (resultado, tabla, próximo rival, horario, sanciones) y uno para el organizador, y los envía por Gmail. |
| UC8 Consultar | La app móvil pide los datos a WF-02 (público, solo lectura) y guarda la última respuesta por si falla la red. |
| UC9 Recuperación semanal | Cada domingo 21:00 WF-03 recalcula y WF-04 envía lo pendiente. |

## Diagrama de clases (datos y componentes)
Las clases de datos corresponden a las 12 pestañas del Excel. Los componentes son las apps y los workflows.

```mermaid
classDiagram
  class Equipo {
    +String id_equipo
    +String nombre
    +String abreviatura
    +String color
    +String correo
  }
  class Jugador {
    +String id_jugador
    +String id_equipo
    +String nombre
    +int dorsal
    +String posicion
    +bool activo
  }
  class Jornada {
    +String id_jornada
    +int numero
    +String fecha_cierre
    +String estado
    +int partidos_total
    +int partidos_registrados
  }
  class Partido {
    +String id_partido
    +String id_jornada
    +String local
    +String visitante
    +String fecha
    +String hora_inicio
    +String estado
    +int goles_local
    +int goles_visitante
    +String incidencias_json
  }
  class Posicion {
    +int posicion
    +PJ PG PE PP
    +GF GC DG
    +TA TR PTS
  }
  class Goleador {
    +String id_jugador
    +int goles
    +int amarillas_total
    +int rojas_total
    +int amarillas_ciclo
  }
  class Sancion {
    +String id_sancion
    +String motivo
    +String partido_suspension
    +String estado
  }
  class Notificacion {
    +String id_notificacion
    +String destinatario
    +String estado
    +String mensaje_id
  }
  class Horario {
    +String id_turno
    +String dia
    +String hora_inicio
  }
  class Configuracion {
    +String clave
    +String valor
  }
  class AppRegistro {
    +iniciarSesion()
    +capturarIncidencias()
    +guardar()
    +consultarEstado()
  }
  class AppConsulta {
    +verResumen()
    +verPartidos()
    +verTabla()
    +verGoleo()
    +verSanciones()
  }
  class WF01Admin { +registrarPartido() +validarAcceso() +consultarEstado() }
  class WF02Consulta { +responderRecurso() }
  class WF03Motor { +recalcularTorneo() }
  class WF04Notificaciones { +prepararCorreos() +enviarGmail() }

  Equipo "1" --> "22" Jugador : tiene
  Jornada "1" --> "5" Partido : contiene
  Partido "*" --> "2" Equipo : enfrenta
  Jugador "1" --> "*" Sancion : recibe
  Jornada "1" --> "*" Notificacion : genera
  AppRegistro ..> WF01Admin : POST
  AppRegistro ..> WF02Consulta : GET
  AppConsulta ..> WF02Consulta : GET
  WF01Admin ..> WF03Motor : al cerrar jornada
  WF03Motor ..> WF04Notificaciones : despues de recalcular
  WF01Admin ..> Partido : escribe
  WF03Motor ..> Posicion : recalcula
  WF03Motor ..> Sancion : recalcula
  WF04Notificaciones ..> Notificacion : reserva y registra
  WF04Notificaciones ..> Configuracion : lee modo_correo
  Horario "5" --> "*" Partido : turno
```

## Trazabilidad
| Requisito | Caso de uso | Componente | Dónde se prueba |
|---|---|---|---|
| RF-01 | UC1 | AppRegistro, WF-01 (`validar_acceso`, Header Auth) | `7-calidad.md` P-01 |
| RF-02, RF-11 | UC8 | AppConsulta, AppRegistro, WF-02 | P-02, P-17 |
| RF-03 | UC2 | AppRegistro (`model.py` en Android) | `apps/app-registro-android/test_model.py` |
| RF-04 | UC3 | WF-01 (nodo *Validar y calcular*, *Guardar lote*) | P-03, P-04 |
| RF-05 | UC3, UC4 | WF-01 | P-05 a P-12 |
| RF-06, RF-07 | UC5 | WF-01 y WF-03 (*Recalcular torneo*) | P-04, P-13 |
| RF-08 | UC5 | WF-01 y WF-03 | P-14 |
| RF-09 | UC6 | WF-01 (*Jornada completa* → *Ejecutar WF-03*) | P-15 |
| RF-10 | UC7, UC9 | WF-03 → WF-04 → Gmail | P-16 |
| RF-12, RF-13 | UC2, UC8 | Apps (borrador y copia local) | P-18, P-19 |
| RNF-02 | UC1, UC8 | WF-01 (Header Auth), WF-02 | P-01, P-17 |
| RNF-03 | UC3 | WF-01 | P-08 |
| RNF-09 | UC9 | n8n Cloud (*Domingo 21h*) | P-20 |
