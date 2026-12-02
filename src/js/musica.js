// =========================================================
// MÚSICA · playlist de YouTube (o un mp3) sin mostrar el reproductor
// Solo se ven los botones: anterior · reproducir/pausar · siguiente
// =========================================================
(function () {
  const { $ } = PLUS;
  const M = (window.MUSICA = {});
  let modo = null, yt = null, listo = false, pendiente = false, sonando = false;

  function marcar(v) {
    sonando = v;
    $('#musicaPlay').classList.toggle('sonando', v);
    $('#musicaPlay').setAttribute('aria-pressed', v);
  }

  M.iniciar = (musica) => {
    musica = musica || {};
    setTimeout(() => { if (!sonando) $('#musicaPlay').classList.add('invita'); }, 2500);   // que se note el botón
    if (musica.youtubePlaylist) {
      modo = 'yt';
      window.onYouTubeIframeAPIReady = () => {
        yt = new YT.Player('musicaYT', {
          width: 200, height: 200,
          playerVars: { listType: 'playlist', list: musica.youtubePlaylist, playsinline: 1, controls: 0, rel: 0, loop: 1 },
          events: {
            onReady: () => { listo = true; if (pendiente) M.reproducir(); },
            onStateChange: (e) => {
              if (e.data === YT.PlayerState.PLAYING) marcar(true);
              if (e.data === YT.PlayerState.PAUSED) marcar(false);
            },
            onError: () => { if (yt && yt.nextVideo) yt.nextVideo(); },
          },
        });
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => { modo = null; PLUS.toast(I18N.t('musicaNoCarga')); };
      document.head.appendChild(s);
    } else if (musica.mp3) {
      modo = 'mp3';
      $('#musicaAudio').src = musica.mp3;
      $('#musicaPrev').classList.add('oculto');
      $('#musicaNext').classList.add('oculto');
      if (pendiente) M.reproducir();
    }
    $('#musica').classList.toggle('oculto', !modo);
  };

  M.reproducir = () => {
    if (!modo) { pendiente = true; return; }   // todavía no carga el evento: suena en cuanto esté
    if (modo === 'yt') {
      if (!listo) { pendiente = true; return; }
      pendiente = false;
      try { yt.playVideo(); } catch (e) {}
    } else if (modo === 'mp3') {
      $('#musicaAudio').play().then(() => marcar(true)).catch(() => {});
    }
  };
  M.pausar = () => {
    if (modo === 'yt' && listo) yt.pauseVideo();
    if (modo === 'mp3') { $('#musicaAudio').pause(); marcar(false); }
  };

  $('#musicaPlay').onclick = () => {
    if (!modo) { PLUS.toast(I18N.t('musicaNoCarga')); return; }
    pendiente = false;
    sonando ? M.pausar() : M.reproducir();
  };
  $('#musicaPrev').onclick = () => { if (modo === 'yt' && listo) yt.previousVideo(); };
  $('#musicaNext').onclick = () => { if (modo === 'yt' && listo) yt.nextVideo(); };
})();
