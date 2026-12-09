// Prueba LOCAL del motor único (WF-00) en modo «registrar», sin n8n ni Google: reglas de validación, sanciones y cierre de jornada.
// Usa el JSON exportado y una copia del Excel inicial (pruebas/datos_excel.json). No toca la base real.
// Ejecutar:  node pruebas/motor.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const wf = JSON.parse(fs.readFileSync(__dirname + '/../flujo/Liga360_WF00_Motor_comun.json', 'utf8'));
const codigo = wf.nodes.find((n) => n.name === 'Motor deportivo').parameters.jsCode;
const excel = JSON.parse(fs.readFileSync(__dirname + '/datos_excel.json', 'utf8'));
const ORDEN = ['EQUIPOS','JUGADORES','JORNADAS','PARTIDOS','GOLES','TARJETAS','POSICIONES','GOLEADORES','SANCIONES','NOTIFICACIONES','HORARIOS','CONFIGURACION'];
const copia = () => JSON.parse(JSON.stringify(excel));

// Ejecuta el motor único (WF-00) en modo «registrar», como lo haría el workflow WF-01
function ejecutar(hojas, body) {
  const raw = { valueRanges: ORDEN.map((n) => ({ values: hojas[n] })) };
  const f = new vm.Script('(function($input){' + codigo + '\n})').runInNewContext({ console, JSON, Date, Math, Set, Map, Number, String, Object, Array, Error, RegExp });
  return f({ first: () => ({ json: { modo: 'registrar', raw, body } }) });
}
const salida = (hojas, body) => JSON.parse(JSON.stringify(ejecutar(hojas, body)[0].json));
// Aplica a la copia de la hoja lo que WF-01 mandaría a Google Sheets (batchUpdate)
function aplicar(hojas, r) {
  for (const d of (r.batch ? r.batch.data : [])) {
    const [hoja, rango] = d.range.split('!'); const fila0 = Number(rango.match(/A(\d+)/)[1]);
    d.values.forEach((v, i) => { hojas[hoja][fila0 - 1 + i] = v.map((x) => String(x)); });
  }
}
let total = 0, fallas = 0;
const prueba = (n, f) => { total++; try { f(); console.log('PASA  ' + n); } catch (e) { fallas++; console.log('FALLA ' + n + '\n      ' + e.message); } };
const inc = (id, g = 0, y = 0, r = 0) => ({ id_jugador: id, goles: g, amarillas: y, roja_directa: r });

prueba('RF-01 validar_acceso responde acceso autorizado', () => assert.strictEqual(salida(copia(), { accion: 'validar_acceso' }).mensaje, 'Acceso autorizado'));
prueba('RF-05 consultar_estado de P023 = PENDIENTE; de P001 = FINALIZADO', () => {
  assert.strictEqual(salida(copia(), { accion: 'consultar_estado', id_partido: 'P023' }).estado, 'PENDIENTE');
  assert.strictEqual(salida(copia(), { accion: 'consultar_estado', id_partido: 'P001' }).estado, 'FINALIZADO');
});
prueba('Acción inexistente → 400; partido inexistente → 404', () => {
  assert.strictEqual(salida(copia(), { accion: 'borrar_todo', id_partido: 'P023' }).error, 'ACCION_INVALIDA');
  assert.strictEqual(salida(copia(), { accion: 'consultar_estado', id_partido: 'P999' }).error, 'PARTIDO_NO_ENCONTRADO');
});
prueba('RN-04/05 la tabla calculada coincide con la hoja POSICIONES (puntos, DG, tarjetas)', () => {
  const h = copia(); const r = salida(h, { accion: 'registrar_partido', id_partido: 'P023', goles_local: 0, goles_visitante: 0, incidencias: [] });
  assert.strictEqual(r.success, true);
  const nueva = r.batch.data.find((d) => d.range.startsWith('POSICIONES')).values;
  const vieja = excel.POSICIONES.slice(1);
  // P023 = San chirris (E06) vs Buhos (E01) 0-0: cada uno suma 1 punto y 1 PJ más; el resto no cambia
  const pts = (t, id) => Number(t.find((f) => f[1] === id)[12]);
  assert.strictEqual(pts(nueva, 'E06'), pts(vieja, 'E06') + 1); assert.strictEqual(pts(nueva, 'E01'), pts(vieja, 'E01') + 1);
  for (const id of ['E02','E03','E04','E05','E07','E08','E09','E10']) assert.strictEqual(pts(nueva, id), pts(vieja, id));
});
prueba('RN-07 la 5.ª amarilla de J0118 (P023) genera 1 sanción y el contador de ciclo vuelve a 0', () => {
  const r = salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: 0, goles_visitante: 1, incidencias: [inc('J0118', 1, 1, 0)] });
  assert.strictEqual(r.success, true);
  const san = r.batch.data.find((d) => d.range.startsWith('SANCIONES')).values;
  const s = san.find((f) => f[1] === 'J0118'); assert.ok(s, 'no hay sanción para J0118'); assert.strictEqual(s[4], '5 AMARILLAS'); assert.strictEqual(s[6], 'PENDIENTE');
  const gol = r.batch.data.find((d) => d.range.startsWith('GOLEADORES')).values.find((f) => f[1] === 'J0118');
  assert.strictEqual(gol[7], 0); assert.strictEqual(gol[5], 5);  // ciclo 0, historial 5
});
prueba('RNF-03 repetir EXACTAMENTE lo mismo no duplica; cambiar el marcador da conflicto (409)', () => {
  const h = copia(); const body = { accion: 'registrar_partido', id_partido: 'P023', goles_local: 0, goles_visitante: 1, incidencias: [inc('J0118', 1, 1, 0)] };
  aplicar(h, salida(h, body));
  const r2 = salida(h, body); assert.strictEqual(r2.mensaje, 'Ya registrado (sin duplicar)'); assert.strictEqual(r2.write, false);
  assert.strictEqual(salida(h, { ...body, goles_visitante: 2, incidencias: [inc('J0118', 2, 1, 0)] }).error, 'PARTIDO_YA_REGISTRADO');
});
prueba('RN-13 goles individuales que no suman el marcador se rechazan', () => assert.strictEqual(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: 2, goles_visitante: 0, incidencias: [] }).error, 'GOLES_NO_COINCIDEN_CON_MARCADOR'));
prueba('RN-13 marcador negativo o con texto se rechaza', () => {
  assert.strictEqual(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: -1, goles_visitante: 0, incidencias: [] }).error, 'MARCADOR_O_INCIDENCIAS_INVALIDAS');
  assert.strictEqual(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: '2', goles_visitante: 0, incidencias: [] }).error, 'MARCADOR_O_INCIDENCIAS_INVALIDAS');
});
prueba('RN-13 doble amarilla + roja directa en el mismo jugador se rechaza', () => assert.ok(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: 0, goles_visitante: 0, incidencias: [inc('J0118', 0, 2, 1)] }).error.startsWith('INCIDENCIA_INVALIDA')));
prueba('RN-12 jugador de un equipo que no juega ese partido se rechaza', () => assert.ok(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: 1, goles_visitante: 0, incidencias: [inc('J0901', 1, 0, 0)] }).error.startsWith('JUGADOR_INVALIDO_O_DUPLICADO')));
prueba('RN-12 jugador inexistente o repetido en la misma captura se rechaza', () => {
  assert.ok(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: 0, goles_visitante: 0, incidencias: [inc('J9999', 0, 1, 0)] }).error.startsWith('JUGADOR_INVALIDO_O_DUPLICADO'));
  assert.ok(salida(copia(), { accion: 'registrar_partido', id_partido: 'P023', goles_local: 0, goles_visitante: 0, incidencias: [inc('J0118', 0, 1, 0), inc('J0118', 0, 1, 0)] }).error.startsWith('JUGADOR_INVALIDO_O_DUPLICADO'));
});
prueba('RN-14 un partido de una jornada que aún no toca (P026+) se rechaza', () => {
  const futuro = excel.PARTIDOS.find((f) => f[1] === 'JOR06')[0];
  assert.strictEqual(salida(copia(), { accion: 'registrar_partido', id_partido: futuro, goles_local: 0, goles_visitante: 0, incidencias: [] }).error, 'JORNADA_NO_HABILITADA');
});
prueba('RN-12 un jugador suspendido (J0201, roja en P020) no puede tener incidencias en P025', () => {
  const p25 = excel.PARTIDOS.find((f) => f[0] === 'P025');
  const equipoSusp = 'E02'; assert.ok([p25[3], p25[4]].includes(equipoSusp), 'P025 debe incluir a Ardillas');
  const r = salida(copia(), { accion: 'registrar_partido', id_partido: 'P025', goles_local: 0, goles_visitante: 0, incidencias: [inc('J0201', 0, 1, 0)] });
  assert.strictEqual(r.error, 'JUGADOR_SUSPENDIDO: J0201');
});
prueba('RN-15 al registrar los 5 partidos de la jornada 5, la jornada queda FINALIZADA y se avisa el cierre', () => {
  const h = copia(); let cierre = false;
  for (const f of excel.PARTIDOS.filter((x) => x[1] === 'JOR05')) {
    const r = salida(h, { accion: 'registrar_partido', id_partido: f[0], goles_local: 0, goles_visitante: 0, incidencias: [] });
    assert.strictEqual(r.success, true, f[0] + ' ' + r.error); aplicar(h, r); cierre = r.closed;
  }
  assert.strictEqual(cierre, true);
  assert.strictEqual(h.JORNADAS.find((f) => f[0] === 'JOR05')[3], 'FINALIZADA');
});
console.log('\n' + (total - fallas) + '/' + total + ' pasan'); process.exit(fallas ? 1 : 0);
