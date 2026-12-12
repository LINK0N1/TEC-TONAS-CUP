# Misión 4 · Modelo de análisis

El modelo conecta los actores, las entidades conceptuales y las funciones implementadas; la tabla final permite verificar los diez requisitos.

## Casos de uso
Diagrama Mermaid con frontera del sistema y actores externos. Las flechas representan participación o dependencia, no acciones humanas intermedias.

```mermaid
flowchart LR
 A[Árbitro autorizado] --> F[Google Forms]
 T[Reloj de Google] --> U8
 O[Organizador] --> U9
 D[Delegados] --> U9
 subgraph S[LIGA 360 - Apps Script]
 U1([UC01 Recibir y validar acta])
 U2([UC02 Calcular posiciones])
 U3([UC03 Calcular goleo])
 U4([UC04 Aplicar sanciones])
 U5([UC05 Cerrar jornada])
 U6([UC06 Obtener rol])
 U7([UC07 Notificar])
 U8([UC08 Recuperar y coordinar])
 U9([UC09 Consultar resultados])
 U8 --> U1
 U1 --> U2
 U1 --> U3
 U1 --> U4
 U1 --> U5
 U5 --> U6 --> U7
 end
 F --> U8
 U1 <--> G[(Google Sheets)]
 U2 --> G
 U3 --> G
 U4 --> G
 U5 --> G
 U9 --> G
 U7 <--> G
 U7 --> M[MailApp / correo]
 M --> D[Delegados]
 M --> O
```

## Clases conceptuales
Las clases representan módulos y datos del análisis; la implementación emplea funciones y objetos JavaScript, no clases artificiales para cada entidad. Solo ErrorValidacion es una clase de código. Los métodos del modelo se corresponden con las funciones de la tabla.

```mermaid
classDiagram
 class Acta {
  +String respuesta
  +String partido
  +Number gl
  +Number gv
  +String gL
  +String gV
  +String yL
  +String yV
  +validarActa()
 }
 class Partido {
  +String id
  +Number jornada
  +String local
  +String visitante
  +String fecha
  +String hora
  +String cancha
 }
 class Equipo {
  +String id
  +String nombre
  +String correo
 }
 class Jugador {
  +String id
  +String equipo
  +String nombre
 }
 class Motor {
  +calcular()
  +jornadaAbierta()
  +jornadasCerradas()
  +rol()
 }
 class Sancion {
  +String id
  +String jugador
  +String origen
  +String previsto
  +String estado
  +String cumplida
 }
 class Repositorio {
  +leer()
  +guardarActa()
  +proyecciones()
  +validarBase()
 }
 class Orquestador {
  +alEnviarFormulario()
  +revisionProgramada()
  +ejecutarCiclo()
  +conBloqueo()
 }
 class Notificacion {
  +String id
  +String estado
  +Number intentos
  +prepararAvisos()
  +procesarAvisos()
 }
 Equipo "1" --> "0..*" Jugador
 Partido --> "2" Equipo
 Partido "1" --> "0..1" Acta
 Motor ..> Acta
 Motor ..> Partido
 Motor ..> Jugador
 Motor ..> Sancion
 Orquestador ..> Repositorio
 Orquestador ..> Motor
 Orquestador ..> Notificacion
 Repositorio ..> Acta
 Notificacion ..> Sancion
```

## Secuencia de la ruta normal
```mermaid
sequenceDiagram
 actor A as Árbitro
 participant F as Forms
 participant O as Orquestador
 participant R as Repositorio
 participant M as Motor
 participant C as Correo
 A->>F: Entrega acta
 F->>O: Activador de envío
 O->>R: Leer base y actas
 O->>F: Leer respuestas pendientes
 O->>M: Validar acta
 alt válida
 O->>R: Guardar acta única
 O->>M: Calcular proyecciones y cierre
 O->>R: Actualizar tablas y avisos
 opt jornada cerrada
 O->>C: Enviar rol pendiente
 C-->>O: Resultado de llamada
 O->>R: Registrar estado
 end
 else inválida
 O->>R: Registrar rechazo
 end
```

## Trazabilidad completa
Los pasos P1–P9 son los del flujo numerado en M6.

| Requisito | Caso de uso | Clase conceptual | Archivo y función real | Paso |
|---|---|---|---|---|
| RF01 | UC01 | Acta, Partido, Equipo, Jugador, Repositorio | Main.js `ejecutarCiclo`; Motor.js `validarActa`; Repositorio.js `guardarActa` | P2–P4 |
| RF02 | UC02 | Motor, Equipo, Acta | Motor.js `calcular`; Repositorio.js `proyecciones` | P5 |
| RF03 | UC03 | Motor, Jugador, Acta | Motor.js `calcular`; Repositorio.js `proyecciones` | P5 |
| RF04 | UC04 | Motor, Sancion, Jugador, Partido | Motor.js `calcular`, `validarActa` | P3, P5 |
| RF05 | UC05 | Motor, Partido | Motor.js `jornadasCerradas`, `jornadaAbierta` | P6 |
| RF06 | UC06 | Motor, Partido, Equipo | Motor.js `rol`; Notificaciones.js `prepararAvisos` | P7 |
| RF07 | UC07 | Notificacion, Equipo | Notificaciones.js `prepararAvisos`, `procesarAvisos` | P7–P9 |
| RNF01 | UC08 | Orquestador | Main.js `alEnviarFormulario`, `revisionProgramada`; Instalacion.js `activarSistema` | P1–P9 |
| RNF02 | UC08 | Orquestador, Repositorio, Notificacion | Main.js `conBloqueo`, `ejecutarCiclo`; Notificaciones.js `procesarAvisos` | P2, P4, P8–P9 |
| RNF03 | UC01, UC08 | Orquestador, Repositorio | Main.js `ejecutarCiclo`; Instalacion.js `validarConfiguracion`, `activarSistema` | P1–P3 |

UC09 se vincula a RF02, RF03 y RF04 mediante la lectura de las proyecciones POSICIONES, GOLEO y SANCIONES. UC09 es consulta externa de los resultados ya calculados, no una interfaz propia ni un requisito adicional independiente.
