/**
 * LIGA 360 · Caso 30 · Orquestador.gs
 *
 * Lee y escribe las hojas, envía correos y actualiza el formulario. No contiene reglas de la
 * liga: todo cálculo se pide a Motor.gs.
 *
 * Hojas de entrada (fila 1 = encabezados):
 *   Reglas:      Clave | Valor
 *   Equipos:     Equipo | Correo delegado | Inscrito (SI/NO)
 *   Jugadores:   Equipo | Dorsal | Nombre | Posición
 *   Partidos:    Fecha captura | Jornada | Local | Visitante | Goles local | Goles visitante | Estado
 *   Incidencias: Fecha captura | Jornada | Equipo | Dorsal | Tipo
 * Hojas de salida (se reescriben al cerrar cada jornada): Posiciones, Goleo, Sanciones, Rol.
 * Bitácoras: Errores (rechazos y fallas) y Avisos (cada correo, para no enviarlo dos veces).
 *
 * Propiedades del script (Configuración del proyecto ▸ Propiedades del script):
 *   ORGANIZADOR_EMAIL  correo del organizador (no se escribe en el código)
 *   INICIO_TORNEO      lunes de la jornada 1, AAAA-MM-DD (si falta: 2026-12-07)
 *   FORM_ID            lo guarda instalar() al crear el formulario
 */

const HOJAS = {
  REGLAS: 'Reglas', EQUIPOS: 'Equipos', JUGADORES: 'Jugadores', PARTIDOS: 'Partidos',
  INCIDENCIAS: 'Incidencias', ERRORES: 'Errores', AVISOS: 'Avisos',
  POSICIONES: 'Posiciones', GOLEO: 'Goleo', SANCIONES: 'Sanciones', ROL: 'Rol',
};

const libro_ = () => SpreadsheetApp.getActiveSpreadsheet();
const propiedad_ = (k) => PropertiesService.getScriptProperties().getProperty(k);
const inicioTorneo_ = () => propiedad_('INICIO_TORNEO') || '2026-12-07';
const texto_ = (x) => String(x).trim();

/** Filas con datos de una hoja (sin encabezado). */
function filas_(nombre, columnas) {
  const h = libro_().getSheetByName(nombre);
  if (!h || h.getLastRow() < 2) return [];
  return h.getRange(2, 1, h.getLastRow() - 1, columnas).getValues()
    .filter((f) => texto_(f[0]) !== '' || texto_(f[1]) !== '');
}

/** Reescribe una hoja de salida completa. */
function escribir_(nombre, encabezados, filas) {
  const h = libro_().getSheetByName(nombre) || libro_().insertSheet(nombre);
  h.clear();
  h.getRange(1, 1, 1, encabezados.length).setValues([encabezados]);
  if (filas.length) h.getRange(2, 1, filas.length, encabezados.length).setValues(filas);
}

/** Devuelve una hoja; si no existe la crea con sus encabezados. */
function hoja_(nombre, encabezados) {
  const h = libro_().getSheetByName(nombre) || libro_().insertSheet(nombre);
  if (h.getLastRow() === 0) h.appendRow(encabezados);
  return h;
}

/** Agrega una fila a una bitácora. */
function anotar_(nombre, encabezados, fila) {
  hoja_(nombre, encabezados).appendRow(fila);
}

function registrarError_(origen, motivo, datos) {
  anotar_(HOJAS.ERRORES, ['Fecha', 'Origen', 'Motivo', 'Datos'], [new Date(), origen, motivo, datos || '']);
}

function avisarOrganizador_(asunto, detalle) {
  const correo = propiedad_('ORGANIZADOR_EMAIL');
  if (!correo) { registrarError_('Configuración', 'Falta la propiedad ORGANIZADOR_EMAIL', asunto); return; }
  MailApp.sendEmail(correo, 'LIGA 360 · ' + asunto, detalle);
}

/** Lee todas las hojas de entrada y arma el calendario. */
function leerDatos_() {
  const reglas = {};
  filas_(HOJAS.REGLAS, 2).forEach((f) => { if (texto_(f[0]) && texto_(f[1]) !== '') reglas[texto_(f[0])] = Number(f[1]); });
  const inscritos = filas_(HOJAS.EQUIPOS, 3).filter((f) => texto_(f[2]).toUpperCase() === 'SI');
  const equipos = inscritos.map((f) => texto_(f[0]));
  const correos = {};
  inscritos.forEach((f) => { correos[texto_(f[0])] = texto_(f[1]); });
  return {
    reglas, equipos, correos,
    calendario: generarCalendario(equipos),
    jugadores: filas_(HOJAS.JUGADORES, 4).map((f) => ({ equipo: texto_(f[0]), dorsal: Number(f[1]), nombre: texto_(f[2]), posicion: texto_(f[3]) })),
    partidos: filas_(HOJAS.PARTIDOS, 7).map((f) => ({ jornada: Number(f[1]), local: texto_(f[2]), visitante: texto_(f[3]), gl: Number(f[4]), gv: Number(f[5]) })),
    incidencias: filas_(HOJAS.INCIDENCIAS, 5).map((f) => ({ jornada: Number(f[1]), equipo: texto_(f[2]), dorsal: Number(f[3]), tipo: texto_(f[4]) })),
  };
}

/**
 * Paso 1: valida y guarda una captura del formulario.
 * Devuelve {ok: true, jornada} o {ok: false, motivo}.
 */
function registrarCaptura_(namedValues) {
  const captura = leerCaptura(namedValues);
  if (!captura.partido) {
    registrarError_('Formulario', 'Formulario no reconocido: falta la pregunta «Partido»', JSON.stringify(namedValues || {}));
    return { ok: false, motivo: 'Formulario no reconocido' };
  }
  const datos = leerDatos_();
  const r = validarCaptura(captura, datos);
  if (r.error) {
    registrarError_('Resultado', r.error, JSON.stringify(captura));
    avisarOrganizador_('Captura rechazada', r.error + '\n\nDatos enviados:\n' + JSON.stringify(captura, null, 2));
    return { ok: false, motivo: r.error };
  }
  const ahora = new Date();
  const p = r.partido;
  hoja_(HOJAS.PARTIDOS, ['Fecha captura', 'Jornada', 'Local', 'Visitante', 'Goles local', 'Goles visitante', 'Estado'])
    .appendRow([ahora, p.jornada, p.local, p.visitante, p.gl, p.gv, 'FINALIZADO']);
  const hInc = hoja_(HOJAS.INCIDENCIAS, ['Fecha captura', 'Jornada', 'Equipo', 'Dorsal', 'Tipo']);
  r.incidencias.forEach((i) => hInc.appendRow([ahora, i.jornada, i.equipo, i.dorsal, i.tipo]));
  return { ok: true, jornada: p.jornada };
}

/**
 * Paso 2: cierre de jornada. Solo actúa si la jornada tiene TODOS sus partidos.
 * Escribe Posiciones, Goleo, Sanciones y Rol, y envía los correos que falten.
 * Si se vuelve a correr (p. ej. el domingo), no repite correos ya enviados.
 */
function cerrarJornada_(origen) {
  const datos = leerDatos_();
  const jornada = jornadaCerrada(datos.calendario, datos.partidos);
  const habil = jornadaHabilitada(datos.calendario, datos.partidos);

  if (origen === 'domingo' && habil) {
    const faltan = partidosPendientes(datos.calendario, datos.partidos, habil);
    const jugados = (datos.calendario[habil - 1] || []).length - faltan.length;
    if (jugados > 0) {
      avisarOrganizador_('Jornada ' + habil + ' incompleta',
        'Faltan resultados de:\n' + faltan.map(etiquetaPartido).join('\n') + '\n\nNo se envía el rol hasta que estén todos.');
    }
  }
  if (!jornada) return { jornada: 0, correosEnviados: 0 };

  const c = calcularCierre(datos, jornada, inicioTorneo_());
  escribir_(HOJAS.POSICIONES, ['Pos', 'Equipo', 'PJ', 'G', 'E', 'P', 'GF', 'GC', 'DG', 'Pts', 'Tarjetas', 'Últimos 5'],
    c.tabla.map((f) => [f.pos, f.equipo, f.pj, f.g, f.e, f.p, f.gf, f.gc, f.dg, f.pts, f.tarjetas, f.ultimos5]));
  escribir_(HOJAS.GOLEO, ['Pos', 'Jugador', 'Equipo', 'Dorsal', 'Goles', 'Posición'],
    c.goleo.map((g) => [g.pos, g.nombre, g.equipo, g.dorsal, g.goles, g.posicion]));
  escribir_(HOJAS.SANCIONES, ['Equipo', 'Dorsal', 'Jugador', 'Amarillas (historial)', 'Rojas', 'Contador actual',
    'Suspensiones ganadas', 'Suspensiones cumplidas', 'Pendientes'],
    c.sanciones.jugadores.map((s) => [s.equipo, s.dorsal, s.nombre, s.amarillas, s.rojas, s.ciclo,
      s.suspensionesGanadas, s.suspensionesCumplidas, s.pendientes]));
  escribir_(HOJAS.ROL, ['Jornada', 'Local', 'Visitante', 'Día', 'Fecha', 'Turno'],
    c.rol.map((p) => [p.jornada, p.local, p.visitante, p.dia, p.fecha, p.turno]));

  const enviados = enviarAvisos_(c, datos);
  return { jornada, correosEnviados: enviados };
}

/** Un correo por delegado + un informe al organizador. «Avisos» evita reenvíos. */
function enviarAvisos_(c, datos) {
  const hAv = hoja_(HOJAS.AVISOS, ['Jornada', 'Equipo', 'Rol', 'Correo', 'Mensaje', 'Enviado']);
  const previos = {};
  filas_(HOJAS.AVISOS, 6).forEach((f, i) => {
    previos[texto_(f[0]) + '|' + texto_(f[1]) + '|' + texto_(f[3])] = { fila: i + 2, enviado: texto_(f[5]) !== '' };
  });

  const destinos = datos.equipos.map((e) => ({ equipo: e, rol: 'Delegado', correo: datos.correos[e], mensaje: () => mensajeDelegado(e, c) }));
  const org = propiedad_('ORGANIZADOR_EMAIL');
  if (org) destinos.push({ equipo: '(liga)', rol: 'Organizador', correo: org, mensaje: () => mensajeOrganizador(c) });

  let enviados = 0;
  destinos.forEach((d) => {
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo || '')) {
      registrarError_('Correo', 'Correo no válido para ' + d.equipo + ' (' + d.rol + ')', d.correo || '(vacío)');
      return;
    }
    const clave = c.jornada + '|' + d.equipo + '|' + d.correo;
    const previo = previos[clave];
    if (previo && previo.enviado) return;
    const mensaje = d.mensaje();
    let fila = previo ? previo.fila : 0;
    if (!fila) { hAv.appendRow([c.jornada, d.equipo, d.rol, d.correo, mensaje, '']); fila = hAv.getLastRow(); }
    try {
      const asunto = 'LIGA 360 · Jornada ' + c.jornada + ' cerrada' + (d.rol === 'Delegado' ? ' · ' + d.equipo : ' · Informe');
      MailApp.sendEmail(d.correo, asunto, mensaje);
      hAv.getRange(fila, 6).setValue(new Date());
      enviados++;
    } catch (err) {
      registrarError_('Correo', 'No se pudo enviar a ' + d.correo, err.message);
    }
  });
  return enviados;
}

/** Deja en la lista «Partido» solo los partidos pendientes de la jornada habilitada. */
function actualizarFormulario_() {
  const id = propiedad_('FORM_ID');
  if (!id) return;
  const datos = leerDatos_();
  const form = FormApp.openById(id);
  const item = form.getItems(FormApp.ItemType.LIST).find((x) => x.getTitle() === CAMPOS_FORMULARIO.partido);
  if (!item) return;
  const habil = jornadaHabilitada(datos.calendario, datos.partidos);
  const pendientes = habil ? partidosPendientes(datos.calendario, datos.partidos, habil).map(etiquetaPartido) : [];
  if (pendientes.length) {
    item.asListItem().setChoiceValues(pendientes);
    form.setAcceptingResponses(true);
  } else {
    form.setAcceptingResponses(false); // torneo terminado
  }
}
