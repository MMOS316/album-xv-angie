// =========================================================
// FRASES · la dedicatoria y los mensajes de los invitados van pasando solos
// cada 8 s; con ‹ › o deslizando se adelantan o regresan.
// =========================================================
(function () {
  const { $ } = PLUS;
  const FR = (window.FRASES = {});
  let frases = [], i = 0, pausaHasta = 0;

  FR.poner = (lista) => {
    const actual = frases[i] && frases[i].id;
    frases = lista || [];
    const j = frases.findIndex((f) => f.id === actual);
    i = j >= 0 ? j : Math.min(i, Math.max(0, frases.length - 1));
    $('#frases').classList.toggle('oculto', !frases.length);
    $('#fraseNav').classList.toggle('oculto', frases.length < 2);
    if (frases.length) mostrar(false);
  };

  function mostrar(animar) {
    const f = frases[i];
    if (!f) return;
    const pinta = () => {
      $('#fraseTexto').textContent = f.texto;
      $('#fraseTexto').classList.toggle('largo', f.texto.length > 130);
      $('#fraseAutor').textContent = f.autor ? '— ' + f.autor : '';
      $('#fraseNum').textContent = (i + 1) + ' / ' + frases.length;
      $('#frases').classList.remove('cambia');
    };
    if (!animar) return pinta();
    $('#frases').classList.add('cambia');
    setTimeout(pinta, 380);
  }

  function pasar(d, manual) {
    if (frases.length < 2) return;
    i = (i + d + frases.length) % frases.length;
    mostrar(true);
    if (manual) pausaHasta = Date.now() + 15000;   // si la mueves a mano, espera antes de seguir sola
  }

  $('#frasePrev').onclick = () => pasar(-1, true);
  $('#fraseNext').onclick = () => pasar(1, true);
  setInterval(() => { if (Date.now() > pausaHasta && !document.hidden) pasar(1, false); }, 8000);

  let x0 = null;
  $('#frases').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  $('#frases').addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) pasar(dx < 0 ? 1 : -1, true);
  });
})();
