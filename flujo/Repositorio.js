// Capa de persistencia. ACTAS es la única fuente de resultados oficiales.
const ESQUEMA = { CONFIG: ['Clave', 'Valor'], EQUIPOS: ['ID', 'Nombre', 'Correo'], JUGADORES: ['ID', 'Equipo', 'Nombre'], ARBITROS: ['Correo'], PARTIDOS: ['ID', 'Jornada', 'Local', 'Visitante', 'Fecha', 'Hora', 'Cancha'], ACTAS: ['Respuesta', 'Partido', 'GL', 'GV', 'GolesLocal', 'GolesVisitante', 'AmarillasLocal', 'AmarillasVisitante', 'Fecha'], RECHAZOS: ['Respuesta', 'Motivo', 'Fecha'], POSICIONES: ['Equipo', 'Nombre', 'PJ', 'PG', 'PE', 'PP', 'GF', 'GC', 'DG', 'Pts'], GOLEO: ['Jugador', 'Equipo', 'Nombre', 'Goles'], DISCIPLINA: ['Jugador', 'Equipo', 'Amarillas', 'Ciclo'], SANCIONES: ['ID', 'Jugador', 'Equipo', 'Origen', 'Previsto', 'Estado', 'Cumplida'], JORNADAS: ['Jornada', 'Estado'], NOTIFICACIONES: ['ID', 'JornadaCerrada', 'Equipo', 'Correo', 'Asunto', 'Mensaje', 'Estado', 'Intentos', 'Detalle', 'Fecha'] };

function libro() {
    const id = PropertiesService.getScriptProperties().getProperty('DB_ID');
    exigir(id, 'Ejecuta instalarSistema desde la hoja');
    return SpreadsheetApp.openById(id);
}

function hoja(n) {
    const h = libro().getSheetByName(n);
    exigir(h, 'Falta hoja ' + n);
    return h;
}

function leer(n) {
    const h = hoja(n), ancho = ESQUEMA[n].length;
    const headers = h.getRange(1, 1, 1, ancho).getDisplayValues()[0];
    exigir(headers.join('|') === ESQUEMA[n].join('|'), 'Encabezados incorrectos: ' + n);
    return h.getLastRow() > 1 ? h.getRange(2, 1, h.getLastRow() - 1, ancho).getDisplayValues().filter(r => r[0] !== '') : [];
}

function agregar(n, r) {
    hoja(n).appendRow(r);
    SpreadsheetApp.flush();
}

function reemplazar(n, rows) {
    const h = hoja(n), old = h.getLastRow() - 1, w = ESQUEMA[n].length;
    if (rows.length)
        h.getRange(2, 1, rows.length, w).setValues(rows);
    if (old > rows.length)
        h.getRange(rows.length + 2, 1, old - rows.length, w).clearContent();
}

function datos() {
    return { config: Object.fromEntries(leer('CONFIG')), equipos: leer('EQUIPOS').map(r => ({ id: r[0], nombre: r[1], correo: r[2] })), jugadores: leer('JUGADORES').map(r => ({ id: r[0], equipo: r[1], nombre: r[2] })), arbitros: leer('ARBITROS').map(r => r[0].toLowerCase().trim()), partidos: leer('PARTIDOS').map(r => ({ id: r[0], jornada: Number(r[1]), local: r[2], visitante: r[3], fecha: r[4], hora: r[5], cancha: r[6] })), actas: leer('ACTAS').map(r => ({ respuesta: r[0], partido: r[1], gl: Number(r[2]), gv: Number(r[3]), gL: r[4], gV: r[5], yL: r[6], yV: r[7] })) };
}

function guardarActa(a) {
    agregar('ACTAS', [a.respuesta, a.partido, a.gl, a.gv, a.gL, a.gV, a.yL, a.yV, new Date()]);
}

function proyecciones(d) {
    const e = calcular(d);
    reemplazar('POSICIONES', e.posiciones.map(x => [x.id, x.nombre, x.pj, x.pg, x.pe, x.pp, x.gf, x.gc, x.dg, x.pts]));
    reemplazar('GOLEO', e.goleo.map(x => [x.id, x.equipo, x.nombre, x.goles]));
    reemplazar('DISCIPLINA', e.disciplina.map(x => [x.id, x.equipo, x.amarillas, x.ciclo]));
    reemplazar('SANCIONES', e.sanciones.map(s => [s.id, s.jugador, s.equipo, s.origen, s.previsto, s.estado, s.cumplida]));
    const cerradas = jornadasCerradas(d);
    reemplazar('JORNADAS', [...new Set(d.partidos.map(p => p.jornada))].sort((a, b) => a - b).map(j => [j, cerradas.includes(j) ? 'CERRADA' : j === jornadaAbierta(d) ? 'ABIERTA' : 'PROGRAMADA']));
    SpreadsheetApp.flush();
}

function validarBase(d) {
    const unico = (a) => new Set(a).size === a.length;
    exigir(d.equipos.length >= 2 && unico(d.equipos.map(x => x.id)), 'Equipos duplicados o insuficientes');
    exigir(unico(d.jugadores.map(x => x.id)) && d.jugadores.every(j => /^J\d+$/.test(j.id) && d.equipos.some(e => e.id === j.equipo)), 'Padrón inválido');
    exigir(d.partidos.length && unico(d.partidos.map(p => p.id)), 'Calendario vacío o duplicado');
    const cruces = new Set(), turnos = new Set();
    for (const p of d.partidos) {
        exigir(Number.isInteger(p.jornada) && p.jornada > 0 && p.local !== p.visitante && [p.local, p.visitante].every(id => d.equipos.some(e => e.id === id)), 'Partido programado inválido');
        exigir(p.fecha && p.hora && p.cancha, 'Falta fecha, hora o cancha');
        const turno = [p.fecha, p.hora, p.cancha].join('|');
        exigir(!turnos.has(turno), 'Choque de cancha y horario');
        turnos.add(turno);
        for (const id of [p.local, p.visitante]) {
            const k = p.jornada + '-' + id;
            exigir(!cruces.has(k), 'Equipo juega dos veces en jornada');
            cruces.add(k);
        }
    }
    exigir(unico(d.actas.map(a => a.partido)) && unico(d.actas.map(a => a.respuesta)), 'Actas duplicadas');
    const reconstruido = { ...d, actas: [] };
    for (const a of [...d.actas].sort((a, b) => d.partidos.find(p => p.id === a.partido).jornada - d.partidos.find(p => p.id === b.partido).jornada)) {
        reconstruido.actas.push(validarActa(reconstruido, a));
    }
}
