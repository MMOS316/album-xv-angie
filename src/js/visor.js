// =========================================================
// VISOR · una foto en grande con sus reacciones (pantalla 06)
// Se pasa de una foto a otra deslizando o con las flechas del teclado.
// =========================================================
(function () {
  const { $ } = PLUS;
  const V = (window.VISOR = {});
  let lista = [], i = 0, abierto = false;

  V.abrir = (items, indice) => {
    lista = items; i = indice || 0; abierto = true;
    $('#visor').classList.remove('oculto');
    document.body.style.overflow = 'hidden';
    pintar();
    $('#visorCerrar').focus({ preventScroll: true });
  };
  V.cerrar = () => {
    abierto = false;
    pararVideo();
    $('#visor').classList.add('oculto');
    document.body.style.overflow = '';
  };
  V.actual = () => (abierto ? lista[i] : null);

  function pintar() {
    const it = lista[i];
    if (!it) return;
    PLUS.foto($('#visorImg'), it.id, 1200);
    $('#visorFondo').style.backgroundImage = 'url("' + PLUS.urlFoto(it.id, 600) + '")';
    $('#visorPlay').classList.toggle('oculto', !it.video);
    pararVideo();
    $('#visorContador').textContent = (i + 1) + ' / ' + lista.length;
    const titulo = $('#visorTitulo');
    titulo.textContent = it.pie || I18N.t('visorTitulo');
    titulo.classList.toggle('largo', (it.pie || '').length > 22);
    $('#visorPie').textContent = it.invitado ? I18N.t('por', { nombre: it.invitado }) : '✨';
    $('#visorPor').textContent = '';   // la hora solo se ve en el panel
    pintarReacciones();
  }

  // Videos: al tocar ▶ se carga el reproductor de Google Drive dentro de la polaroid
  function pararVideo() {
    const f = $('#visorVideo');
    if (f.getAttribute('src')) f.removeAttribute('src');
    $('#reproductor').classList.add('oculto');
  }
  $('#visorPlay').onclick = (e) => {
    e.stopPropagation();
    const it = lista[i]; if (!it || !it.video) return;
    const f = $('#visorVideo');
    f.src = 'https://drive.google.com/file/d/' + encodeURIComponent(it.id) + '/preview';
    $('#reproductor').classList.remove('oculto');
  };
  $('#reproductorCerrar').onclick = (e) => { e.stopPropagation(); pararVideo(); $('#visorPlay').focus({ preventScroll: true }); };

  function pintarReacciones() {
    const it = lista[i], c = $('#visorReac');
    c.innerHTML = '';
    for (const e of REAC.lista) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'reac' + (REAC.esMia(it.id, e) ? ' activa' : '');
      b.dataset.e = e;
      const n = (REAC.conteos[it.id] || {})[e] || 0;
      b.textContent = e + ' ' + n;
      b.setAttribute('aria-label', REAC.nombre(e) + ' · ' + n);
      b.setAttribute('aria-pressed', REAC.esMia(it.id, e));
      b.onclick = () => {
        if (!REAC.esMia(it.id, e)) { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); }
        REAC.alternar(it.id, e);
      };
      c.appendChild(b);
    }
  }

  function pasar(d) {
    if (lista.length < 2) return;
    const hoja = document.querySelector('.visor__hoja');
    hoja.classList.add(d > 0 ? 'sale-izq' : 'sale-der');
    setTimeout(() => {
      i = (i + d + lista.length) % lista.length;
      pintar();
      hoja.classList.remove('sale-izq', 'sale-der');
    }, 260);
  }
  V.pasar = pasar;

  // deslizar con el dedo
  let x0 = null;
  $('#visorEscena').addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  $('#visorEscena').addEventListener('pointerup', (e) => {
    if (x0 == null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) pasar(dx < 0 ? 1 : -1);
  });

  $('#visorCerrar').onclick = V.cerrar;
  document.addEventListener('keydown', (e) => {
    if (!abierto) return;
    if (e.key === 'Escape') { if (!$('#reproductor').classList.contains('oculto')) pararVideo(); else V.cerrar(); return; }
    if (e.key === 'ArrowRight') pasar(1);
    if (e.key === 'ArrowLeft') pasar(-1);
  });
  document.addEventListener('reaccion', (e) => { if (abierto && lista[i] && e.detail.id === lista[i].id) pintarReacciones(); });
  document.addEventListener('idioma', () => { if (abierto) pintar(); });
})();
