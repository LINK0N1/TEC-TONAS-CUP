// Pruebas de LIGA 360 (caso 30). Ejecutar: node pruebas/motor.test.js
// Corren el código REAL de flujo/*.gs con Google simulado: hojas en memoria y correo falso.
const fs = require('fs');
const path = require('path');
const { crear, envio, EQUIPOS } = require('./simulacion');

let pasan = 0, fallan = 0;
function prueba(nombre, fn) {
  try { fn(); pasan++; console.log('PASA  ' + nombre); }
  catch (e) { fallan++; console.log('FALLA ' + nombre + '\n      ' + e.message); }
}
function igual(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((msg || '') + ' esperado ' + JSON.stringify(b) + ', obtenido ' + JSON.stringify(a)); }
function si(c, msg) { if (!c) throw new Error(msg); }

const ultimoError = (g) => { const d = g.hojas.Errores.d; return d.length > 1 ? d[d.length - 1][2] : ''; };
const filasDe = (g, h) => g.hojas[h].d.slice(1);
const cal = (g) => g.api.generarCalendario(EQUIPOS);
/** Registra todos los partidos de una jornada 0-0 (opcionalmente con cambios por partido). */
function jugarJornada(g, j, cambios = {}) {
  cal(g)[j - 1].forEach((p) => g.api.alEnviarFormulario(envio(g.api, p, cambios[p.local] || cambios[p.visitante] || {})));
}
/** Datos del formulario para que un jugador de «equipo» reciba incidencias en su partido. */
function para(g, j, equipo, r) {
  const p = cal(g)[j - 1].find((x) => x.local === equipo || x.visitante === equipo);
  const esLocal = p.local === equipo;
  const out = {};
  if (r.ama) out[esLocal ? 'amaL' : 'amaV'] = r.ama;
  if (r.roja) out[esLocal ? 'rojaL' : 'rojaV'] = r.roja;
  if (r.gol) { out[esLocal ? 'golL' : 'golV'] = r.gol; out[esLocal ? 'gl' : 'gv'] = String(r.gol).split(',').length; }
  return { p, r: out };
}

// ── Calendario ──
prueba('RF6 calendario: 9 jornadas, 45 partidos distintos, cada equipo una vez por jornada', () => {
  const g = crear(); const c = cal(g);
  igual(c.length, 9);
  const pares = new Set();
  c.forEach((ps, i) => {
    igual(ps.length, 5, 'jornada ' + (i + 1));
    const v = new Set(); ps.forEach((p) => { v.add(p.local); v.add(p.visitante); pares.add([p.local, p.visitante].sort().join('|')); });
    igual(v.size, 10, 'equipos distintos en jornada ' + (i + 1));
    igual(new Set(ps.map((p) => p.dia + p.turno)).size, 5, 'turnos distintos en jornada ' + (i + 1));
  });
  igual(pares.size, 45);
});
prueba('RF6 la jornada 1 coincide con el rol ya publicado en la hoja', () => {
  const g = crear();
  igual(cal(g)[0].map((p) => p.local + ' vs ' + p.visitante).sort(), ['Agarron club vs Tulos', 'Ardillas vs Sigmas FC',
    'Boneteria 67 vs San chirris', 'Buhos vs Real Dayo', 'Cerdas Silvanas vs Cruz Atiuh']);
});

// ── Validaciones (RF2) ──
const casos = [
  ['partido que no está en el calendario', (g) => envio(g.api, 'J1 · Agarron club vs Ardillas'), 'no está en el calendario'],
  ['jornada que aún no toca', (g) => envio(g.api, cal(g)[1][0]), 'Solo se puede registrar la jornada 1'],
  ['goles con texto', (g) => envio(g.api, cal(g)[0][0], { gl: 'dos' }), 'números enteros'],
  ['goleadores que no suman el marcador', (g) => envio(g.api, cal(g)[0][0], { gl: 2, golL: '9' }), 'marcador dice 2'],
  ['dorsal que no existe (30)', (g) => envio(g.api, cal(g)[0][0], { amaL: '30' }), 'no pertenece'],
  ['dorsal con letras', (g) => envio(g.api, cal(g)[0][0], { amaV: '7, x' }), 'números del 1 al 99'],
  ['amarilla y roja al mismo jugador', (g) => envio(g.api, cal(g)[0][0], { amaL: '4', rojaL: '4' }), 'amarilla y roja'],
  ['tres amarillas a un jugador', (g) => envio(g.api, cal(g)[0][0], { amaL: '4,4,4' }), 'más de 2 amarillas'],
];
casos.forEach(([nombre, armar, texto]) => prueba('RF2 rechaza: ' + nombre + ' (sin escribir y con aviso)', () => {
  const g = crear();
  g.api.alEnviarFormulario(armar(g));
  igual(filasDe(g, 'Partidos').length, 0, 'Partidos');
  igual(filasDe(g, 'Incidencias').length, 0, 'Incidencias');
  si(ultimoError(g).includes(texto), 'motivo: ' + ultimoError(g));
  si(g.correos.some((c) => c.asunto.includes('Captura rechazada')), 'sin aviso al organizador');
}));
prueba('RF2 no duplica: el mismo partido dos veces se rechaza', () => {
  const g = crear(); const p = cal(g)[0][0];
  g.api.alEnviarFormulario(envio(g.api, p, { gl: 1, golL: '9' }));
  g.api.alEnviarFormulario(envio(g.api, p, { gl: 1, golL: '9' }));
  igual(filasDe(g, 'Partidos').length, 1);
  si(ultimoError(g).includes('ya tiene resultado'), ultimoError(g));
});
prueba('RF1 captura válida: guarda el partido y una fila por gol y tarjeta', () => {
  const g = crear(); const p = cal(g)[0][0];
  g.api.alEnviarFormulario(envio(g.api, p, { gl: 2, gv: 1, golL: '10, 10', golV: '7', amaL: '4', rojaV: '3' }));
  igual(filasDe(g, 'Partidos')[0].slice(1), [1, p.local, p.visitante, 2, 1, 'FINALIZADO']);
  igual(filasDe(g, 'Incidencias').map((f) => f.slice(2).join(' ')),
    [p.local + ' 10 Gol', p.local + ' 10 Gol', p.local + ' 4 Amarilla', p.visitante + ' 7 Gol', p.visitante + ' 3 Roja']);
});

// ── Restricción del caso (RF5) ──
prueba('RF5 cinco amarillas: suspendido el siguiente partido, rechazado si se le captura, luego cumple', () => {
  const g = crear();
  for (let j = 1; j <= 5; j++) { const x = para(g, j, 'Buhos', { ama: '10' }); jugarJornada(g, j, { Buhos: x.r }); }
  const s = filasDe(g, 'Sanciones').find((f) => f[0] === 'Buhos' && f[1] === 10);
  igual([s[3], s[5], s[6], s[8]], [5, 0, 1, 1], '[historial, contador, ganadas, pendientes]');
  const aviso = g.correos.find((c) => c.to.includes('buhos') && c.asunto.includes('Jornada 5'));
  si(aviso && aviso.cuerpo.includes('#10 Jugador 10 Buhos'), 'el delegado no ve al suspendido');
  const x6 = para(g, 6, 'Buhos', { gol: '10' });
  g.api.alEnviarFormulario(envio(g.api, x6.p, x6.r));
  si(ultimoError(g).includes('está suspendido en la jornada 6'), ultimoError(g));
  jugarJornada(g, 6); // ahora sin él
  const s6 = filasDe(g, 'Sanciones').find((f) => f[0] === 'Buhos' && f[1] === 10);
  igual([s6[7], s6[8]], [1, 0], '[cumplidas, pendientes] tras la jornada 6');
  const x7 = para(g, 7, 'Buhos', { gol: '10' });
  const antes = filasDe(g, 'Partidos').length;
  g.api.alEnviarFormulario(envio(g.api, x7.p, x7.r));
  igual(filasDe(g, 'Partidos').length, antes + 1, 'en la jornada 7 ya puede jugar');
});
prueba('RF5 sobrantes: 6 amarillas = 1 suspensión y el contador queda en 1', () => {
  const g = crear();
  for (let j = 1; j <= 5; j++) {
    const x = para(g, j, 'Tulos', { ama: j === 5 ? '8,8' : '8' }); // doble amarilla en la 5.ª
    jugarJornada(g, j, { Tulos: x.r });
  }
  const s = filasDe(g, 'Sanciones').find((f) => f[0] === 'Tulos' && f[1] === 8);
  igual([s[3], s[5], s[8]], [6, 1, 1]);
});
prueba('RF5 roja directa: suspende el siguiente partido', () => {
  const g = crear();
  const x = para(g, 1, 'Ardillas', { roja: '5' }); jugarJornada(g, 1, { Ardillas: x.r });
  const x2 = para(g, 2, 'Ardillas', { ama: '5' });
  g.api.alEnviarFormulario(envio(g.api, x2.p, x2.r));
  si(ultimoError(g).includes('suspendido'), ultimoError(g));
});

// ── Tabla y goleo (RF3, RF4) ──
prueba('RF3/RF4 tabla con 3-1-0, desempate por DG y goleo ordenado', () => {
  const g = crear(); const j1 = cal(g)[0];
  const res = {};
  res[j1[0].local] = { gl: 3, golL: '9,9,11' };   // gana por 3
  res[j1[1].local] = { gl: 1, golL: '9' };        // gana por 1
  res[j1[2].local] = { gl: 1, gv: 1, golL: '7', golV: '7' }; // empate
  jugarJornada(g, 1, res);
  const t = filasDe(g, 'Posiciones');
  igual([t[0][1], t[0][9], t[0][8]], [j1[0].local, 3, 3]);
  igual([t[1][1], t[1][9], t[1][8]], [j1[1].local, 3, 1]);
  const go = filasDe(g, 'Goleo');
  igual([go[0][2], go[0][3], go[0][4]], [j1[0].local, 9, 2]);
});

// ── Cierre, rol y correos (RF6, RF7, RF8, RNF3) ──
prueba('RF7 con 4 de 5 partidos no se envía nada; con el 5.º salen 11 correos', () => {
  const g = crear(); const j1 = cal(g)[0];
  j1.slice(0, 4).forEach((p) => g.api.alEnviarFormulario(envio(g.api, p)));
  igual(g.correos.length, 0);
  g.api.alEnviarFormulario(envio(g.api, j1[4]));
  igual(g.correos.length, 11);
  igual(filasDe(g, 'Rol').length, 5, 'rol de la jornada 2');
  igual(filasDe(g, 'Rol')[0][0], 2);
  igual(filasDe(g, 'Rol')[0][4], '2026-12-14', 'fecha del lunes de la jornada 2');
  const c = g.correos.find((x) => x.to.includes('buhos'));
  ['TU RESULTADO', 'TABLA DE POSICIONES', 'GOLEO', 'SUSPENDIDOS', 'TU PRÓXIMO PARTIDO (jornada 2)'].forEach((t) => si(c.cuerpo.includes(t), 'falta ' + t));
  si(!/SALDO|\$/.test(c.cuerpo), 'el correo no debe hablar de pagos');
});
prueba('RNF3 el domingo después del cierre no repite correos', () => {
  const g = crear(); jugarJornada(g, 1);
  const r = g.api.procesarJornada();
  igual([g.correos.length, r.correosEnviados], [11, 0]);
});
prueba('RNF1 domingo con jornada incompleta: avisa al organizador y no envía el rol', () => {
  const g = crear(); jugarJornada(g, 1);
  cal(g)[1].slice(0, 3).forEach((p) => g.api.alEnviarFormulario(envio(g.api, p)));
  g.api.procesarJornada();
  const ult = g.correos[g.correos.length - 1];
  si(ult.asunto.includes('Jornada 2 incompleta') && ult.cuerpo.split('\n').filter((l) => l.startsWith('J2 ·')).length === 2, ult.asunto);
  igual(g.correos.filter((c) => c.asunto.includes('Jornada 2 cerrada')).length, 0);
});
prueba('RNF3 si un correo falla queda en Errores y el domingo se reintenta solo ese', () => {
  let rebota = true;
  const g = crear({ falla: (to) => rebota && to.includes('tulos') });
  jugarJornada(g, 1);
  igual(g.correos.length, 10);
  si(ultimoError(g).includes('No se pudo enviar'), ultimoError(g));
  rebota = false;
  g.api.procesarJornada();
  igual(g.correos.length, 11);
  si(g.correos[10].to.includes('tulos'), 'reintentó otro');
});
prueba('RF8 torneo completo: 9 cierres × 11 correos y anuncio de campeón', () => {
  const g = crear();
  for (let j = 1; j <= 9; j++) jugarJornada(g, j, { [cal(g)[j - 1][0].local]: { gl: 1, golL: '9' } });
  igual(filasDe(g, 'Partidos').length, 45);
  igual(g.correos.length, 99);
  si(g.correos[98].cuerpo.includes('FIN DEL TORNEO'), 'sin cierre de torneo');
  igual(filasDe(g, 'Rol').length, 0, 'no hay jornada 10');
  g.api.alEnviarFormulario(envio(g.api, cal(g)[0][0]));
  si(ultimoError(g).includes('ya tiene resultado'), ultimoError(g));
});

// ── Reglas de construcción ──
prueba('Motor.gs no toca Google (funciones puras)', () => {
  const m = fs.readFileSync(path.join(__dirname, '..', 'flujo', 'Motor.gs'), 'utf8');
  si(!/SpreadsheetApp|MailApp|FormApp|PropertiesService/.test(m), 'Motor.gs usa servicios de Google');
});
prueba('Sin lógica repetida: cada función existe en un solo archivo', () => {
  const vistos = {};
  ['Motor.gs', 'Orquestador.gs', 'Código.gs'].forEach((f) => {
    const t = fs.readFileSync(path.join(__dirname, '..', 'flujo', f), 'utf8');
    for (const m of t.matchAll(/^function (\w+)/gm)) { si(!vistos[m[1]], m[1] + ' repetida en ' + f + ' y ' + vistos[m[1]]); vistos[m[1]] = f; }
  });
});
prueba('Sin secretos: no hay correos ni claves escritas en el código', () => {
  ['Motor.gs', 'Orquestador.gs', 'Código.gs'].forEach((f) => {
    const t = fs.readFileSync(path.join(__dirname, '..', 'flujo', f), 'utf8');
    si(!/[\w.+-]+@[\w-]+\.\w+/.test(t), 'correo escrito en ' + f);
  });
});

console.log('\n' + pasan + '/' + (pasan + fallan) + ' pasan');
process.exit(fallan ? 1 : 0);
