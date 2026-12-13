// =========================================================
// ÁLBUM · polaroids flotantes (05) o cuenta regresiva del revelado (04)
// Solo lectura: los textos, fechas y horas salen del servidor y nadie los edita.
// =========================================================
(function () {
  const { $, $$ } = PLUS;
  const tablero = $('#tablero');
  let EV = null, items = [], orden = [], pagina = 0, vista = 'tanda', flotando = true;
  let PAGINA = innerWidth < 640 ? 6 : 8;
  const pos = {}, vel = {};
  let zTop = 10;

  const mezclar = (a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

  // ---------- Datos ----------
  const aItem = (a) => ({ id: a.id, t: a.t, video: a.video, invitado: a.invitado || '', pie: a.pie || '' });
  const textoPie = (it) => it.pie || it.invitado || '✨';
  const textoLinea = (it) => (it.pie && it.invitado ? it.invitado : '');   // la hora solo se ve en el panel

  function visibles() {
    if (vista === 'queridas') return items.filter((it) => REAC.total(it.id) > 0).sort((a, b) => REAC.total(b.id) - REAC.total(a.id) || b.t - a.t);
    if (orden.length !== items.length) { orden = mezclar(items.slice()); pagina = 0; }
    if (pagina * PAGINA >= orden.length) pagina = 0;
    return orden.slice(pagina * PAGINA, pagina * PAGINA + PAGINA);
  }
  const listaVisor = () => (vista === 'queridas' ? visibles() : orden);

  // ---------- Pintar ----------
  function medidas() {
    const W = tablero.clientWidth;
    const pw = parseFloat(getComputedStyle(tablero).getPropertyValue('--pw')) || 150;
    return { W, pw, ph: pw * 1.4 };
  }

  function vacio(titulo, sub) {
    tablero.querySelector('.tablero__vacio')?.remove();
    if (!titulo) return;
    const d = document.createElement('div');
    d.className = 'tablero__vacio';
    d.textContent = titulo;
    const s = document.createElement('small'); s.textContent = sub; d.appendChild(s);
    tablero.appendChild(d);
  }

  function pintar() {
    $$('.polaroid', tablero).forEach((n) => n.remove());
    const vis = visibles();
    vis.forEach((it, k) => {
      const el = document.createElement('figure');
      el.className = 'polaroid';
      el.dataset.id = it.id;
      const img = document.createElement('img'); img.className = 'polaroid__foto'; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      PLUS.foto(img, it.id, 600);
      el.appendChild(img);
      if (it.video) { const p = document.createElement('span'); p.className = 'polaroid__play'; p.textContent = '▶'; el.appendChild(p); }
      const r = document.createElement('span'); r.className = 'polaroid__reac'; r.textContent = REAC.resumen(it.id); el.appendChild(r);
      const pie = document.createElement('p'); pie.className = 'polaroid__pie'; pie.textContent = textoPie(it); el.appendChild(pie);
      const ln = document.createElement('p'); ln.className = 'polaroid__linea'; ln.textContent = textoLinea(it); el.appendChild(ln);
      if (vista === 'queridas' && k < 3) { const l = document.createElement('span'); l.className = 'polaroid__lugar'; l.textContent = (k + 1) + '°'; el.appendChild(l); }
      tablero.appendChild(el);
      arrastrable(el, it);
    });
    $('#total').textContent = I18N.t('recuerdos', { n: items.length });
    $('#bQueridas').classList.toggle('activo', vista === 'queridas');
    $('#bVerMas').classList.toggle('oculto', vista !== 'tanda' || items.length <= PAGINA);
    if (!items.length) vacio(I18N.t('sinFotos'), I18N.t('sinFotosSub'));
    else if (vista === 'queridas' && !vis.length) vacio(I18N.t('sinReac'), I18N.t('sinReacSub'));
    else vacio('');
    acomodar(vista === 'queridas' ? 'rejilla' : 'suelto');
  }

  function acomodar(modo) {
    const { W, pw, ph } = medidas();
    let vis = visibles();
    if (modo === 'hora') vis = vis.slice().sort((a, b) => a.t - b.t);
    const PAD = W < 520 ? 12 : 22, gap = W < 520 ? 14 : 26;
    let cols = Math.max(1, Math.floor((W - PAD * 2 + gap) / (pw + gap)));
    if (modo === 'suelto' && W >= 520) cols = Math.min(cols, Math.max(2, Math.ceil(vis.length / 2)));
    if (W < 520) cols = 2;
    const celda = (W - PAD * 2) / cols;
    const ordenado = modo !== 'suelto';
    const H = tablero.clientHeight, filas = Math.max(1, Math.ceil(vis.length / cols));
    const paso = filas > 1 ? (H - ph - 34) / (filas - 1) : 0;   // todas caben en el tablero (se enciman si hace falta)
    vis.forEach((it, k) => {
      const col = k % cols, fila = Math.floor(k / cols);
      let x, y, r;
      if (ordenado) {
        x = PAD + col * celda + (celda - pw) / 2;
        y = PAD + 6 + fila * Math.min(ph + gap, paso);
        r = k % 2 ? 2 : -2;
      } else {
        // sueltas y encimadas, como en la pantalla 05
        x = PAD + col * celda + (celda - pw) / 2 + (Math.random() - 0.5) * Math.max(20, celda - pw + 16);
        y = 14 + fila * paso + (col % 2 ? 1 : -1) * Math.min(24, paso * 0.15) + (Math.random() - 0.5) * 20;
        r = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 4);
      }
      pos[it.id] = { x: x / W, y: Math.min(Math.max(14, y), H - ph - 20), r };
    });
    aplicar(true);
  }

  function aplicar(animar) {
    const { W, pw, ph } = medidas();
    const H = tablero.clientHeight;
    $$('.polaroid', tablero).forEach((el) => {
      const p = pos[el.dataset.id]; if (!p) return;
      if (animar) { el.classList.add('anim'); setTimeout(() => el.classList.remove('anim'), 750); }
      const x = Math.min(Math.max(p.x * W, 4), W - pw - 4);
      p.y = Math.min(Math.max(p.y, 4), H - ph - 12);
      el.style.transform = `translate(${x}px,${p.y}px) rotate(${p.r}deg)`;
    });
  }

  function arrastrable(el, it) {
    let sx, sy, ox, oy, movido, id;
    el.addEventListener('pointerdown', (e) => {
      if (e.button && e.button !== 0) return;
      id = e.pointerId; el.setPointerCapture(id);
      const { W } = medidas(); const p = pos[it.id];
      sx = e.clientX; sy = e.clientY; ox = p.x * W; oy = p.y; movido = false;
      el.style.zIndex = ++zTop;
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!movido && Math.hypot(dx, dy) < 6) return;
      if (!movido) { movido = true; el.classList.add('arrastrando'); }
      const { W, pw, ph } = medidas(); const p = pos[it.id];
      const x = Math.min(Math.max(ox + dx, 4), W - pw - 4);
      const y = Math.min(Math.max(oy + dy, 4), tablero.clientHeight - ph - 12);
      p.x = x / W; p.y = y;
      el.style.transform = `translate(${x}px,${y}px) rotate(${p.r * 0.3}deg) scale(1.05)`;
    });
    const fin = (e) => {
      if (e.pointerId !== id) return; id = null;
      el.classList.remove('arrastrando');
      if (movido) { pos[it.id].r = Math.random() * 10 - 5; aplicar(); }
      else { const l = listaVisor(); VISOR.abrir(l, Math.max(0, l.findIndex((x) => x.id === it.id))); }
    };
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointercancel', fin);
  }

  // Las polaroids flotan solitas (como en PlusAlbúm)
  let ultimo = performance.now();
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;   // sin vaivén si el celular pide menos movimiento
  function flotar(ahora) {
    const dt = Math.min(0.05, (ahora - ultimo) / 1000); ultimo = ahora;
    if (vista === 'tanda' && flotando && !quieto && !VISOR.actual()) {
      const { W, pw, ph } = medidas(), H = tablero.clientHeight;
      $$('.polaroid', tablero).forEach((el) => {
        if (el.classList.contains('arrastrando') || el.classList.contains('anim') || el.classList.contains('sale')) return;
        const id = el.dataset.id, p = pos[id]; if (!p) return;
        let v = vel[id];
        if (!v) { const a = Math.random() * Math.PI * 2, s = 14 + Math.random() * 10; v = vel[id] = { x: Math.cos(a) * s, y: Math.sin(a) * s, f: Math.random() * 6 }; }
        let x = p.x * W + v.x * dt, y = p.y + v.y * dt;
        if (x < 4) { x = 4; v.x = Math.abs(v.x); } if (x > W - pw - 4) { x = W - pw - 4; v.x = -Math.abs(v.x); }
        if (y < 14) { y = 14; v.y = Math.abs(v.y); } if (y > H - ph - 20) { y = H - ph - 20; v.y = -Math.abs(v.y); }
        p.x = x / W; p.y = y;
        const vaiven = Math.sin(ahora / 1800 + v.f);
        el.style.transform = `translate(${x}px,${y + vaiven * 6}px) rotate(${p.r + vaiven * 3.5}deg)`;
      });
    }
    requestAnimationFrame(flotar);
  }

  // Si cambia el tamaño de la pantalla (girar el celular), se reacomodan dentro del tablero
  let tRes;
  addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(() => { if (items.length) acomodar(vista === 'queridas' ? 'rejilla' : 'suelto'); }, 200); });

  // ---------- Botones ----------
  $('#bQueridas').onclick = () => { vista = vista === 'queridas' ? 'tanda' : 'queridas'; flotando = true; pintar(); };
  // Revolver: las mismas fotos cambian de lugar
  $('#bRevolver').onclick = () => {
    if (vista === 'queridas') { vista = 'tanda'; pintar(); return; }
    flotando = true;
    acomodar('suelto');
  };
  // Ver más: se van las que están y llegan otras que ya se tomaron (así el tablero no se satura)
  $('#bVerMas').onclick = () => {
    if (vista === 'queridas') vista = 'tanda';
    flotando = true;
    $$('.polaroid', tablero).forEach((el) => { el.classList.add('sale'); el.style.transform += ' translateY(40px) scale(.8)'; });
    setTimeout(() => { pagina++; pintar(); tablero.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 420);
  };
  $('#bHora').onclick = () => { flotando = false; acomodar('hora'); };
  let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => aplicar(), 120); });

  document.addEventListener('reaccion', (e) => {
    const el = tablero.querySelector(`.polaroid[data-id="${CSS.escape(e.detail.id)}"] .polaroid__reac`);
    if (el) el.textContent = REAC.resumen(e.detail.id);
  });

  // ---------- 04 · Revelando ----------
  function cuentaRegresiva(hasta) {
    $('#vistaAlbum').classList.add('oculto');
    $('#vistaRevelando').classList.remove('oculto');
    const pinta = () => {
      const ms = hasta - Date.now();
      if (ms <= 0) { location.href = PLUS.link('album.html'); return; }
      const d = Math.floor(ms / 86400000), h = Math.floor(ms / 3600000) % 24, m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
      const dos = (n) => String(n).padStart(2, '0');
      $('#reloj').textContent = (d ? d + 'd ' : '') + dos(h) + ':' + dos(m) + ':' + dos(s);
      $('#relojTexto').textContent = I18N.t('revelandoTexto', { fecha: PLUS.fechaLarga(hasta) });
    };
    pinta(); setInterval(pinta, 1000);
  }

  // ---------- Frases ----------
  let frasesInvitados = [];
  const dedicatoria = () => {
    const d = EV && EV.dedicatoria;
    if (!d) return [];
    const texto = I18N.idioma === 'en' && d.textoEn ? d.textoEn : d.texto;
    return texto ? [{ id: 'dedicatoria', texto, autor: d.autor }] : [];
  };
  const ponerFrases = () => FRASES.poner(dedicatoria().concat(frasesInvitados));

  document.addEventListener('idioma', () => { PLUS.pintarEvento(EV); ponerFrases(); if (items.length || vista) pintar(); });

  // ---------- Inicio ----------
  addEventListener('hashchange', () => location.reload());   // album.html#revelado ↔ album.html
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
    if (EV.fondoMomentos) {   // foto de la quinceañera de fondo (se elige en el panel)
      const f = $('#tableroFondo');
      f.onload = () => f.classList.remove('oculto');
      PLUS.foto(f, EV.fondoMomentos, 1000);
    }
    ponerFrases();
    $('#bVerAlbum').classList.toggle('oculto', !EV.mostrarTodas);

    // Para enseñar el revelado aunque las fotos estén en vivo: album.html?demo=revelado (o album.html#revelado)
    if (PLUS.params.get('demo') === 'revelado' || location.hash === '#revelado') {
      cuentaRegresiva(EV.revelarDesde && EV.revelarDesde > Date.now() ? EV.revelarDesde : Date.now() + 13 * 3600000);
      return;
    }
    let res;
    try { res = await PLUS.reintentar(() => PLUS.get('lista'), 3); }
    catch (e) { aviso.textContent = I18N.t('errFotos'); aviso.classList.remove('oculto'); return; }
    if (!res.revelado) { cuentaRegresiva(res.revelarDesde); return; }

    items = res.archivos.map(aItem);
    REAC.actualizar(res.reacciones);
    frasesInvitados = res.frases || [];
    ponerFrases();
    pintar();
    requestAnimationFrame(flotar);

    // En vivo: cada 30 s llegan fotos, reacciones y mensajes nuevos sin mover lo que estás viendo
    setInterval(async () => {
      if (document.hidden) return;
      let r; try { r = await PLUS.get('lista'); } catch (e) { return; }
      if (!r.revelado) return;
      const conocidas = new Set(items.map((it) => it.id));
      const nuevas = r.archivos.filter((a) => !conocidas.has(a.id)).map(aItem);
      const vivas = new Set(r.archivos.map((a) => a.id));
      const quitadas = items.some((it) => !vivas.has(it.id));
      REAC.actualizar(r.reacciones);
      frasesInvitados = r.frases || [];
      ponerFrases();
      if (quitadas) { items = items.filter((it) => vivas.has(it.id)); orden = orden.filter((it) => vivas.has(it.id)); }
      if (nuevas.length) { items.push(...nuevas); orden.push(...mezclar(nuevas)); PLUS.toast(I18N.t('nuevasFotos', { n: nuevas.length })); }
      if (quitadas || vista === 'queridas' || !$$('.polaroid', tablero).length) pintar();
      else {
        $('#total').textContent = I18N.t('recuerdos', { n: items.length });
        items.forEach((it) => document.dispatchEvent(new CustomEvent('reaccion', { detail: { id: it.id } })));
      }
    }, 30000);
  })();
})();
