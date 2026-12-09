// Carga los 3 .gs en un contexto con Google simulado (hojas en memoria, correo falso).
// Uso: const sim = require('./simulacion'); const g = sim.crear(); g.alEnviarFormulario(...)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const EQUIPOS = ['Agarron club', 'Ardillas', 'Boneteria 67', 'Buhos', 'Cerdas Silvanas',
  'Cruz Atiuh', 'Real Dayo', 'San chirris', 'Sigmas FC', 'Tulos'];

function hojaFalsa(nombre) {
  const d = [];
  const h = {
    nombre, d,
    getLastRow: () => d.length,
    appendRow: (f) => { d.push([...f]); },
    clear: () => { d.length = 0; },
    getRange: (r, c, nr = 1, nc = 1) => ({
      getValues: () => d.slice(r - 1, r - 1 + nr).map((f) => { const x = []; for (let i = 0; i < nc; i++) x.push(f[c - 1 + i] === undefined ? '' : f[c - 1 + i]); return x; }),
      setValues: (v) => { v.forEach((f, i) => { d[r - 1 + i] = d[r - 1 + i] || []; f.forEach((x, j) => { d[r - 1 + i][c - 1 + j] = x; }); }); },
      setValue: (x) => { d[r - 1] = d[r - 1] || []; d[r - 1][c - 1] = x; },
    }),
  };
  return h;
}

function crear(opciones = {}) {
  const hojas = {};
  const nueva = (n, filas) => { hojas[n] = hojaFalsa(n); filas.forEach((f) => hojas[n].appendRow(f)); };
  nueva('Reglas', [['Clave', 'Valor'], ['PTS_V', 3], ['PTS_E', 1], ['PTS_D', 0], ['AMARILLAS_SUSP', 5], ['PARTIDOS_SUSP_ROJA', 1], ['PARTIDOS_SUSP_ACUM', 1]]);
  nueva('Equipos', [['Equipo', 'Correo delegado', 'Inscrito'], ...EQUIPOS.map((e) => [e, 'liga360.prueba+' + e.toLowerCase().replace(/\s+/g, '-') + '@gmail.com', 'SI'])]);
  const jug = [['Equipo', 'Dorsal', 'Nombre', 'Posición']];
  EQUIPOS.forEach((e) => { for (let d = 1; d <= 22; d++) jug.push([e, d, 'Jugador ' + d + ' ' + e, d === 1 ? 'Portero' : 'Campo']); });
  nueva('Jugadores', jug);
  nueva('Partidos', [['Fecha captura', 'Jornada', 'Local', 'Visitante', 'Goles local', 'Goles visitante', 'Estado']]);
  nueva('Incidencias', [['Fecha captura', 'Jornada', 'Equipo', 'Dorsal', 'Tipo']]);
  nueva('Errores', [['Fecha', 'Origen', 'Motivo', 'Datos']]);
  nueva('Avisos', [['Jornada', 'Equipo', 'Rol', 'Correo', 'Mensaje', 'Enviado']]);

  const correos = [];
  const props = Object.assign({ ORGANIZADOR_EMAIL: 'liga360.prueba+organizador@gmail.com', INICIO_TORNEO: '2026-12-07' }, opciones.props || {});
  const ctx = {
    console, JSON, Date, Math, Object, String, Number, Set, Array, RegExp, Error,
    module: undefined,
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: (n) => hojas[n] || null, insertSheet: (n) => { hojas[n] = hojaFalsa(n); return hojas[n]; }, getId: () => 'x' }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => { props[k] = v; } }) },
    MailApp: { sendEmail: (to, asunto, cuerpo) => { if (opciones.falla && opciones.falla(to)) throw new Error('rebote'); correos.push({ to, asunto, cuerpo }); } },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    FormApp: {},
  };
  vm.createContext(ctx);
  for (const f of ['Motor.gs', 'Orquestador.gs', 'Código.gs']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'flujo', f), 'utf8'), ctx, { filename: f });
  }
  // las const de nivel superior no quedan en ctx: se exponen con una expresión
  const api = vm.runInContext('({ alEnviarFormulario, procesarJornada, generarCalendario, etiquetaPartido, CAMPOS_FORMULARIO })', ctx);
  return { api, hojas, correos, props };
}

/** Arma el e.namedValues de un envío del formulario. */
function envio(api, partido, r = {}) {
  const F = api.CAMPOS_FORMULARIO;
  const nv = {};
  const pon = (k, v) => { nv[F[k]] = [v === undefined ? '' : String(v)]; };
  pon('partido', typeof partido === 'string' ? partido : api.etiquetaPartido(partido));
  pon('golesLocal', r.gl ?? 0); pon('golesVisitante', r.gv ?? 0);
  pon('goleadoresLocal', r.golL); pon('goleadoresVisitante', r.golV);
  pon('amarillasLocal', r.amaL); pon('amarillasVisitante', r.amaV);
  pon('rojasLocal', r.rojaL); pon('rojasVisitante', r.rojaV);
  return { namedValues: nv };
}

module.exports = { crear, envio, EQUIPOS };
