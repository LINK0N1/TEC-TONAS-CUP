function correoValido(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && !/@(?:example\.(?:com|org|net)|ejemplo\.com)$/i.test(s);
}

function destino(d, original) {
    exigir(['PRUEBA', 'REAL'].includes(d.config.MODO_ENVIO), 'Modo de envío inválido');
    return String((d.config.MODO_ENVIO === 'PRUEBA' ? d.config.CORREO_PRUEBA : original) || '').trim();
}

function prepararAvisos(d) {
    const existentes = new Set(leer('NOTIFICACIONES').map(r => r[0]));
    const nombres = Object.fromEntries(d.equipos.map(e => [e.id, e.nombre]));
    const rondas = [...new Set(d.partidos.map(p => p.jornada))].sort((a, b) => a - b);
    for (const j of jornadasCerradas(d).filter(x => x >= Number(d.config.PRIMER_AVISO))) {
        const ids = new Set(d.partidos.filter(p => p.jornada <= j).map(p => p.id));
        const estado = calcular({ ...d, actas: d.actas.filter(a => ids.has(a.partido)) });
        const sig = rondas.find(x => x > j);
        const partidos = sig ? rol(d, sig) : [];
        const todos = partidos.map(p => `${nombres[p.local]} vs ${nombres[p.visitante]} | ${p.fecha} ${p.hora} | ${p.cancha}`).join('\n');
        const asunto = sig ? 'Rol jornada ' + sig : 'Cierre del torneo';
        for (const e of [...d.equipos, { id: 'ORG', nombre: 'Organización', correo: d.config.CORREO_ORGANIZADOR }]) {
            const id = 'J' + j + '-' + e.id;
            if (existentes.has(id))
                continue;
            const propios = partidos.filter(p => p.local === e.id || p.visitante === e.id);
            const sanciones = estado.sanciones.filter(s => s.estado === 'PENDIENTE' && (e.id === 'ORG' || s.equipo === e.id)).map(s => s.jugador + ' (' + s.previsto + ')').join(', ');
            const mensaje = `LIGA 360 | ${e.nombre}\nJornada ${j} cerrada.\n${sig ? 'Rol completo:\n' + todos : 'No hay otra jornada.'}\nEncuentros propios: ${e.id === 'ORG' ? 'Todos' : propios.map(p => p.id).join(', ') || 'Descanso'}\nSanciones pendientes al generar: ${sanciones || 'Ninguna'}\nReferencia: ${id}`;
            agregar('NOTIFICACIONES', [id, j, e.id, destino(d, e.correo), asunto + ' | ' + e.nombre, mensaje, 'PENDIENTE', 0, '', new Date()]);
            existentes.add(id);
        }
    }
}

function procesarAvisos(d) {
    const h = hoja('NOTIFICACIONES');
    const rows = h.getLastRow() > 1 ? h.getRange(2, 1, h.getLastRow() - 1, 10).getValues() : [];
    const cambiar = (i, estado, intentos, detalle) => {
        h.getRange(i + 2, 7, 1, 4).setValues([[estado, intentos, detalle, new Date()]]);
        SpreadsheetApp.flush();
    };
    rows.forEach((r, i) => {
        if (r[6] === 'EN_PROCESO') {
            cambiar(i, 'INCIERTO', r[7], 'Interrupción: comprobar bandeja antes de cualquier reenvío');
            return;
        }
        if (!['PENDIENTE', 'ERROR_CONFIG'].includes(r[6]))
            return;
        const equipo = d.equipos.find(e => e.id === r[2]);
        const to = destino(d, r[2] === 'ORG' ? d.config.CORREO_ORGANIZADOR : equipo?.correo || '');
        if (!correoValido(to)) {
            cambiar(i, 'ERROR_CONFIG', r[7], 'Destinatario no configurado');
            return;
        }
        if (MailApp.getRemainingDailyQuota() < 1)
            return;
        h.getRange(i + 2, 4).setValue(to);
        const n = Number(r[7]) + 1;
        cambiar(i, 'EN_PROCESO', n, '');
        try {
            MailApp.sendEmail(to, String(r[4]), String(r[5]));
        }
        catch (e) {
            cambiar(i, 'INCIERTO', n, 'Excepción del servicio: verificar recepción');
            return;
        }
        cambiar(i, 'ENVIADO', n, 'Servicio aceptó el envío; recepción se verifica aparte');
    });
}
