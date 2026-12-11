function validarModoCaptura(d) {
    exigir(['PRUEBA', 'REAL'].includes(d.config.MODO_ENVIO), 'MODO_ENVIO inválido');
    exigir(/^\d+$/.test(d.config.PRIMER_AVISO) && Number(d.config.PRIMER_AVISO) > 0, 'PRIMER_AVISO inválido');
    exigir(d.arbitros.length && d.arbitros.every(correoValido), 'Configura correos de árbitros reales de prueba');
}

function validarConfiguracion(d) {
    validarModoCaptura(d);
    exigir(correoValido(d.config.CORREO_ORGANIZADOR), 'Configura CORREO_ORGANIZADOR');
    if (d.config.MODO_ENVIO === 'PRUEBA')
        exigir(correoValido(d.config.CORREO_PRUEBA), 'Configura CORREO_PRUEBA');
    else
        exigir(d.equipos.every(e => correoValido(e.correo)), 'Configura los correos de todos los equipos');
}

function actualizarOpciones(f, d) {
    const j = jornadaAbierta(d);
    const hechos = new Set(d.actas.map(a => a.partido));
    const nombres = Object.fromEntries(d.equipos.map(e => [e.id, e.nombre]));
    const opciones = d.partidos.filter(p => p.jornada === j && !hechos.has(p.id)).map(p => `${p.id} | J${p.jornada} | ${nombres[p.local]} vs ${nombres[p.visitante]}`);
    const item = f.getItems(FormApp.ItemType.LIST).find(x => x.getTitle() === 'Partido');
    exigir(item, 'Pregunta Partido ausente');
    if (opciones.length)
        item.asListItem().setChoiceValues(opciones);
    else {
        item.asListItem().setChoiceValues(['TORNEO_FINALIZADO']);
        f.setAcceptingResponses(false);
    }
}

function instalarSistema() {
    return conBloqueo(() => {
        const ss = SpreadsheetApp.getActiveSpreadsheet();
        exigir(ss, 'Abre Apps Script desde la hoja');
        const prop = PropertiesService.getScriptProperties();
        const previo = prop.getProperty('DB_ID');
        exigir(!previo || previo === ss.getId(), 'El script está vinculado a otra base');
        prop.setProperty('DB_ID', ss.getId());
        const d = datos();
        Object.keys(ESQUEMA).forEach(leer);
        validarBase(d);
        validarConfiguracion(d);
        let f;
        if (prop.getProperty('FORM_ID'))
            f = formulario();
        else {
            f = FormApp.create('LIGA 360 | Acta de partido', false);
            prop.setProperty('FORM_ID', f.getId());
            f.setCollectEmail(true).setAllowResponseEdits(false).setLimitOneResponsePerUser(false).setDescription('Consulta el padrón de tu equipo. Escribe un ID J001 por gol, separado por comas; amarillas sin duplicar. No introduzcas datos personales.');
            f.addListItem().setTitle('Partido').setRequired(true).setChoiceValues(['CONFIGURANDO']);
            ['Goles local', 'Goles visitante'].forEach(t => f.addTextItem().setTitle(t).setRequired(true).setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^[0-9]+$').build()));
            ['Goleadores local', 'Goleadores visitante', 'Amarillas local', 'Amarillas visitante'].forEach(t => f.addTextItem().setTitle(t).setHelpText('IDs separados por comas. Vacío si no hay incidencias.'));
        }
        exigir(f.getItems().map(i => i.getTitle()).join('|') === 'Partido|Goles local|Goles visitante|Goleadores local|Goleadores visitante|Amarillas local|Amarillas visitante', 'Formulario incompleto: consulta manual de recuperación');
        actualizarOpciones(f, d);
        proyecciones(d);
        console.log('EDITAR: ' + f.getEditUrl());
        console.log('Configura recopilación de correo VERIFICADO, publica y ejecuta activarSistema.');
    });
}

function activarSistema() {
    return conBloqueo(() => {
        const d = datos();
        validarConfiguracion(d);
        const f = formulario();
        exigir(f.collectsEmail(), 'Activa correo verificado en Google Forms');
        exigir(d.config.CORREO_VERIFICADO === 'SI', 'Confirma manualmente correo verificado en CONFIG');
        exigir(f.isPublished(), 'Publica el formulario antes de activar');
        const prop = PropertiesService.getScriptProperties();
        const email = Session.getEffectiveUser().getEmail();
        exigir(email, 'No se pudo verificar la cuenta propietaria');
        exigir(!prop.getProperty('OWNER') || prop.getProperty('OWNER') === email, 'Solo el propietario inicial puede instalar activadores');
        prop.setProperty('OWNER', email);
        const handlers = ['alEnviarFormulario', 'revisionProgramada'];
        ScriptApp.getProjectTriggers().filter(t => handlers.includes(t.getHandlerFunction())).forEach(t => ScriptApp.deleteTrigger(t));
        ScriptApp.newTrigger('alEnviarFormulario').forForm(f).onFormSubmit().create();
        ScriptApp.newTrigger('revisionProgramada').timeBased().everyMinutes(30).create();
        if (jornadaAbierta(d) !== undefined)
            f.setAcceptingResponses(true);
        console.log('FORMULARIO: ' + f.getPublishedUrl());
    });
}
