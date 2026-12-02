// =========================================================
// LIBRO DE VISITAS · el mensaje se firma con el nombre de arriba
// (se pide una sola vez y el celular lo recuerda)
// =========================================================
(function () {
  const { $ } = PLUS;
  const L = (window.LIBRO = {});
  const clave = 'mensajes_' + PLUS.slug;
  let enviados = PLUS.cargar(clave) || [];   // [{ texto, firma, t }]
  let escribiendoOtro = false;

  const firma = () => (PLUS.cargar('invitado') || '').trim();

  function pintar() {
    const yaEnvio = enviados.length && !escribiendoOtro;
    $('#libroEscribir').classList.toggle('oculto', yaEnvio);
    $('#libroEnviado').classList.toggle('oculto', !yaEnvio);
    if (yaEnvio) {
      const u = enviados[enviados.length - 1];
      $('#enviadoTexto').textContent = u.texto;
      $('#enviadoMeta').textContent = u.firma + ' · ' + PLUS.hora(u.t);
      return;
    }
    const f = firma();
    $('#libroFirmado').textContent = f ? I18N.t('firmadoPor', { nombre: f }) : I18N.t('firmaArriba');
    $('#libroFirmado').classList.toggle('libro__firma--falta', !f);
    contar();
  }
  function contar() { $('#libroContador').textContent = $('#libroMensaje').value.length + ' / 600'; }

  function pedirNombre() {
    PLUS.toast(I18N.t('faltaNombre'));
    const campo = document.getElementById('invitado');
    if (campo) { campo.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => campo.focus(), 400); }
  }

  $('#libroMensaje').addEventListener('input', contar);

  $('#bEnviar').onclick = async () => {
    const texto = $('#libroMensaje').value.trim();
    const f = firma();
    if (!f) return pedirNombre();
    if (!texto) { PLUS.toast(I18N.t('faltaMensaje')); $('#libroMensaje').focus(); return; }
    const b = $('#bEnviar');
    b.disabled = true; b.textContent = I18N.t('enviando');
    try {
      await PLUS.reintentar(() => PLUS.post({ accion: 'mensaje', invitado: f, mensaje: texto, persona: PLUS.persona() }));
      enviados.push({ texto, firma: f, t: Date.now() });
      PLUS.guardar(clave, enviados.slice(-10));
      $('#libroMensaje').value = '';
      escribiendoOtro = false;
      pintar();
      PLUS.toast(I18N.t('mensajeLlego'));
    } catch (e) {
      PLUS.toast(I18N.t('errEnviar'));
    }
    b.disabled = false; b.textContent = I18N.t('enviarMensaje');
  };

  $('#bOtroMensaje').onclick = () => { escribiendoOtro = true; pintar(); $('#libroMensaje').focus(); };

  document.addEventListener('nombre', pintar);
  document.addEventListener('idioma', pintar);

  L.iniciar = () => pintar();
  pintar();
})();
