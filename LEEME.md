# Álbum de fiesta · XV de Angie

## Cómo está organizado

```
servidor/Code.gs        → Google Apps Script (fotos en Drive, mensajes, reacciones)
src/
  paginas/              → una página por pantalla (usan @include como Blade)
    index.html            00 pantalla principal (idioma + Comienza)
    invitados.html        01 inicio · 02 revisa · 02A/02B subiendo · 02C listo · 03 libro
    album.html            04 revelando · 05 álbum · 06 visor
    todas.html            05B ver álbum: foto principal en círculo + cuadrícula
    proyector.html        07 proyector
    panel.html            08 panel de la festejada
  partials/             → piezas reutilizables (cabecera, idioma, frases, visor, libro…)
  css/                  → una hoja de estilos por pantalla + base.css (colores y letras)
  js/                   → un archivo por módulo (comun, i18n, subida, libro, álbum, visor…)
  img/                  → íconos y lirio exportados de Figma (SVG)
build.js                → une páginas y partes en dist/  (node build.js)
dist/                   → el sitio listo para Netlify
netlify.toml            → si conectas un repositorio, Netlify arma solo
```

## Publicar

1. URL del servidor: `src/js/config.js` (ya trae la de Angie).
2. `node build.js` (ya viene armado en `dist/`).
3. Netlify → Deploy manually → arrastra la carpeta **dist**.

## Cambiar textos

- Español / inglés: `src/js/i18n.js`
- Datos del evento (nombre, fecha, dedicatoria, revelado, clave): `servidor/Code.gs`

## Pantallas

- `index.html` · pantalla principal "Mis XV · Angie": eligen idioma y tocan Comienza (el QR apunta aquí)
- `invitados.html` · subir fotos (con mensajito por foto) y dejar mensajes
- `album.html` · "Ver momentos": polaroids flotantes, lo que ven todos
- `todas.html` · "Ver álbum": foto principal en círculo (se elige en el panel) + cuadrícula (el botón se prende/apaga desde el panel)
- `panel.html` · panel de Angie (clave en servidor/Code.gs → claveAdmin)
- `proyector.html` · carrusel para la pantalla del salón (misma clave)

## Para enseñar el revelado

`album.html#revelado` (o `album.html?demo=revelado`)


## Publicar (Cloudflare, automático)
El repositorio está conectado a Cloudflare Workers (proyecto `albumxvangie`).
Cada cambio que llega a la rama `main` se publica solo en https://albumxvangie.mm71298.workers.dev
en uno o dos minutos. Cloudflare sube la carpeta `dist` (ver `wrangler.jsonc`), así que
antes de guardar cambios hay que correr `node build.js` para regenerarla.

Última publicación automática: 1 de diciembre de 2026.
