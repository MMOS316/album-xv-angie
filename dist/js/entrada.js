// =========================================================
// ENTRADA · la portada del álbum como libro
// Eligen idioma arriba y tocan "Abrir": la cámara se acerca al libro,
// se abre la tapa, hay un destello y pasan a la página de invitados.
// =========================================================
(function () {
  const $ = (s) => document.querySelector(s);
  PLUS.enlazar();
  document.addEventListener('idioma', () => PLUS.pintarEvento(window.__EV));

  (async () => {
    try {
      const ev = await PLUS.evento();
      window.__EV = ev;
      PLUS.tema(ev);
      I18N.vars.nombre = ev.nombre;
      I18N.aplicar();
      PLUS.pintarEvento(ev);
      // En la portada va la foto principal que eligen en el panel
      if (ev.fotoPrincipal) {
        const img = $('#tapaFoto');
        img.onload = () => { img.classList.remove('oculto'); $('#tapaSinFoto').classList.add('oculto'); };
        PLUS.foto(img, ev.fotoPrincipal, 700);
      }
    } catch (e) { /* sin conexión: igual se puede entrar */ }
  })();

  const portada = $('#portada');
  const destino = PLUS.link('invitados.html');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let abriendo = false;

  function irse() {
    try { sessionStorage.setItem('plus_destello', '1'); } catch (e) {}
    location.href = destino;
  }

  $('#bAbrir').addEventListener('click', () => {
    if (abriendo) return;
    abriendo = true;
    if (quieto) { portada.classList.add('destello'); setTimeout(irse, 450); return; }
    portada.classList.add('abriendo');                               // 1. acercamiento al libro
    setTimeout(() => portada.classList.add('abierta'), 900);         // 2. se abre la tapa
    setTimeout(() => portada.classList.add('entrando'), 1900);       // 3. entra a la página
    setTimeout(() => portada.classList.add('destello'), 2350);       // 4. destello
    setTimeout(irse, 2850);
  });

  // Si regresan con el botón "atrás" del celular, el libro vuelve a estar cerrado
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) { abriendo = false; portada.className = 'portada'; }
  });
})();
