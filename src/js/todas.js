// =========================================================
// VER EL ÁLBUM · foto principal en círculo + cuadrícula al azar (pantalla 05B)
// =========================================================
(function () {
  const { $ } = PLUS;
  let EV = null, fotos = [];

  // Las demás fotos salen revueltas cada vez que entras
  function revolver(lista) {
    const r = lista.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
    return r;
  }

  // La principal es la que eligieron en el panel; si aún no eligen, la más querida
  function elegirPrincipal() {
    if (!fotos.length) return null;
    const elegida = EV.fotoPrincipal && fotos.find((f) => f.id === EV.fotoPrincipal);
    if (elegida) return elegida;
    const total = (f) => Object.values(REAC.conteos[f.id] || {}).reduce((a, b) => a + b, 0);
    return fotos.filter((f) => !f.video).sort((p, q) => total(q) - total(p) || q.t - p.t)[0] || fotos[0];
  }

  let orden = null;
  function pintar() {
    $('#todasSub').textContent = I18N.t('todasSub', { n: fotos.length });
    $('#todasVacio').classList.toggle('oculto', fotos.length > 0);
    if (!orden) {
      const principal = elegirPrincipal();
      orden = principal ? [principal].concat(revolver(fotos.filter((f) => f !== principal))) : [];
    }
    const circulo = $('#principal');
    circulo.classList.toggle('oculto', !orden.length);
    if (orden.length) {
      PLUS.foto($('#principalImg'), orden[0].id, 700);
      circulo.setAttribute('aria-label', orden[0].pie || I18N.t('fotoN', { n: 1 }));
      circulo.onclick = () => VISOR.abrir(orden, 0);
    }
    const rejilla = $('#cuadricula');
    rejilla.innerHTML = '';
    orden.slice(1).forEach((it, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cuadricula__foto';
      b.setAttribute('aria-label', it.pie || it.invitado || I18N.t('fotoN', { n: k + 2 }));
      const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy';
      PLUS.foto(img, it.id, 400);
      b.appendChild(img);
      if (it.video) { const p = document.createElement('span'); p.className = 'cuadricula__play'; p.textContent = '▶'; b.appendChild(p); }
      b.onclick = () => VISOR.abrir(orden, k + 1);
      rejilla.appendChild(b);
    });
  }

  document.addEventListener('idioma', () => { PLUS.pintarEvento(EV); pintar(); });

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
    if (EV.reacciones && EV.reacciones.length) REAC.lista = EV.reacciones;
    MUSICA.iniciar(EV.musica);
    MUSICA.reproducir();   // si el navegador lo permite empieza sola; si no, con el botón ♫
    let res;
    try { res = await PLUS.reintentar(() => PLUS.get('lista'), 3); }
    catch (e) { aviso.textContent = I18N.t('errFotos'); aviso.classList.remove('oculto'); return; }
    if (!res.revelado) { location.replace(PLUS.link('album.html')); return; }
    fotos = res.archivos.map((a) => ({ id: a.id, t: a.t, video: a.video, invitado: a.invitado || '', pie: a.pie || '' })).sort((a, b) => a.t - b.t);
    REAC.actualizar(res.reacciones);
    pintar();
  })();
})();
