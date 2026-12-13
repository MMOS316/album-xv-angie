// =========================================================
// REACCIONES · Me gusta · Risas · Increíble
// Internamente se guardan como ❤️ 😂 🔥 (así no se pierden las que ya existen).
// Avisa con el evento 'reaccion' para que álbum y visor se actualicen.
// =========================================================
(function () {
  const R = (window.REAC = {});
  R.lista = ['❤️', '😂', '🔥'];
  R.conteos = {};                                          // { foto: { '❤️': 3 } }
  R.mias = PLUS.cargar('reac_' + PLUS.slug) || {};         // { foto: ['❤️'] }
  const enCurso = new Set();

  R.etiqueta = (e) => e;                          // en pantalla se ven los emojis
  R.nombre = (e) => I18N.t('r:' + e);             // para lectores de pantalla
  R.total = (id) => Object.values(R.conteos[id] || {}).reduce((a, b) => a + b, 0);
  R.esMia = (id, e) => (R.mias[id] || []).includes(e);
  R.ocupada = (id) => [...enCurso].some((k) => k.startsWith(id + '|'));

  // Texto corto para la polaroid: "😂 5", "❤️ 7  🔥 2" (vacío si nadie ha reaccionado)
  R.resumen = (id) => {
    const c = R.conteos[id] || {};
    const con = R.lista.filter((e) => c[e] > 0).sort((a, b) => c[b] - c[a]);
    if (!con.length) return '';   // sin reacciones no se muestra la etiqueta
    return con.map((e) => e + ' ' + c[e]).join('   ');
  };

  // Mezcla los conteos que llegan del servidor sin pisar los que están guardándose
  R.actualizar = (nuevos) => {
    for (const id of Object.keys(nuevos || {})) if (!R.ocupada(id)) R.conteos[id] = nuevos[id];
  };

  const avisar = (id) => document.dispatchEvent(new CustomEvent('reaccion', { detail: { id } }));

  // Una sola reacción por persona en cada foto: si elige otra, la anterior se quita
  R.alternar = async (id, e) => {
    const otra = (R.mias[id] || []).find((x) => x !== e);
    if (otra && !R.esMia(id, e)) await cambiar(id, otra, false);
    return cambiar(id, e, !R.esMia(id, e));
  };

  async function cambiar(id, e, activo) {
    const k = id + '|' + e;
    if (enCurso.has(k)) return;
    const m = new Set(R.mias[id] || []);
    if (activo === m.has(e)) return;
    const aplicar = (on) => {
      on ? m.add(e) : m.delete(e);
      R.mias[id] = [...m];
      PLUS.guardar('reac_' + PLUS.slug, R.mias);
      const c = (R.conteos[id] = Object.assign({}, R.conteos[id]));
      c[e] = Math.max(0, (c[e] || 0) + (on ? 1 : -1));
    };
    aplicar(activo);                     // se ve al instante
    avisar(id);
    enCurso.add(k);
    try {
      const r = await PLUS.reintentar(() => PLUS.post({ accion: 'reaccionar', foto: id, persona: PLUS.persona(), emoji: e, activo }), 3);
      R.conteos[id] = r.conteo || {};
      if (activo && !(R.conteos[id][e] > 0)) R.conteos[id][e] = 1;
    } catch (err) {
      aplicar(!activo);                  // se deshace si no se pudo guardar
      PLUS.toast(I18N.t('errReac'));
    }
    enCurso.delete(k);
    avisar(id);
  }
})();
