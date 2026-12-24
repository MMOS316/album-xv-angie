// =========================================================
// DEMO · reemplaza al servidor de Google con datos de ejemplo
// Solo se usa en la versión de demostración (no va en dist/).
// Lo que subas, tus reacciones y mensajes se guardan en este navegador.
// =========================================================
(function () {
  const P = window.PLUS;
  const ahora = Date.now();
  const EV = {
    nombre: 'Angie', titulo: 'Mis XV Años', fecha: '2 de enero de 2027', fechaEvento: '2027-01-02',
    mensaje: 'Comparte las fotos y videos que tomes esta noche', mensajeEn: 'Share the photos and videos you take tonight',
    dedicatoria: { texto: 'Gracias por acompañarme en una de las noches más bonitas de mi vida', textoEn: 'Thank you for joining me on one of the most beautiful nights of my life', autor: 'Angie' },
    colores: { principal: '#078792', fondo: '#063f48' }, calidadOriginal: false, maxVideoMB: 30,
    musica: { youtubePlaylist: 'PLC5NpGQvIRHQ' },
    revelado: true, enVivo: true, revelarDesde: ahora + 13 * 3600000, reacciones: ['❤️', '😂', '🔥'],
  };
  const quienes = [['Tía Lupe', '¡La reina de la pista!'], ['Diego', ''], ['Abuelita Carmen', 'Mi nieta hermosa'], ['Sofi', 'el vals'],
    ['', ''], ['Mariana', 'Las mejores amigas'], ['Tío Beto', 'Brindis'], ['Ana', ''], ['Chuy', 'La pista llena'], ['Pau', 'te quiero amiga'],
    ['Rodrigo', ''], ['Memo', 'La foto oficial']];
  const BASE = quienes.map(([invitado, pie], i) => ({ id: 'demo' + i + 'xxxxxxxxxxxx', t: ahora - i * 17 * 60000, invitado, pie, video: false, img: 'img/demo/' + i + '.jpg', estado: 'visible' }));

  // ---------- estado guardado en este navegador ----------
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem('demo_' + k)); return v == null ? d : v; } catch (e) { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem('demo_' + k, JSON.stringify(v)); } catch (e) {} };
  const subidas = () => leer('subidas', []);
  const mensajes = () => leer('mensajes', [
    { id: 2, t: ahora - 40 * 60000, invitado: 'Tía Lupe', mensaje: 'Felicidades mi niña, que este día sea inolvidable. Te queremos mucho', estado: 'visible' },
    { id: 3, t: ahora - 25 * 60000, invitado: 'Diego', mensaje: '¡A darle con todo en la pista!', estado: 'visible' },
  ]);
  const reacciones = () => leer('reac', {
    [BASE[0].id]: { '❤️': 12, '🔥': 4 }, [BASE[3].id]: { '❤️': 7, '🔥': 2 }, [BASE[1].id]: { '😂': 5 }, [BASE[2].id]: { '❤️': 1 }, [BASE[5].id]: { '❤️': 3 },
  });
  const moderacion = () => leer('moderacion', {});
  const todas = () => subidas().concat(BASE).map((f) => Object.assign({}, f, { estado: moderacion()[f.id] || 'visible' })).filter((f) => f.estado !== 'borrada').sort((a, b) => b.t - a.t);
  const publico = (f) => ({ id: f.id, t: f.t, invitado: f.invitado, pie: f.pie, video: f.video });

  // ---------- fotos: las de ejemplo y las que subas ----------
  const imagen = (id) => {
    const fi = leer('fondoImg', null);
    if (fi && fi.id === id) return fi.img;
    const f = subidas().concat(BASE).find((x) => x.id === id);
    return f ? f.img : 'img/demo/0.jpg';
  };
  P.urlFoto = (id) => imagen(id);
  P.urlFotoAlt = (id) => imagen(id);
  P.urlVer = (id) => imagen(id);

  const achicar = (base64, tipo) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 520 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => resolve('img/demo/0.jpg');
    img.src = 'data:' + tipo + ';base64,' + base64;
  });

  // ---------- servidor simulado ----------
  P.configurado = true;
  P.evento = async () => Object.assign({}, EV, { mostrarTodas: leer('todas', true), fotoPrincipal: leer('principal', BASE[0].id), fondoMomentos: leer('fondo', BASE[0].id), opacidadFondo: leer('nivel', 85) });
  P.get = async (accion) => {
    await P.esperar(250);
    if (accion === 'evento') return { ok: true, evento: await P.evento() };
    const vis = todas().filter((f) => f.estado === 'visible').map(publico);
    return { ok: true, revelado: true, total: vis.length, archivos: vis, reacciones: reacciones(),
      frases: mensajes().filter((m) => m.estado === 'visible').map((m) => ({ id: m.id, texto: m.mensaje, autor: m.invitado })) };
  };
  P.post = async (d) => {
    if (d.accion === 'subir') {
      await P.esperar(1300);
      const img = d.tipo.startsWith('image/') ? await achicar(d.base64, d.tipo) : 'img/demo/0.jpg';
      const lista = subidas();
      lista.unshift({ id: 'subida' + Date.now() + Math.random().toString(36).slice(2, 8), t: Date.now(), invitado: d.invitado || '', pie: d.pie || '', video: !d.tipo.startsWith('image/'), img, estado: 'visible' });
      escribir('subidas', lista.slice(0, 8));   // el navegador guarda poquitas
      return { ok: true };
    }
    await P.esperar(400);
    if (d.accion === 'mensaje') {
      const m = mensajes();
      m.unshift({ id: Date.now(), t: Date.now(), invitado: d.invitado, mensaje: d.mensaje, estado: 'visible' });
      escribir('mensajes', m.slice(0, 30));
      return { ok: true };
    }
    if (d.accion === 'reaccionar') {
      const r = reacciones(); const c = (r[d.foto] = r[d.foto] || {});
      c[d.emoji] = Math.max(0, (c[d.emoji] || 0) + (d.activo ? 1 : -1));
      escribir('reac', r);
      return { ok: true, conteo: c };
    }
    if (d.accion === 'proyector') return { ok: true, archivos: todas().filter((f) => f.estado === 'visible').map(publico), reacciones: reacciones() };
    if (d.accion === 'admin') return { ok: true, archivos: todas(), mensajes: mensajes(), reacciones: reacciones(), carpetaUrl: '#', hojaUrl: '#', evento: await P.evento() };
    if (d.accion === 'subirFondo') { const id = 'fondo' + Date.now(); escribir('fondoImg', { id, img: await achicar(d.base64, d.tipo) }); escribir('fondo', id); return { ok: true, id }; }
    if (d.accion === 'ajuste') { if (d.nombre === 'fondoMomentos') { escribir('fondo', String(d.valor || '')); return { ok: true }; } if (d.nombre === 'opacidadFondo') { escribir('nivel', Number(d.valor) || 85); return { ok: true }; } if (d.nombre === 'fotoPrincipal') escribir('principal', String(d.valor || '')); else escribir('todas', !!d.valor); return { ok: true }; }
    if (d.accion === 'moderar') { const m = moderacion(); m[d.id] = d.estado; escribir('moderacion', m); return { ok: true }; }
    if (d.accion === 'borrar') { const m = moderacion(); m[d.id] = 'borrada'; escribir('moderacion', m); if (leer('principal', '') === d.id) escribir('principal', ''); return { ok: true }; }
    if (d.accion === 'borrarMensaje') { escribir('mensajes', mensajes().filter((y) => y.id !== d.id)); return { ok: true }; }
    if (d.accion === 'moderarMensaje') { const m = mensajes(); const x = m.find((y) => y.id === d.id); if (x) x.estado = d.estado; escribir('mensajes', m); return { ok: true }; }
    return { ok: true };
  };

  // En la demo la música no puede sonar (esta vista bloquea YouTube); en la página publicada sí
  const toastOriginal = P.toast;
  P.toast = (m) => toastOriginal(window.I18N && m === I18N.t('musicaNoCarga') ? 'En la demo no suena la música; en la página publicada sí' : m);

  // En la demo no hace falta escribir la clave del proyector ni del panel
  try { sessionStorage.setItem('clave_' + P.slug, 'demo'); } catch (e) {}

  // ---------- menú de la demo para saltar entre pantallas ----------
  document.addEventListener('DOMContentLoaded', () => {
    const css = document.createElement('style');
    css.textContent = `
      .demo-menu{position:fixed;left:12px;bottom:12px;z-index:100;font:600 12px Montserrat,system-ui,sans-serif}
      .demo-menu summary{list-style:none;cursor:pointer;padding:9px 14px;border-radius:20px;background:#124d54;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.25)}
      .demo-menu summary::-webkit-details-marker{display:none}
      .demo-menu nav{position:absolute;left:0;bottom:44px;display:flex;flex-direction:column;min-width:210px;padding:6px;border-radius:12px;background:#fff;box-shadow:0 8px 24px rgba(0,0,0,.25)}
      .demo-menu a,.demo-menu button{display:block;padding:9px 10px;border:0;border-radius:8px;background:none;color:#124d54;text-align:left;text-decoration:none;font:inherit;cursor:pointer}
      .demo-menu a:hover,.demo-menu button:hover{background:#eaf4f4}
      .demo-menu small{display:block;padding:6px 10px 2px;color:#52757a;font-weight:400}`;
    document.head.appendChild(css);
    const menu = document.createElement('details');
    menu.className = 'demo-menu';
    menu.innerHTML = `<summary>Demo ▾</summary><nav>
      <a href="index.html">00 · Mis XV (pantalla principal)</a>
      <a href="invitados.html">01–03 · Invitados</a>
      <a href="album.html">05 · Ver momentos (polaroids)</a>
      <a href="todas.html">05B · Ver álbum (principal + cuadrícula)</a>
      <a href="album.html#revelado">04 · Revelado (cuenta regresiva)</a>
      <a href="proyector.html">07 · Proyector</a>
      <a href="panel.html">08 · Panel (cualquier clave)</a>
      <button type="button" id="demoReiniciar">Borrar lo que subí</button>
      <small>Datos de ejemplo: nada se sube a Google</small></nav>`;
    document.body.appendChild(menu);
    // el código QR real se genera con un servicio externo; en la demo se dibuja uno de muestra
    const qr = document.getElementById('qr');
    if (qr) {
      let celdas = '';
      for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
        const esquina = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
        const marco = esquina && (x % 7 === 0 || x % 7 === 6 || y % 7 === 0 || y % 7 === 6 || ((x % 7) > 1 && (x % 7) < 5 && (y % 7) > 1 && (y % 7) < 5));
        if (marco || (!esquina && ((x * 7 + y * 13 + x * y) % 3 === 0))) celdas += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
      }
      qr.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" shape-rendering="crispEdges"><rect width="21" height="21" fill="#fff"/><g fill="#111">' + celdas + '</g></svg>');
    }
    menu.querySelector('#demoReiniciar').onclick = () => {
      ['subidas', 'mensajes', 'reac', 'moderacion', 'todas'].forEach((k) => { try { localStorage.removeItem('demo_' + k); } catch (e) {} });
      ['plus_reac_' + P.slug, 'plus_mensajes_' + P.slug].forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} });
      location.reload();
    };
  });
})();
