# Misión 4 · Los planos

## Diagrama de casos de uso
**Actores personas:** Administrador (captura resultados), Delegado de equipo (recibe su correo), Organizador (recibe el informe y los avisos).
**Actores sistemas externos:** Google Forms (disparador), Google Sheets (datos), Gmail (envío de correos) y el Reloj de Apps Script (domingo 21:00).

```mermaid
flowchart LR
  ADM([Administrador])
  DEL([Delegado de equipo])
  ORG([Organizador])
  FORM([Google Forms])
  RELOJ([Reloj de Apps Script])
  SHEETS([Google Sheets])
  MAIL([Gmail])

  subgraph SIS[LIGA 360 · Google Apps Script]
    UC1((UC1 Capturar resultado del partido))
    UC2((UC2 Validar y guardar la captura))
    UC3((UC3 Rechazar captura inválida))
    UC4((UC4 Calcular tabla, goleo y sanciones))
    UC5((UC5 Cerrar la jornada y armar el rol))
    UC6((UC6 Enviar correos de cierre))
    UC7((UC7 Revisión semanal del domingo))
  end

  ADM --> UC1
  UC1 --- FORM
  UC1 -.incluye.-> UC2
  UC2 -.si es inválida.-> UC3
  UC2 -.si completa la jornada.-> UC5
  UC5 -.incluye.-> UC4
  UC5 -.incluye.-> UC6
  RELOJ --> UC7
  UC7 -.incluye.-> UC5
  UC2 --- SHEETS
  UC4 --- SHEETS
  UC3 --> MAIL
  UC6 --> MAIL
  UC7 --> MAIL
  MAIL --> DEL
  MAIL --> ORG
```

| Caso de uso | Qué hace el sistema por el actor |
|---|---|
| UC1 Capturar resultado | El administrador elige el partido en la lista (solo aparecen los pendientes de la jornada que toca) y escribe marcador, goleadores, amarillas y rojas por dorsal. |
| UC2 Validar y guardar | `validarCaptura` revisa calendario, jornada, marcador, dorsales, tarjetas y suspendidos; si todo está bien guarda en `Partidos` e `Incidencias`. |
| UC3 Rechazar captura | Anota el motivo en `Errores` y avisa por correo al organizador; no escribe nada más. |
| UC4 Calcular | Recalcula posiciones, goleo y sanciones desde todos los partidos registrados. |
| UC5 Cerrar la jornada | Si ya están los 5 partidos, escribe `Posiciones`, `Goleo`, `Sanciones` y `Rol` (siguiente jornada). |
| UC6 Enviar correos | Un correo a cada delegado (resultado, tabla, goleo, suspendidos, próximo partido) y un informe al organizador; `Avisos` evita reenviar. |
| UC7 Revisión semanal | Cada domingo 21:00: reintenta correos fallidos y, si la jornada está incompleta, avisa qué partidos faltan. |

## Diagrama de clases
Las clases de datos son las pestañas de Google Sheets. Las clases de comportamiento son los tres archivos de `flujo/`: `Motor` (funciones puras, toda la lógica), `Orquestador` (lee y escribe hojas, envía correos) y `Codigo` (activadores e instalación).

```mermaid
classDiagram
  class Equipo {
    +String equipo
    +String correoDelegado
    +String inscrito
  }
  class Jugador {
    +String equipo
    +int dorsal
    +String nombre
    +String posicion
  }
  class Partido {
    +Date fechaCaptura
    +int jornada
    +String local
    +String visitante
    +int golesLocal
    +int golesVisitante
    +String estado
  }
  class Incidencia {
    +Date fechaCaptura
    +int jornada
    +String equipo
    +int dorsal
    +String tipo
  }
  class Posicion {
    +int pos
    +String equipo
    +int pj
    +int gf
    +int gc
    +int dg
    +int pts
    +int tarjetas
    +String ultimos5
  }
  class Goleador {
    +int pos
    +String jugador
    +int goles
  }
  class Sancion {
    +int amarillasHistorial
    +int rojas
    +int contadorActual
    +int suspensionesGanadas
    +int suspensionesCumplidas
    +int pendientes
  }
  class RolPartido {
    +int jornada
    +String local
    +String visitante
    +String dia
    +String fecha
    +String turno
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
    +String datos
  }
  class Regla {
    +String clave
    +Number valor
  }
  class Motor {
    +generarCalendario(equipos) Jornadas
    +jornadaHabilitada(calendario, partidos) int
    +jornadaCerrada(calendario, partidos) int
    +leerCaptura(respuestas) Captura
    +validarCaptura(captura, datos) Resultado
    +calcularTabla(equipos, partidos, incidencias, reglas) Posicion[]
    +calcularGoleo(jugadores, incidencias) Goleador[]
    +calcularSanciones(jugadores, partidos, incidencias, reglas) Sancion[]
    +calcularCierre(datos, jornada, inicio) Cierre
    +armarRol(calendario, jornada, inicio) RolPartido[]
    +mensajeDelegado(equipo, cierre) String
    +mensajeOrganizador(cierre) String
  }
  class Orquestador {
    +leerDatos_() Datos
    +registrarCaptura_(respuestas) Resultado
    +cerrarJornada_(origen) Resumen
    +enviarAvisos_(cierre, datos) int
    +actualizarFormulario_()
  }
  class Codigo {
    +alEnviarFormulario(e)
    +procesarJornada()
    +instalar()
  }

  Equipo "1" --> "22" Jugador : tiene
  Partido "*" --> "2" Equipo : enfrenta
  Partido "1" --> "*" Incidencia : registra
  Jugador "1" --> "*" Incidencia : recibe
  Jugador "1" --> "0..1" Sancion : acumula
  Codigo ..> Orquestador : usa
  Orquestador ..> Motor : pide cálculos
  Orquestador ..> Partido : escribe
  Orquestador ..> Incidencia : escribe
  Orquestador ..> ErrorCaptura : escribe
  Orquestador ..> Aviso : escribe
  Motor ..> Regla : lee
  Motor ..> Posicion : calcula
  Motor ..> Goleador : calcula
  Motor ..> Sancion : calcula
  Motor ..> RolPartido : calcula
```

## Trazabilidad
Los pasos son los numerados en el diagrama de [`6-flujo.md`](6-flujo.md) (1 a 12, y D1 a D2 para el domingo). Código en `flujo/Motor.gs`, `flujo/Orquestador.gs` y `flujo/Código.gs`.

| Requisito | Caso de uso | Clase (función) | Paso del flujo |
|---|---|---|---|
| RF1 Registrar resultado | UC1, UC2 | Codigo (`alEnviarFormulario`), Orquestador (`registrarCaptura_`), Partido, Incidencia | 1. Enviar formulario · 2. Activador · 5. Guardar |
| RF2 Validar y rechazar | UC2, UC3 | Motor (`validarCaptura`), ErrorCaptura | 4. ¿Captura válida? · 4a. Rechazo |
| RF3 Tabla de posiciones | UC4 | Motor (`calcularTabla`), Posicion | 7. Calcular |
| RF4 Goleo y amarillas | UC4 | Motor (`calcularGoleo`, `calcularSanciones`), Goleador, Sancion | 7. Calcular |
| RF5 Suspensión por 5 amarillas | UC2, UC4 | Motor (`calcularSanciones`, `validarCaptura`), Sancion, Jugador, Regla | 4. ¿Captura válida? (bloquea suspendidos) · 7. Calcular |
| RF6 Rol de la siguiente jornada | UC5 | Motor (`generarCalendario`, `armarRol`), RolPartido | 6. ¿Jornada completa? · 8. Escribir hojas |
| RF7 Correo a delegados | UC5, UC6 | Orquestador (`enviarAvisos_`), Motor (`mensajeDelegado`), Aviso, Equipo | 9 a 11 |
| RF8 Informe y avisos al organizador | UC3, UC6, UC7 | Motor (`mensajeOrganizador`), Orquestador (`cerrarJornada_`), Aviso | 4a · 9 a 11 · D2 |
| RNF1 Autonomía en la nube | UC5, UC7 | Codigo (`procesarJornada`, `instalar`) | 2 · D1 |
| RNF2 Seguridad y datos simulados | UC2 | Orquestador (`propiedad_`), Regla, Equipo | 2 (propiedades del script) |
| RNF3 Integridad | UC2, UC6 | Motor (`jornadaHabilitada`), Orquestador (`enviarAvisos_`), Aviso | 4 · 10 · 11 |

Cada clase cubre al menos un requisito: Equipo → RF7, RNF2; Jugador → RF4, RF5; Partido e Incidencia → RF1; Posicion → RF3; Goleador → RF4; Sancion → RF4, RF5; RolPartido → RF6; Aviso → RF7, RF8, RNF3; ErrorCaptura → RF2; Regla → RF3, RF5; Motor → RF2 a RF8; Orquestador → RF1, RF7, RF8, RNF3; Codigo → RF1, RNF1.
