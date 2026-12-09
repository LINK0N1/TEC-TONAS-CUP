/**
 * LIGA 360 · Caso 30 · Motor.gs
 *
 * Funciones PURAS: reciben datos y devuelven resultados. No leen ni escriben hojas,
 * no envían correos. Por eso se prueban sin Google: node pruebas/motor.test.js
 * Toda la lógica de la liga vive SOLO aquí (no se repite en otro archivo).
 *
 * Reglas (editables en la hoja «Reglas»; aquí los valores por defecto):
 *  - Victoria 3, empate 1, derrota 0. Desempate: puntos, diferencia de goles (DG), menos tarjetas, nombre.
 *  - 5 amarillas acumuladas = 1 partido de suspensión; se restan 5 y los sobrantes se conservan.
 *  - Doble amarilla en un partido = expulsión (cuentan las dos; sin suspensión extra).
 *  - Roja directa = expulsión + 1 partido de suspensión. Amarilla y roja al mismo jugador no se combinan.
 *  - La suspensión se cumple en el siguiente partido de su equipo.
 *  - Torneo todos contra todos a una vuelta (10 equipos = 9 jornadas, 45 partidos).
 */

const REGLAS_POR_DEFECTO = {
  PTS_V: 3, PTS_E: 1, PTS_D: 0,
  AMARILLAS_SUSP: 5, PARTIDOS_SUSP_ACUM: 1, PARTIDOS_SUSP_ROJA: 1,
};

/** Los 5 turnos de la semana (una sola cancha). desfase = días después del lunes. */
const SLOTS_SEMANA = [
  { dia: 'Lunes', turno: '6:00-8:00 pm', desfase: 0 },
  { dia: 'Lunes', turno: '9:00-11:00 pm', desfase: 0 },
  { dia: 'Miércoles', turno: '6:00-8:00 pm', desfase: 2 },
  { dia: 'Viernes', turno: '6:00-8:00 pm', desfase: 4 },
  { dia: 'Viernes', turno: '9:00-11:00 pm', desfase: 4 },
];

/** Títulos exactos de las preguntas del formulario «Resultado de partido». */
const CAMPOS_FORMULARIO = {
  partido: 'Partido',
  golesLocal: 'Goles local',
  golesVisitante: 'Goles visitante',
  goleadoresLocal: 'Goleadores local (dorsales)',
  goleadoresVisitante: 'Goleadores visitante (dorsales)',
  amarillasLocal: 'Amarillas local (dorsales)',
  amarillasVisitante: 'Amarillas visitante (dorsales)',
  rojasLocal: 'Rojas directas local (dorsales)',
  rojasVisitante: 'Rojas directas visitante (dorsales)',
};

const comparar = (a, b) => String(a).localeCompare(String(b), 'es');
const reglasCon = (r) => Object.assign({}, REGLAS_POR_DEFECTO, r || {});
const ordenarJornadas = (lista) => [...new Set(lista)].sort((a, b) => a - b);

/** Equipos que ya jugaron en una jornada (única versión de esta cuenta). */
function equiposQueJugaron(partidos, jornada) {
  const s = new Set();
  partidos.filter((p) => p.jornada === jornada).forEach((p) => { s.add(p.local); s.add(p.visitante); });
  return s;
}

// ───────────────────────────── Calendario y rol ─────────────────────────────

/**
 * Calendario todos contra todos (método del círculo). Devuelve una lista de jornadas;
 * cada jornada es una lista de partidos {jornada, local, visitante, dia, turno, desfase}.
 * Con 10 equipos: 9 jornadas, 45 partidos distintos, cada equipo una vez por jornada.
 */
function generarCalendario(equipos) {
  const t = [...equipos].sort(comparar);
  if (t.length % 2) t.push(null); // con número impar, uno descansa
  const n = t.length;
  const jornadas = [];
  for (let k = 0; k < n - 1; k++) {
    const jornada = k + 1;
    const ps = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      if (!a || !b) continue;
      const s = SLOTS_SEMANA[(i + k) % SLOTS_SEMANA.length]; // el turno rota cada jornada
      const local = k % 2 ? b : a, visitante = k % 2 ? a : b; // alterna local y visitante
      ps.push({ jornada, local, visitante, dia: s.dia, turno: s.turno, desfase: s.desfase,
        orden: (i + k) % SLOTS_SEMANA.length });
    }
    ps.sort((x, y) => x.orden - y.orden);
    ps.forEach((p) => delete p.orden);
    jornadas.push(ps);
    t.splice(1, 0, t.pop()); // rota todos menos el primero
  }
  return jornadas;
}

/** Fecha 'AAAA-MM-DD' de un partido: lunes de la jornada 1 + 7 días por jornada + desfase. */
function fechaPartido(inicioISO, jornada, desfase) {
  const d = new Date(inicioISO + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 7 * (jornada - 1) + desfase);
  return d.toISOString().slice(0, 10);
}

const yaRegistrado = (partidos, x) => partidos.some((p) =>
  p.jornada === x.jornada && p.local === x.local && p.visitante === x.visitante);

/** Primera jornada con partidos sin resultado (la única que se puede capturar). 0 = torneo terminado. */
function jornadaHabilitada(calendario, partidos) {
  for (const ps of calendario) if (ps.some((x) => !yaRegistrado(partidos, x))) return ps[0].jornada;
  return 0;
}

/** Última jornada con TODOS sus partidos registrados (0 si ninguna). */
function jornadaCerrada(calendario, partidos) {
  const h = jornadaHabilitada(calendario, partidos);
  return h === 0 ? calendario.length : h - 1;
}

/** Partidos de una jornada que aún no tienen resultado. */
function partidosPendientes(calendario, partidos, jornada) {
  return (calendario[jornada - 1] || []).filter((x) => !yaRegistrado(partidos, x));
}

/** Rol con fechas de una jornada ([] si no existe, p. ej. después de la última). */
function armarRol(calendario, jornada, inicioISO) {
  return (calendario[jornada - 1] || []).map((x) => ({
    jornada: x.jornada, local: x.local, visitante: x.visitante,
    dia: x.dia, fecha: fechaPartido(inicioISO, x.jornada, x.desfase), turno: x.turno,
  }));
}

/** Texto de una opción del formulario: «J1 · Agarron club vs Tulos». */
const etiquetaPartido = (x) => 'J' + x.jornada + ' · ' + x.local + ' vs ' + x.visitante;

// ───────────────────────────── Captura y validación ─────────────────────────────

/** Convierte las respuestas del formulario (e.namedValues) en una captura de texto. */
function leerCaptura(namedValues) {
  const v = namedValues || {};
  const c = {};
  Object.keys(CAMPOS_FORMULARIO).forEach((k) => { c[k] = String((v[CAMPOS_FORMULARIO[k]] || [''])[0]).trim(); });
  return c;
}

/** «10, 10 7» → [10, 10, 7]. Devuelve null si algo no es un dorsal válido (1 a 99). */
function parsearDorsales(texto) {
  const t = String(texto || '').trim();
  if (!t) return [];
  const partes = t.split(/[\s,;]+/).filter(String);
  if (partes.some((p) => !/^\d{1,2}$/.test(p) || Number(p) < 1)) return null;
  return partes.map(Number);
}

/**
 * Valida una captura completa de un partido.
 * datos = {calendario, jugadores, partidos, incidencias, reglas}
 * Devuelve {error: 'motivo'} o {partido: {...}, incidencias: [...]}.
 */
function validarCaptura(c, datos) {
  const m = /^J(\d+) · (.+) vs (.+)$/.exec(c.partido || '');
  if (!m) return { error: 'Elige un partido de la lista.' };
  const jornada = Number(m[1]), local = m[2], visitante = m[3];
  const prog = (datos.calendario[jornada - 1] || []).find((x) => x.local === local && x.visitante === visitante);
  if (!prog) return { error: 'El partido «' + c.partido + '» no está en el calendario.' };
  if (yaRegistrado(datos.partidos, prog)) return { error: 'El partido «' + c.partido + '» ya tiene resultado.' };
  const habil = jornadaHabilitada(datos.calendario, datos.partidos);
  if (jornada !== habil) return { error: 'Solo se puede registrar la jornada ' + habil + '.' };

  if (!/^\d{1,2}$/.test(c.golesLocal) || !/^\d{1,2}$/.test(c.golesVisitante)) {
    return { error: 'Los goles deben ser números enteros de 0 a 99.' };
  }
  const gl = Number(c.golesLocal), gv = Number(c.golesVisitante);

  // Sanciones vigentes ANTES de esta jornada: quien tenga pendientes no puede tener incidencias.
  const previas = calcularSanciones(datos.jugadores,
    datos.partidos.filter((p) => p.jornada < jornada),
    datos.incidencias.filter((i) => i.jornada < jornada), datos.reglas);

  const incidencias = [];
  const lados = [
    { equipo: local, goles: gl, gol: c.goleadoresLocal, ama: c.amarillasLocal, roja: c.rojasLocal },
    { equipo: visitante, goles: gv, gol: c.goleadoresVisitante, ama: c.amarillasVisitante, roja: c.rojasVisitante },
  ];
  for (const L of lados) {
    const goles = parsearDorsales(L.gol), amarillas = parsearDorsales(L.ama), rojas = parsearDorsales(L.roja);
    if (!goles || !amarillas || !rojas) return { error: 'Dorsales de «' + L.equipo + '»: escribe números del 1 al 99 separados por coma.' };
    if (goles.length !== L.goles) {
      return { error: 'Goleadores de «' + L.equipo + '»: capturaste ' + goles.length + ' gol(es) pero el marcador dice ' + L.goles + '.' };
    }
    for (const d of new Set([...goles, ...amarillas, ...rojas])) {
      if (!datos.jugadores.some((j) => j.equipo === L.equipo && j.dorsal === d)) {
        return { error: 'El dorsal ' + d + ' no pertenece a «' + L.equipo + '».' };
      }
      if (previas.suspendidosProxima.some((s) => s.equipo === L.equipo && s.dorsal === d)) {
        return { error: 'El jugador #' + d + ' de «' + L.equipo + '» está suspendido en la jornada ' + jornada + '.' };
      }
      const nAma = amarillas.filter((x) => x === d).length, nRoja = rojas.filter((x) => x === d).length;
      if (nAma > 2) return { error: 'El dorsal ' + d + ' de «' + L.equipo + '» tiene más de 2 amarillas.' };
      if (nRoja > 1) return { error: 'El dorsal ' + d + ' de «' + L.equipo + '» tiene la roja repetida.' };
      if (nRoja && nAma) return { error: 'El dorsal ' + d + ' de «' + L.equipo + '» tiene amarilla y roja: captura solo una.' };
    }
    goles.forEach((d) => incidencias.push({ jornada, equipo: L.equipo, dorsal: d, tipo: 'Gol' }));
    amarillas.forEach((d) => incidencias.push({ jornada, equipo: L.equipo, dorsal: d, tipo: 'Amarilla' }));
    rojas.forEach((d) => incidencias.push({ jornada, equipo: L.equipo, dorsal: d, tipo: 'Roja' }));
  }
  return { partido: { jornada, local, visitante, gl, gv }, incidencias };
}

// ───────────────────────────── Cálculos de la liga ─────────────────────────────

/** Tabla de posiciones. */
function calcularTabla(equipos, partidos, incidencias, reglas) {
  const R = reglasCon(reglas);
  const fila = {};
  equipos.forEach((n) => { fila[n] = { equipo: n, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, pts: 0, tarjetas: 0, res: [] }; });
  [...partidos].sort((a, b) => a.jornada - b.jornada).forEach((m) => {
    const L = fila[m.local], V = fila[m.visitante];
    if (!L || !V) return;
    L.pj++; V.pj++;
    L.gf += m.gl; L.gc += m.gv; V.gf += m.gv; V.gc += m.gl;
    if (m.gl > m.gv) { L.g++; V.p++; L.pts += R.PTS_V; V.pts += R.PTS_D; L.res.push('G'); V.res.push('P'); }
    else if (m.gl < m.gv) { V.g++; L.p++; V.pts += R.PTS_V; L.pts += R.PTS_D; V.res.push('G'); L.res.push('P'); }
    else { L.e++; V.e++; L.pts += R.PTS_E; V.pts += R.PTS_E; L.res.push('E'); V.res.push('E'); }
  });
  incidencias.forEach((i) => {
    if ((i.tipo === 'Amarilla' || i.tipo === 'Roja') && fila[i.equipo]) fila[i.equipo].tarjetas++;
  });
  const filas = Object.values(fila).map((f) => {
    const r = Object.assign({}, f, { dg: f.gf - f.gc, ultimos5: f.res.slice(-5).join('') });
    delete r.res;
    return r;
  });
  filas.sort((a, b) => b.pts - a.pts || b.dg - a.dg || a.tarjetas - b.tarjetas || comparar(a.equipo, b.equipo));
  filas.forEach((f, i) => { f.pos = i + 1; });
  return filas;
}

/** Tabla de goleo, de mayor a menor. */
function calcularGoleo(jugadores, incidencias) {
  const cuenta = {};
  incidencias.filter((i) => i.tipo === 'Gol').forEach((i) => {
    const k = i.equipo + '|' + i.dorsal;
    cuenta[k] = (cuenta[k] || 0) + 1;
  });
  const lista = Object.keys(cuenta).map((k) => {
    const [equipo, dorsal] = k.split('|');
    const j = jugadores.find((x) => x.equipo === equipo && x.dorsal === Number(dorsal));
    return { equipo, dorsal: Number(dorsal), nombre: j ? j.nombre : '(sin registro)', posicion: j ? j.posicion : '', goles: cuenta[k] };
  });
  lista.sort((a, b) => b.goles - a.goles || comparar(a.equipo, b.equipo) || comparar(a.nombre, b.nombre));
  return lista.map((f, i) => Object.assign({ pos: i + 1 }, f));
}

/**
 * Sanciones. Recorre las jornadas en orden: primero cumple la suspensión de quien la tenía
 * y su equipo jugó; después suma las tarjetas de esa jornada.
 * suspendidosProxima = quienes no pueden jugar el siguiente partido de su equipo.
 */
function calcularSanciones(jugadores, partidos, incidencias, reglas) {
  const R = reglasCon(reglas);
  const est = {};
  const get = (e, d) => {
    const key = e + '|' + d;
    if (!est[key]) {
      const j = jugadores.find((x) => x.equipo === e && x.dorsal === d);
      est[key] = { equipo: e, dorsal: d, nombre: j ? j.nombre : '(sin registro)', amarillas: 0, rojas: 0,
        ciclo: 0, suspensionesGanadas: 0, suspensionesCumplidas: 0, pendientes: 0 };
    }
    return est[key];
  };
  const jornadas = ordenarJornadas([...partidos.map((p) => p.jornada), ...incidencias.map((i) => i.jornada)]);
  jornadas.forEach((j) => {
    const jugaron = equiposQueJugaron(partidos, j);
    Object.values(est).forEach((s) => {
      if (s.pendientes > 0 && jugaron.has(s.equipo)) { s.pendientes--; s.suspensionesCumplidas++; }
    });
    const porJugador = {};
    incidencias.filter((i) => i.jornada === j && (i.tipo === 'Amarilla' || i.tipo === 'Roja')).forEach((i) => {
      const k = i.equipo + '|' + i.dorsal;
      (porJugador[k] = porJugador[k] || []).push(i);
    });
    Object.values(porJugador).forEach((lista) => {
      const s = get(lista[0].equipo, lista[0].dorsal);
      const amar = lista.filter((i) => i.tipo === 'Amarilla').length;
      const rojas = lista.filter((i) => i.tipo === 'Roja').length;
      for (let n = 0; n < amar; n++) {
        s.amarillas++; s.ciclo++;
        if (s.ciclo >= R.AMARILLAS_SUSP) {
          s.ciclo -= R.AMARILLAS_SUSP;
          s.suspensionesGanadas += R.PARTIDOS_SUSP_ACUM; s.pendientes += R.PARTIDOS_SUSP_ACUM;
        }
      }
      if (rojas) {
        s.rojas += rojas;
        s.suspensionesGanadas += rojas * R.PARTIDOS_SUSP_ROJA; s.pendientes += rojas * R.PARTIDOS_SUSP_ROJA;
      }
    });
  });
  const lista = Object.values(est).sort((a, b) => comparar(a.equipo, b.equipo) || a.dorsal - b.dorsal);
  const suspendidosProxima = lista.filter((s) => s.pendientes > 0)
    .map((s) => ({ equipo: s.equipo, dorsal: s.dorsal, nombre: s.nombre, partidos: s.pendientes }));
  return { jugadores: lista, suspendidosProxima };
}

/** Todo lo que se calcula al cerrar la jornada J (tabla, goleo, sanciones y rol de J+1). */
function calcularCierre(datos, jornada, inicioISO) {
  return {
    jornada,
    final: jornada >= datos.calendario.length,
    resultados: datos.partidos.filter((p) => p.jornada === jornada),
    tabla: calcularTabla(datos.equipos, datos.partidos, datos.incidencias, datos.reglas),
    goleo: calcularGoleo(datos.jugadores, datos.incidencias),
    sanciones: calcularSanciones(datos.jugadores, datos.partidos, datos.incidencias, datos.reglas),
    rol: armarRol(datos.calendario, jornada + 1, inicioISO),
  };
}

// ───────────────────────────── Textos de los correos ─────────────────────────────

const lineaTabla = (x) => x.pos + '. ' + x.equipo + ' — ' + x.pts + ' pts (PJ ' + x.pj + ', DG ' + (x.dg > 0 ? '+' : '') + x.dg + ')';
const lineaResultado = (p) => p.local + ' ' + p.gl + ' - ' + p.gv + ' ' + p.visitante;
const lineaRol = (p) => p.local + ' vs ' + p.visitante + ' · ' + p.dia + ' ' + p.fecha + ' · ' + p.turno;
const lineaSuspendido = (s) => '#' + s.dorsal + ' ' + s.nombre + ' (' + s.equipo + ') — ' + s.partidos + ' partido' + (s.partidos > 1 ? 's' : '');

function bloquesComunes_(c) {
  const L = ['', 'TABLA DE POSICIONES'];
  c.tabla.forEach((x) => L.push(lineaTabla(x)));
  L.push('', 'GOLEO (TOP 5)');
  if (c.goleo.length) c.goleo.slice(0, 5).forEach((g) => L.push(g.pos + '. ' + g.nombre + ' (' + g.equipo + ') — ' + g.goles));
  else L.push('Sin goles registrados.');
  return L;
}

/** Correo para el delegado de un equipo. */
function mensajeDelegado(equipo, c) {
  const L = ['LIGA 360 · Cierre de la jornada ' + c.jornada, ''];
  const mio = c.resultados.find((p) => p.local === equipo || p.visitante === equipo);
  L.push('TU RESULTADO: ' + (mio ? lineaResultado(mio) : 'sin partido en esta jornada'));
  const f = c.tabla.find((x) => x.equipo === equipo);
  if (f) L.push('Lugar actual: ' + f.pos + '.º con ' + f.pts + ' pts');
  L.push(...bloquesComunes_(c));
  const susp = c.sanciones.suspendidosProxima.filter((s) => s.equipo === equipo);
  L.push('', 'TUS JUGADORES SUSPENDIDOS PARA EL PRÓXIMO PARTIDO');
  L.push(susp.length ? susp.map(lineaSuspendido).join('\n') : 'Ninguno');
  if (c.final) {
    L.push('', 'FIN DEL TORNEO. Campeón: ' + c.tabla[0].equipo + '.');
  } else {
    const p = c.rol.find((x) => x.local === equipo || x.visitante === equipo);
    L.push('', 'TU PRÓXIMO PARTIDO (jornada ' + (c.jornada + 1) + ')');
    L.push(p ? lineaRol(p) : 'Descansas esta jornada.');
  }
  return L.join('\n');
}

/** Informe para el organizador: todos los resultados, sanciones y el rol completo. */
function mensajeOrganizador(c) {
  const L = ['LIGA 360 · Informe del cierre de la jornada ' + c.jornada, '', 'RESULTADOS'];
  c.resultados.forEach((p) => L.push(lineaResultado(p)));
  L.push(...bloquesComunes_(c));
  L.push('', 'SUSPENDIDOS PARA EL PRÓXIMO PARTIDO');
  L.push(c.sanciones.suspendidosProxima.length ? c.sanciones.suspendidosProxima.map(lineaSuspendido).join('\n') : 'Ninguno');
  if (c.final) L.push('', 'FIN DEL TORNEO. Campeón: ' + c.tabla[0].equipo + '.');
  else { L.push('', 'ROL DE LA JORNADA ' + (c.jornada + 1)); c.rol.forEach((p) => L.push(lineaRol(p))); }
  return L.join('\n');
}

if (typeof module !== 'undefined') {
  module.exports = {
    REGLAS_POR_DEFECTO, SLOTS_SEMANA, CAMPOS_FORMULARIO, equiposQueJugaron, generarCalendario, fechaPartido,
    jornadaHabilitada, jornadaCerrada, partidosPendientes, armarRol, etiquetaPartido, leerCaptura,
    parsearDorsales, validarCaptura, calcularTabla, calcularGoleo, calcularSanciones, calcularCierre,
    mensajeDelegado, mensajeOrganizador,
  };
}
