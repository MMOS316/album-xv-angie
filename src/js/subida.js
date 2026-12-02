// =========================================================
// SUBIDA · sube la lista de fotos una por una y reporta el avance (0 a 1)
// Apps Script no informa los bytes enviados, así que el avance de cada foto
// se estima por su peso y salta a completo cuando el servidor confirma.
// =========================================================
(function () {
  const S = (window.SUBIDA = {});

  // items: [{ file, pie }]   opciones: { invitado, calidadOriginal, maxVideoMB, alAvanzar(avance, info) }
  S.ejecutar = async (items, op) => {
    const n = items.length;
    const resultados = [];
    let avanceFoto = 0, actual = 0, fase = 'preparando';
    const reportar = () => op.alAvanzar(Math.min(1, (actual + avanceFoto) / n), { i: actual, n, fase, item: items[actual] });

    for (actual = 0; actual < n; actual++) {
      const it = items[actual];
      avanceFoto = 0; fase = 'preparando'; reportar();
      let reloj = null;
      try {
        if (FOTOS.esVideo(it.file) && it.file.size > op.maxVideoMB * 1048576) {
          throw new Error(I18N.t('errVideo', { mb: op.maxVideoMB }));
        }
        const { blob, tipo } = await FOTOS.comprimir(it.file, op.calidadOriginal);
        const base64 = await FOTOS.aBase64(blob);
        avanceFoto = 0.15; fase = 'subiendo'; reportar();
        // avance estimado mientras el servidor responde (llega hasta 92 %)
        const inicio = Date.now(), duracion = 1500 + (blob.size / 120000) * 1000;
        reloj = setInterval(() => {
          const k = Math.min(1, (Date.now() - inicio) / duracion);
          avanceFoto = 0.15 + 0.77 * (1 - Math.pow(1 - k, 2));
          reportar();
        }, 200);
        await PLUS.reintentar(() => PLUS.post({
          accion: 'subir', nombre: it.file.name, tipo, base64, invitado: op.invitado, pie: it.pie || '',
        }));
        resultados.push({ item: it, ok: true });
      } catch (e) {
        resultados.push({ item: it, ok: false, error: String((e && e.message) || e) });
      }
      clearInterval(reloj);
      avanceFoto = 1; reportar();
    }
    actual = n - 1; avanceFoto = 1; fase = 'lista';
    op.alAvanzar(1, { i: n - 1, n, fase, item: items[n - 1] });
    return resultados;
  };
})();
