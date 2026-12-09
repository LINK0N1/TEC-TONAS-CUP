# Misión 4 · Los planos

## Diagrama de casos de uso
**Actores personas:** Administrador (registra partidos), Aficionado (consulta), Delegado de equipo y Organizador (reciben correos).
**Actores sistemas externos:** Google Sheets (base de datos), Gmail (envío de correos) y Reloj de n8n (domingo 21:00).

```mermaid
flowchart LR
  ADM([Administrador])
  AFI([Aficionado])
  DEL([Delegado de equipo])
  ORG([Organizador])
  RELOJ([Reloj de n8n])
  SHEETS([Google Sheets])
  MAIL([Gmail])

  subgraph SIS[LIGA 360: apps y workflows de n8n]
    UC1((UC1 Iniciar sesion))
    UC2((UC2 Registrar goles y tarjetas))
    UC3((UC3 Validar y guardar resultado))
    UC4((UC4 Consultar estado de un partido))
    UC5((UC5 Recalcular tabla, goleo y sanciones))
    UC6((UC6 Cerrar la jornada))
    UC7((UC7 Armar el rol y notificar por correo))
    UC8((UC8 Consultar resultados y tablas))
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
  AFI --> UC8
  UC3 --- SHEETS
  UC5 --- SHEETS
  UC8 --- SHEETS
  UC7 --- SHEETS
  UC7 --> MAIL
  MAIL --> DEL
  MAIL --> ORG
```

| Caso de uso | Qué hace el sistema por el actor |
|---|---|
| UC1 Iniciar sesión | La app envía la clave a WF-01 (`validar_acceso`); si es válida, entra. La clave solo vive en memoria. |
| UC2 Registrar goles y tarjetas | El administrador elige un partido pendiente y captura goles y tarjetas por jugador; el marcador se calcula solo. |
| UC3 Validar y guardar resultado | WF-01 valida con el motor (WF-00) y guarda partido e incidencias en Google Sheets. |
| UC4 Consultar estado de un partido | Antes de reintentar tras un fallo, la app pregunta si el partido ya está `FINALIZADO`. |
| UC5 Recalcular | El motor recalcula posiciones, goleadores, tarjetas y sanciones desde los partidos finalizados. |
| UC6 Cerrar la jornada | Si ya están los 5 partidos, WF-01 activa WF-03 sin esperar al domingo. |
| UC7 Armar el rol y notificar | WF-04 prepara un correo por delegado y uno para el organizador (resultado, clasificación, próximo partido, sanciones), los envía por Gmail y guarda el estado. |
| UC8 Consultar resultados y tablas | La app de consulta pide los datos a WF-02 (público, solo lectura, sin correos). |
| UC9 Recuperación semanal | Cada domingo 21:00, WF-03 recalcula y activa WF-04. |

## Diagrama de clases
Las clases de datos son las pestañas de Google Sheets; los componentes son las apps y los workflows. `MotorLiga` es el nodo único del subworkflow WF-00.

```mermaid
classDiagram
  class Equipo {
    +String id_equipo
    +String nombre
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
    +String estado
    +int partidos_registrados
  }
  class Partido {
    +String id_partido
    +String local
    +String visitante
    +String estado
    +int goles_local
    +int goles_visitante
    +String incidencias_json
  }
  class Posicion {
    +int posicion
    +int PJ PG PE PP
    +int GF GC DG
    +int TA TR PTS
  }
  class Goleador {
    +int goles
    +int amarillas_total
    +int amarillas_ciclo
  }
  class Sancion {
    +String motivo
    +String partido_suspension
    +String estado
  }
  class Notificacion {
    +String destinatario
    +String estado
    +String mensaje_id
  }
  class Configuracion {
    +String modo_correo
    +String correo_prueba
  }
  class MotorLiga {
    +registrar(entrada) Resultado
    +consultar(entrada) Datos
    +recalcular(entrada) Lote
    +correos(entrada) Mensajes
    -calculate(db) Proyecciones
    -decode(respuesta) Base
  }
  class WF01Admin {
    +validarAcceso()
    +consultarEstado()
    +registrarPartido()
  }
  class WF02Consulta {
    +responder(recurso)
  }
  class WF03Motor {
    +recalcularTorneo()
  }
  class WF04Notificaciones {
    +reservarEnvios()
    +enviarGmail()
    +registrarEntregas()
  }
  class AppRegistro {
    +iniciarSesion()
    +capturarIncidencias()
    +guardar()
  }
  class AppConsulta {
    +verTabla()
    +verGoleo()
    +verSanciones()
    +verPartidos()
  }

  Equipo "1" --> "22" Jugador : tiene
  Jornada "1" --> "5" Partido : contiene
  Partido "*" --> "2" Equipo : enfrenta
  Jugador "1" --> "*" Sancion : recibe
  Jornada "1" --> "*" Notificacion : genera
  AppRegistro ..> WF01Admin : POST con clave
  AppRegistro ..> WF02Consulta : GET
  AppConsulta ..> WF02Consulta : GET
  WF01Admin ..> MotorLiga : modo registrar
  WF02Consulta ..> MotorLiga : modo consultar
  WF03Motor ..> MotorLiga : modo recalcular
  WF04Notificaciones ..> MotorLiga : modo correos
  WF01Admin ..> WF03Motor : al cerrar jornada
  WF03Motor ..> WF04Notificaciones : despues de recalcular
  MotorLiga ..> Partido : valida y escribe
  MotorLiga ..> Posicion : calcula
  MotorLiga ..> Goleador : calcula
  MotorLiga ..> Sancion : calcula
  WF04Notificaciones ..> Notificacion : reserva y registra
  MotorLiga ..> Configuracion : lee modo_correo
```

## Trazabilidad
Los pasos son los numerados en el diagrama de [`6-flujo.md`](6-flujo.md) (1 a 16 para el registro y cierre; C1 a C3 para la consulta). Rutas reales: `flujo/` (WF-00 a WF-04), `apps/Liga360_Registro_Login`, `apps/Liga360_Registro_Android`, `apps/Liga360_Movil`.

| Requisito | Caso de uso | Clase | Paso del flujo |
|---|---|---|---|
| RF1 Registrar resultado con goles y tarjetas | UC1, UC2 | AppRegistro, WF01Admin, Partido | 1. Capturar · 2. Webhook · 3. Validar clave · 8. Guardar |
| RF2 Validar, rechazar y no duplicar | UC3, UC4 | MotorLiga (`registrar`), Partido | 5. Validar · 6. ¿Ya registrado? |
| RF3 Tabla de posiciones | UC5 | MotorLiga (`calculate`), Posicion | 7. Recalcular |
| RF4 Goleo y acumulación de tarjetas | UC5 | MotorLiga (`calculate`), Goleador | 7. Recalcular |
| RF5 Suspensión por cinco amarillas | UC5 | MotorLiga (`calculate`), Sancion, Jugador | 5. Validar suspendidos · 7. Recalcular |
| RF6 Rol de la siguiente jornada | UC7 | MotorLiga (`correos`), Partido, Jornada | 11. Preparar correos |
| RF7 Cierre y correo a delegados | UC6, UC7, UC9 | WF01Admin, WF03Motor, WF04Notificaciones, Notificacion | 9. ¿Jornada completa? · 10. Motor · 11 a 16 |
| RF8 Consulta de resultados y tablas | UC8 | AppConsulta, WF02Consulta, MotorLiga (`consultar`) | C1 a C3 |
| RNF1 Autonomía en la nube | UC6, UC9 | WF03Motor (disparo *Domingo 21h*), WF01Admin | 9 · 10 · 11 |
| RNF2 Seguridad y datos simulados | UC1, UC8 | WF01Admin (Header Auth), WF02Consulta, Configuracion | 3. Validar clave · C2 |
| RNF3 Integridad y robustez | UC3, UC7 | MotorLiga, Notificacion | 6 · 13. Reservar `EN_PROCESO` · 15 |

Cada clase del diagrama cubre al menos un requisito: Equipo y Jugador → RF1, RF5; Jornada → RF6, RF7; Partido → RF1, RF2; Posicion → RF3; Goleador → RF4; Sancion → RF5; Notificacion → RF7, RNF3; Configuracion → RF7, RNF2; MotorLiga → RF2 a RF8; WF01 a WF04 → RF1, RF7, RF8; AppRegistro → RF1; AppConsulta → RF8.
