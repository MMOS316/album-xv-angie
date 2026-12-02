// =========================================================
// ENTRADA · pantalla principal "Mis XV · Angie"
// Eligen idioma (se recuerda en todas las páginas) y tocan "Comienza".
// =========================================================
(function () {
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
    } catch (e) { /* sin conexión: igual se puede entrar */ }
  })();
})();
