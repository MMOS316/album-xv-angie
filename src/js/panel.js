// =========================================================
// PANEL DE LA FESTEJADA · aprobar u ocultar fotos y mensajes (pantalla 08)
// =========================================================
(function () {
  const { $, $$ } = PLUS;
  let clave = sessionStorage.getItem('clave_' + PLUS.slug) || '';
  let datos = null, filtro = 'todas', principal = '';

  const totalDe = (id) => Object.values((datos.reacciones || {})[id] || {}).reduce((a, b) => a + b, 0);
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };

  async function cargar() {
    datos = await PLUS.post({ accion: 'admin', clave });
    const ev = datos.evento;
    PLUS.tema(ev);
    $('#tTitulo').textContent = 'Panel de ' + ev.nombre;
    $('#tSub').textContent = ev.enVivo ? 'Fotos en vivo · para enseñar el revelado: album.html?demo=revelado'
      : ev.revelado ? 'El álbum ya está revelado' : 'El álbum se revela el ' + PLUS.fechaLarga(ev.revelarDesde);
    $('#swTodas').checked = !!ev.mostrarTodas;
    principal = ev.fotoPrincipal || '';
    pintarFondo(ev.fondoMomentos || '');
    pintarNivel(ev.opacidadFondo == null ? 85 : ev.opacidadFondo);
    $('#aCarpeta').href = datos.carpetaUrl;
    $('#aHoja').href = datos.hojaUrl;
    pintar();
  }

  function pintar() {
    const a = datos.archivos;
    $('#sTotal').textContent = a.length;
    $('#sVisibles').textContent = a.filter((x) => x.estado === 'visible').length;
    $('#sPendientes').textContent = a.filter((x) => x.estado === 'pendiente').length;
    $('#sMensajes').textContent = datos.mensajes.length;
    $('#sReac').textContent = Object.keys(datos.reacciones || {}).reduce((s, id) => s + totalDe(id), 0);
    $$('.pestana').forEach((b) => b.classList.toggle('activa', b.dataset.f === filtro));
    $('#rejilla').classList.toggle('oculto', filtro === 'mensajes');
    $('#mensajes').classList.toggle('oculto', filtro !== 'mensajes');
    if (filtro === 'mensajes') return pintarMensajes();

    const g = $('#rejilla');
    g.innerHTML = '';
    const lista = filtro === 'todas' ? a
      : filtro === 'top' ? a.filter((x) => totalDe(x.id) > 0).sort((p, q) => totalDe(q.id) - totalDe(p.id))
      : a.filter((x) => x.estado === filtro);
    if (!lista.length) g.appendChild(el('div', 'panel__vacio', 'No hay nada aquí'));
    for (const x of lista) {
      const d = el('div', 'pfoto ' + x.estado);
      const img = el('img', 'pfoto__img'); img.loading = 'lazy'; img.alt = '';
      PLUS.foto(img, x.id, 400);
      img.onclick = () => { const z = $('#zoom img'); PLUS.foto(z, x.id, 1600); $('#zoom').classList.remove('oculto'); };
      d.appendChild(img);
      if (x.estado !== 'visible') d.appendChild(el('span', 'pfoto__chip pfoto__chip--' + x.estado, x.estado === 'pendiente' ? 'Por aprobar' : 'Oculta'));
      const esPrincipal = x.id === principal;
      if (esPrincipal) { d.classList.add('es-principal'); d.appendChild(el('span', 'pfoto__chip pfoto__chip--principal', '★ Principal')); }
      if (x.video) { const v = el('a', 'pfoto__video', '▶ video'); v.href = PLUS.urlVer(x.id); v.target = '_blank'; d.appendChild(v); }
      const info = el('div', 'pfoto__info');
      if (x.pie) info.appendChild(el('div', 'pfoto__pie', '“' + x.pie + '”'));
      info.appendChild(el('div', 'pfoto__meta', (x.invitado || 'Sin nombre') + ' · ' + PLUS.hora(x.t)));
      const r = Object.entries((datos.reacciones || {})[x.id] || {}).filter(([, n]) => n).map(([e, n]) => e + ' ' + n).join('   ');
      if (r) info.appendChild(el('div', 'pfoto__reac', r));
      d.appendChild(info);
      const bts = el('div', 'pfoto__btns');
      if (x.estado !== 'visible') bts.appendChild(boton(x, 'visible', x.estado === 'pendiente' ? 'Aprobar' : 'Mostrar', 'pbtn pbtn--mostrar'));
      if (x.estado !== 'oculta') bts.appendChild(boton(x, 'oculta', 'Ocultar', 'pbtn pbtn--ocultar'));
      bts.appendChild(botonBorrar('Borrar', async () => {
        await PLUS.reintentar(() => PLUS.post({ accion: 'borrar', clave, id: x.id }));
        datos.archivos = datos.archivos.filter((y) => y.id !== x.id);
        if (principal === x.id) principal = '';
        PLUS.toast('Foto borrada (queda 30 días en la papelera de Drive)');
      }));
      d.appendChild(bts);
      if (!x.video) {
        const bp = el('button', 'pbtn pbtn--principal' + (esPrincipal ? ' activa' : ''), esPrincipal ? '★ Es la foto principal' : '☆ Poner como principal');
        bp.onclick = () => ponerPrincipal(esPrincipal ? '' : x.id, bp);
        const fila = el('div', 'pfoto__btns'); fila.appendChild(bp); d.appendChild(fila);
      }
      g.appendChild(d);
    }
  }

  function pintarMensajes() {
    const m = $('#mensajes');
    m.innerHTML = '';
    if (!datos.mensajes.length) { m.appendChild(el('div', 'panel__vacio', 'Todavía no hay mensajes')); return; }
    m.appendChild(el('p', 'panel__sub', 'Los mensajes visibles van pasando arriba del álbum. Oculta los que no quieras que salgan.'));
    for (const x of datos.mensajes) {
      const oculto = x.estado === 'oculta';
      const d = el('div', 'mensaje ' + (x.estado || 'visible'));
      const c = el('div', 'mensaje__cuerpo');
      c.appendChild(el('p', 'mensaje__texto', x.mensaje));
      c.appendChild(el('span', 'mensaje__meta', (x.invitado || 'Anónimo') + ' · ' + PLUS.fechaLarga(x.t) + (oculto ? ' · oculto en el álbum' : '')));
      const b = el('button', 'pbtn ' + (oculto ? 'pbtn--mostrar' : 'pbtn--ocultar'), oculto ? 'Mostrar' : 'Ocultar');
      b.onclick = async () => {
        b.disabled = true; b.textContent = '…';
        const estado = oculto ? 'visible' : 'oculta';
        try { await PLUS.reintentar(() => PLUS.post({ accion: 'moderarMensaje', clave, id: x.id, estado })); x.estado = estado; PLUS.toast(estado === 'visible' ? 'El mensaje sale en el álbum' : 'Mensaje oculto'); }
        catch (e) { PLUS.toast('No se pudo cambiar: ' + e.message); }
        pintar();
      };
      const bb = botonBorrar('Borrar', async () => {
        await PLUS.reintentar(() => PLUS.post({ accion: 'borrarMensaje', clave, id: x.id }));
        datos.mensajes = datos.mensajes.filter((y) => y.id !== x.id);
        PLUS.toast('Mensaje borrado');
      });
      const acc = el('div', 'mensaje__acciones'); acc.append(b, bb);
      d.append(c, acc);
      m.appendChild(d);
    }
  }

  // Borrar pide un segundo toque para confirmar (por si se toca sin querer)
  function botonBorrar(texto, accion) {
    const b = el('button', 'pbtn pbtn--borrar', texto);
    let armado = null;
    b.onclick = async () => {
      if (!armado) {
        b.classList.add('armado'); b.textContent = 'Sí, borrar';
        armado = setTimeout(() => { armado = null; b.classList.remove('armado'); b.textContent = texto; }, 4000);
        return;
      }
      clearTimeout(armado); armado = null;
      b.disabled = true; b.textContent = 'Borrando…';
      try { await accion(); }
      catch (e) { PLUS.toast('No se pudo borrar: ' + e.message); }
      pintar();
    };
    return b;
  }

  function boton(x, estado, texto, cls) {
    const b = el('button', cls, texto);
    b.onclick = async () => {
      b.disabled = true; b.textContent = '…';
      try { await PLUS.reintentar(() => PLUS.post({ accion: 'moderar', clave, id: x.id, estado })); x.estado = estado; PLUS.toast(estado === 'visible' ? 'Ahora sale en el álbum' : 'Foto oculta'); }
      catch (e) { PLUS.toast('No se pudo cambiar: ' + e.message); }
      pintar();
    };
    return b;
  }

  // ---------- Qué tanto se ve la foto de fondo (10 a 100 %) ----------
  function pintarNivel(n) {
    $('#fondoNivel').value = n; $('#fondoNivelTxt').textContent = n + '%';
    $('#fondoVista').style.setProperty('--nivel', n / 100);
  }
  $('#fondoNivel').oninput = (e) => pintarNivel(e.target.value);
  $('#fondoNivel').onchange = async (e) => {
    const valor = Number(e.target.value);
    try {
      await PLUS.reintentar(() => PLUS.post({ accion: 'ajuste', clave, nombre: 'opacidadFondo', valor }));
      PLUS.toast('Listo: la foto de fondo se ve al ' + valor + '%');
    } catch (err) { PLUS.toast('No se pudo guardar. Intenta otra vez.'); }
  };

  // ---------- Foto de fondo del tablero de momentos ----------
  function pintarFondo(id) {
    const v = $('#fondoVista');
    v.classList.toggle('con-foto', !!id);
    v.style.backgroundImage = id ? 'url("' + PLUS.urlFoto(id, 400) + '")' : '';
    $('#bQuitarFondo').disabled = !id;
  }
  $('#fondoArchivo').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    const v = $('#fondoVista'); v.style.opacity = '.4';
    try {
      const { blob, tipo } = await FOTOS.comprimir(f, false);
      const r = await PLUS.reintentar(async () => PLUS.post({ accion: 'subirFondo', clave, tipo, nombre: f.name, base64: await FOTOS.aBase64(blob) }));
      pintarFondo(r.id);
      try { sessionStorage.removeItem('evento_' + PLUS.slug); } catch (er) {}
      PLUS.toast('Listo: ya sale de fondo en los momentos');
    } catch (er) { PLUS.toast('No se pudo subir: ' + er.message); }
    v.style.opacity = '';
  };
  $('#bQuitarFondo').onclick = async () => {
    try {
      await PLUS.reintentar(() => PLUS.post({ accion: 'ajuste', clave, nombre: 'fondoMomentos', valor: '' }));
      pintarFondo('');
      PLUS.toast('Se quitó la foto de fondo');
    } catch (er) { PLUS.toast('No se pudo quitar: ' + er.message); }
  };

  // La foto redonda de "Ver el álbum"
  async function ponerPrincipal(id, b) {
    b.disabled = true; b.textContent = '…';
    try {
      await PLUS.reintentar(() => PLUS.post({ accion: 'ajuste', clave, nombre: 'fotoPrincipal', valor: id }));
      principal = id;
      try { sessionStorage.removeItem('evento_' + PLUS.slug); } catch (er) {}
      PLUS.toast(id ? 'Lista: esa foto sale en el círculo del álbum' : 'Se quitó la foto principal');
    } catch (er) { PLUS.toast('No se pudo cambiar: ' + er.message); }
    pintar();
  }

  $('#swTodas').onchange = async (e) => {
    const valor = e.target.checked;
    try {
      await PLUS.reintentar(() => PLUS.post({ accion: 'ajuste', clave, nombre: 'mostrarTodas', valor }));
      try { sessionStorage.removeItem('evento_' + PLUS.slug); } catch (er) {}
      PLUS.toast(valor ? 'Los invitados ya ven “Ver álbum”' : 'Se ocultó “Ver álbum”');
    } catch (er) { e.target.checked = !valor; PLUS.toast('No se pudo cambiar: ' + er.message); }
  };
  $$('.pestana').forEach((b) => { b.onclick = () => { filtro = b.dataset.f; pintar(); }; });
  $('#zoom').onclick = () => $('#zoom').classList.add('oculto');
  $('#bActualizar').onclick = async () => { try { await cargar(); PLUS.toast('Actualizado'); } catch (e) { PLUS.toast(e.message); } };

  async function entrar() {
    $('#error').textContent = '';
    try {
      await cargar();
      sessionStorage.setItem('clave_' + PLUS.slug, clave);
      $('#login').classList.add('oculto');
      $('#app').classList.remove('oculto');
    } catch (e) {
      $('#error').textContent = /Clave/.test(e.message) ? 'Clave incorrecta' : 'No se pudo conectar: ' + e.message;
      sessionStorage.removeItem('clave_' + PLUS.slug);
    }
  }
  $('#fLogin').onsubmit = (e) => { e.preventDefault(); clave = $('#clave').value.trim(); entrar(); };

  PLUS.enlazar();
  (async () => {
    try { const ev = await PLUS.evento(); PLUS.tema(ev); $('#lTitulo').textContent = 'Panel de ' + ev.nombre; } catch (e) {}
    if (clave) entrar();
  })();
})();
