// =========================================================
// PROYECTOR · carrusel de las fotos que van llegando (pantalla 07)
// Pide la clave del evento una vez. Respeta las fotos que se ocultan en el panel.
// =========================================================
(function () {
  const { $, $$ } = PLUS;
  let EV = null, fotos = [], idx = 0, capa = 0, corriendo = false;
  let clave = PLUS.params.get('clave') || sessionStorage.getItem('clave_' + PLUS.slug) || '';

  const urlInvitados = new URL(PLUS.link('index.html'), location.href).toString();
  $('#qr').src = 'https://api.qrserver.com/v1/create-qr-code/?size=440x440&margin=0&data=' + encodeURIComponent(urlInvitados);

  async function actualizar() {
    try {
      const res = await PLUS.post({ accion: 'proyector', clave });
      REAC.actualizar(res.reacciones);
      const nuevas = res.archivos.filter((a) => !a.video).slice(0, 80);
      if (nuevas.length && (!fotos.length || nuevas[0].id !== fotos[0].id)) idx = 0;   // la más nueva va primero
      fotos = nuevas;
      $('#pContador').textContent = res.archivos.length ? I18N.t('recuerdos', { n: res.archivos.length }) : '';
      return true;
    } catch (e) {
      if (/Clave/.test(e.message)) { pedirClave(I18N.t('claveIncorrecta')); return false; }
      return true;
    }
  }

  function mostrar() {
    if (!fotos.length) return;
    $('#espera').classList.add('oculto');
    const a = fotos[idx % fotos.length];
    idx++;
    const pre = new Image();
    pre.onload = () => {
      const capas = $$('.proy__foto'), fondos = $$('.proy__fondo');
      const sig = 1 - capa;
      capas[sig].style.backgroundImage = fondos[sig].style.backgroundImage = 'url("' + pre.src + '")';
      capas[sig].classList.add('visible'); fondos[sig].classList.add('visible');
      capas[capa].classList.remove('visible'); fondos[capa].classList.remove('visible');
      capa = sig;
      $('#pInvitado').textContent = a.invitado ? '📸 ' + a.invitado : '';
      $('#pPie').textContent = a.pie || '';
      const c = REAC.conteos[a.id] || {};
      $('#pReac').textContent = REAC.lista.filter((e) => c[e]).map((e) => e + ' ' + c[e]).join('    ');
      $('#credito').classList.remove('oculto');
    };
    pre.onerror = () => { if (!pre.dataset.f) { pre.dataset.f = '1'; pre.src = PLUS.urlFotoAlt(a.id, 1920); } };
    pre.src = PLUS.urlFoto(a.id, 1920);
  }

  function pedirClave(msg) {
    $('#espera').classList.remove('oculto');
    $('#esperaTexto').textContent = msg || I18N.t('claveEvento');
    $('#fClave').classList.remove('oculto');
    $('#clave').focus();
  }
  $('#fClave').onsubmit = (e) => {
    e.preventDefault();
    clave = $('#clave').value.trim();
    sessionStorage.setItem('clave_' + PLUS.slug, clave);
    iniciar();
  };

  async function iniciar() {
    $('#fClave').classList.add('oculto');
    $('#esperaTexto').textContent = I18N.t('escaneaCodigo');
    if (!(await actualizar())) return;
    if (corriendo) return;
    corriendo = true;
    mostrar();
    setInterval(actualizar, 15000);
    setInterval(mostrar, 6000);
  }

  (async () => {
    try {
      EV = await PLUS.evento();
      PLUS.tema(EV);
      I18N.vars.nombre = EV.nombre;
      I18N.aplicar();
      PLUS.pintarEvento(EV);
      if (EV.reacciones && EV.reacciones.length) REAC.lista = EV.reacciones;
    } catch (e) {}
    if (!clave) pedirClave(); else iniciar();
  })();
})();
