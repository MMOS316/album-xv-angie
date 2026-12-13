// =========================================================
// COMÚN · conexión con el servidor (Apps Script) y utilidades
// =========================================================
(function () {
  const params = new URLSearchParams(location.search);
  const eventos = window.EVENTOS || {};
  const slug = params.get('e') && eventos[params.get('e')] ? params.get('e') : Object.keys(eventos)[0];
  const api = eventos[slug] || '';
  const P = (window.PLUS = {});

  P.slug = slug;
  P.params = params;
  P.configurado = /^https:\/\/script\.google(usercontent)?\.com\//.test(api);
  P.esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  P.$ = (sel, raiz) => (raiz || document).querySelector(sel);
  P.$$ = (sel, raiz) => [...(raiz || document).querySelectorAll(sel)];

  // Link a otra página conservando el evento (?e=...)
  P.link = (pagina, extra) => {
    const q = new URLSearchParams(extra || {});
    if (params.get('e')) q.set('e', slug);
    const s = q.toString();
    return pagina + (s ? '?' + s : '');
  };
  // Todos los <a data-link="pagina.html"> conservan el evento
  P.enlazar = () => P.$$('[data-link]').forEach((a) => { a.href = P.link(a.dataset.link); });

  // ---------- Servidor ----------
  async function leer(r) {
    let d;
    try { d = await r.json(); } catch (e) { throw new Error('El servidor no respondió bien'); }
    if (!d.ok) { const err = new Error(d.error || 'Error'); err.servidor = true; throw err; }
    return d;
  }
  P.get = async (accion) => {
    if (!P.configurado) throw new Error('Falta pegar la URL del servidor en js/config.js');
    const u = new URL(api);
    u.searchParams.set('accion', accion);
    return leer(await fetch(u.toString()));
  };
  // Sin encabezados extra: así el navegador no hace "preflight" (Apps Script no lo soporta)
  P.post = async (datos) => {
    if (!P.configurado) throw new Error('Falta pegar la URL del servidor en js/config.js');
    return leer(await fetch(api, { method: 'POST', body: JSON.stringify(datos) }));
  };
  // Reintenta cuando Google está saturado (muchos invitados a la vez)
  P.reintentar = async (fn, intentos = 4) => {
    let ultimo;
    for (let i = 0; i < intentos; i++) {
      try { return await fn(); }
      catch (e) {
        ultimo = e;
        if (e.servidor && /Solo se aceptan|pesa más|demasiado grande|Clave|Escribe|inválid/.test(e.message)) throw e;
        await P.esperar(1500 * (i + 1) + Math.random() * 1200);
      }
    }
    throw ultimo;
  };

  // Datos del evento (se guardan 5 min para que las páginas abran rápido)
  P.evento = async () => {
    const k = 'evento_' + slug;
    try {
      const c = JSON.parse(sessionStorage.getItem(k) || 'null');
      if (c && Date.now() - c.t < 300000) return c.ev;
    } catch (e) {}
    const { evento } = await P.get('evento');
    try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), ev: evento })); } catch (e) {}
    return evento;
  };

  // Colores del evento → variables CSS (para reutilizar la página con otros clientes)
  P.tema = (ev) => {
    const c = (ev && ev.colores) || {};
    if (c.principal) document.documentElement.style.setProperty('--teal', c.principal);
    if (c.fondo) document.documentElement.style.setProperty('--teal-osc', c.fondo);
  };

  // ---------- Imágenes de Drive ----------
  P.urlFoto = (id, w) => 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(id) + '=w' + w;
  P.urlFotoAlt = (id, w) => 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + w;
  P.urlVer = (id) => 'https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view';
  P.foto = (img, id, w) => {
    delete img.dataset.f;
    img.onerror = () => {
      if (!img.dataset.f) { img.dataset.f = '1'; img.src = P.urlFotoAlt(id, w); }
      else img.onerror = null;
    };
    img.src = P.urlFoto(id, w);
  };

  // ---------- Fechas según el idioma ----------
  const loc = () => (window.I18N && I18N.idioma === 'en' ? 'en-US' : 'es-MX');
  P.hora = (t) => new Date(t).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' });
  P.fechaLarga = (t) => new Date(t).toLocaleString(loc(), { dateStyle: 'long', timeStyle: 'short' });
  P.fechaEvento = (ev) => {
    const m = String((ev && ev.fechaEvento) || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return (ev && ev.fecha) || '';
    return new Date(+m[1], m[2] - 1, +m[3]).toLocaleDateString(loc(), { dateStyle: 'long' });
  };

  // ---------- Guardar en el celular ----------
  P.guardar = (k, v) => { try { localStorage.setItem('plus_' + k, JSON.stringify(v)); } catch (e) {} };
  P.cargar = (k) => { try { return JSON.parse(localStorage.getItem('plus_' + k)); } catch (e) { return null; } };

  // Id anónimo de este celular (una reacción por foto por persona; recuerda sus mensajes)
  P.persona = () => {
    let id = P.cargar('persona');
    if (!id || !/^[a-z0-9]{12,40}$/.test(id)) {
      const r = new Uint8Array(12);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r); else r.forEach((_, i) => { r[i] = Math.random() * 256; });
      id = [...r].map((x) => x.toString(36).padStart(2, '0')).join('').slice(0, 20);
      P.guardar('persona', id);
    }
    return id;
  };

  // ---------- Pintar los datos del evento en [data-ev] ----------
  P.pintarEvento = (ev) => {
    if (!ev) return;
    const en = window.I18N && I18N.idioma === 'en';
    P.$$('[data-ev="nombre"]').forEach((n) => { n.textContent = ev.nombre; });
    P.$$('[data-ev="fecha"]').forEach((n) => { n.textContent = P.fechaEvento(ev); });
    const msj = en ? ev.mensajeEn : ev.mensaje;
    if (msj) P.$$('[data-ev="mensaje"]').forEach((n) => { n.textContent = msj; });
    document.title = (I18N ? I18N.t('tituloPagina') : 'Álbum') + ' · ' + ev.nombre;
  };

  P.toast = (msg) => {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('visible');
    clearTimeout(P.toast.h);
    P.toast.h = setTimeout(() => t.classList.remove('visible'), 3200);
  };
})();

// Si venimos de abrir el libro de la portada, la página aparece desde un destello blanco
(function () {
  let venir = false;
  try { venir = sessionStorage.getItem('plus_destello') === '1'; sessionStorage.removeItem('plus_destello'); } catch (e) {}
  if (!venir) return;
  const d = document.createElement('div');
  d.className = 'destello-entrada';
  const poner = () => { document.body.appendChild(d); setTimeout(() => d.remove(), 900); };
  if (document.body) poner(); else document.addEventListener('DOMContentLoaded', poner);
})();

