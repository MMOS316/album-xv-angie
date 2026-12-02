// =========================================================
// SONIDO · "clic" de cámara al terminar de subir (sin archivos de audio)
// Se prepara cuando el invitado toca "Subir" (los navegadores solo dejan
// sonar después de que la persona toca algo).
// =========================================================
(function () {
  const S = (window.SONIDO = {});
  let ctx = null;

  S.preparar = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
  };

  // Ruido corto filtrado: suena como un obturador mecánico
  function chasquido(cuando, duracion, frecuencia, volumen) {
    const muestras = Math.floor(ctx.sampleRate * duracion);
    const buf = ctx.createBuffer(1, muestras, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < muestras; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / muestras, 3);
    const fuente = ctx.createBufferSource();
    fuente.buffer = buf;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass'; filtro.frequency.value = frecuencia; filtro.Q.value = 0.8;
    const vol = ctx.createGain();
    vol.gain.value = volumen;
    fuente.connect(filtro).connect(vol).connect(ctx.destination);
    fuente.start(cuando);
  }

  S.obturador = () => {
    if (!ctx) return;
    try {
      const t = ctx.currentTime + 0.01;
      chasquido(t, 0.045, 3200, 0.9);         // se abre
      chasquido(t + 0.075, 0.06, 1800, 0.7);  // se cierra
    } catch (e) {}
  };
})();
