/**
 * LIGA 360 · Caso 30 · Código.gs — puntos de entrada (disparadores) e instalación.
 *
 * Flujo:
 *  1. (Humano, lo único manual) El administrador envía el formulario «Resultado de partido».
 *  2. alEnviarFormulario (activador «Al enviar el formulario» de la hoja): valida y guarda.
 *     Si fue el último partido de la jornada, cierra la jornada en ese momento:
 *     tabla, goleo, sanciones (5 amarillas = 1 partido), rol de la siguiente jornada y correos.
 *  3. procesarJornada (activador semanal, domingo 21:00): respaldo. Si algún correo falló lo
 *     reintenta y, si la jornada está incompleta, avisa al organizador qué partidos faltan.
 *
 * Instalación: ejecutar instalar() UNA vez desde el editor (pide permisos).
 */

/** Activador «Al enviar el formulario» (origen: De la hoja de cálculo). */
function alEnviarFormulario(e) {
  const lock = LockService.getScriptLock(); // un registro a la vez
  lock.waitLock(30000);
  try {
    const r = registrarCaptura_(e && e.namedValues);
    if (r.ok) cerrarJornada_('captura'); // solo hace algo si la jornada quedó completa
    actualizarFormulario_();
  } finally {
    lock.releaseLock();
  }
}

/** Activador semanal: domingo 21:00 (hora de la Ciudad de México). También se puede correr a mano. */
function procesarJornada() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    return cerrarJornada_('domingo');
  } finally {
    lock.releaseLock();
  }
}

/**
 * Ejecutar UNA vez: crea el formulario único «Resultado de partido», lo liga a esta hoja,
 * guarda su id y deja exactamente dos activadores (al enviar y domingo 21:00).
 * En «Registro de ejecución» aparecen los enlaces para llenar y editar el formulario.
 */
function instalar() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('INICIO_TORNEO')) props.setProperty('INICIO_TORNEO', '2026-12-07');

  let form = props.getProperty('FORM_ID') ? FormApp.openById(props.getProperty('FORM_ID')) : null;
  if (!form) {
    const F = CAMPOS_FORMULARIO;
    const numero = FormApp.createTextValidation().requireWholeNumber()
      .setHelpText('Escribe un número entero (0 o más).').build();
    const ayudaDorsales = 'Dorsales separados por coma. Si un jugador anotó 2 goles, escribe su dorsal 2 veces (ej. 10, 10, 7). Déjalo vacío si no hubo.';
    form = FormApp.create('LIGA 360 · Resultado de partido');
    form.setDescription('Lo llena el administrador al terminar cada partido. El sistema valida, guarda y, al completarse la jornada, envía el rol y la tabla a cada delegado.');
    form.addListItem().setTitle(F.partido).setChoiceValues(['(se llena solo)']).setRequired(true);
    form.addTextItem().setTitle(F.golesLocal).setValidation(numero).setRequired(true);
    form.addTextItem().setTitle(F.golesVisitante).setValidation(numero).setRequired(true);
    form.addTextItem().setTitle(F.goleadoresLocal).setHelpText(ayudaDorsales);
    form.addTextItem().setTitle(F.goleadoresVisitante).setHelpText(ayudaDorsales);
    form.addTextItem().setTitle(F.amarillasLocal).setHelpText('Doble amarilla: escribe el dorsal 2 veces.');
    form.addTextItem().setTitle(F.amarillasVisitante).setHelpText('Doble amarilla: escribe el dorsal 2 veces.');
    form.addTextItem().setTitle(F.rojasLocal).setHelpText('Solo rojas directas.');
    form.addTextItem().setTitle(F.rojasVisitante).setHelpText('Solo rojas directas.');
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    props.setProperty('FORM_ID', form.getId());
  }
  actualizarFormulario_();

  ScriptApp.getProjectTriggers().forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('alEnviarFormulario').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('procesarJornada').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY)
    .atHour(21).inTimezone('America/Mexico_City').create();

  Logger.log('Formulario para llenar: ' + form.getPublishedUrl());
  Logger.log('Formulario para editar: ' + form.getEditUrl());
  Logger.log('Activadores: alEnviarFormulario (al enviar) y procesarJornada (domingo 21:00).');
}
