// Ambas rutas reutilizan el mismo procesamiento y el mismo bloqueo.

function conBloqueo(fn) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(20000))
        throw new Error('Ocupado; el disparador periódico recuperará respuestas');
    try {
        return fn();
    }
    finally {
        lock.releaseLock();
    }
}

function formulario() {
    const id = PropertiesService.getScriptProperties().getProperty('FORM_ID');
    exigir(id, 'Formulario no instalado');
    return FormApp.openById(id);
}

function alEnviarFormulario(e) {
    ejecutarCiclo();
}

function revisionProgramada() {
    ejecutarCiclo();
}

function ejecutarCiclo() {
    return conBloqueo(() => {
        const d = datos();
        const f = formulario();
        validarModoCaptura(d);
        exigir(d.config.CORREO_VERIFICADO === 'SI' && f.collectsEmail(), 'Verifica la identidad del formulario');
        const procesadas = new Set([...d.actas.map(a => a.respuesta), ...leer('RECHAZOS').map(r => r[0])]);
        const respuestas = f.getResponses().sort((a, b) => a.getTimestamp() - b.getTimestamp());
        for (const r of respuestas) {
            const id = r.getId();
            if (procesadas.has(id))
                continue;
            let a;
            try {
                exigir(d.arbitros.includes(String(r.getRespondentEmail() || '').trim().toLowerCase()), 'Árbitro no autorizado');
                const q = Object.fromEntries(r.getItemResponses().map(x => [x.getItem().getTitle(), x.getResponse()]));
                a = validarActa(d, { respuesta: id, partido: String(q['Partido'] || '').split(' | ')[0], gl: q['Goles local'], gv: q['Goles visitante'], gL: q['Goleadores local'], gV: q['Goleadores visitante'], yL: q['Amarillas local'], yV: q['Amarillas visitante'] });
            }
            catch (e) {
                if (!(e instanceof ErrorValidacion))
                    throw e;
                agregar('RECHAZOS', [id, String(e.message), new Date()]);
                procesadas.add(id);
                continue;
            }
            guardarActa(a);
            d.actas.push(a);
            procesadas.add(id);
        }
        proyecciones(d);
        prepararAvisos(d);
        actualizarOpciones(f, d);
        procesarAvisos(d);
    });
}
