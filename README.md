# LIGA 360 · Liga de fútbol amateur (caso 30)

**Empresa:** liga de fútbol amateur (ficticia), 10 equipos de 22 jugadores, una cancha, partidos lunes, miércoles y viernes.
**Cliente:** el organizador de la liga, que hoy calcula todo a mano.
**Materia:** SCC-1007 Automatiza tu Tec · **Equipo:** Amaury Alí Tristán Córdova · Brauni Alexander Soto Cordova
**Video (2 min):** *(pegar aquí la liga)*

## Proceso
Cuando el administrador registra el último partido de una jornada, el sistema **solo**, en n8n Cloud: valida, calcula tabla y goleo, suspende un partido a quien acumula cinco amarillas, arma el rol de la siguiente jornada y envía por correo a cada delegado su resultado, la clasificación, su próximo partido y sus sanciones. Cada domingo a las 21:00 corre además una recuperación automática.

## Dónde está cada misión
[2 Negocio](2-negocio.md) · [3 Requisitos](3-requisitos.md) · [4 Planos](4-planos.md) · [5 Herramientas](5-herramientas.md) · [6 Flujo](6-flujo.md) y [/flujo](flujo/) · [7 Calidad](7-calidad.md)

Pruebas: `node pruebas/motor.test.js` y `node pruebas/equivalencia.test.js`.
