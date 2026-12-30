// =========================================================
// IDIOMA · textos en español e inglés
// En el HTML: data-i18n="clave" (texto), data-i18n-ph (placeholder), data-i18n-aria (aria-label)
// En JS: I18N.t('clave', { variables })
// =========================================================
(function () {
  const plural = (n, uno, varios) => (n === 1 ? uno : varios);

  const TEXTOS = {
    es: {
      tituloPagina: 'Mis XV',
      tituloXV: 'MIS XV AÑOS',
      mensaje: 'Comparte las fotos y videos que tomes esta noche',
      subirFotos: 'Subir fotos',
      // 01
      tuNombre: 'Tu nombre (opcional)',
      tuNombrePh: 'Ej. Tía Lupe',
      tomarFoto: 'Tomar foto',
      subirGaleria: 'Subir de mi galería',
      oGaleria: 'Subir de mi galería',
      tomaFotoVideo: 'Toma foto o video',
      opFoto: 'Foto', opVideo: 'Video', opVideoNota: 'máx. 30 segundos', grabarVideo: 'Grabar video',
      noCierres: 'No cierres esta página ni bloquees tu celular hasta que termine',
      notaSubida: 'Hasta 4 fotos o videos a la vez · luego puedes subir más · videos cortos, máx. 30 segundos',
      verVideo: 'Ver video',
      momentosTitulo: 'Momentos de la noche',
      elAlbumDe: 'EL ÁLBUM DE',
      elAlbum: 'Fotos de la noche',
      verAlbum: 'Ver el álbum',
      verTodas: 'Ver todas las fotos',
      volver: 'Volver',
      notaEnVivo: 'Las fotos se ven en vivo. Reacciona a tus favoritas.',
      notaRevelado: 'Las fotos se revelan el {fecha}.',
      // 02
      revisaTitulo: 'Revisa tus fotos',
      revisaSub: ({ n }) => plural(n, '1 foto seleccionada', n + ' fotos seleccionadas') + ' · el mensajito es opcional',
      fotoN: 'Foto {n}',
      videoN: 'Video {n}',
      video: 'VIDEO',
      mensajitoPh: 'Mensajito (opcional)',
      quitarFoto: 'Quitar esta foto',
      agregarMas: '+ Agregar más',
      subirN: ({ n }) => 'Subir ' + plural(n, '1 foto', n + ' fotos'),
      maxFotos: 'Máximo {n} fotos o videos a la vez. Cuando terminen de subir, puedes mandar más',
      // 02A / 02B
      subiendoTitulo: ({ n }) => plural(n, 'Tu foto va subiendo', 'Tus fotos van subiendo'),
      desdeCamara: 'Desde la cámara',
      desdeGaleria: 'Desde tu galería',
      completado: 'completado',
      preparando: ({ n }) => plural(n, 'Preparando tu foto…', 'Preparando tus fotos…'),
      subiendo: ({ n }) => plural(n, 'Subiendo tu foto…', 'Subiendo tus fotos…'),
      lista: ({ n }) => plural(n, '¡Tu foto está lista!', '¡Tus fotos están listas!'),
      fotoReciente: 'Foto recién tomada',
      fotoGaleria: 'Foto de tu galería',
      fotoDeN: 'Foto {i} de {n}',
      // 02C
      listoTitulo: '¡Listo!',
      listoTexto: ({ n, nombre }) => plural(n, 'Tu foto ya está en el álbum de ' + nombre, 'Tus ' + n + ' fotos ya están en el álbum de ' + nombre),
      listoParcial: '{ok} de {n} se subieron. Revisa tu internet.',
      reintentar: 'Reintentar las que faltan',
      tomarOtra: 'Tomar otra',
      ningunaSubio: 'No se pudo subir ninguna. Revisa tu internet e intenta otra vez.',
      // 03
      libroTitulo: 'Déjale un mensaje a {nombre}',
      libroSub: 'Tu mensaje puede aparecer en las frases del álbum',
      quienFirma: '¿Quién firma el mensaje?',
      tuNombrePh2: 'Tu nombre',
      mensajePh: 'Escribe algo bonito…',
      firmadoPor: 'Firmado por {nombre}',
      cambiar: 'cambiar',
      revisarMensaje: 'Revisar mensaje',
      asiLoVera: 'Así lo verá {nombre}',
      notaConfirma: 'Saldrá en las frases del álbum y {nombre} también lo guarda en su panel.',
      editar: 'Editar',
      listoEnviar: 'Listo, enviar',
      enviando: 'Enviando…',
      yaDejaste: 'Ya le dejaste un mensaje a {nombre}',
      faltoAlgo: '¿Te faltó algo? Puedes dejarle otro.',
      dejarOtro: 'Dejar otro mensaje',
      mensajeLlego: '¡Tu mensaje llegó!',
      faltaMensaje: 'Escribe tu mensaje primero',
      faltaNombre: 'Escribe tu nombre arriba para firmar tu mensaje',
      errEnviar: 'No se pudo enviar. Intenta otra vez.',
      // errores
      errVideo: 'Este video pesa más de {mb} MB. Graba uno más corto (máximo 30 segundos)',
      errConexion: 'No pudimos conectar con el álbum. Revisa tu internet y recarga la página.',
      errConfig: 'Falta pegar la URL del servidor en js/config.js.',
      errFotos: 'No pudimos cargar las fotos. Revisa tu internet y recarga la página.',
      // 04 / 05
      pista: 'Arrastra las fotos con el dedo · tócalas para verlas',
      masQueridas: 'Más queridas',
      revolver: 'Revolver',
      porHora: '⇅ Por hora',
      verMas: 'Ver más',
      verMenos: 'Ver menos',
      recuerdos: ({ n }) => plural(n, '1 recuerdo', n + ' recuerdos'),
      sinFotos: 'Todavía no hay fotos en el álbum',
      sinFotosSub: '¡Sé la primera persona en subir una!',
      sinReac: 'Todavía nadie reacciona',
      sinReacSub: 'Toca una foto y reacciona a tus favoritas',
      revelandoTitulo: 'Las fotos se están\nrevelando…',
      revelandoTexto: 'El álbum se abre el {fecha}',
      nuevasFotos: ({ n }) => plural(n, 'Llegó una foto nueva', 'Llegaron ' + n + ' fotos nuevas'),
      fraseAnterior: 'Frase anterior',
      introTitulo: 'Mis XV',
      introBoton: 'Entrar al álbum',
      comienza: 'Comienza',
      abrir: 'Abrir',
      bienvenida: 'Bienvenidos',
      menuPrincipal: 'Menú principal',
      portadaFrase: 'Los recuerdos más bonitos en mis',
      fotosDeTodo: 'Ver las fotos de todo',
      verMomentos: 'Ver momentos',
      verAlbumBtn: 'Ver álbum',
      enviarMensaje: 'Enviar mensaje',
      firmaArriba: 'Escribe tu nombre arriba para firmar tu mensaje',
      musica: 'Música',
      cancionAnterior: 'Canción anterior',
      cancionSiguiente: 'Siguiente canción',
      musicaNoCarga: 'La música no se pudo cargar',
      fraseSiguiente: 'Siguiente frase',
      // reacciones (las claves internas siguen siendo ❤️ 😂 🔥)
      'r:❤️': 'Me gusta', 'r:😂': 'Risas', 'r:🔥': 'Increíble',
      errReac: 'No se pudo guardar tu reacción',
      // 06
      visorTitulo: 'El álbum',
      por: 'Por {nombre}',
      verOriginal: 'Ver original',
      verVideo: 'Ver video',
      cerrar: 'Cerrar',
      // 05B
      volverAlbum: 'Volver al álbum',
      todasTitulo: 'Todas las fotos',
      todasSub: ({ n }) => plural(n, '1 foto', n + ' fotos') + ' · todos tus recuerdos en un solo lugar',
      nocheRecordar: 'Una noche para recordar',
      // 07
      subeAqui: '¡Sube tus fotos aquí!',
      escaneaCodigo: 'Escanea el código y comparte tus fotos',
      claveEvento: 'Clave del evento',
      entrar: 'Entrar',
      claveIncorrecta: 'Clave incorrecta',
    },
    en: {
      tituloPagina: 'My Quinceañera',
      tituloXV: 'MY QUINCEAÑERA',
      mensaje: 'Share the photos and videos you take tonight',
      subirFotos: 'Upload photos',
      tuNombre: 'Your name (optional)',
      tuNombrePh: 'e.g. Aunt Lupe',
      tomarFoto: 'Take a photo',
      subirGaleria: 'Upload from my gallery',
      oGaleria: 'Upload from my gallery',
      tomaFotoVideo: 'Photo or video',
      opFoto: 'Photo', opVideo: 'Video', opVideoNota: 'max. 30 seconds', grabarVideo: 'Record video',
      noCierres: "Don't close this page or lock your phone until it finishes",
      notaSubida: 'Up to 4 photos or videos at a time · then you can send more · short videos, max. 30 seconds',
      verVideo: 'Play video',
      momentosTitulo: 'Moments of the night',
      elAlbumDe: 'THE ALBUM OF',
      elAlbum: 'Photos of the night',
      verAlbum: 'See the album',
      verTodas: 'See all the photos',
      volver: 'Back',
      notaEnVivo: 'Photos show up live. React to your favorites.',
      notaRevelado: 'Photos will be revealed on {fecha}.',
      revisaTitulo: 'Review your photos',
      revisaSub: ({ n }) => plural(n, '1 photo selected', n + ' photos selected') + ' · the message is optional',
      fotoN: 'Photo {n}',
      videoN: 'Video {n}',
      video: 'VIDEO',
      mensajitoPh: 'Little message (optional)',
      quitarFoto: 'Remove this photo',
      agregarMas: '+ Add more',
      subirN: ({ n }) => 'Upload ' + plural(n, '1 photo', n + ' photos'),
      maxFotos: 'Up to {n} photos or videos at a time. Once they upload, you can send more',
      subiendoTitulo: ({ n }) => plural(n, 'Your photo is uploading', 'Your photos are uploading'),
      desdeCamara: 'From the camera',
      desdeGaleria: 'From your gallery',
      completado: 'complete',
      preparando: ({ n }) => plural(n, 'Preparing your photo…', 'Preparing your photos…'),
      subiendo: ({ n }) => plural(n, 'Uploading your photo…', 'Uploading your photos…'),
      lista: ({ n }) => plural(n, 'Your photo is ready!', 'Your photos are ready!'),
      fotoReciente: 'Photo just taken',
      fotoGaleria: 'Photo from your gallery',
      fotoDeN: 'Photo {i} of {n}',
      listoTitulo: 'All done!',
      listoTexto: ({ n, nombre }) => plural(n, "Your photo is now in " + nombre + "'s album", 'Your ' + n + " photos are now in " + nombre + "'s album"),
      listoParcial: '{ok} of {n} were uploaded. Check your connection.',
      reintentar: 'Retry the missing ones',
      tomarOtra: 'Take another',
      ningunaSubio: 'None could be uploaded. Check your connection and try again.',
      libroTitulo: 'Leave {nombre} a message',
      libroSub: 'Your message may appear among the album quotes',
      quienFirma: 'Who is signing the message?',
      tuNombrePh2: 'Your name',
      mensajePh: 'Write something nice…',
      firmadoPor: 'Signed by {nombre}',
      cambiar: 'change',
      revisarMensaje: 'Review message',
      asiLoVera: 'This is how {nombre} will see it',
      notaConfirma: 'It will appear among the album quotes and {nombre} keeps it in her panel too.',
      editar: 'Edit',
      listoEnviar: 'Done, send it',
      enviando: 'Sending…',
      yaDejaste: 'You already left {nombre} a message',
      faltoAlgo: 'Forgot something? You can leave another one.',
      dejarOtro: 'Leave another message',
      mensajeLlego: 'Your message was delivered!',
      faltaMensaje: 'Write your message first',
      faltaNombre: 'Write your name above to sign your message',
      errEnviar: "Couldn't send it. Please try again.",
      errVideo: 'This video is larger than {mb} MB. Record a shorter one (max. 30 seconds)',
      errConexion: "We couldn't reach the album. Check your connection and reload the page.",
      errConfig: 'The server URL is missing in js/config.js.',
      errFotos: "We couldn't load the photos. Check your connection and reload the page.",
      pista: 'Drag the photos with your finger · tap to see them',
      masQueridas: 'Most loved',
      revolver: 'Shuffle',
      porHora: '⇅ By time',
      verMas: 'See more',
      verMenos: 'See less',
      recuerdos: ({ n }) => plural(n, '1 memory', n + ' memories'),
      sinFotos: 'No photos in the album yet',
      sinFotosSub: 'Be the first to upload one!',
      sinReac: 'No reactions yet',
      sinReacSub: 'Tap a photo and react to your favorites',
      revelandoTitulo: 'The photos are\ndeveloping…',
      revelandoTexto: 'The album opens on {fecha}',
      nuevasFotos: ({ n }) => plural(n, 'A new photo arrived', n + ' new photos arrived'),
      fraseAnterior: 'Previous quote',
      introTitulo: 'My Quinceañera',
      introBoton: 'Open the album',
      comienza: 'Start',
      abrir: 'Open',
      bienvenida: 'Welcome',
      menuPrincipal: 'Main menu',
      portadaFrase: 'The most beautiful memories of my',
      fotosDeTodo: 'See everyone’s photos',
      verMomentos: 'See the moments',
      verAlbumBtn: 'See album',
      enviarMensaje: 'Send message',
      firmaArriba: 'Write your name above to sign your message',
      musica: 'Music',
      cancionAnterior: 'Previous song',
      cancionSiguiente: 'Next song',
      musicaNoCarga: "The music couldn't load",
      fraseSiguiente: 'Next quote',
      'r:❤️': 'Like', 'r:😂': 'Haha', 'r:🔥': 'Amazing',
      errReac: "Couldn't save your reaction",
      visorTitulo: 'The album',
      por: 'By {nombre}',
      verOriginal: 'View original',
      verVideo: 'Watch video',
      cerrar: 'Close',
      volverAlbum: 'Back to the album',
      todasTitulo: 'All photos',
      todasSub: ({ n }) => plural(n, '1 photo', n + ' photos') + ' · all your memories in one place',
      nocheRecordar: 'A night to remember',
      subeAqui: 'Upload your photos here!',
      escaneaCodigo: 'Scan the code and share your photos',
      claveEvento: 'Event password',
      entrar: 'Enter',
      claveIncorrecta: 'Wrong password',
    },
  };

  const guardado = (() => { try { return localStorage.getItem('plus_idioma'); } catch (e) { return null; } })();
  const I = (window.I18N = { idioma: guardado === 'en' || guardado === 'es' ? guardado : 'es' });

  I.t = (clave, vars = {}) => {
    const v = TEXTOS[I.idioma][clave] ?? TEXTOS.es[clave] ?? clave;
    if (typeof v === 'function') return v(vars);
    return String(v).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
  };

  // Variables que usan los textos del HTML (por ejemplo {nombre})
  I.vars = {};
  I.aplicar = (raiz = document) => {
    raiz.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = I.t(n.dataset.i18n, I.vars); });
    raiz.querySelectorAll('[data-i18n-ph]').forEach((n) => { n.placeholder = I.t(n.dataset.i18nPh, I.vars); });
    raiz.querySelectorAll('[data-i18n-aria]').forEach((n) => { n.setAttribute('aria-label', I.t(n.dataset.i18nAria, I.vars)); });
    document.documentElement.lang = I.idioma;
    raiz.querySelectorAll('.idioma__op').forEach((b) => {
      b.classList.toggle('activo', b.dataset.lang === I.idioma);
      b.setAttribute('aria-pressed', b.dataset.lang === I.idioma);
    });
  };

  I.cambiar = (idioma) => {
    if (!TEXTOS[idioma] || idioma === I.idioma) return;
    I.idioma = idioma;
    try { localStorage.setItem('plus_idioma', idioma); } catch (e) {}
    I.aplicar();
    document.dispatchEvent(new CustomEvent('idioma', { detail: idioma }));
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.idioma__op');
    if (b) I.cambiar(b.dataset.lang);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => I.aplicar());
  else I.aplicar();
})();
