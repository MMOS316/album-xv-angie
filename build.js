// Arma el sitio: une las páginas con sus partes (@include) y copia estilos, scripts e imágenes a dist/.
// Uso: node build.js    (Netlify lo corre solo con netlify.toml)
// Sin dependencias: solo Node.
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const DIST = path.join(__dirname, 'dist');

function incluir(html, pila = []) {
  // @include('nombre') busca src/partials/nombre.html (también funciona dentro de otras partes)
  return html.replace(/^([ \t]*)@include\('([\w-]+)'\)/gm, (_, sangria, nombre) => {
    if (pila.includes(nombre)) throw new Error('Include circular: ' + [...pila, nombre].join(' → '));
    const archivo = path.join(SRC, 'partials', nombre + '.html');
    if (!fs.existsSync(archivo)) throw new Error('No existe la parte: ' + nombre + ' (en ' + (pila[pila.length - 1] || 'página') + ')');
    const contenido = incluir(fs.readFileSync(archivo, 'utf8'), [...pila, nombre]).trimEnd();
    return contenido.split('\n').map((l) => (l ? sangria + l : l)).join('\n');
  });
}

function copiar(origen, destino) {
  fs.mkdirSync(destino, { recursive: true });
  for (const f of fs.readdirSync(origen)) {
    const o = path.join(origen, f), d = path.join(destino, f);
    if (fs.statSync(o).isDirectory()) copiar(o, d); else fs.copyFileSync(o, d);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const carpeta of ['css', 'js', 'img']) copiar(path.join(SRC, carpeta), path.join(DIST, carpeta));

const paginas = fs.readdirSync(path.join(SRC, 'paginas')).filter((f) => f.endsWith('.html'));
for (const p of paginas) {
  const html = incluir(fs.readFileSync(path.join(SRC, 'paginas', p), 'utf8'), [p]);
  if (/@include\(/.test(html)) throw new Error('Quedó un @include sin resolver en ' + p);
  fs.writeFileSync(path.join(DIST, p), html);
}
console.log('✅ Listo: ' + paginas.length + ' páginas en dist/ (' + paginas.join(', ') + ')');
