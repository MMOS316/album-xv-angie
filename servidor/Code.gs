/**
 * ÁLBUM DE EVENTOS · SERVIDOR (Google Apps Script)
 * Recibe las fotos de los invitados y las guarda en tu Google Drive.
 * La página que ven los invitados vive en Netlify y habla con este script.
 *
 * Instalación (una sola vez por evento):
 *  1) Cambia los datos de EVENTO (sobre todo claveAdmin).
 *  2) Ejecuta configurar() y acepta los permisos.
 *  3) Implementar > Nueva implementación > Aplicación web
 *       Ejecutar como: Yo   ·   Quién tiene acceso: Cualquier usuario
 *  4) Copia la URL (termina en /exec) y pégala en config.js de la página.
 */

// ========================= CONFIGURACIÓN DEL EVENTO =========================
const EVENTO = {
  nombre: 'Angie',                           // nombre de la festejada
  titulo: 'Mis XV Años',
  fecha: '2 de enero de 2027',               // texto libre (respaldo)
  fechaEvento: '2027-01-02',                 // AAAA-MM-DD: se muestra en español o inglés según el invitado
  mensaje: 'Comparte las fotos y videos que tomes esta noche',
  mensajeEn: 'Share the photos and videos you take tonight',
  dedicatoria: {                             // la frase de arriba del álbum
    texto: 'Gracias por acompañarme en una de las noches más bonitas de mi vida',
    textoEn: 'Thank you for joining me on one of the most beautiful nights of my life',
    autor: 'Angie',
  },

  colores: {
    principal: '#078792',                    // turquesa (diseño de Figma)
    fondo: '#063f48',                        // turquesa oscuro
    texto: '#ffffff',
  },

  // Fotos en vivo: true = el álbum muestra las fotos desde la fiesta.
  // false = modo cámara desechable: el álbum se queda "en revelado" hasta revelarDesde.
  // Aunque esté en vivo, puedes enseñar la pantalla de revelado con album.html?demo=revelado
  fotosEnVivo: true,
  revelarDesde: '2027-01-03T12:00',          // formato 'AAAA-MM-DDTHH:MM'

  reacciones: ['❤️', '😂', '🔥'],

  // Botón "Ver álbum" (foto principal + cuadrícula) en la pantalla de momentos (también se prende y apaga desde el panel)
  mostrarTodas: true,

  // Las frases de arriba del álbum: la dedicatoria y los mensajes del libro de visitas.
  // true = los mensajes salen en el álbum (puedes ocultar los que quieras desde el panel)
  mensajesEnAlbum: true,

  aprobarAntes: false,     // true = ninguna foto sale en el álbum ni en el proyector hasta que la apruebes
  calidadOriginal: false,  // false = las fotos se optimizan (~2048 px, se ven perfectas y ocupan 5 veces menos)
  maxVideoMB: 30,

  musica: {               // usa SOLO una de las tres
    spotify: '',           // link de una playlist, álbum o canción de Spotify (open.spotify.com/playlist/...)
    youtubePlaylist: 'PLC5NpGQvIRHQ',   // ID de una playlist no listada de YouTube (lo que va después de list=)
    mp3: '',               // o el link directo a un .mp3 (por ejemplo, uno subido a Netlify)
  },

  links: [                 // botones útiles en la página de invitados (borra los que no uses)
    { texto: '⛪ Misa · 5:00 p.m. · Parroquia del Purísimo Corazón de María', url: 'https://www.google.com/maps/search/?api=1&query=Parroquia+del+Pur%C3%ADsimo+Coraz%C3%B3n+de+Mar%C3%ADa+Gabriel+Mancera+415+Del+Valle+CDMX' },
    { texto: '🎉 Fiesta · 7:00 p.m. · Salón Vendome', url: 'https://www.google.com/maps/search/?api=1&query=Sal%C3%B3n+Vendome+Av+Cuauht%C3%A9moc+1438+Benito+Ju%C3%A1rez+CDMX' },
  ],

  claveAdmin: 'Angie123',           // para el panel y el proyector. ¡Cámbiala!
  nombreCarpeta: 'Fotos XV Angie',
};
// ===========================================================================

const CACHE_SEG = 15;
const COLS = ['id', 'fecha', 'invitado', 'pie', 'tipo', 'estado'];  // hoja "Fotos"

// ------------------------------- Entradas -------------------------------
function doGet(e) {
  return responder_(() => {
    const accion = (e.parameter && e.parameter.accion) || 'evento';
    if (accion === 'evento') return { evento: eventoPublico_() };
    if (accion === 'lista') return listaPublica_();
    throw new Error('Acción desconocida');
  });
}

function doPost(e) {
  return responder_(() => {
    const d = JSON.parse((e.postData && e.postData.contents) || '{}');
    switch (d.accion) {
      case 'subir': return subir_(d);
      case 'mensaje': return guardarMensaje_(d);
      case 'proyector': validarClave_(d.clave); return { archivos: filas_().filter(f => f.estado === 'visible').map(publico_), reacciones: conteos_() };
      case 'admin': validarClave_(d.clave); return datosAdmin_();
      case 'moderar': validarClave_(d.clave); return moderar_(d.id, d.estado);
      case 'moderarMensaje': validarClave_(d.clave); return moderarMensaje_(d.id, d.estado);
      case 'borrar': validarClave_(d.clave); return borrar_(d.id);
      case 'subirFondo': validarClave_(d.clave); return subirFondo_(d);
      case 'borrarMensaje': validarClave_(d.clave); return borrarMensaje_(d.id);
      case 'reaccionar': return reaccionar_(d);
      case 'ajuste': validarClave_(d.clave); return guardarAjuste_(d.nombre, d.valor);
      default: throw new Error('Acción desconocida');
    }
  });
}

function responder_(fn) {
  let salida;
  try { salida = Object.assign({ ok: true }, fn()); }
  catch (err) { salida = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(salida)).setMimeType(ContentService.MimeType.JSON);
}

// ------------------------------ Configuración ------------------------------
/** Ejecútala una vez. Crea la carpeta en Drive y la hoja donde se anotan fotos y mensajes. */
function configurar() {
  const props = PropertiesService.getScriptProperties();
  let carpeta = null;
  try { carpeta = DriveApp.getFolderById(props.getProperty('CARPETA_ID')); } catch (err) {}
  if (!carpeta) {
    carpeta = DriveApp.createFolder(EVENTO.nombreCarpeta);
    props.setProperty('CARPETA_ID', carpeta.getId());
  }
  let libro = null;
  try { libro = SpreadsheetApp.openById(props.getProperty('HOJA_ID')); } catch (err) {}
  if (!libro) {
    libro = SpreadsheetApp.create('Registro · ' + EVENTO.nombreCarpeta);
    DriveApp.getFileById(libro.getId()).moveTo(carpeta);
    const fotos = libro.getSheets()[0].setName('Fotos');
    fotos.appendRow(COLS); fotos.setFrozenRows(1);
    props.setProperty('HOJA_ID', libro.getId());
  }
  ['Mensajes', 'Reacciones'].forEach(n => hoja_(n));   // las crea si faltan
  Logger.log('✅ Carpeta: ' + carpeta.getUrl());
  Logger.log('✅ Registro: ' + libro.getUrl());
}

function carpeta_() {
  const id = PropertiesService.getScriptProperties().getProperty('CARPETA_ID');
  if (!id) throw new Error('Falta configurar el evento (ejecuta configurar).');
  return DriveApp.getFolderById(id);
}
function hoja_(nombre) {
  const id = PropertiesService.getScriptProperties().getProperty('HOJA_ID');
  if (!id) throw new Error('Falta configurar el evento (ejecuta configurar).');
  const libro = SpreadsheetApp.openById(id);
  let h = libro.getSheetByName(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.appendRow(ENCABEZADOS[nombre] || []); h.setFrozenRows(1);
  }
  return h;
}
const ENCABEZADOS = {
  Fotos: COLS,
  Mensajes: ['fecha', 'invitado', 'mensaje', 'estado'],
  Reacciones: ['clave', 'foto', 'persona', 'emoji', 'activo', 'fecha'],
};
function validarClave_(clave) {
  if (!clave || clave !== EVENTO.claveAdmin) throw new Error('Clave incorrecta');
}
function limpiar_(t, max) {
  return String(t || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);
}
function revelado_() {
  if (EVENTO.fotosEnVivo || !EVENTO.revelarDesde) return true;
  const r = new Date(EVENTO.revelarDesde);
  return isNaN(r) || new Date() >= r;
}

function eventoPublico_() {
  const r = EVENTO.revelarDesde ? new Date(EVENTO.revelarDesde) : null;
  return {
    nombre: EVENTO.nombre, titulo: EVENTO.titulo, fecha: EVENTO.fecha, fechaEvento: EVENTO.fechaEvento,
    mensaje: EVENTO.mensaje, mensajeEn: EVENTO.mensajeEn,
    dedicatoria: EVENTO.dedicatoria, colores: EVENTO.colores, calidadOriginal: EVENTO.calidadOriginal,
    maxVideoMB: EVENTO.maxVideoMB, musica: EVENTO.musica,
    links: EVENTO.links.filter(l => l.url),
    revelado: revelado_(), enVivo: !!EVENTO.fotosEnVivo, revelarDesde: r && !isNaN(r) ? r.getTime() : null,
    reacciones: EVENTO.reacciones,
    mostrarTodas: ajuste_('mostrarTodas', EVENTO.mostrarTodas),
    fotoPrincipal: ajuste_('fotoPrincipal', ''),
    fondoMomentos: ajuste_('fondoMomentos', ''),
    opacidadFondo: ajuste_('opacidadFondo', 85),
  };
}

// --------------------------------- Fotos ---------------------------------
function subir_(d) {
  if (!d.base64 || !d.tipo) throw new Error('Archivo vacío');
  const tipo = String(d.tipo);
  const esImagen = tipo.indexOf('image/') === 0, esVideo = tipo.indexOf('video/') === 0;
  if (!esImagen && !esVideo) throw new Error('Solo se aceptan fotos y videos');

  const bytes = Utilities.base64Decode(d.base64);
  const mb = bytes.length / 1048576;
  if (esVideo && mb > EVENTO.maxVideoMB) throw new Error('El video pesa más de ' + EVENTO.maxVideoMB + ' MB');
  if (esImagen && mb > 25) throw new Error('La foto es demasiado grande');

  const invitado = limpiar_(d.invitado, 40);
  const pie = limpiar_(d.pie, 50);
  const original = limpiar_(d.nombre, 80).replace(/[\\/:*?"|]/g, '');
  const ext = original.indexOf('.') > -1 ? original.split('.').pop().slice(0, 5) : (esImagen ? 'jpg' : 'mp4');
  const ahora = new Date();
  const nombre = Utilities.formatDate(ahora, Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss') +
    ' - ' + (invitado || 'Invitado').replace(/[\\/:*?"|]/g, '') + ' - ' + Utilities.getUuid().slice(0, 6) + '.' + ext;

  const archivo = carpeta_().createFile(Utilities.newBlob(bytes, tipo, nombre));
  try { archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (err) {}
  if (invitado || pie) archivo.setDescription([invitado, pie].filter(String).join(' · '));

  const estado = EVENTO.aprobarAntes ? 'pendiente' : 'visible';
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { hoja_('Fotos').appendRow([archivo.getId(), ahora, invitado, pie, esVideo ? 'video' : 'foto', estado]); }
  finally { lock.releaseLock(); }
  CacheService.getScriptCache().remove('lista');
  return { id: archivo.getId(), estado: estado };
}

function filas_() {
  const h = hoja_('Fotos');
  const n = h.getLastRow() - 1;
  if (n < 1) return [];
  return h.getRange(2, 1, n, COLS.length).getValues()
    .filter(r => r[0])
    .map(r => ({ id: String(r[0]), t: new Date(r[1]).getTime(), invitado: r[2], pie: r[3], video: r[4] === 'video', estado: r[5] }))
    .sort((a, b) => b.t - a.t);
}
function publico_(f) { return { id: f.id, t: f.t, invitado: f.invitado, pie: f.pie, video: f.video }; }

function listaPublica_() {
  if (!revelado_()) return { revelado: false, revelarDesde: new Date(EVENTO.revelarDesde).getTime() };
  const cache = CacheService.getScriptCache();
  const guardado = cache.get('lista');
  if (guardado) return Object.assign(JSON.parse(guardado), { reacciones: conteos_(), frases: frasesPublicas_() });
  const archivos = filas_().filter(f => f.estado === 'visible').map(publico_);
  const res = { revelado: true, total: archivos.length, archivos: archivos };
  try { cache.put('lista', JSON.stringify(res), CACHE_SEG); } catch (err) { /* lista muy grande para caché */ }
  return Object.assign({}, res, { reacciones: conteos_(), frases: frasesPublicas_() });
}

function moderar_(id, estado) {
  if (['visible', 'oculta'].indexOf(estado) < 0) throw new Error('Estado inválido');
  const h = hoja_('Fotos');
  const celda = h.getRange('A:A').createTextFinder(String(id)).matchEntireCell(true).findNext();
  if (!celda) throw new Error('No encontré esa foto');
  h.getRange(celda.getRow(), COLS.indexOf('estado') + 1).setValue(estado);
  CacheService.getScriptCache().remove('lista');
  return { id: id, estado: estado };
}

// Borra una foto o video: el archivo va a la papelera de Drive (se puede recuperar 30 días)
// y desaparece del álbum, del proyector y del panel.
function borrar_(id) {
  id = String(id || '');
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(id)) throw new Error('Datos inválidos');
  const h = hoja_('Fotos');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const celda = h.getRange('A:A').createTextFinder(id).matchEntireCell(true).findNext();
    if (!celda) throw new Error('No encontré esa foto');
    try { DriveApp.getFileById(id).setTrashed(true); } catch (err) { /* ya no estaba en Drive */ }
    h.deleteRow(celda.getRow());
  } finally { lock.releaseLock(); }
  if (ajuste_('fotoPrincipal', '') === id) guardarAjuste_('fotoPrincipal', '');
  CacheService.getScriptCache().removeAll(['lista', 'reac']);
  return { id: id, borrada: true };
}

// Foto de fondo del tablero de momentos: se guarda en Drive pero no sale en el álbum
function subirFondo_(d) {
  const r = subir_(Object.assign({}, d, { invitado: 'Fondo', pie: '' }));
  const h = hoja_('Fotos');
  const celda = h.getRange('A:A').createTextFinder(r.id).matchEntireCell(true).findNext();
  if (celda) h.getRange(celda.getRow(), COLS.indexOf('estado') + 1).setValue('fondo');
  CacheService.getScriptCache().remove('lista');
  guardarAjuste_('fondoMomentos', r.id);
  return { id: r.id };
}

// ------------------------------ Ajustes del panel ------------------------------
const AJUSTES_PERMITIDOS = ['mostrarTodas', 'fotoPrincipal', 'fondoMomentos', 'opacidadFondo'];
function ajustes_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('AJUSTES') || '{}'); } catch (err) { return {}; }
}
function ajuste_(nombre, porDefecto) {
  const a = ajustes_();
  return Object.prototype.hasOwnProperty.call(a, nombre) ? a[nombre] : porDefecto;
}
function guardarAjuste_(nombre, valor) {
  if (AJUSTES_PERMITIDOS.indexOf(nombre) < 0) throw new Error('Ajuste inválido');
  const a = ajustes_();
  if (nombre === 'opacidadFondo') a[nombre] = Math.max(10, Math.min(100, Math.round(Number(valor) || 85)));   // qué tanto se ve la foto de fondo (%)
  else a[nombre] = (nombre === 'fotoPrincipal' || nombre === 'fondoMomentos') ? String(valor || '').replace(/[^\w-]/g, '').slice(0, 80) : !!valor;
  PropertiesService.getScriptProperties().setProperty('AJUSTES', JSON.stringify(a));
  return { nombre: nombre, valor: a[nombre] };
}

// ------------------------------ Libro de visitas ------------------------------
function guardarMensaje_(d) {
  const mensaje = limpiar_(d.mensaje, 600);
  if (!mensaje) throw new Error('Escribe un mensaje');
  hoja_('Mensajes').appendRow([new Date(), limpiar_(d.invitado, 40), mensaje, 'visible']);
  CacheService.getScriptCache().remove('frases');
  return {};
}

// El id de cada mensaje es su número de fila (la hoja solo crece)
function mensajes_() {
  const m = hoja_('Mensajes');
  const n = m.getLastRow() - 1;
  if (n < 1) return [];
  return m.getRange(2, 1, n, 4).getValues()
    .map((r, i) => ({ id: i + 2, t: new Date(r[0]).getTime(), invitado: r[1], mensaje: String(r[2]), estado: r[3] || 'visible' }))
    .filter(x => x.mensaje && x.estado !== 'borrada')
    .reverse();
}

function frasesPublicas_() {
  if (!EVENTO.mensajesEnAlbum) return [];
  const cache = CacheService.getScriptCache();
  const g = cache.get('frases');
  if (g) return JSON.parse(g);
  const frases = mensajes_().filter(x => x.estado === 'visible').slice(0, 80)
    .map(x => ({ id: x.id, texto: x.mensaje, autor: x.invitado }));
  try { cache.put('frases', JSON.stringify(frases), 30); } catch (err) {}
  return frases;
}

// Los mensajes se marcan como borrados (no se quita la fila, porque su número es su id)
function borrarMensaje_(id) {
  const fila = Number(id);
  const h = hoja_('Mensajes');
  if (!(fila >= 2 && fila <= h.getLastRow())) throw new Error('No encontré ese mensaje');
  h.getRange(fila, 4).setValue('borrada');
  CacheService.getScriptCache().remove('frases');
  return { id: fila, borrada: true };
}

function moderarMensaje_(id, estado) {
  if (['visible', 'oculta'].indexOf(estado) < 0) throw new Error('Estado inválido');
  const fila = Number(id);
  const h = hoja_('Mensajes');
  if (!(fila >= 2 && fila <= h.getLastRow())) throw new Error('No encontré ese mensaje');
  h.getRange(fila, 4).setValue(estado);
  CacheService.getScriptCache().remove('frases');
  return { id: fila, estado: estado };
}

// --------------------------------- Reacciones ---------------------------------
// Una fila por (foto, persona, emoji). "activo" se marca o desmarca: así reintentar no duplica.
function reaccionar_(d) {
  const foto = String(d.foto || ''), persona = String(d.persona || ''), emoji = String(d.emoji || '');
  if (EVENTO.reacciones.indexOf(emoji) < 0) throw new Error('Reacción inválida');
  if (!/^[A-Za-z0-9_-]{10,60}$/.test(foto) || !/^[a-z0-9]{12,40}$/.test(persona)) throw new Error('Datos inválidos');
  const activo = !!d.activo;
  const clave = foto + '|' + persona + '|' + emoji;
  const h = hoja_('Reacciones');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const celda = h.getRange('A:A').createTextFinder(clave).matchEntireCell(true).findNext();
    if (celda) h.getRange(celda.getRow(), 5, 1, 2).setValues([[activo, new Date()]]);
    else if (activo) h.appendRow([clave, foto, persona, emoji, true, new Date()]);
    if (activo) {   // una sola reacción por persona: se apagan las otras de esa foto
      EVENTO.reacciones.filter(x => x !== emoji).forEach(x => {
        const otra = h.getRange('A:A').createTextFinder(foto + '|' + persona + '|' + x).matchEntireCell(true).findNext();
        if (otra) h.getRange(otra.getRow(), 5, 1, 2).setValues([[false, new Date()]]);
      });
    }
  } finally { lock.releaseLock(); }
  CacheService.getScriptCache().remove('reac');
  const todos = conteos_();
  return { foto: foto, conteo: todos[foto] || {} };
}

// { idFoto: { '❤️': 3, '🔥': 1 } }
function conteos_() {
  const cache = CacheService.getScriptCache();
  const g = cache.get('reac');
  if (g) return JSON.parse(g);
  const h = hoja_('Reacciones');
  const n = h.getLastRow() - 1;
  const res = {};
  if (n > 0) {
    h.getRange(2, 2, n, 4).getValues().forEach(r => {
      if (r[3] !== true) return;
      const c = res[r[0]] = res[r[0]] || {};
      c[r[2]] = (c[r[2]] || 0) + 1;
    });
  }
  try { cache.put('reac', JSON.stringify(res), 10); } catch (err) {}
  return res;
}

function datosAdmin_() {
  return {
    archivos: filas_().filter(f => f.estado !== 'fondo'),
    mensajes: mensajes_(),
    reacciones: conteos_(),
    carpetaUrl: carpeta_().getUrl(),
    hojaUrl: SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('HOJA_ID')).getUrl(),
    evento: eventoPublico_(),
  };
}
