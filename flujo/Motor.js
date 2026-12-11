// Motor puro: no usa servicios de Google. Los datos oficiales son las actas aceptadas.

class ErrorValidacion extends Error {
}

function exigir(ok, mensaje) {
    if (!ok)
        throw new ErrorValidacion(mensaje);
}

function entero(v) {
    const s = String(v).trim();
    exigir(/^\d+$/.test(s) && Number.isSafeInteger(Number(s)), 'Marcador inválido');
    return Number(s);
}

function lista(v) {
    const s = String(v || '').trim();
    if (!s)
        return [];
    const a = s.split(',').map(x => x.trim().toUpperCase());
    exigir(a.every(x => /^J\d+$/.test(x)), 'Lista de jugadores inválida');
    return a;
}

function jornadaAbierta(d) {
    const hechos = new Set(d.actas.map(a => a.partido));
    return [...new Set(d.partidos.map(p => p.jornada))].sort((a, b) => a - b).find(j => d.partidos.some(p => p.jornada === j && !hechos.has(p.id)));
}

function validarActa(d, a) {
    const p = d.partidos.find(x => x.id === a.partido);
    exigir(p, 'Partido desconocido');
    exigir(!d.actas.some(x => x.partido === p.id), 'Partido ya registrado');
    exigir(p.jornada === jornadaAbierta(d), 'Partido fuera de jornada abierta');
    const gl = entero(a.gl), gv = entero(a.gv);
    const gL = lista(a.gL), gV = lista(a.gV), yL = lista(a.yL), yV = lista(a.yV);
    exigir(gL.length === gl && gV.length === gv, 'Goleadores no coinciden con marcador');
    exigir(new Set(yL).size === yL.length && new Set(yV).size === yV.length, 'Amarilla repetida en el mismo partido');
    const estado = calcular(d), suspendidos = new Set(estado.sanciones.filter(s => s.estado === 'PENDIENTE').map(s => s.jugador));
    [[gL.concat(yL), p.local], [gV.concat(yV), p.visitante]].forEach(([ids, e]) => ids.forEach(id => {
        exigir(d.jugadores.some(j => j.id === id && j.equipo === e), 'Jugador inexistente o de otro equipo');
        exigir(!suspendidos.has(id), 'Incidencia de jugador suspendido');
    }));
    return { ...a, gl, gv, gL: gL.join(','), gV: gV.join(','), yL: yL.join(','), yV: yV.join(',') };
}

function calcular(d) {
    const t = new Map(d.equipos.map(e => [e.id, { id: e.id, nombre: e.nombre, pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, dg: 0, pts: 0 }]));
    const jugadores = new Map(d.jugadores.map(j => [j.id, { ...j, goles: 0, amarillas: 0, ciclo: 0 }]));
    const sanciones = [], pendientes = new Map();
    const partidos = new Map(d.partidos.map(p => [p.id, p]));
    const actas = [...d.actas].sort((a, b) => partidos.get(a.partido).jornada - partidos.get(b.partido).jornada || a.partido.localeCompare(b.partido));
    for (const a of actas) {
        const p = partidos.get(a.partido), l = t.get(p.local), v = t.get(p.visitante);
        const gl = Number(a.gl), gv = Number(a.gv);
        l.pj++;
        v.pj++;
        l.gf += gl;
        l.gc += gv;
        v.gf += gv;
        v.gc += gl;
        if (gl === gv) {
            l.pe++;
            v.pe++;
        }
        else if (gl > gv) {
            l.pg++;
            v.pp++;
        }
        else {
            v.pg++;
            l.pp++;
        }
        for (const [id, s] of pendientes)
            if (s.equipo === p.local || s.equipo === p.visitante) {
                s.estado = 'CUMPLIDA';
                s.cumplida = p.id;
                pendientes.delete(id);
            }
        for (const id of lista(a.gL).concat(lista(a.gV)))
            jugadores.get(id).goles++;
        for (const id of lista(a.yL).concat(lista(a.yV))) {
            const j = jugadores.get(id);
            j.amarillas++;
            j.ciclo++;
            if (j.ciclo === 5) {
                j.ciclo -= 5;
                const siguiente = d.partidos.filter(x => x.jornada > p.jornada && (x.local === j.equipo || x.visitante === j.equipo)).sort((x, y) => x.jornada - y.jornada)[0];
                const s = { id: p.id + '-' + id, jugador: id, equipo: j.equipo, origen: p.id, previsto: siguiente ? siguiente.id : 'SIN_PARTIDO', estado: 'PENDIENTE', cumplida: '' };
                sanciones.push(s);
                pendientes.set(id, s);
            }
        }
    }
    const posiciones = [...t.values()].map(x => ({ ...x, dg: x.gf - x.gc, pts: 3 * x.pg + x.pe })).sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.id.localeCompare(b.id));
    const goleo = [...jugadores.values()].filter(j => j.goles > 0).sort((a, b) => b.goles - a.goles || a.id.localeCompare(b.id));
    return { posiciones, goleo, sanciones, disciplina: [...jugadores.values()] };
}

function rol(d, jornada) {
    return d.partidos.filter(p => p.jornada === jornada);
}

function jornadasCerradas(d) {
    const hechos = new Set(d.actas.map(a => a.partido));
    return [...new Set(d.partidos.map(p => p.jornada))].sort((a, b) => a - b).filter(j => d.partidos.filter(p => p.jornada === j).every(p => hechos.has(p.id)));
}
