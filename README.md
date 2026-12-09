# LIGA 360 · Liga de fútbol amateur (caso 30)

**Empresa:** liga de fútbol amateur (ficticia): 10 equipos de 22 jugadores, una cancha, partidos lunes, miércoles y viernes.
**Cliente:** el organizador de la liga, que hoy calcula todo a mano.
**Equipo:** Amaury Alí Tristán Córdova · Brauni Alexander Soto Cordova
**Materia:** Fundamentos de Ingeniería de Software (SCC-1007)
**Video (2 min):** *(pegar aquí la liga)*

## Proceso
Cada domingo el administrador captura en un **formulario de Google** el resultado de cada partido (marcador, goleadores, amarillas y rojas por dorsal). Desde ahí todo corre solo en **Google Apps Script**: valida la captura, y al registrarse el último partido de la jornada calcula la tabla de posiciones y de goleo, **suspende un partido al jugador que acumula 5 amarillas** y envía por correo a cada delegado su resultado, la tabla, sus suspendidos y el rol de la siguiente jornada. Cada domingo a las 21:00 corre un respaldo automático.

## Dónde está cada misión
[2 Negocio](2-negocio.md) · [3 Requisitos](3-requisitos.md) · [4 Planos](4-planos.md) · [5 Herramientas](5-herramientas.md) · [6 Flujo](6-flujo.md) y [/flujo](flujo/) · [7 Calidad](7-calidad.md)
