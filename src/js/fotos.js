// =========================================================
// FOTOS · prepara cada archivo antes de subirlo
// Reduce las fotos a 2048 px (se ven perfectas y ocupan ~5 veces menos en Drive)
// =========================================================
(function () {
  const F = (window.FOTOS = {});

  F.esVideo = (file) => (file.type || '').startsWith('video/');

  F.comprimir = (file, calidadOriginal) => new Promise((resolve) => {
    if (calidadOriginal || F.esVideo(file)) return resolve({ blob: file, tipo: file.type || (F.esVideo(file) ? 'video/mp4' : 'image/jpeg') });
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 2048;
      let w = img.naturalWidth, h = img.naturalHeight;
      if (w > max || h > max) { const k = max / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      c.toBlob((blob) => {
        URL.revokeObjectURL(url);
        // si sale más pesada, se queda la original
        if (!blob || blob.size > file.size) resolve({ blob: file, tipo: file.type || 'image/jpeg' });
        else resolve({ blob, tipo: 'image/jpeg' });
      }, 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve({ blob: file, tipo: file.type || 'image/jpeg' }); };
    img.src = url;
  });

  F.aBase64 = (blob) => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
})();
