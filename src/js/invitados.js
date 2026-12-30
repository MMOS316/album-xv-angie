// =========================================================
// INVITADOS · flujo para subir fotos
// 01 inicio → 02 revisa tus fotos → 02A/02B subiendo → 02C ¡listo!
// =========================================================
(function () {
  const { $, $$ } = PLUS;
  const MAX = 4;     // fotos por tanda (para que suban rápido)
  let EV = null;
  let seleccion = [];          // [{ file, url, pie }]
  let origen = 'camara';       // 'camara' | 'galeria'
  let ultimos = [];            // resultados de la última subida

  const pasos = ['pasoInicio', 'pasoRevisa', 'pasoSubida', 'pasoListo'];
  function mostrar(paso) {
    pasos.forEach((id) => $('#' + id).classList.toggle('oculto', id !== paso));
    // mientras sube, solo se ve su tarjeta
    const enInicio = paso === 'pasoInicio';
    $('#tarjetaAlbum').classList.toggle('oculto', !enInicio);
    $('#libro').classList.toggle('oculto', !enInicio);
    if (!enInicio) $('#' + paso).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const nombreInvitado = () => $('#invitado').value.trim();

  // ---------- 02 · Revisa tus fotos ----------
  function agregar(files, desde) {
    if (!files.length) return;
    if (!seleccion.length) origen = desde;
    const espacio = MAX - seleccion.length;
    if (files.length > espacio) PLUS.toast(I18N.t('maxFotos', { n: MAX }));
    for (const file of files.slice(0, Math.max(0, espacio))) {
      seleccion.push({ file, url: FOTOS.esVideo(file) ? '' : URL.createObjectURL(file), pie: '' });
    }
    pintarRevisa();
    mostrar('pasoRevisa');
  }

  function pintarRevisa() {
    const n = seleccion.length;
    $('#revisaSub').textContent = I18N.t('revisaSub', { n });
    $('#bAgregar').classList.toggle('oculto', n >= MAX);   // ya no caben más en esta tanda
    $('#bSubir').textContent = I18N.t('subirN', { n });
    const lista = $('#revisaLista');
    lista.innerHTML = '';
    seleccion.forEach((it, i) => {
      const fila = $('#tplFotoFila').content.firstElementChild.cloneNode(true);
      const mini = $('.foto-fila__mini', fila);
      if (it.url) mini.src = it.url;
      else { const v = document.createElement('div'); v.className = 'foto-fila__mini foto-fila__video'; v.textContent = I18N.t('video'); mini.replaceWith(v); }
      $('.foto-fila__etq', fila).textContent = I18N.t(it.url ? 'fotoN' : 'videoN', { n: i + 1 });
      const campo = $('.foto-fila__campo', fila);
      campo.placeholder = I18N.t('mensajitoPh');
      campo.value = it.pie;
      const cuenta = $('.foto-fila__cuenta', fila);
      const contar = () => { cuenta.textContent = campo.value.length + ' / 50'; cuenta.classList.toggle('lleno', campo.value.length >= 50); };
      contar();
      campo.addEventListener('input', () => { it.pie = campo.value; contar(); });
      const quitar = $('.foto-fila__quitar', fila);
      quitar.setAttribute('aria-label', I18N.t('quitarFoto'));
      quitar.onclick = () => {
        if (it.url) URL.revokeObjectURL(it.url);
        seleccion.splice(i, 1);
        if (seleccion.length) pintarRevisa(); else mostrar('pasoInicio');
      };
      lista.appendChild(fila);
    });
  }

  // ---------- 02A / 02B · Subiendo ----------
  let ultimoAvance = 0;
  function pintarSubida(avance, info) {
    const n = info.n;
    $('#subidaTitulo').textContent = I18N.t('subiendoTitulo', { n });
    $('#subidaOrigen').textContent = I18N.t(origen === 'camara' ? 'desdeCamara' : 'desdeGaleria');
    $$('.subida__opcion').forEach((o) => o.classList.toggle('elegida', o.dataset.origen === origen));
    $('#cabinaIcono').src = origen === 'camara' ? 'img/camara.svg' : 'img/galeria.svg';
    const pct = Math.round(avance * 100);
    $('#pasoSubida').style.setProperty('--avance', avance);
    $('#porcentaje').textContent = pct + '%';
    const fase = avance >= 1 ? 'lista' : info.fase === 'preparando' && avance < 0.05 ? 'preparando' : 'subiendo';
    $('#subidaEstado').textContent = I18N.t(fase, { n });
    const it = info.item;
    if (it) {
      const mini = $('#archivoMini');
      if (it.url) { mini.src = it.url; mini.classList.remove('oculto'); } else mini.classList.add('oculto');
      $('#archivoNombre').textContent = FOTOS.esVideo(it.file) ? I18N.t('video') + ' · ' + it.file.name
        : I18N.t(origen === 'camara' ? 'fotoReciente' : 'fotoGaleria');
      $('#archivoNum').textContent = I18N.t('fotoDeN', { i: info.i + 1, n });
    }
    if (avance >= 1 && ultimoAvance < 1) {
      // destello y "clic" de cámara, como si tomaran la foto
      const f = $('#flash'); f.classList.remove('dispara'); void f.offsetWidth; f.classList.add('dispara');
      SONIDO.obturador();
      if (navigator.vibrate) navigator.vibrate(40);
    }
    ultimoAvance = avance;
  }

  // Mientras sube: la pantalla no se apaga y, si intentan salir, el navegador pregunta antes
  let subiendo = false, candado = null;
  const avisoSalir = (e) => { if (subiendo) { e.preventDefault(); e.returnValue = ''; } };
  window.addEventListener('beforeunload', avisoSalir);
  async function pantallaEncendida(si) {
    try {
      if (si && 'wakeLock' in navigator) candado = await navigator.wakeLock.request('screen');
      else if (!si && candado) { await candado.release(); candado = null; }
    } catch (e) { /* el navegador no lo permite: no pasa nada */ }
  }
  document.addEventListener('visibilitychange', () => { if (subiendo && !document.hidden) pantallaEncendida(true); });

  async function subir(items) {
    ultimoAvance = 0;
    subiendo = true; pantallaEncendida(true);
    mostrar('pasoSubida');
    pintarSubida(0, { i: 0, n: items.length, fase: 'preparando', item: items[0] });
    const res = await SUBIDA.ejecutar(items, {
      invitado: nombreInvitado(),
      calidadOriginal: EV && EV.calidadOriginal,
      maxVideoMB: (EV && EV.maxVideoMB) || 30,
      alAvanzar: pintarSubida,
    });
    subiendo = false; pantallaEncendida(false);
    await PLUS.esperar(900);
    terminar(res);
  }

  // ---------- 02C · ¡Listo! ----------
  function terminar(res) {
    ultimos = res;
    const ok = res.filter((r) => r.ok), mal = res.filter((r) => !r.ok);
    if (!ok.length) {
      PLUS.toast(mal[0] && /MB/.test(mal[0].error) ? mal[0].error : I18N.t('ningunaSubio'));
      seleccion = mal.map((r) => r.item);
      pintarRevisa();
      mostrar('pasoRevisa');
      return;
    }
    pintarListo();
    mostrar('pasoListo');
    // las que sí subieron ya no se necesitan
    ok.forEach((r) => r.item.url && setTimeout(() => URL.revokeObjectURL(r.item.url), 60000));
    seleccion = mal.map((r) => r.item);
  }

  function pintarListo() {
    const ok = ultimos.filter((r) => r.ok), mal = ultimos.filter((r) => !r.ok);
    $('#listoTexto').textContent = I18N.t('listoTexto', { n: ok.length, nombre: EV ? EV.nombre : '' });
    const fotos = $('#listoFotos');
    fotos.innerHTML = '';
    ok.filter((r) => r.item.url).slice(0, 3).forEach((r) => { const im = document.createElement('img'); im.onerror = () => im.remove(); im.src = r.item.url; im.alt = ''; fotos.appendChild(im); });
    $('#listoParcial').classList.toggle('oculto', !mal.length);
    $('#bReintentar').classList.toggle('oculto', !mal.length);
    $('#bVerAlbum').classList.toggle('oculto', !!mal.length);
    if (mal.length) $('#listoParcial').textContent = I18N.t('listoParcial', { ok: ok.length, n: ultimos.length });
  }

  // ---------- Botones ----------
  // Botón redondo: cámara para foto · píldora: cámara para video (Android no deja las dos en un mismo botón)
  // En iPhone/iPad un solo botón abre la cámara con Foto y Video; en Android van separados
  const esIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (esIOS) {
    $('#fCamara').setAttribute('accept', 'image/*,video/*');
    const etq = $('#bCamara span[data-i18n]');
    etq.dataset.i18n = 'tomaFotoVideo'; etq.textContent = I18N.t('tomaFotoVideo');
    $('#bVideo').classList.add('oculto');
  }
  $('#bCamara').onclick = () => $('#fCamara').click();
  $('#bVideo').onclick = () => $('#fVideo').click();
  $('#bGaleria').onclick = () => $('#fGaleria').click();
  $('#bAgregar').onclick = () => $('#fGaleria').click();
  for (const [id, desde] of [['#fCamara', 'camara'], ['#fVideo', 'camara'], ['#fGaleria', 'galeria']]) {
    $(id).addEventListener('change', (e) => { agregar([...e.target.files], desde); e.target.value = ''; });
  }
  $('#bSubir').onclick = () => { SONIDO.preparar(); if (seleccion.length) subir(seleccion.slice()); };
  $('#bReintentar').onclick = () => { SONIDO.preparar(); if (seleccion.length) subir(seleccion.slice()); };
  $('#bOtra').onclick = () => { seleccion = []; mostrar('pasoInicio'); $('#fCamara').click(); };

  // El nombre se escribe una vez y el celular lo recuerda (también firma los mensajes)
  $('#invitado').value = PLUS.cargar('invitado') || '';
  $('#invitado').addEventListener('input', (e) => {
    PLUS.guardar('invitado', e.target.value.trim());
    document.dispatchEvent(new CustomEvent('nombre'));
  });

  // ---------- Textos que dependen del evento o del idioma ----------
  function pintarNota() {
    if (!EV) return;
    const nota = $('#notaAlbum');
    if (EV.revelado || EV.enVivo || !EV.revelarDesde) nota.textContent = I18N.t('notaEnVivo');
    else nota.textContent = I18N.t('notaRevelado', { fecha: PLUS.fechaLarga(EV.revelarDesde) });
  }
  document.addEventListener('idioma', () => {
    PLUS.pintarEvento(EV);
    pintarNota();
    if (seleccion.length && !$('#pasoRevisa').classList.contains('oculto')) pintarRevisa();
    if (!$('#pasoListo').classList.contains('oculto')) pintarListo();
  });

  // ---------- Inicio ----------
  PLUS.enlazar();
  (async () => {
    const aviso = $('#aviso');
    if (!PLUS.configurado) { aviso.textContent = I18N.t('errConfig'); aviso.classList.remove('oculto'); return; }
    try { EV = await PLUS.evento(); }
    catch (e) { aviso.textContent = I18N.t('errConexion'); aviso.classList.remove('oculto'); return; }
    PLUS.tema(EV);
    I18N.vars.nombre = EV.nombre;
    I18N.aplicar();
    PLUS.pintarEvento(EV);
    pintarNota();
    if (window.LIBRO) LIBRO.iniciar(EV);
  })();
})();
